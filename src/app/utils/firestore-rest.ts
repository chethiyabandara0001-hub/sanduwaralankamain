import firebaseConfig from '../../../firebase-applet-config.json';
import {MaterialSlug, SITE_IMAGE_SLOTS, SiteImageSlotId} from '../data/catalog';
import {
  buildMaterialEditorSeed,
  isKnownMaterialSlug,
  isValidSiteImageSlotId,
  isValidSupplyUpdateScope,
  MaterialAvailabilityRecord,
  MaterialAvailabilityStatus,
  sanitizeAvailabilityNote,
  SiteSectionImageRecord,
  SupplyUpdateRecord,
  SupplyUpdateScope,
  upgradeLegacyAssetUrl,
} from './admin';

export interface StorefrontSnapshot {
  siteImages: Partial<Record<SiteImageSlotId, SiteSectionImageRecord>>;
  publishedMaterials: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>>;
  publishedUpdates: SupplyUpdateRecord[];
  fetchedAtMs: number;
}

interface FirestoreRestValue {
  stringValue?: string;
  booleanValue?: boolean;
  timestampValue?: string;
  integerValue?: string;
  doubleValue?: number;
  arrayValue?: {
    values?: FirestoreRestValue[];
  };
}

interface FirestoreRestDocument {
  name?: string;
  fields?: Record<string, FirestoreRestValue>;
}

interface FirestoreRestRunQueryRow {
  document?: FirestoreRestDocument;
}

const FIRESTORE_RUN_QUERY_URL = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
  firebaseConfig.projectId,
)}/databases/${encodeURIComponent(
  firebaseConfig.firestoreDatabaseId,
)}/documents:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`;

const SERVER_CACHE_TTL_MS = 15 * 60_000;
const QUOTA_ERROR_BACKOFF_MS = 5 * 60_000;
const TRANSIENT_ERROR_BACKOFF_MS = 30_000;

interface ServerStorefrontCacheState {
  snapshot: StorefrontSnapshot | null;
  expiresAtMs: number;
  backoffUntilMs: number;
  inflight: Promise<StorefrontSnapshot> | null;
}

const GLOBAL_CACHE_SYMBOL = Symbol.for('sanduwara.storefront.rest.cache.v2');

function getGlobalCacheState(): ServerStorefrontCacheState {
  const host = globalThis as Record<symbol, ServerStorefrontCacheState | undefined>;
  let state = host[GLOBAL_CACHE_SYMBOL];
  if (!state) {
    state = {
      snapshot: null,
      expiresAtMs: 0,
      backoffUntilMs: 0,
      inflight: null,
    };
    host[GLOBAL_CACHE_SYMBOL] = state;
  }
  return state;
}

function readStringField(
  fields: Record<string, FirestoreRestValue> | undefined,
  key: string,
): string {
  return String(fields?.[key]?.stringValue ?? '');
}

function readBoolField(
  fields: Record<string, FirestoreRestValue> | undefined,
  key: string,
): boolean {
  return fields?.[key]?.booleanValue === true;
}

function readTimestampField(
  fields: Record<string, FirestoreRestValue> | undefined,
  key: string,
): string | null {
  const val = fields?.[key]?.timestampValue;
  return typeof val === 'string' && val.length > 0 ? val : null;
}

function readStringArrayField(
  fields: Record<string, FirestoreRestValue> | undefined,
  key: string,
): string[] {
  const values = fields?.[key]?.arrayValue?.values;
  if (!Array.isArray(values)) {
    return [];
  }
  return values.map((entry) => String(entry?.stringValue ?? '').trim()).filter(Boolean);
}

function extractDocId(docName: string | undefined): string {
  if (!docName) {
    return '';
  }
  const slashIdx = docName.lastIndexOf('/');
  return slashIdx >= 0 ? docName.slice(slashIdx + 1) : docName;
}

function parseRestSiteImageDoc(doc: FirestoreRestDocument): SiteSectionImageRecord | null {
  const id = extractDocId(doc.name);
  if (!isValidSiteImageSlotId(id)) {
    return null;
  }
  const fields = doc.fields;
  const slotDef = SITE_IMAGE_SLOTS.find((slot) => slot.slotId === id) ?? SITE_IMAGE_SLOTS[0];
  return {
    slotId: id,
    page: slotDef.page,
    sectionLabel: readStringField(fields, 'sectionLabel').trim() || slotDef.sectionLabel,
    imageUrl: upgradeLegacyAssetUrl(
      readStringField(fields, 'imageUrl').trim() || slotDef.defaultUrl,
    ),
    imageAlt: readStringField(fields, 'imageAlt').trim() || slotDef.defaultAlt,
    kicker: readStringField(fields, 'kicker').trim() || slotDef.defaultKicker,
    title: readStringField(fields, 'title').trim() || slotDef.defaultTitle,
    subtitle: readStringField(fields, 'subtitle').trim() || slotDef.defaultSubtitle,
    ctaLabel: readStringField(fields, 'ctaLabel').trim() || slotDef.defaultCtaLabel,
    badgeText: readStringField(fields, 'badgeText').trim() || slotDef.defaultBadgeText,
    updatedAtIso: readTimestampField(fields, 'updatedAt'),
  };
}

function parseRestMaterialDoc(doc: FirestoreRestDocument): MaterialAvailabilityRecord | null {
  const id = extractDocId(doc.name);
  if (!isKnownMaterialSlug(id)) {
    return null;
  }
  const fields = doc.fields;
  const seed = buildMaterialEditorSeed(id);
  const availabilityRaw = readStringField(fields, 'availability');
  const availability: MaterialAvailabilityStatus =
    availabilityRaw === 'available' ||
    availabilityRaw === 'seasonal-limited' ||
    availabilityRaw === 'by-quotation'
      ? availabilityRaw
      : seed.availability;
  const rawApplications = readStringArrayField(fields, 'applications');

  return {
    materialSlug: id,
    index: readStringField(fields, 'index').trim() || seed.index,
    name: readStringField(fields, 'name').trim() || seed.name,
    availability,
    note: sanitizeAvailabilityNote(readStringField(fields, 'note') || seed.note),
    shortDescription: readStringField(fields, 'shortDescription').trim() || seed.shortDescription,
    fullDescription: readStringField(fields, 'fullDescription').trim() || seed.fullDescription,
    applications: rawApplications.length > 0 ? rawApplications : seed.applications,
    imageUrl: upgradeLegacyAssetUrl(readStringField(fields, 'imageUrl').trim() || seed.imageUrl),
    imageAlt: readStringField(fields, 'imageAlt').trim() || seed.imageAlt,
    published: readBoolField(fields, 'published'),
    updatedAtIso: readTimestampField(fields, 'updatedAt'),
  };
}

function parseRestSupplyUpdateDoc(doc: FirestoreRestDocument): SupplyUpdateRecord {
  const id = extractDocId(doc.name);
  const fields = doc.fields;
  const scopeRaw = readStringField(fields, 'materialSlug') || 'all';
  const materialSlug: SupplyUpdateScope = isValidSupplyUpdateScope(scopeRaw) ? scopeRaw : 'all';
  const fallbackIso = new Date().toISOString();
  const createdAtIso = readTimestampField(fields, 'createdAt') ?? fallbackIso;
  const updatedAtIso = readTimestampField(fields, 'updatedAt') ?? createdAtIso;

  return {
    id,
    title: readStringField(fields, 'title'),
    summary: readStringField(fields, 'summary'),
    materialSlug,
    imageUrl: upgradeLegacyAssetUrl(readStringField(fields, 'imageUrl')),
    imageAlt: readStringField(fields, 'imageAlt'),
    published: readBoolField(fields, 'published'),
    createdAtIso,
    updatedAtIso,
  };
}

async function runPublicFirestoreQuery(
  collectionId: 'siteImages' | 'materialAvailability' | 'supplyUpdates',
  onlyPublished: boolean,
  limitCount: number,
  timeoutMs = 3500,
): Promise<FirestoreRestDocument[]> {
  const structuredQuery: Record<string, unknown> = {
    from: [{collectionId}],
    limit: limitCount,
  };
  if (onlyPublished) {
    structuredQuery['where'] = {
      fieldFilter: {
        field: {fieldPath: 'published'},
        op: 'EQUAL',
        value: {booleanValue: true},
      },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(FIRESTORE_RUN_QUERY_URL, {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({structuredQuery}),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Firestore REST ${collectionId} returned HTTP ${response.status}`);
    }
    const rows = (await response.json()) as FirestoreRestRunQueryRow[];
    if (!Array.isArray(rows)) {
      return [];
    }
    return rows
      .map((row) => row.document)
      .filter((doc): doc is FirestoreRestDocument => Boolean(doc?.name));
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchStorefrontSnapshotFromFirestoreRest(
  timeoutMs = 3500,
): Promise<StorefrontSnapshot> {
  const [siteDocs, materialDocs, updateDocs] = await Promise.all([
    runPublicFirestoreQuery('siteImages', false, 40, timeoutMs),
    runPublicFirestoreQuery('materialAvailability', true, 30, timeoutMs),
    runPublicFirestoreQuery('supplyUpdates', true, 25, timeoutMs),
  ]);

  const siteImages: Partial<Record<SiteImageSlotId, SiteSectionImageRecord>> = {};
  for (const doc of siteDocs) {
    const parsed = parseRestSiteImageDoc(doc);
    if (parsed) {
      siteImages[parsed.slotId] = parsed;
    }
  }

  const publishedMaterials: Partial<Record<MaterialSlug, MaterialAvailabilityRecord>> = {};
  for (const doc of materialDocs) {
    const parsed = parseRestMaterialDoc(doc);
    if (parsed && parsed.published) {
      publishedMaterials[parsed.materialSlug] = parsed;
    }
  }

  const publishedUpdates = updateDocs
    .map((doc) => parseRestSupplyUpdateDoc(doc))
    .filter((item) => item.published)
    .sort((a, b) => b.updatedAtIso.localeCompare(a.updatedAtIso));

  return {
    siteImages,
    publishedMaterials,
    publishedUpdates,
    fetchedAtMs: Date.now(),
  };
}

function recordFetchFailureBackoff(state: ServerStorefrontCacheState, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  const isQuotaError = message.includes('429') || message.includes('RESOURCE_EXHAUSTED');
  state.backoffUntilMs = Date.now() + (isQuotaError ? QUOTA_ERROR_BACKOFF_MS : TRANSIENT_ERROR_BACKOFF_MS);
}

export async function getCachedServerStorefrontSnapshot(): Promise<StorefrontSnapshot | null> {
  const state = getGlobalCacheState();
  const now = Date.now();
  if (state.snapshot && now < state.expiresAtMs) {
    return state.snapshot;
  }
  if (now < state.backoffUntilMs) {
    return state.snapshot;
  }

  if (!state.inflight) {
    state.inflight = fetchStorefrontSnapshotFromFirestoreRest(3500)
      .then((fresh) => {
        state.snapshot = fresh;
        state.expiresAtMs = Date.now() + SERVER_CACHE_TTL_MS;
        state.backoffUntilMs = 0;
        return fresh;
      })
      .catch((error) => {
        recordFetchFailureBackoff(state, error);
        throw error;
      })
      .finally(() => {
        state.inflight = null;
      });
  }

  try {
    return await state.inflight;
  } catch {
    return state.snapshot;
  }
}

export async function refreshServerStorefrontSnapshotCache(): Promise<StorefrontSnapshot | null> {
  const state = getGlobalCacheState();
  state.expiresAtMs = 0;
  state.backoffUntilMs = 0;
  try {
    const fresh = await fetchStorefrontSnapshotFromFirestoreRest(4500);
    state.snapshot = fresh;
    state.expiresAtMs = Date.now() + SERVER_CACHE_TTL_MS;
    state.backoffUntilMs = 0;
    return fresh;
  } catch (error) {
    recordFetchFailureBackoff(state, error);
    return state.snapshot;
  }
}

export function warmServerStorefrontSnapshotCache(): void {
  void getCachedServerStorefrontSnapshot().catch(() => undefined);
}
