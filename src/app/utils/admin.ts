import {
  BUSINESS_INFO,
  MATERIALS,
  MaterialItem,
  MaterialSlug,
  SITE_IMAGE_SLOTS,
  SITE_IMAGES,
  SiteImagePageId,
  SiteImageSlotDefinition,
  SiteImageSlotId,
} from '../data/catalog';
import {
  buildWhatsAppUrl,
  formatMaterialLabels,
  humanizeMaterialSlug,
  InquiryStatus,
  isValidMaterialSlugFormat,
} from './inquiry';

export type MaterialAvailabilityStatus = 'available' | 'seasonal-limited' | 'by-quotation';
export type SupplyUpdateScope = 'all' | MaterialSlug;

export const MATERIAL_AVAILABILITY_LIMITS = {
  slugMin: 2,
  slugMax: 80,
  indexMin: 1,
  indexMax: 10,
  nameMin: 2,
  nameMax: 120,
  noteMax: 220,
  shortDescriptionMin: 2,
  shortDescriptionMax: 320,
  fullDescriptionMin: 2,
  fullDescriptionMax: 900,
  applicationsMin: 1,
  applicationsMax: 6,
  applicationItemMin: 2,
  applicationItemMax: 160,
  imageUrlMin: 5,
  imageUrlMax: 2048,
  imageAltMin: 2,
  imageAltMax: 220,
} as const;

export const SUPPLY_UPDATE_LIMITS = {
  titleMin: 3,
  titleMax: 120,
  summaryMin: 10,
  summaryMax: 600,
  imageUrlMax: 2048,
  imageAltMax: 220,
} as const;

export const MATERIAL_AVAILABILITY_NOTE_MAX = MATERIAL_AVAILABILITY_LIMITS.noteMax;

const IMAGE_URL_REGEX =
  /^(\/assets\/[a-zA-Z0-9_\-/.]+|\/api\/r2\/images\/(materials|updates|sections)\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)|https:\/\/[^\s]+)$/;

const LEGACY_DATA_IMAGE_REGEX =
  /^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/i;

const LEGACY_ASSET_UPGRADE_MAP: Readonly<Record<string, string>> = {
  '/assets/images/hero_coconut_husks_1796486806787.jpg': SITE_IMAGES.heroHusks,
  '/assets/images/product_coir_fibre_1796486815558.jpg': SITE_IMAGES.coirFibre,
  '/assets/images/product_husk_chips_1796486806805.jpg': SITE_IMAGES.huskChips,
  '/assets/images/process_preparation_yard_1796486843303.jpg': SITE_IMAGES.preparationYard,
  '/assets/images/process_coir_bales_supply_1796486830024.jpg': SITE_IMAGES.supplyBales,
  '/assets/images/plantation_landscape_banner_1796486828764.jpg': SITE_IMAGES.plantationLandscape,
};

export function upgradeLegacyAssetUrl(url: string): string {
  const trimmed = (url ?? '').trim();
  return LEGACY_ASSET_UPGRADE_MAP[trimmed] ?? trimmed;
}

export interface PersistedInquiryRecord {
  id: string;
  reference: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  materials: MaterialSlug[];
  quantityNotes: string;
  message: string;
  status: InquiryStatus;
  submittedByUid: string;
  createdAtIso: string;
}

export interface MaterialAvailabilityRecord {
  materialSlug: MaterialSlug;
  index: string;
  name: string;
  availability: MaterialAvailabilityStatus;
  note: string;
  shortDescription: string;
  fullDescription: string;
  applications: string[];
  imageUrl: string;
  imageAlt: string;
  published: boolean;
  updatedAtIso: string | null;
}

export interface SaveMaterialAvailabilityInput {
  materialSlug: MaterialSlug;
  index: string;
  name: string;
  availability: MaterialAvailabilityStatus;
  note: string;
  shortDescription: string;
  fullDescription: string;
  applications: string[];
  imageUrl: string;
  imageAlt: string;
  published: boolean;
}

export interface MaterialCatalogValidationErrors {
  name?: string;
  index?: string;
  shortDescription?: string;
  fullDescription?: string;
  applications?: string;
  note?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface MaterialCatalogValidationResult {
  valid: boolean;
  errors: MaterialCatalogValidationErrors;
}

export interface SupplyUpdateRecord {
  id: string;
  title: string;
  summary: string;
  materialSlug: SupplyUpdateScope;
  imageUrl: string;
  imageAlt: string;
  published: boolean;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface SupplyUpdateInput {
  title: string;
  summary: string;
  materialSlug: SupplyUpdateScope;
  imageUrl: string;
  imageAlt: string;
  published: boolean;
}

export interface SupplyUpdateValidationErrors {
  title?: string;
  summary?: string;
  materialSlug?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface SupplyUpdateValidationResult {
  valid: boolean;
  errors: SupplyUpdateValidationErrors;
}

export const SITE_SECTION_TEXT_LIMITS = {
  kickerMax: 120,
  titleMax: 240,
  subtitleMax: 900,
  ctaLabelMax: 120,
  badgeTextMax: 400,
} as const;

export interface SiteSectionImageRecord {
  slotId: SiteImageSlotId;
  page: SiteImagePageId;
  sectionLabel: string;
  imageUrl: string;
  imageAlt: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  badgeText: string;
  updatedAtIso: string | null;
}

export interface SaveSiteSectionImageInput {
  slotId: SiteImageSlotId;
  page?: SiteImagePageId;
  sectionLabel?: string;
  imageUrl: string;
  imageAlt: string;
  kicker?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  badgeText?: string;
}

export interface ResolvedSiteSectionImage extends SiteImageSlotDefinition {
  imageUrl: string;
  imageAlt: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  badgeText: string;
  isCustomized: boolean;
  updatedAtIso: string | null;
}

export interface AvailabilityOptionMeta {
  value: MaterialAvailabilityStatus;
  label: string;
  shortLabel: string;
  description: string;
}

export const AVAILABILITY_OPTIONS: AvailabilityOptionMeta[] = [
  {
    value: 'available',
    label: 'Available for Quotation',
    shortLabel: 'Available',
    description: 'Active local harvest collection with commercial quantities ready for quotation.',
  },
  {
    value: 'seasonal-limited',
    label: 'Limited Seasonal Stock',
    shortLabel: 'Seasonal Limited',
    description: 'Supply is subject to current regional harvest volumes and preparation schedules.',
  },
  {
    value: 'by-quotation',
    label: 'Prepared on Quotation',
    shortLabel: 'By Quotation',
    description: 'Prepared directly upon confirmed commercial inquiry and agreed schedule.',
  },
];

export interface InquiryMetrics {
  total: number;
  newCount: number;
  reviewedCount: number;
  quotedCount: number;
  closedCount: number;
  byMaterial: Record<string, number>;
}

export interface InquiryFilterCriteria {
  search: string;
  status: 'all' | InquiryStatus;
  material: 'all' | MaterialSlug;
}

export function slugifyMaterialName(name: string): MaterialSlug {
  const cleaned = (name ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MATERIAL_AVAILABILITY_LIMITS.slugMax);
  if (cleaned.length >= MATERIAL_AVAILABILITY_LIMITS.slugMin) {
    return cleaned;
  }
  return `material-${Date.now().toString().slice(-6)}`;
}

export function parseApplicationsInput(rawText: string): string[] {
  const items = (rawText ?? '')
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•*-]+/, '').trim())
    .filter((line) => line.length >= MATERIAL_AVAILABILITY_LIMITS.applicationItemMin)
    .map((line) => line.slice(0, MATERIAL_AVAILABILITY_LIMITS.applicationItemMax));
  return items.slice(0, MATERIAL_AVAILABILITY_LIMITS.applicationsMax);
}

export function formatApplicationsText(applications: readonly string[]): string {
  return (applications ?? []).join('\n');
}

export function isLegacyDataImageUrl(imageUrl: string): boolean {
  const trimmed = (imageUrl ?? '').trim();
  return trimmed.length > 0 && LEGACY_DATA_IMAGE_REGEX.test(trimmed);
}

export function isValidImagePayloadFormat(imageUrl: string): boolean {
  const trimmed = (imageUrl ?? '').trim();
  return (
    trimmed.length >= MATERIAL_AVAILABILITY_LIMITS.imageUrlMin &&
    trimmed.length <= MATERIAL_AVAILABILITY_LIMITS.imageUrlMax &&
    !trimmed.toLowerCase().startsWith('data:') &&
    IMAGE_URL_REGEX.test(trimmed)
  );
}

export function isRenderableSiteImageUrl(imageUrl: string): boolean {
  return isValidImagePayloadFormat(imageUrl) || isLegacyDataImageUrl(imageUrl);
}

export function buildMaterialEditorSeed(slug: MaterialSlug): MaterialAvailabilityRecord {
  const base = MATERIALS.find((item) => item.slug === slug);
  return {
    materialSlug: slug,
    index: base?.index ?? '04',
    name: base?.name ?? humanizeMaterialSlug(slug),
    availability: slug === 'coconut-husks' ? 'available' : 'by-quotation',
    note: base?.supplyContext ?? 'Available on a commercial quotation basis.',
    shortDescription:
      base?.shortDescription ??
      'Natural Sri Lankan coconut raw material prepared for commercial supply.',
    fullDescription:
      base?.fullDescription ??
      'Collected and prepared from Sri Lankan coconut-growing regions for agricultural and industrial buyers.',
    applications: base?.applications ? [...base.applications] : ['Commercial agricultural and industrial use'],
    imageUrl: base?.image ?? SITE_IMAGES.heroHusks,
    imageAlt: base?.imageAlt ?? `${base?.name ?? 'Coconut raw material'} photograph`,
    published: true,
    updatedAtIso: null,
  };
}

export function getAvailabilityMeta(status: MaterialAvailabilityStatus): AvailabilityOptionMeta {
  return (
    AVAILABILITY_OPTIONS.find((option) => option.value === status) ?? AVAILABILITY_OPTIONS[2]
  );
}

export function sanitizeAvailabilityNote(note: string): string {
  return (note ?? '').trim().slice(0, MATERIAL_AVAILABILITY_LIMITS.noteMax);
}

export function sanitizePublishedMaterialInput(
  input: SaveMaterialAvailabilityInput,
): SaveMaterialAvailabilityInput {
  const normalizedSlug = isValidMaterialSlugFormat(input.materialSlug)
    ? input.materialSlug.trim().toLowerCase()
    : slugifyMaterialName(input.name || input.materialSlug);

  const sanitizedApps = (input.applications ?? [])
    .map((item) => (item ?? '').trim().slice(0, MATERIAL_AVAILABILITY_LIMITS.applicationItemMax))
    .filter((item) => item.length >= MATERIAL_AVAILABILITY_LIMITS.applicationItemMin)
    .slice(0, MATERIAL_AVAILABILITY_LIMITS.applicationsMax);

  const cleanName = (input.name ?? '')
    .trim()
    .slice(0, MATERIAL_AVAILABILITY_LIMITS.nameMax);

  const cleanImageUrl = (input.imageUrl ?? '')
    .trim()
    .slice(0, MATERIAL_AVAILABILITY_LIMITS.imageUrlMax);

  return {
    materialSlug: normalizedSlug,
    index: ((input.index ?? '01').trim() || '01').slice(0, MATERIAL_AVAILABILITY_LIMITS.indexMax),
    name: cleanName || humanizeMaterialSlug(normalizedSlug),
    availability:
      input.availability === 'available' ||
      input.availability === 'seasonal-limited' ||
      input.availability === 'by-quotation'
        ? input.availability
        : 'by-quotation',
    note: sanitizeAvailabilityNote(input.note),
    shortDescription: (input.shortDescription ?? '')
      .trim()
      .slice(0, MATERIAL_AVAILABILITY_LIMITS.shortDescriptionMax),
    fullDescription: (input.fullDescription ?? '')
      .trim()
      .slice(0, MATERIAL_AVAILABILITY_LIMITS.fullDescriptionMax),
    applications:
      sanitizedApps.length > 0
        ? sanitizedApps
        : ['Commercial agricultural and industrial applications'],
    imageUrl: isValidImagePayloadFormat(cleanImageUrl) ? cleanImageUrl : SITE_IMAGES.heroHusks,
    imageAlt: (
      (input.imageAlt ?? '').trim() ||
      `${cleanName || 'Sri Lankan coconut raw material'} photograph`
    ).slice(0, MATERIAL_AVAILABILITY_LIMITS.imageAltMax),
    published: Boolean(input.published),
  };
}

export function validateMaterialCatalogInput(
  input: SaveMaterialAvailabilityInput,
): MaterialCatalogValidationResult {
  const errors: MaterialCatalogValidationErrors = {};

  const name = (input.name ?? '').trim();
  if (name.length < MATERIAL_AVAILABILITY_LIMITS.nameMin) {
    errors.name = 'Material name must be at least 2 characters.';
  } else if (name.length > MATERIAL_AVAILABILITY_LIMITS.nameMax) {
    errors.name = `Material name must be at most ${MATERIAL_AVAILABILITY_LIMITS.nameMax} characters.`;
  }

  const index = (input.index ?? '').trim();
  if (index.length < MATERIAL_AVAILABILITY_LIMITS.indexMin) {
    errors.index = 'Please provide a display index (e.g., 01, 02).';
  } else if (index.length > MATERIAL_AVAILABILITY_LIMITS.indexMax) {
    errors.index = `Index must be at most ${MATERIAL_AVAILABILITY_LIMITS.indexMax} characters.`;
  }

  const shortDescription = (input.shortDescription ?? '').trim();
  if (shortDescription.length < MATERIAL_AVAILABILITY_LIMITS.shortDescriptionMin) {
    errors.shortDescription = 'Please enter a short summary description.';
  } else if (shortDescription.length > MATERIAL_AVAILABILITY_LIMITS.shortDescriptionMax) {
    errors.shortDescription = `Summary must be at most ${MATERIAL_AVAILABILITY_LIMITS.shortDescriptionMax} characters.`;
  }

  const fullDescription = (input.fullDescription ?? '').trim();
  if (fullDescription.length < MATERIAL_AVAILABILITY_LIMITS.fullDescriptionMin) {
    errors.fullDescription = 'Please enter a full product description.';
  } else if (fullDescription.length > MATERIAL_AVAILABILITY_LIMITS.fullDescriptionMax) {
    errors.fullDescription = `Description must be at most ${MATERIAL_AVAILABILITY_LIMITS.fullDescriptionMax} characters.`;
  }

  const validApps = (input.applications ?? [])
    .map((app) => (app ?? '').trim())
    .filter((app) => app.length >= MATERIAL_AVAILABILITY_LIMITS.applicationItemMin);
  if (validApps.length < MATERIAL_AVAILABILITY_LIMITS.applicationsMin) {
    errors.applications = 'Please enter at least one typical application (one per line).';
  }

  const imageUrl = (input.imageUrl ?? '').trim();
  if (!isValidImagePayloadFormat(imageUrl)) {
    errors.imageUrl = 'Please upload an image from your device or enter a valid image path/URL.';
  }

  const imageAlt = (input.imageAlt ?? '').trim();
  if (imageAlt.length < MATERIAL_AVAILABILITY_LIMITS.imageAltMin) {
    errors.imageAlt = 'Please provide brief image alt text for accessibility.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface LiveMaterialView extends MaterialItem {
  publishedRecord: MaterialAvailabilityRecord | null;
}

export function mergePublishedMaterialWithCatalog(
  base: MaterialItem,
  publishedRecord: MaterialAvailabilityRecord | null | undefined,
): LiveMaterialView {
  if (!publishedRecord || !publishedRecord.published) {
    return {
      ...base,
      publishedRecord: null,
    };
  }

  return {
    ...base,
    index: publishedRecord.index || base.index,
    name: publishedRecord.name || base.name,
    shortDescription: publishedRecord.shortDescription || base.shortDescription,
    fullDescription: publishedRecord.fullDescription || base.fullDescription,
    supplyContext: publishedRecord.note || base.supplyContext,
    applications:
      publishedRecord.applications && publishedRecord.applications.length > 0
        ? publishedRecord.applications
        : base.applications,
    image: upgradeLegacyAssetUrl(publishedRecord.imageUrl || base.image),
    imageAlt: publishedRecord.imageAlt || base.imageAlt,
    publishedRecord,
  };
}

export function convertFirestoreRecordToLiveMaterial(
  record: MaterialAvailabilityRecord,
  fallbackBase?: MaterialItem,
): LiveMaterialView {
  if (fallbackBase) {
    return mergePublishedMaterialWithCatalog(fallbackBase, record);
  }
  return {
    slug: record.materialSlug,
    index: record.index || '01',
    name: record.name || humanizeMaterialSlug(record.materialSlug),
    shortDescription: record.shortDescription,
    fullDescription: record.fullDescription,
    supplyContext: record.note,
    applications:
      record.applications && record.applications.length > 0
        ? record.applications
        : ['Commercial agricultural and industrial applications'],
    image: upgradeLegacyAssetUrl(record.imageUrl || SITE_IMAGES.heroHusks),
    imageAlt: record.imageAlt || `${record.name} photograph`,
    imageObjectPosition: 'center center',
    publishedRecord: record.published ? record : null,
  };
}

/**
 * Resolves the live public catalog from Firestore:
 * - When Firestore has published material documents, returns the published Firestore collection
 *   (including admin-added materials, uploaded images, edited text, and reflecting admin deletions).
 * - Before any material documents are published in Firestore, gracefully falls back to the initial
 *   Sanduwara Lanka catalog so the website is never empty on initial load.
 */
export function resolveLiveCatalogMaterials(
  publishedMap: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>,
  baseCatalog: readonly MaterialItem[] = MATERIALS,
): LiveMaterialView[] {
  const publishedRecords = Object.values(publishedMap).filter(
    (rec): rec is MaterialAvailabilityRecord => Boolean(rec && rec.published),
  );

  if (publishedRecords.length === 0) {
    return baseCatalog.map((item) => ({
      ...item,
      publishedRecord: null,
    }));
  }

  const baseBySlug = new Map<string, MaterialItem>(baseCatalog.map((m) => [m.slug, m]));
  return publishedRecords
    .map((record) => convertFirestoreRecordToLiveMaterial(record, baseBySlug.get(record.materialSlug)))
    .sort((a, b) => a.index.localeCompare(b.index) || a.name.localeCompare(b.name));
}

export function isKnownMaterialSlug(value: string): boolean {
  return isValidMaterialSlugFormat(value);
}

export function isValidSupplyUpdateScope(value: string): value is SupplyUpdateScope {
  return value === 'all' || isValidMaterialSlugFormat(value);
}

export function sanitizeSupplyUpdateInput(input: SupplyUpdateInput): SupplyUpdateInput {
  const rawImg = (input.imageUrl ?? '').trim().slice(0, SUPPLY_UPDATE_LIMITS.imageUrlMax);
  const validImg = rawImg.length > 0 && isValidImagePayloadFormat(rawImg) ? rawImg : '';
  return {
    title: (input.title ?? '').trim().slice(0, SUPPLY_UPDATE_LIMITS.titleMax),
    summary: (input.summary ?? '').trim().slice(0, SUPPLY_UPDATE_LIMITS.summaryMax),
    materialSlug: isValidSupplyUpdateScope(input.materialSlug)
      ? input.materialSlug.trim().toLowerCase()
      : 'all',
    imageUrl: validImg,
    imageAlt: validImg
      ? ((input.imageAlt ?? '').trim() || (input.title ?? '').trim() || 'Supply update image').slice(
          0,
          SUPPLY_UPDATE_LIMITS.imageAltMax,
        )
      : '',
    published: Boolean(input.published),
  };
}

export function validateSupplyUpdateInput(
  input: SupplyUpdateInput,
): SupplyUpdateValidationResult {
  const errors: SupplyUpdateValidationErrors = {};
  const title = (input.title ?? '').trim();
  const summary = (input.summary ?? '').trim();

  if (title.length < SUPPLY_UPDATE_LIMITS.titleMin) {
    errors.title = `Title must be at least ${SUPPLY_UPDATE_LIMITS.titleMin} characters.`;
  } else if (title.length > SUPPLY_UPDATE_LIMITS.titleMax) {
    errors.title = `Title must be at most ${SUPPLY_UPDATE_LIMITS.titleMax} characters.`;
  }

  if (summary.length < SUPPLY_UPDATE_LIMITS.summaryMin) {
    errors.summary = `Summary must be at least ${SUPPLY_UPDATE_LIMITS.summaryMin} characters.`;
  } else if (summary.length > SUPPLY_UPDATE_LIMITS.summaryMax) {
    errors.summary = `Summary must be at most ${SUPPLY_UPDATE_LIMITS.summaryMax} characters.`;
  }

  if (!isValidSupplyUpdateScope(input.materialSlug)) {
    errors.materialSlug = 'Please choose a valid material scope.';
  }

  const rawImg = (input.imageUrl ?? '').trim();
  if (rawImg.length > 0 && !isValidImagePayloadFormat(rawImg)) {
    errors.imageUrl =
      'Images must be uploaded to Cloudflare R2 (HTTPS R2 or /api/r2/images/ URL). Raw data URLs cannot be saved in Firestore.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateSupplyUpdateId(now: Date = new Date()): string {
  const year = now.getUTCFullYear().toString().slice(-2);
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const hours = String(now.getUTCHours()).padStart(2, '0');
  const mins = String(now.getUTCMinutes()).padStart(2, '0');
  const secs = String(now.getUTCSeconds()).padStart(2, '0');
  const ms = String(now.getUTCMilliseconds()).padStart(3, '0');
  return `UPD-${year}${month}${day}-${hours}${mins}${secs}${ms}`;
}

export function formatSupplyScopeLabel(
  scope: SupplyUpdateScope,
  customCatalog: readonly MaterialItem[] = MATERIALS,
): string {
  if (scope === 'all') {
    return 'All Coconut Materials';
  }
  return (
    customCatalog.find((item) => item.slug === scope)?.name ??
    MATERIALS.find((item) => item.slug === scope)?.name ??
    humanizeMaterialSlug(scope)
  );
}

export function isValidSiteImageSlotId(value: string): value is SiteImageSlotId {
  return SITE_IMAGE_SLOTS.some((slot) => slot.slotId === value);
}

export function splitPipeParts(rawText: string, fallbacks: readonly string[]): string[] {
  const parts = (rawText ?? '')
    .split('|')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  if (parts.length === 0) {
    return [...fallbacks];
  }
  return fallbacks.map((fallback, idx) => parts[idx] ?? fallback);
}

export function splitPipeList(rawText: string, fallbacks: readonly string[]): string[] {
  const parts = (rawText ?? '')
    .split('|')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  return parts.length > 0 ? parts : [...fallbacks];
}

export function sanitizeSiteSectionImageInput(
  input: SaveSiteSectionImageInput,
): Omit<SiteSectionImageRecord, 'updatedAtIso'> {
  const slotDef =
    SITE_IMAGE_SLOTS.find((slot) => slot.slotId === input.slotId) ?? SITE_IMAGE_SLOTS[0];
  const rawImg = (input.imageUrl ?? '')
    .trim()
    .slice(0, MATERIAL_AVAILABILITY_LIMITS.imageUrlMax);
  const validImg =
    slotDef.allowOptionalImage && rawImg === ''
      ? ''
      : isValidImagePayloadFormat(rawImg)
        ? rawImg
        : slotDef.defaultUrl;
  const rawAlt = (input.imageAlt ?? '').trim().slice(0, MATERIAL_AVAILABILITY_LIMITS.imageAltMax);

  const kicker = (input.kicker ?? slotDef.defaultKicker)
    .trim()
    .slice(0, SITE_SECTION_TEXT_LIMITS.kickerMax);
  const title = (input.title ?? slotDef.defaultTitle)
    .trim()
    .slice(0, SITE_SECTION_TEXT_LIMITS.titleMax);
  const subtitle = (input.subtitle ?? slotDef.defaultSubtitle)
    .trim()
    .slice(0, SITE_SECTION_TEXT_LIMITS.subtitleMax);
  const ctaLabel = (input.ctaLabel ?? slotDef.defaultCtaLabel)
    .trim()
    .slice(0, SITE_SECTION_TEXT_LIMITS.ctaLabelMax);
  const badgeText = (input.badgeText ?? slotDef.defaultBadgeText)
    .trim()
    .slice(0, SITE_SECTION_TEXT_LIMITS.badgeTextMax);

  return {
    slotId: slotDef.slotId,
    page: slotDef.page,
    sectionLabel:
      (input.sectionLabel ?? slotDef.sectionLabel).trim().slice(0, 140) || slotDef.sectionLabel,
    imageUrl: validImg,
    imageAlt:
      validImg === ''
        ? ''
        : rawAlt.length >= MATERIAL_AVAILABILITY_LIMITS.imageAltMin
          ? rawAlt
          : slotDef.defaultAlt || `${title || slotDef.sectionLabel} background image`,
    kicker: kicker || slotDef.defaultKicker,
    title: title || slotDef.defaultTitle,
    subtitle: subtitle || slotDef.defaultSubtitle,
    ctaLabel: ctaLabel || slotDef.defaultCtaLabel,
    badgeText: badgeText || slotDef.defaultBadgeText,
  };
}

export function resolveLiveSiteImages(
  firestoreMap: Partial<Record<SiteImageSlotId, SiteSectionImageRecord>>,
): Record<SiteImageSlotId, ResolvedSiteSectionImage> {
  const result = {} as Record<SiteImageSlotId, ResolvedSiteSectionImage>;
  for (const slot of SITE_IMAGE_SLOTS) {
    const saved = firestoreMap[slot.slotId];
    const hasValidSavedImage = Boolean(saved && isRenderableSiteImageUrl(saved.imageUrl));
    const isSavedOptionalEmpty = Boolean(
      saved && slot.allowOptionalImage && saved.imageUrl === '',
    );
    if (saved && (hasValidSavedImage || isSavedOptionalEmpty)) {
      result[slot.slotId] = {
        ...slot,
        imageUrl: hasValidSavedImage ? upgradeLegacyAssetUrl(saved.imageUrl) : '',
        imageAlt: saved.imageAlt || slot.defaultAlt,
        kicker: saved.kicker || slot.defaultKicker,
        title: saved.title || slot.defaultTitle,
        subtitle: saved.subtitle || slot.defaultSubtitle,
        ctaLabel: saved.ctaLabel || slot.defaultCtaLabel,
        badgeText: saved.badgeText || slot.defaultBadgeText,
        isCustomized: true,
        updatedAtIso: saved.updatedAtIso,
      };
    } else {
      result[slot.slotId] = {
        ...slot,
        imageUrl: slot.defaultUrl,
        imageAlt: slot.defaultAlt,
        kicker: slot.defaultKicker,
        title: slot.defaultTitle,
        subtitle: slot.defaultSubtitle,
        ctaLabel: slot.defaultCtaLabel,
        badgeText: slot.defaultBadgeText,
        isCustomized: false,
        updatedAtIso: null,
      };
    }
  }
  return result;
}

export interface PreparedR2ImageBlob {
  blob: Blob;
  contentType: 'image/jpeg' | 'image/png' | 'image/webp';
}

const R2_MAX_RAW_PASSTHROUGH_BYTES = 8 * 1024 * 1024;
const R2_MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

function drawSteppedDownscale(
  source: HTMLImageElement,
  targetWidth: number,
  targetHeight: number,
  opaqueBackground: boolean,
): HTMLCanvasElement {
  let currentWidth = source.naturalWidth || source.width || targetWidth;
  let currentHeight = source.naturalHeight || source.height || targetHeight;

  let currentCanvas = document.createElement('canvas');
  currentCanvas.width = currentWidth;
  currentCanvas.height = currentHeight;
  const initialCtx = currentCanvas.getContext('2d');
  if (!initialCtx) {
    throw new Error('Browser canvas image processor is unavailable.');
  }
  initialCtx.imageSmoothingEnabled = true;
  initialCtx.imageSmoothingQuality = 'high';
  if (opaqueBackground) {
    initialCtx.fillStyle = '#FFFFFF';
    initialCtx.fillRect(0, 0, currentWidth, currentHeight);
  }
  initialCtx.drawImage(source, 0, 0, currentWidth, currentHeight);

  // Progressive 2x halving avoids single-pass canvas downscale blur on high-res photos
  while (currentWidth > targetWidth * 2 || currentHeight > targetHeight * 2) {
    const nextWidth = Math.max(targetWidth, Math.round(currentWidth * 0.5));
    const nextHeight = Math.max(targetHeight, Math.round(currentHeight * 0.5));
    const stepCanvas = document.createElement('canvas');
    stepCanvas.width = nextWidth;
    stepCanvas.height = nextHeight;
    const stepCtx = stepCanvas.getContext('2d');
    if (!stepCtx) {
      break;
    }
    stepCtx.imageSmoothingEnabled = true;
    stepCtx.imageSmoothingQuality = 'high';
    stepCtx.drawImage(currentCanvas, 0, 0, nextWidth, nextHeight);
    currentCanvas = stepCanvas;
    currentWidth = nextWidth;
    currentHeight = nextHeight;
  }

  if (currentWidth === targetWidth && currentHeight === targetHeight) {
    return currentCanvas;
  }

  const finalCanvas = document.createElement('canvas');
  finalCanvas.width = targetWidth;
  finalCanvas.height = targetHeight;
  const finalCtx = finalCanvas.getContext('2d');
  if (!finalCtx) {
    throw new Error('Browser canvas image processor is unavailable.');
  }
  finalCtx.imageSmoothingEnabled = true;
  finalCtx.imageSmoothingQuality = 'high';
  finalCtx.drawImage(currentCanvas, 0, 0, targetWidth, targetHeight);
  return finalCanvas;
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: 'image/webp' | 'image/jpeg' | 'image/png',
  quality?: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

export function dataUrlToImageBlob(dataUrl: string): PreparedR2ImageBlob {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([a-zA-Z0-9+/=]+)$/i.exec(
    (dataUrl ?? '').trim(),
  );
  if (!match) {
    throw new Error('Invalid legacy image data URL.');
  }
  const rawMime = match[1].toLowerCase();
  const contentType: 'image/jpeg' | 'image/png' | 'image/webp' =
    rawMime === 'image/png'
      ? 'image/png'
      : rawMime === 'image/webp'
        ? 'image/webp'
        : 'image/jpeg';

  const binaryStr = atob(match[2]);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return {
    blob: new Blob([bytes], {type: contentType}),
    contentType,
  };
}

/**
 * Prepares an image selected from the administrator's device for Cloudflare R2 upload.
 * Keeps crisp full resolution for files <= 8 MB and <= 2560px; otherwise optimizes to WebP/JPEG Blob.
 */
export async function prepareImageBlobForR2Upload(
  file: File,
  maxDimension = 2400,
): Promise<PreparedR2ImageBlob> {
  const mimeLower = file.type.toLowerCase();
  if (!mimeLower.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPEG, PNG, or WebP).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const imgElement = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not decode the selected image file.'));
      img.src = objectUrl;
    });

    const naturalWidth = imgElement.naturalWidth || imgElement.width || 1280;
    const naturalHeight = imgElement.naturalHeight || imgElement.height || 960;

    if (
      ALLOWED_UPLOAD_MIME_TYPES.has(mimeLower) &&
      file.size <= R2_MAX_RAW_PASSTHROUGH_BYTES &&
      Math.max(naturalWidth, naturalHeight) <= 2560
    ) {
      const normalizedMime: 'image/jpeg' | 'image/png' | 'image/webp' =
        mimeLower === 'image/png'
          ? 'image/png'
          : mimeLower === 'image/webp'
            ? 'image/webp'
            : 'image/jpeg';
      return {blob: file, contentType: normalizedMime};
    }

    const isPng = mimeLower === 'image/png';
    let targetWidth = naturalWidth;
    let targetHeight = naturalHeight;
    if (targetWidth > maxDimension || targetHeight > maxDimension) {
      if (targetWidth >= targetHeight) {
        targetHeight = Math.max(1, Math.round((targetHeight * maxDimension) / targetWidth));
        targetWidth = maxDimension;
      } else {
        targetWidth = Math.max(1, Math.round((targetWidth * maxDimension) / targetHeight));
        targetHeight = maxDimension;
      }
    }

    const canvas = drawSteppedDownscale(imgElement, targetWidth, targetHeight, !isPng);
    const webpBlob = await canvasToBlobAsync(canvas, 'image/webp', 0.92);
    if (webpBlob && webpBlob.size <= R2_MAX_UPLOAD_BYTES) {
      return {blob: webpBlob, contentType: 'image/webp'};
    }

    const jpegBlob = await canvasToBlobAsync(
      isPng ? drawSteppedDownscale(imgElement, targetWidth, targetHeight, true) : canvas,
      'image/jpeg',
      0.9,
    );
    if (jpegBlob && jpegBlob.size <= R2_MAX_UPLOAD_BYTES) {
      return {blob: jpegBlob, contentType: 'image/jpeg'};
    }

    throw new Error('Selected image exceeds the 10 MB Cloudflare R2 upload limit.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function computeInquiryMetrics(records: readonly PersistedInquiryRecord[]): InquiryMetrics {
  const byMaterial: Record<string, number> = {
    'coconut-husks': 0,
    'coconut-coir-fibre': 0,
    'coconut-husk-chips': 0,
  };

  let newCount = 0;
  let reviewedCount = 0;
  let quotedCount = 0;
  let closedCount = 0;

  for (const record of records) {
    switch (record.status) {
      case 'new':
        newCount += 1;
        break;
      case 'reviewed':
        reviewedCount += 1;
        break;
      case 'quoted':
        quotedCount += 1;
        break;
      case 'closed':
        closedCount += 1;
        break;
    }

    for (const slug of record.materials) {
      byMaterial[slug] = (byMaterial[slug] ?? 0) + 1;
    }
  }

  return {
    total: records.length,
    newCount,
    reviewedCount,
    quotedCount,
    closedCount,
    byMaterial,
  };
}

export function filterInquiries(
  records: readonly PersistedInquiryRecord[],
  criteria: InquiryFilterCriteria,
): PersistedInquiryRecord[] {
  const queryText = criteria.search.trim().toLowerCase();

  return records.filter((record) => {
    if (criteria.status !== 'all' && record.status !== criteria.status) {
      return false;
    }

    if (criteria.material !== 'all' && !record.materials.includes(criteria.material)) {
      return false;
    }

    if (!queryText) {
      return true;
    }

    const materialText = formatMaterialLabels(record.materials).toLowerCase();
    const haystack = [
      record.reference,
      record.fullName,
      record.companyName,
      record.email,
      record.phone,
      record.quantityNotes,
      record.message,
      materialText,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(queryText);
  });
}

function escapeCsvCell(rawValue: string): string {
  const trimmed = rawValue ?? '';
  const neutralized = /^[=+\-@]/.test(trimmed) ? `'${trimmed}` : trimmed;
  if (/[",\r\n]/.test(neutralized)) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export function exportInquiriesToCsv(records: readonly PersistedInquiryRecord[]): string {
  const headers = [
    'Reference',
    'Status',
    'Submitted At (UTC)',
    'Full Name',
    'Company',
    'Email',
    'Phone',
    'Materials',
    'Quantity Notes',
    'Inquiry Details',
  ];

  const rows = records.map((record) => [
    record.reference,
    record.status,
    record.createdAtIso,
    record.fullName,
    record.companyName,
    record.email,
    record.phone,
    formatMaterialLabels(record.materials),
    record.quantityNotes,
    record.message,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(','))
    .join('\r\n');
}

export function buildAdminReplyWhatsAppUrl(record: PersistedInquiryRecord): string {
  const materials = formatMaterialLabels(record.materials);
  const greeting = record.fullName.trim() ? `Hello ${record.fullName.trim()},` : 'Hello,';
  const body = [
    greeting,
    `Thank you for contacting ${BUSINESS_INFO.brandName} regarding ${materials} (Ref: ${record.reference}).`,
    'We have reviewed your quotation inquiry and would like to discuss availability, pricing, and supply arrangements.',
  ].join('\n\n');

  const buyerDigits = record.phone.replace(/\D/g, '');
  const targetPhone = buyerDigits.length >= 7 ? buyerDigits : BUSINESS_INFO.whatsappE164;
  return buildWhatsAppUrl(targetPhone, body);
}

export function buildAdminReplyMailtoUrl(record: PersistedInquiryRecord): string {
  const materials = formatMaterialLabels(record.materials);
  const subject = `Quotation Response (${record.reference}) — ${materials} | ${BUSINESS_INFO.brandName}`;
  const greeting = record.fullName.trim() ? `Dear ${record.fullName.trim()},` : 'Hello,';
  const body = [
    greeting,
    '',
    `Thank you for your commercial inquiry (${record.reference}) regarding ${materials}.`,
    'We have reviewed your requirements and are pleased to follow up with current seasonal availability, quotation terms, and supply options.',
    '',
    'Best regards,',
    BUSINESS_INFO.brandName,
    `Contact: ${BUSINESS_INFO.phoneDisplay}`,
    `WhatsApp: ${BUSINESS_INFO.whatsappDisplay}`,
    `Email: ${BUSINESS_INFO.email}`,
  ].join('\n');

  return `mailto:${encodeURIComponent(record.email.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
