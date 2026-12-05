import {BUSINESS_INFO, MATERIALS, MaterialItem, MaterialSlug} from '../data/catalog';

export interface QuotationInquiryInput {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  materials: MaterialSlug[];
  quantityNotes: string;
  message: string;
}

export interface QuotationValidationErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  materials?: string;
  message?: string;
}

export interface QuotationValidationResult {
  valid: boolean;
  errors: QuotationValidationErrors;
}

export interface SubmittedQuotation extends QuotationInquiryInput {
  reference: string;
  submittedAtIso: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGIT_PATTERN = /\d/g;

export function resolveMaterialBySlug(slug: string | null | undefined): MaterialItem | null {
  if (!slug) {
    return null;
  }
  const normalized = slug.trim().toLowerCase();
  return MATERIALS.find((item) => item.slug === normalized) ?? null;
}

export function validateQuotationInquiry(
  input: QuotationInquiryInput,
): QuotationValidationResult {
  const errors: QuotationValidationErrors = {};

  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  const trimmedEmail = (input.email ?? '').trim();
  if (!trimmedEmail) {
    errors.email = 'Please provide a business or personal email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const trimmedPhone = (input.phone ?? '').trim();
  const digitMatches = trimmedPhone.match(PHONE_DIGIT_PATTERN);
  const digitCount = digitMatches ? digitMatches.length : 0;
  if (!trimmedPhone) {
    errors.phone = 'Please provide a phone or WhatsApp number.';
  } else if (digitCount < 7 || digitCount > 15) {
    errors.phone = 'Please enter a valid phone number (7 to 15 digits).';
  }

  const validSlugs = new Set<string>(MATERIALS.map((m) => m.slug));
  const selectedValid = (input.materials ?? []).filter((slug) => validSlugs.has(slug));
  if (selectedValid.length === 0) {
    errors.materials = 'Please select at least one coconut raw material.';
  }

  if (!input.message || input.message.trim().length < 10) {
    errors.message = 'Please share a brief overview of your requirements (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateInquiryReference(now: Date = new Date()): string {
  const year = now.getUTCFullYear().toString().slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const hours = String(now.getUTCHours()).padStart(2, '0');
  const mins = String(now.getUTCMinutes()).padStart(2, '0');
  const secs = String(now.getUTCSeconds()).padStart(2, '0');
  return `SL-${year}${month}${day}-${hours}${mins}${secs}`;
}

export function formatMaterialLabels(slugs: MaterialSlug[]): string {
  const labels = slugs
    .map((slug) => resolveMaterialBySlug(slug)?.name)
    .filter((name): name is string => Boolean(name));
  return labels.length > 0 ? labels.join(', ') : 'Coconut Raw Materials';
}

export function formatInquiryWhatsAppMessage(inquiry: SubmittedQuotation): string {
  const lines = [
    `Hello ${BUSINESS_INFO.brandName},`,
    `Quotation Inquiry Ref: ${inquiry.reference}`,
    `Name: ${inquiry.fullName.trim()}`,
  ];

  if (inquiry.companyName.trim()) {
    lines.push(`Business: ${inquiry.companyName.trim()}`);
  }

  lines.push(`Email: ${inquiry.email.trim()}`);
  lines.push(`Phone: ${inquiry.phone.trim()}`);
  lines.push(`Materials: ${formatMaterialLabels(inquiry.materials)}`);

  if (inquiry.quantityNotes.trim()) {
    lines.push(`Estimated Quantity / Schedule: ${inquiry.quantityNotes.trim()}`);
  }

  lines.push(`Details: ${inquiry.message.trim()}`);
  return lines.join('\n');
}

export function buildWhatsAppUrl(
  phoneE164: string = BUSINESS_INFO.phoneE164,
  message?: string,
): string {
  const digitsOnly = phoneE164.replace(/\D/g, '');
  const base = `https://wa.me/${digitsOnly}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function buildMailtoUrl(inquiry: SubmittedQuotation): string {
  const subject = `Quotation Request (${inquiry.reference}) — ${formatMaterialLabels(inquiry.materials)}`;
  const body = formatInquiryWhatsAppMessage(inquiry);
  return `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
