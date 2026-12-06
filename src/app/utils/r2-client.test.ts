import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildR2ObjectKey,
  detectImageFormatFromBytes,
  extractOwnedR2ObjectKey,
  getR2Status,
  isValidR2Category,
  isValidR2ObjectKey,
  readR2Config,
  resolvePublicUrlForR2Key,
  sanitizeR2ItemSlug,
  signR2S3Request,
} from './r2-client';

test('readR2Config and getR2Status validate required env vars without exposing secrets', () => {
  assert.equal(readR2Config({}), null);
  assert.deepEqual(getR2Status({}), {
    configured: false,
    publicBaseUrlConfigured: false,
  });

  const config = readR2Config({
    R2_ACCOUNT_ID: 'acc123456',
    R2_ACCESS_KEY_ID: 'key123',
    R2_SECRET_ACCESS_KEY: 'secret456',
    R2_BUCKET_NAME: 'sanduwara-media',
    R2_PUBLIC_BASE_URL: 'https://pub-abc123.r2.dev/',
  });

  assert.ok(config);
  assert.equal(config.publicBaseUrl, 'https://pub-abc123.r2.dev');
  assert.deepEqual(
    getR2Status({
      R2_ACCOUNT_ID: 'acc123456',
      R2_ACCESS_KEY_ID: 'key123',
      R2_SECRET_ACCESS_KEY: 'secret456',
      R2_BUCKET_NAME: 'sanduwara-media',
    }),
    {configured: true, publicBaseUrlConfigured: false},
  );
});

test('detectImageFormatFromBytes detects JPEG, PNG, and WebP magic bytes and rejects non-images', () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  assert.deepEqual(detectImageFormatFromBytes(jpeg), {mime: 'image/jpeg', ext: 'jpg'});

  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  assert.deepEqual(detectImageFormatFromBytes(png), {mime: 'image/png', ext: 'png'});

  const webp = Buffer.from('RIFF\x24\x00\x00\x00WEBPVP8 ', 'latin1');
  assert.deepEqual(detectImageFormatFromBytes(webp), {mime: 'image/webp', ext: 'webp'});

  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
  assert.equal(detectImageFormatFromBytes(svg), null);
});

test('R2 object key builder, category validator, and URL resolver prevent path traversal', () => {
  assert.equal(isValidR2Category('materials'), true);
  assert.equal(isValidR2Category('updates'), true);
  assert.equal(isValidR2Category('sections'), true);
  assert.equal(isValidR2Category('../etc'), false);

  assert.equal(sanitizeR2ItemSlug('../../Coconut Husks!!'), 'coconut-husks');
  const key = buildR2ObjectKey('materials', 'Coconut Husks', 'webp', 1765000000000, 'a1b2c3d4');
  assert.equal(key, 'materials/coconut-husks-1765000000000-a1b2c3d4.webp');
  assert.equal(isValidR2ObjectKey(key), true);
  assert.equal(isValidR2ObjectKey('materials/../secrets.jpg'), false);

  const proxyUrl = resolvePublicUrlForR2Key(key, {
    accountId: 'acc',
    accessKeyId: 'k',
    secretAccessKey: 's',
    bucketName: 'b',
    publicBaseUrl: '',
  });
  assert.equal(proxyUrl, `/api/r2/images/${key}`);
  assert.equal(extractOwnedR2ObjectKey(proxyUrl), key);

  const publicUrl = resolvePublicUrlForR2Key(key, {
    accountId: 'acc',
    accessKeyId: 'k',
    secretAccessKey: 's',
    bucketName: 'b',
    publicBaseUrl: 'https://cdn.sanduwara.lk',
  });
  assert.equal(publicUrl, `https://cdn.sanduwara.lk/${key}`);
  assert.equal(extractOwnedR2ObjectKey(publicUrl, 'https://cdn.sanduwara.lk'), key);
});

test('signR2S3Request creates valid AWS4-HMAC-SHA256 signature headers for Cloudflare R2', () => {
  const signed = signR2S3Request({
    method: 'PUT',
    config: {
      accountId: 'myacct99',
      accessKeyId: 'AKIAEXAMPLE',
      secretAccessKey: 'SECRETEXAMPLE',
      bucketName: 'sanduwara-images',
      publicBaseUrl: '',
    },
    objectKey: 'sections/home-hero-123-abcd.webp',
    body: Buffer.from('test-payload'),
    contentType: 'image/webp',
    now: new Date('2026-12-06T08:00:00.000Z'),
  });

  assert.equal(
    signed.url,
    'https://myacct99.r2.cloudflarestorage.com/sanduwara-images/sections/home-hero-123-abcd.webp',
  );
  assert.equal(signed.headers['x-amz-date'], '20261206T080000Z');
  assert.match(
    signed.headers['Authorization'],
    /^AWS4-HMAC-SHA256 Credential=AKIAEXAMPLE\/20261206\/auto\/s3\/aws4_request, SignedHeaders=content-type;host;x-amz-content-sha256;x-amz-date, Signature=[0-9a-f]{64}$/,
  );
});
