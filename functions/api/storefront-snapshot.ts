import {jsonResponse} from '../../cloudflare/r2-edge';
import {getCachedServerStorefrontSnapshot} from '../../src/app/utils/firestore-rest';

export async function onRequestGet(): Promise<Response> {
  try {
    const snapshot = await getCachedServerStorefrontSnapshot();
    if (!snapshot) {
      return jsonResponse({error: 'Storefront snapshot temporarily unavailable'}, 503, 'no-store');
    }
    return jsonResponse(snapshot, 200, 'public, max-age=60, s-maxage=300');
  } catch {
    return jsonResponse({error: 'Storefront snapshot temporarily unavailable'}, 503, 'no-store');
  }
}
