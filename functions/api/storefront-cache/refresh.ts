import {
  CloudflarePagesContext,
  jsonResponse,
  verifyEdgeFirebaseAdminToken,
} from '../../../cloudflare/r2-edge';
import {refreshServerStorefrontSnapshotCache} from '../../../src/app/utils/firestore-rest';

export async function onRequestPost(context: CloudflarePagesContext): Promise<Response> {
  const authResult = await verifyEdgeFirebaseAdminToken(
    context.request.headers.get('authorization'),
  );
  if (!authResult.authorized) {
    return jsonResponse(
      {refreshed: false, error: authResult.reason ?? 'Administrator authorization required.'},
      401,
      'no-store',
    );
  }

  try {
    const fresh = await refreshServerStorefrontSnapshotCache();
    return jsonResponse(
      {refreshed: Boolean(fresh), fetchedAtMs: fresh?.fetchedAtMs ?? Date.now()},
      200,
      'no-store',
    );
  } catch {
    return jsonResponse({refreshed: false}, 500, 'no-store');
  }
}
