import {BUSINESS_INFO, MATERIALS, MaterialItem, MaterialSlug} from '../data/catalog';

export type InquiryStatus = 'new' | 'reviewed' | 'quoted' | 'closed';

/**
 * Synchronized verbatim with firebase-blueprint.json entity QuotationInquiry
 */
export const BLUEPRINT_LIMITS = {
  referenceMin: 6,
  referenceMax: 32,
  fullNameMin: 2,
  fullNameMax: 120,
  companyNameMax: 140,
  emailMin: 5,
  emailMax: 160,
  phoneMin: 7,
  phoneMax: 30,
  quantityNotesMax: 240,
  messageMin: 10,
  messageMax: 2000,
  materialsMin: 1,
  materialsMax: 8,
  materialSlugMin: 2,
  materialSlugMax: 80,
  uidMax: 128,
} as const;

export const BLUEPRINT_PATTERNS = {
  reference: /^SL-[0-9]{6}-[0-9]{6}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^[+0-9()\s-]{7,30}$/,
  uid: /^[a-zA-Z0-9_-]*$/,
  materialSlug: /^[a-z0-9-]{2,80}$/,
} as const;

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
  companyName?: string;
  email?: string;
  phone?: string;
  materials?: string;
  quantityNotes?: string;
  message?: string;
}

export interface QuotationValidationResult {
  valid: boolean;
  errors: QuotationValidationErrors;
}

export interface SubmittedQuotation extends QuotationInquiryInput {
  reference: string;
  submittedAtIso: string;
  status: InquiryStatus;
  persistedToCloud: boolean;
}

const PHONE_DIGIT_PATTERN = /\d/g;

export function resolveMaterialBySlug(
  slug: string | null | undefined,
  customCatalog: readonly MaterialItem[] = MATERIALS,
): MaterialItem | null {
  if (!slug) {
    return null;
  }
  const normalized = slug.trim().toLowerCase();
  return (
    customCatalog.find((item) => item.slug === normalized) ??
    MATERIALS.find((item) => item.slug === normalized) ??
    null
  );
}

export function isValidMaterialSlugFormat(slug: string): boolean {
  return BLUEPRINT_PATTERNS.materialSlug.test((slug ?? '').trim());
}

export function humanizeMaterialSlug(slug: string): string {
  const known = resolveMaterialBySlug(slug);
  if (known) {
    return known.name;
  }
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function sanitizeInquiryInput(input: QuotationInquiryInput): QuotationInquiryInput {
  const uniqueMaterials: MaterialSlug[] = [];
  for (const rawSlug of input.materials ?? []) {
    const slug = (rawSlug ?? '').trim().toLowerCase();
    if (isValidMaterialSlugFormat(slug) && !uniqueMaterials.includes(slug)) {
      uniqueMaterials.push(slug);
    }
    if (uniqueMaterials.length >= BLUEPRINT_LIMITS.materialsMax) {
      break;
    }
  }

  return {
    fullName: (input.fullName ?? '').trim().slice(0, BLUEPRINT_LIMITS.fullNameMax),
    companyName: (input.companyName ?? '').trim().slice(0, BLUEPRINT_LIMITS.companyNameMax),
    email: (input.email ?? '').trim().slice(0, BLUEPRINT_LIMITS.emailMax),
    phone: (input.phone ?? '').trim().slice(0, BLUEPRINT_LIMITS.phoneMax),
    materials: uniqueMaterials,
    quantityNotes: (input.quantityNotes ?? '').trim().slice(0, BLUEPRINT_LIMITS.quantityNotesMax),
    message: (input.message ?? '').trim().slice(0, BLUEPRINT_LIMITS.messageMax),
  };
}

export function validateQuotationInquiry(
  input: QuotationInquiryInput,
): QuotationValidationResult {
  const errors: QuotationValidationErrors = {};

  const fullName = (input.fullName ?? '').trim();
  if (fullName.length < BLUEPRINT_LIMITS.fullNameMin) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length > BLUEPRINT_LIMITS.fullNameMax) {
    errors.fullName = `Full name must be at most ${BLUEPRINT_LIMITS.fullNameMax} characters.`;
  }

  const companyName = (input.companyName ?? '').trim();
  if (companyName.length > BLUEPRINT_LIMITS.companyNameMax) {
    errors.companyName = `Business name must be at most ${BLUEPRINT_LIMITS.companyNameMax} characters.`;
  }

  const trimmedEmail = (input.email ?? '').trim();
  if (!trimmedEmail) {
    errors.email = 'Please provide a business or personal email address.';
  } else if (
    trimmedEmail.length < BLUEPRINT_LIMITS.emailMin ||
    trimmedEmail.length > BLUEPRINT_LIMITS.emailMax ||
    !BLUEPRINT_PATTERNS.email.test(trimmedEmail)
  ) {
    errors.email = 'Please enter a valid email address.';
  }

  const trimmedPhone = (input.phone ?? '').trim();
  const digitMatches = trimmedPhone.match(PHONE_DIGIT_PATTERN);
  const digitCount = digitMatches ? digitMatches.length : 0;
  if (!trimmedPhone) {
    errors.phone = 'Please provide a phone or WhatsApp number.';
  } else if (
    !BLUEPRINT_PATTERNS.phone.test(trimmedPhone) ||
    digitCount < 7 ||
    digitCount > 15
  ) {
    errors.phone = 'Please enter a valid phone number (7 to 15 digits).';
  }

  const selectedValid = (input.materials ?? []).filter((slug) =>
    isValidMaterialSlugFormat((slug ?? '').trim().toLowerCase()),
  );
  if (
    selectedValid.length < BLUEPRINT_LIMITS.materialsMin ||
    selectedValid.length > BLUEPRINT_LIMITS.materialsMax
  ) {
    errors.materials = 'Please select at least one coconut raw material.';
  }

  const quantityNotes = (input.quantityNotes ?? '').trim();
  if (quantityNotes.length > BLUEPRINT_LIMITS.quantityNotesMax) {
    errors.quantityNotes = `Quantity notes must be at most ${BLUEPRINT_LIMITS.quantityNotesMax} characters.`;
  }

  const message = (input.message ?? '').trim();
  if (message.length < BLUEPRINT_LIMITS.messageMin) {
    errors.message = 'Please share a brief overview of your requirements (at least 10 characters).';
  } else if (message.length > BLUEPRINT_LIMITS.messageMax) {
    errors.message = `Inquiry details must be at most ${BLUEPRINT_LIMITS.messageMax} characters.`;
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

export function formatMaterialLabels(
  slugs: MaterialSlug[],
  customCatalog: readonly MaterialItem[] = MATERIALS,
): string {
  const labels = slugs
    .map((slug) => resolveMaterialBySlug(slug, customCatalog)?.name ?? humanizeMaterialSlug(slug))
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
  phoneE164: string = BUSINESS_INFO.whatsappE164,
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
