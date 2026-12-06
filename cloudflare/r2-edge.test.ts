import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CloudflarePagesEnv,
  deleteEdgeObjectFromR2,
  detectImageFormatFromBytes,
  getEdgeObjectFromR2,
  getEdgeR2Status,
  isValidR2ObjectKey,
  putEdgeObjectToR2,
  R2BucketLike,
  resolvePublicUrlForKey,
} from './r2-edge';
import {onRequestGet as r2StatusGet} from '../functions/api/r2/status';
import {onRequestGet as r2ImageGet} from '../functions/api/r2/images/[folder]/[filename]';

function createInMemoryR2Bucket(): R2BucketLike {
  const store = new Map<string, {bytes: Uint8Array; contentType?: string}>();
  return {
    async put(key, value, options) {
      const bytes = value instanceof Uint8Array ? new Uint8Array(value) : new Uint8Array(value);
      store.set(key, {bytes, contentType: options?.httpMetadata?.contentType});
    },
    async get(key) {
      const entry = store.get(key);
      if (!entry) {
        return null;
      }
      return {
        httpMetadata: {contentType: entry.contentType},
        httpEtag: `"etag-${key}"`,
        async arrayBuffer() {
          const copy = new Uint8Array(entry.bytes.byteLength);
          copy.set(entry.bytes);
          return copy.buffer;
        },
      };
    },
    async delete(key) {
      store.delete(key);
    },
  };
}

test('getEdgeR2Status detects both native R2_BUCKET binding and S3 credentials', () => {
  assert.deepEqual(getEdgeR2Status({}), {
    configured: false,
    publicBaseUrlConfigured: false,
  });

  assert.deepEqual(getEdgeR2Status({R2_BUCKET: createInMemoryR2Bucket()}), {
    configured: true,
    publicBaseUrlConfigured: false,
  });

  assert.deepEqual(
    getEdgeR2Status({
      R2_ACCOUNT_ID: 'acc',
      R2_ACCESS_KEY_ID: 'key',
      R2_SECRET_ACCESS_KEY: 'secret',
      R2_BUCKET_NAME: 'sanduwara-media',
      R2_PUBLIC_BASE_URL: 'https://cdn.sanduwaralanka.com/',
    }),
    {
      configured: true,
      publicBaseUrlConfigured: true,
    },
  );
});

test('edge R2 upload, fetch, serve via Pages Function, and delete work end-to-end with R2_BUCKET', async () => {
  const bucket = createInMemoryR2Bucket();
  const env: CloudflarePagesEnv = {R2_BUCKET: bucket};

  const statusResp = r2StatusGet({
    request: new Request('https://sanduwaralanka.com/api/r2/status'),
    env,
    params: {},
  });
  assert.equal(statusResp.status, 200);
  assert.deepEqual(await statusResp.json(), {
    configured: true,
    publicBaseUrlConfigured: false,
  });

  // Minimal 40-byte valid WebP header
  const webpBytes = new Uint8Array(40);
  webpBytes.set([0x52, 0x49, 0x46, 0x46, 0x20, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50], 0);
  assert.deepEqual(detectImageFormatFromBytes(webpBytes), {mime: 'image/webp', ext: 'webp'});

  const uploaded = await putEdgeObjectToR2({
    env,
    category: 'materials',
    itemSlug: 'coconut-husks',
    bytes: webpBytes,
  });
  assert.equal(isValidR2ObjectKey(uploaded.key), true);
  assert.equal(uploaded.url, `/api/r2/images/${uploaded.key}`);
  assert.equal(uploaded.contentType, 'image/webp');

  const [folder, filename] = uploaded.key.split('/');
  const imgResp = await r2ImageGet({
    request: new Request(`https://sanduwaralanka.com/api/r2/images/${uploaded.key}`),
    env,
    params: {folder, filename},
  });
  assert.equal(imgResp.status, 200);
  assert.equal(imgResp.headers.get('content-type'), 'image/webp');
  assert.equal(imgResp.headers.get('x-content-type-options'), 'nosniff');
  assert.equal((await imgResp.arrayBuffer()).byteLength, 40);

  const deleted = await deleteEdgeObjectFromR2(env, uploaded.key);
  assert.equal(deleted, true);
  assert.equal(await getEdgeObjectFromR2(env, uploaded.key), null);
});

test('resolvePublicUrlForKey prefers HTTPS R2_PUBLIC_BASE_URL and rejects non-HTTPS', () => {
  assert.equal(
    resolvePublicUrlForKey('sections/home-hero-1-abcd.webp', {
      R2_PUBLIC_BASE_URL: 'https://media.sanduwaralanka.com/',
    }),
    'https://media.sanduwaralanka.com/sections/home-hero-1-abcd.webp',
  );
  assert.equal(
    resolvePublicUrlForKey('sections/home-hero-1-abcd.webp', {
      R2_PUBLIC_BASE_URL: 'http://insecure.example.com',
    }),
    '/api/r2/images/sections/home-hero-1-abcd.webp',
  );
});
