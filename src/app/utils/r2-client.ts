import {createHash, createHmac, randomBytes} from 'node:crypto';
import firebaseConfig from '../../../firebase-applet-config.json';

export type R2UploadCategory = 'materials' | 'updates' | 'sections';

export interface R2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export interface R2Status {
  configured: boolean;
  publicBaseUrlConfigured: boolean;
}

export interface DetectedImageType {
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
  ext: 'jpg' | 'png' | 'webp';
}

export interface R2UploadedObject {
  key: string;
  url: string;
  contentType: string;
  sizeBytes: number;
}

export interface R2FetchedObject {
  body: Buffer;
  contentType: string;
  etag?: string;
}

export const R2_MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB max upload size
export const R2_MIN_IMAGE_BYTES = 32;

const ALLOWED_CATEGORIES = new Set<R2UploadCategory>(['materials', 'updates', 'sections']);
const SAFE_OBJECT_KEY_REGEX =
  /^(materials|updates|sections)\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;
const BOOTSTRAP_ADMIN_EMAIL = 'chethiyabandara0001@gmail.com';

export function readR2Config(env: NodeJS.ProcessEnv = process.env): R2Config | null {
  const accountId = (env['R2_ACCOUNT_ID'] ?? '').trim();
  const accessKeyId = (env['R2_ACCESS_KEY_ID'] ?? '').trim();
  const secretAccessKey = (env['R2_SECRET_ACCESS_KEY'] ?? '').trim();
  const bucketName = (env['R2_BUCKET_NAME'] ?? '').trim();
  const rawPublicBase = (env['R2_PUBLIC_BASE_URL'] ?? '').trim().replace(/\/+$/, '');

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return null;
  }

  // Validate publicBaseUrl if provided (must be HTTPS URL with no whitespace)
  let publicBaseUrl = '';
  if (rawPublicBase) {
    try {
      const parsed = new URL(rawPublicBase);
      if (parsed.protocol === 'https:') {
        publicBaseUrl = parsed.toString().replace(/\/+$/, '');
      }
    } catch {
      publicBaseUrl = '';
    }
  }

  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl,
  };
}

export function getR2Status(env: NodeJS.ProcessEnv = process.env): R2Status {
  const cfg = readR2Config(env);
  return {
    configured: Boolean(cfg),
    publicBaseUrlConfigured: Boolean(cfg?.publicBaseUrl),
  };
}

export function isValidR2Category(value: string): value is R2UploadCategory {
  return ALLOWED_CATEGORIES.has(value as R2UploadCategory);
}

export function sanitizeR2ItemSlug(raw: string): string {
  const cleaned = (raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned.length >= 2 ? cleaned : 'image';
}

export function isValidR2ObjectKey(key: string): boolean {
  return typeof key === 'string' && key.length <= 256 && SAFE_OBJECT_KEY_REGEX.test(key);
}

/**
 * Extracts an R2 object key from either a local proxy URL (/api/r2/images/...)
 * or an R2 public base URL (https://.../<folder>/<filename>), or returns null if not ours.
 */
export function extractOwnedR2ObjectKey(urlOrPath: string, publicBaseUrl = ''): string | null {
  const trimmed = (urlOrPath ?? '').trim();
  const proxyPrefix = '/api/r2/images/';
  if (trimmed.startsWith(proxyPrefix)) {
    const candidate = trimmed.slice(proxyPrefix.length);
    return isValidR2ObjectKey(candidate) ? candidate : null;
  }
  const cleanPublic = publicBaseUrl.trim().replace(/\/+$/, '');
  if (cleanPublic && trimmed.startsWith(`${cleanPublic}/`)) {
    const candidate = trimmed.slice(cleanPublic.length + 1);
    return isValidR2ObjectKey(candidate) ? candidate : null;
  }
  return null;
}

/**
 * Inspects file magic bytes to validate genuine image binaries (JPEG, PNG, WebP)
 * and prevent spoofed MIME types or SVG/HTML script uploads.
 */
export function detectImageFormatFromBytes(bytes: Uint8Array): DetectedImageType | null {
  if (!bytes || bytes.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return {mime: 'image/jpeg', ext: 'jpg'};
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return {mime: 'image/png', ext: 'png'};
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return {mime: 'image/webp', ext: 'webp'};
  }

  return null;
}

export function buildR2ObjectKey(
  category: R2UploadCategory,
  itemSlug: string,
  ext: 'jpg' | 'png' | 'webp',
  nowMs: number = Date.now(),
  nonceHex: string = randomBytes(4).toString('hex'),
): string {
  const safeSlug = sanitizeR2ItemSlug(itemSlug);
  const safeNonce = nonceHex.replace(/[^a-fA-F0-9]/g, '').slice(0, 12) || '0000';
  return `${category}/${safeSlug}-${nowMs}-${safeNonce}.${ext}`;
}

export function resolvePublicUrlForR2Key(key: string, config: R2Config): string {
  if (config.publicBaseUrl) {
    return `${config.publicBaseUrl}/${key}`;
  }
  return `/api/r2/images/${key}`;
}

function sha256Hex(data: Buffer | string): string {
  return createHash('sha256').update(data).digest('hex');
}

function hmacSha256(key: Buffer | string, data: string): Buffer {
  return createHmac('sha256', key).update(data).digest();
}

function encodeS3PathSegment(segment: string): string {
  return encodeURIComponent(segment).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

function formatAmzDate(date: Date): {amzDate: string; dateStamp: string} {
  const iso = date.toISOString(); // YYYY-MM-DDTHH:mm:ss.sssZ
  const dateStamp = iso.slice(0, 10).replace(/-/g, '');
  const timePart = iso.slice(11, 19).replace(/:/g, '');
  return {
    amzDate: `${dateStamp}T${timePart}Z`,
    dateStamp,
  };
}

export function signR2S3Request(params: {
  method: 'GET' | 'PUT' | 'DELETE';
  config: R2Config;
  objectKey: string;
  body?: Buffer;
  contentType?: string;
  now?: Date;
}): {url: string; headers: Record<string, string>} {
  const {method, config, objectKey, body = Buffer.alloc(0), contentType, now = new Date()} = params;
  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeS3PathSegment(config.bucketName)}/${objectKey
    .split('/')
    .map(encodeS3PathSegment)
    .join('/')}`;
  const payloadHash = sha256Hex(body);
  const {amzDate, dateStamp} = formatAmzDate(now);

  const canonicalHeaderEntries: [string, string][] = [
    ...(contentType ? ([['content-type', contentType]] as [string, string][]) : []),
    ['host', host],
    ['x-amz-content-sha256', payloadHash],
    ['x-amz-date', amzDate],
  ];
  canonicalHeaderEntries.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalHeaders = canonicalHeaderEntries
    .map(([k, v]) => `${k}:${v.trim()}\n`)
    .join('');
  const signedHeaders = canonicalHeaderEntries.map(([k]) => k).join(';');

  const canonicalRequest = [
    method,
    canonicalUri,
    '', // empty canonical query string
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, 'auto');
  const kService = hmacSha256(kRegion, 's3');
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const headers: Record<string, string> = {
    'x-amz-date': amzDate,
    'x-amz-content-sha256': payloadHash,
    Authorization: authorization,
  };
  if (contentType) {
    headers['Content-Type'] = contentType;
  }
  if (method === 'PUT') {
    headers['Content-Length'] = String(body.byteLength);
  }

  return {
    url: `https://${host}${canonicalUri}`,
    headers,
  };
}

export async function putObjectToR2(params: {
  config: R2Config;
  category: R2UploadCategory;
  itemSlug: string;
  body: Buffer;
}): Promise<R2UploadedObject> {
  const {config, category, itemSlug, body} = params;
  if (body.byteLength < R2_MIN_IMAGE_BYTES || body.byteLength > R2_MAX_IMAGE_BYTES) {
    throw new Error('Image size must be between 32 bytes and 10 MB.');
  }

  const detected = detectImageFormatFromBytes(body);
  if (!detected) {
    throw new Error('Unsupported or corrupted image file. Only JPEG, PNG, and WebP images are allowed.');
  }

  const key = buildR2ObjectKey(category, itemSlug, detected.ext);
  const signed = signR2S3Request({
    method: 'PUT',
    config,
    objectKey: key,
    body,
    contentType: detected.mime,
  });

  const response = await fetch(signed.url, {
    method: 'PUT',
    headers: {
      ...signed.headers,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
    body: new Uint8Array(body),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Cloudflare R2 upload failed (HTTP ${response.status})${errText ? `: ${errText.slice(0, 180)}` : ''}`);
  }

  return {
    key,
    url: resolvePublicUrlForR2Key(key, config),
    contentType: detected.mime,
    sizeBytes: body.byteLength,
  };
}

export async function getObjectFromR2(
  config: R2Config,
  objectKey: string,
): Promise<R2FetchedObject | null> {
  if (!isValidR2ObjectKey(objectKey)) {
    return null;
  }

  const signed = signR2S3Request({
    method: 'GET',
    config,
    objectKey,
  });

  const response = await fetch(signed.url, {
    method: 'GET',
    headers: signed.headers,
  });

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Cloudflare R2 fetch failed (HTTP ${response.status})`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const body = Buffer.from(arrayBuffer);
  const detected = detectImageFormatFromBytes(body);
  const fallbackMime = objectKey.endsWith('.png')
    ? 'image/png'
    : objectKey.endsWith('.webp')
      ? 'image/webp'
      : 'image/jpeg';

  return {
    body,
    contentType: detected?.mime ?? fallbackMime,
    etag: response.headers.get('etag') ?? undefined,
  };
}

export async function deleteObjectFromR2(config: R2Config, objectKey: string): Promise<boolean> {
  if (!isValidR2ObjectKey(objectKey)) {
    return false;
  }

  const signed = signR2S3Request({
    method: 'DELETE',
    config,
    objectKey,
  });

  const response = await fetch(signed.url, {
    method: 'DELETE',
    headers: signed.headers,
  });

  return response.ok || response.status === 404;
}

/**
 * Verifies a Firebase ID Token via Identity Toolkit accounts:lookup and checks
 * email_verified + Sanduwara Lanka admin authorization (bootstrap email or /admins/{uid} doc).
 */
export async function verifyFirebaseAdminBearerToken(
  authorizationHeader: string | undefined,
): Promise<{authorized: boolean; uid?: string; email?: string; reason?: string}> {
  const header = (authorizationHeader ?? '').trim();
  if (!header.toLowerCase().startsWith('bearer ')) {
    return {authorized: false, reason: 'Missing administrator Bearer token.'};
  }
  const idToken = header.slice(7).trim();
  if (!idToken || idToken.length > 8192) {
    return {authorized: false, reason: 'Invalid administrator token.'};
  }

  const lookupUrl = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(
    firebaseConfig.apiKey,
  )}`;

  try {
    const resp = await fetch(lookupUrl, {
      method: 'POST',
      headers: {'content-type': 'application/json'},
      body: JSON.stringify({idToken}),
    });

    if (!resp.ok) {
      return {authorized: false, reason: 'Could not verify Firebase administrator session.'};
    }

    const payload = (await resp.json()) as {
      users?: {localId?: string; email?: string; emailVerified?: boolean}[];
    };
    const user = payload.users?.[0];
    if (!user?.localId || !user.email) {
      return {authorized: false, reason: 'Unrecognized Firebase account.'};
    }
    if (!user.emailVerified) {
      return {authorized: false, reason: 'Verified email address is required.'};
    }

    if (user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
      return {authorized: true, uid: user.localId, email: user.email};
    }

    // Check /admins/{uid} using the caller's own verified ID token (allowed by firestore.rules)
    const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId,
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId,
    )}/documents/admins/${encodeURIComponent(user.localId)}?key=${encodeURIComponent(
      firebaseConfig.apiKey,
    )}`;

    const adminCheckResp = await fetch(adminDocUrl, {
      method: 'GET',
      headers: {Authorization: `Bearer ${idToken}`},
    });

    if (adminCheckResp.ok) {
      return {authorized: true, uid: user.localId, email: user.email};
    }

    return {authorized: false, reason: 'Administrator access is required to upload images.'};
  } catch {
    return {authorized: false, reason: 'Unable to verify administrator credentials.'};
  }
}
