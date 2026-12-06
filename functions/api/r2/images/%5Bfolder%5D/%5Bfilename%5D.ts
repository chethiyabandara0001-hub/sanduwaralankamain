import {
  CloudflarePagesContext,
  deleteEdgeObjectFromR2,
  getEdgeObjectFromR2,
  getEdgeR2Status,
  isValidR2ObjectKey,
  jsonResponse,
  verifyEdgeFirebaseAdminToken,
} from '../../../../../cloudflare/r2-edge';

function extractObjectKey(params: Record<string, string | string[]>): string {
  const folder = typeof params['folder'] === 'string' ? params['folder'] : '';
  const filename = typeof params['filename'] === 'string' ? params['filename'] : '';
  return `${folder}/${filename}`;
}

export async function onRequestGet(context: CloudflarePagesContext): Promise<Response> {
  const objectKey = extractObjectKey(context.params);
  if (!isValidR2ObjectKey(objectKey)) {
    return jsonResponse({error: 'Invalid image path.'}, 400);
  }

  if (!getEdgeR2Status(context.env).configured) {
    return jsonResponse({error: 'Cloudflare R2 storage is not configured.'}, 503);
  }

  try {
    const obj = await getEdgeObjectFromR2(context.env, objectKey);
    if (!obj) {
      return jsonResponse({error: 'Image not found in Cloudflare R2.'}, 404);
    }

    const headers = new Headers({
      'content-type': obj.contentType,
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    });
    if (obj.etag) {
      headers.set('etag', obj.etag);
    }

    return new Response(obj.body, {
      status: 200,
      headers,
    });
  } catch {
    return jsonResponse({error: 'Failed to retrieve image from Cloudflare R2.'}, 502);
  }
}

export async function onRequestDelete(context: CloudflarePagesContext): Promise<Response> {
  const objectKey = extractObjectKey(context.params);
  if (!isValidR2ObjectKey(objectKey)) {
    return jsonResponse({error: 'Invalid image key.'}, 400);
  }

  if (!getEdgeR2Status(context.env).configured) {
    return jsonResponse({error: 'Cloudflare R2 storage is not configured.'}, 503);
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

  try {
    const deleted = await deleteEdgeObjectFromR2(context.env, objectKey);
    return jsonResponse({deleted, key: objectKey}, 200);
  } catch {
    return jsonResponse(
      {deleted: false, error: 'Failed to delete object from Cloudflare R2.'},
      502,
    );
  }
}
