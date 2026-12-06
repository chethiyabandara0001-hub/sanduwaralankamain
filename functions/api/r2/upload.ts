import {
  CloudflarePagesContext,
  getEdgeR2Status,
  isValidR2Category,
  jsonResponse,
  putEdgeObjectToR2,
  R2_MAX_IMAGE_BYTES,
  R2_MIN_IMAGE_BYTES,
  verifyEdgeFirebaseAdminToken,
} from '../../../cloudflare/r2-edge';

export async function onRequestPost(context: CloudflarePagesContext): Promise<Response> {
  const status = getEdgeR2Status(context.env);
  if (!status.configured) {
    return jsonResponse(
      {
        error:
          'Cloudflare R2 storage is not configured on Cloudflare Pages. Bind an R2 bucket as R2_BUCKET or set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME in Cloudflare Pages Settings.',
      },
      503,
    );
  }

  const authResult = await verifyEdgeFirebaseAdminToken(
    context.request.headers.get('authorization'),
  );
  if (!authResult.authorized) {
    return jsonResponse(
      {error: authResult.reason ?? 'Administrator authorization required.'},
      401,
    );
  }

  const requestUrl = new URL(context.request.url);
  const rawCategory = (requestUrl.searchParams.get('category') ?? '').trim();
  if (!isValidR2Category(rawCategory)) {
    return jsonResponse(
      {error: 'Invalid upload category. Use materials, updates, or sections.'},
      400,
    );
  }

  const rawItemId = (requestUrl.searchParams.get('itemId') ?? 'image').trim();
  const contentLengthHeader = context.request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > R2_MAX_IMAGE_BYTES) {
      return jsonResponse({error: 'Image size must not exceed 10 MB.'}, 413);
    }
  }

  let bytes: Uint8Array;
  try {
    const buffer = await context.request.arrayBuffer();
    bytes = new Uint8Array(buffer);
  } catch {
    return jsonResponse({error: 'Could not read uploaded image bytes.'}, 400);
  }

  if (bytes.byteLength < R2_MIN_IMAGE_BYTES) {
    return jsonResponse({error: 'Image payload is empty or too small.'}, 400);
  }
  if (bytes.byteLength > R2_MAX_IMAGE_BYTES) {
    return jsonResponse({error: 'Image size must not exceed 10 MB.'}, 413);
  }

  try {
    const uploaded = await putEdgeObjectToR2({
      env: context.env,
      category: rawCategory,
      itemSlug: rawItemId,
      bytes,
    });
    return jsonResponse(uploaded, 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Could not upload image to Cloudflare R2.';
    const statusCode =
      message.includes('Unsupported') || message.includes('Image size') ? 400 : 502;
    return jsonResponse({error: message}, statusCode);
  }
}
