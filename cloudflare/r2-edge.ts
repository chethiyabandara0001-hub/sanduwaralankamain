import firebaseConfig from '../firebase-applet-config.json';

export type R2UploadCategory = 'materials' | 'updates' | 'sections';

export interface R2ObjectBodyLike {
  arrayBuffer(): Promise<ArrayBuffer>;
  httpMetadata?: {contentType?: string};
  httpEtag?: string;
}

export interface R2BucketLike {
  get(key: string): Promise<R2ObjectBodyLike | null>;
  put(
    key: string,
    value: ArrayBuffer | Uint8Array,
    options?: {httpMetadata?: {contentType?: string; cacheControl?: string}},
  ): Promise<unknown>;
  delete(key: string): Promise<void>;
}

export interface CloudflarePagesEnv {
  R2_BUCKET?: R2BucketLike;
  R2_ACCOUNT_ID?: string;
  R2_ACCESS_KEY_ID?: string;
  R2_SECRET_ACCESS_KEY?: string;
  R2_BUCKET_NAME?: string;
  R2_PUBLIC_BASE_URL?: string;
}

export interface CloudflarePagesContext {
  request: Request;
  env: CloudflarePagesEnv;
  params: Record<string, string | string[]>;
}

export interface R2S3Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export interface DetectedImageFormat {
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
  ext: 'jpg' | 'png' | 'webp';
}

export const R2_MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const R2_MIN_IMAGE_BYTES = 32;

const ALLOWED_CATEGORIES = new Set<R2UploadCategory>(['materials', 'updates', 'sections']);
const SAFE_OBJECT_KEY_REGEX =
  /^(materials|updates|sections)\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;
const BOOTSTRAP_ADMIN_EMAIL = 'chethiyabandara0001@gmail.com';

export function jsonResponse(body: unknown, status = 200, cacheControl = 'no-store'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': cacheControl,
    },
  });
}

export function normalizePublicBaseUrl(raw?: string): string {
  const trimmed = (raw ?? '').trim().replace(/\/+$/, '');
  if (!trimmed) {
    return '';
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString().replace(/\/+$/, '') : '';
  } catch {
    return '';
  }
}

export function readEdgeS3Config(env: CloudflarePagesEnv): R2S3Config | null {
  const accountId = (env.R2_ACCOUNT_ID ?? '').trim();
  const accessKeyId = (env.R2_ACCESS_KEY_ID ?? '').trim();
  const secretAccessKey = (env.R2_SECRET_ACCESS_KEY ?? '').trim();
  const bucketName = (env.R2_BUCKET_NAME ?? '').trim();
  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName) {
    return null;
  }
  return {
    accountId,
    accessKeyId,
    secretAccessKey,
    bucketName,
    publicBaseUrl: normalizePublicBaseUrl(env.R2_PUBLIC_BASE_URL),
  };
}

export function getEdgeR2Status(env: CloudflarePagesEnv): {
  configured: boolean;
  publicBaseUrlConfigured: boolean;
} {
  const hasBinding = Boolean(env.R2_BUCKET && typeof env.R2_BUCKET.put === 'function');
  const s3Config = readEdgeS3Config(env);
  const publicBaseUrl = normalizePublicBaseUrl(env.R2_PUBLIC_BASE_URL);
  return {
    configured: hasBinding || Boolean(s3Config),
    publicBaseUrlConfigured: Boolean(publicBaseUrl),
  };
}

export function isValidR2Category(value: string): value is R2UploadCategory {
  return ALLOWED_CATEGORIES.has(value as R2UploadCategory);
}

export function isValidR2ObjectKey(key: string): boolean {
  return typeof key === 'string' && key.length <= 256 && SAFE_OBJECT_KEY_REGEX.test(key);
}

export function sanitizeItemSlug(raw: string): string {
  const cleaned = (raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned.length >= 2 ? cleaned : 'image';
}

export function detectImageFormatFromBytes(bytes: Uint8Array): DetectedImageFormat | null {
  if (!bytes || bytes.length < 12) {
    return null;
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return {mime: 'image/jpeg', ext: 'jpg'};
  }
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

export function buildObjectKey(
  category: R2UploadCategory,
  itemSlug: string,
  ext: 'jpg' | 'png' | 'webp',
): string {
  const randomBytes = new Uint8Array(4);
  crypto.getRandomValues(randomBytes);
  const nonceHex = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `${category}/${sanitizeItemSlug(itemSlug)}-${Date.now()}-${nonceHex}.${ext}`;
}

export function resolvePublicUrlForKey(key: string, env: CloudflarePagesEnv): string {
  const publicBase = normalizePublicBaseUrl(env.R2_PUBLIC_BASE_URL);
  return publicBase ? `${publicBase}/${key}` : `/api/r2/images/${key}`;
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function sha256Hex(data: Uint8Array | string): Promise<string> {
  const input = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const copy = new Uint8Array(input.byteLength);
  copy.set(input);
  const digest = await crypto.subtle.digest('SHA-256', copy.buffer);
  return toHex(digest);
}

async function hmacSha256(key: Uint8Array | string, data: string): Promise<Uint8Array> {
  const keyBytes = typeof key === 'string' ? new TextEncoder().encode(key) : key;
  const keyCopy = new Uint8Array(keyBytes.byteLength);
  keyCopy.set(keyBytes);
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyCopy.buffer,
    {name: 'HMAC', hash: 'SHA-256'},
    false,
    ['sign'],
  );
  const dataBytes = new TextEncoder().encode(data);
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, dataBytes);
  return new Uint8Array(sig);
}

function encodeS3PathSegment(segment: string): string {
  return encodeURIComponent(segment).replace(
    /[!'()*]/g,
    (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}

async function signEdgeR2S3Request(params: {
  method: 'GET' | 'PUT' | 'DELETE';
  config: R2S3Config;
  objectKey: string;
  body?: Uint8Array;
  contentType?: string;
}): Promise<{url: string; headers: Record<string, string>}> {
  const {method, config, objectKey, body = new Uint8Array(0), contentType} = params;
  const now = new Date();
  const iso = now.toISOString();
  const dateStamp = iso.slice(0, 10).replace(/-/g, '');
  const amzDate = `${dateStamp}T${iso.slice(11, 19).replace(/:/g, '')}Z`;

  const host = `${config.accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeS3PathSegment(config.bucketName)}/${objectKey
    .split('/')
    .map(encodeS3PathSegment)
    .join('/')}`;
  const payloadHash = await sha256Hex(body);

  const canonicalHeaderEntries: [string, string][] = [
    ...(contentType ? ([['content-type', contentType]] as [string, string][]) : []),
    ['host', host],
    ['x-amz-content-sha256', payloadHash],
    ['x-amz-date', amzDate],
  ];
  canonicalHeaderEntries.sort((a, b) => a[0].localeCompare(b[0]));

  const canonicalHeaders = canonicalHeaderEntries.map(([k, v]) => `${k}:${v.trim()}\n`).join('');
  const signedHeaders = canonicalHeaderEntries.map(([k]) => k).join(';');
  const canonicalRequest = [
    method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const credentialScope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    await sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = await hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp);
  const kRegion = await hmacSha256(kDate, 'auto');
  const kService = await hmacSha256(kRegion, 's3');
  const kSigning = await hmacSha256(kService, 'aws4_request');
  const sigBytes = await hmacSha256(kSigning, stringToSign);
  const sigCopy = new Uint8Array(sigBytes.byteLength);
  sigCopy.set(sigBytes);
  const signature = toHex(sigCopy.buffer);

  const headers: Record<string, string> = {
    'x-amz-date': amzDate,
    'x-amz-content-sha256': payloadHash,
    Authorization: `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
  };
  if (contentType) {
    headers['Content-Type'] = contentType;
  }

  return {
    url: `https://${host}${canonicalUri}`,
    headers,
  };
}

export async function putEdgeObjectToR2(params: {
  env: CloudflarePagesEnv;
  category: R2UploadCategory;
  itemSlug: string;
  bytes: Uint8Array;
}): Promise<{key: string; url: string; contentType: string; sizeBytes: number}> {
  const {env, category, itemSlug, bytes} = params;
  if (bytes.byteLength < R2_MIN_IMAGE_BYTES || bytes.byteLength > R2_MAX_IMAGE_BYTES) {
    throw new Error('Image size must be between 32 bytes and 10 MB.');
  }

  const detected = detectImageFormatFromBytes(bytes);
  if (!detected) {
    throw new Error(
      'Unsupported or corrupted image file. Only JPEG, PNG, and WebP images are allowed.',
    );
  }

  const key = buildObjectKey(category, itemSlug, detected.ext);

  if (env.R2_BUCKET && typeof env.R2_BUCKET.put === 'function') {
    await env.R2_BUCKET.put(key, bytes, {
      httpMetadata: {
        contentType: detected.mime,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
    return {
      key,
      url: resolvePublicUrlForKey(key, env),
      contentType: detected.mime,
      sizeBytes: bytes.byteLength,
    };
  }

  const s3Config = readEdgeS3Config(env);
  if (!s3Config) {
    throw new Error(
      'Cloudflare R2 is not configured. Bind an R2 bucket as R2_BUCKET or set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME in Cloudflare Pages settings.',
    );
  }

  const signed = await signEdgeR2S3Request({
    method: 'PUT',
    config: s3Config,
    objectKey: key,
    body: bytes,
    contentType: detected.mime,
  });

  const bodyCopy = new Uint8Array(bytes.byteLength);
  bodyCopy.set(bytes);
  const resp = await fetch(signed.url, {
    method: 'PUT',
    headers: {
      ...signed.headers,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
    body: bodyCopy.buffer,
  });

  if (!resp.ok) {
    throw new Error(`Cloudflare R2 upload failed (HTTP ${resp.status}).`);
  }

  return {
    key,
    url: resolvePublicUrlForKey(key, env),
    contentType: detected.mime,
    sizeBytes: bytes.byteLength,
  };
}

export async function getEdgeObjectFromR2(
  env: CloudflarePagesEnv,
  objectKey: string,
): Promise<{body: ArrayBuffer; contentType: string; etag?: string} | null> {
  if (!isValidR2ObjectKey(objectKey)) {
    return null;
  }

  if (env.R2_BUCKET && typeof env.R2_BUCKET.get === 'function') {
    const obj = await env.R2_BUCKET.get(objectKey);
    if (!obj) {
      return null;
    }
    const body = await obj.arrayBuffer();
    const detected = detectImageFormatFromBytes(new Uint8Array(body));
    return {
      body,
      contentType: detected?.mime ?? obj.httpMetadata?.contentType ?? 'image/jpeg',
      etag: obj.httpEtag,
    };
  }

  const s3Config = readEdgeS3Config(env);
  if (!s3Config) {
    return null;
  }

  const signed = await signEdgeR2S3Request({
    method: 'GET',
    config: s3Config,
    objectKey,
  });
  const resp = await fetch(signed.url, {
    method: 'GET',
    headers: signed.headers,
  });
  if (resp.status === 404) {
    return null;
  }
  if (!resp.ok) {
    throw new Error(`Cloudflare R2 fetch failed (HTTP ${resp.status}).`);
  }
  const body = await resp.arrayBuffer();
  const detected = detectImageFormatFromBytes(new Uint8Array(body));
  return {
    body,
    contentType: detected?.mime ?? 'image/jpeg',
    etag: resp.headers.get('etag') ?? undefined,
  };
}

export async function deleteEdgeObjectFromR2(
  env: CloudflarePagesEnv,
  objectKey: string,
): Promise<boolean> {
  if (!isValidR2ObjectKey(objectKey)) {
    return false;
  }

  if (env.R2_BUCKET && typeof env.R2_BUCKET.delete === 'function') {
    await env.R2_BUCKET.delete(objectKey);
    return true;
  }

  const s3Config = readEdgeS3Config(env);
  if (!s3Config) {
    return false;
  }

  const signed = await signEdgeR2S3Request({
    method: 'DELETE',
    config: s3Config,
    objectKey,
  });
  const resp = await fetch(signed.url, {
    method: 'DELETE',
    headers: signed.headers,
  });
  return resp.ok || resp.status === 404;
}

export async function verifyEdgeFirebaseAdminToken(
  authorizationHeader: string | null,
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

    const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId,
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId,
    )}/documents/admins/${encodeURIComponent(user.localId)}?key=${encodeURIComponent(
      firebaseConfig.apiKey,
    )}`;
    const adminCheck = await fetch(adminDocUrl, {
      method: 'GET',
      headers: {Authorization: `Bearer ${idToken}`},
    });
    if (adminCheck.ok) {
      return {authorized: true, uid: user.localId, email: user.email};
    }
    return {authorized: false, reason: 'Administrator access is required to upload images.'};
  } catch {
    return {authorized: false, reason: 'Unable to verify administrator credentials.'};
  }
}
