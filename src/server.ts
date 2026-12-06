import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {
  getCachedServerStorefrontSnapshot,
  refreshServerStorefrontSnapshotCache,
  warmServerStorefrontSnapshotCache,
} from './app/utils/firestore-rest';
import {
  deleteObjectFromR2,
  getObjectFromR2,
  getR2Status,
  isValidR2Category,
  isValidR2ObjectKey,
  putObjectToR2,
  R2_MAX_IMAGE_BYTES,
  readR2Config,
  verifyFirebaseAdminBearerToken,
} from './app/utils/r2-client';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

warmServerStorefrontSnapshotCache();

/**
 * Reports whether Cloudflare R2 server-side storage is configured (never exposes secrets).
 */
app.get('/api/r2/status', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getR2Status());
});

/**
 * Authenticated administrator endpoint that validates image binaries via magic bytes
 * and pushes them directly to Cloudflare R2, returning only the linked URL.
 */
app.post(
  '/api/r2/upload',
  express.raw({
    type: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/octet-stream'],
    limit: R2_MAX_IMAGE_BYTES,
  }),
  async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    const config = readR2Config();
    if (!config) {
      res.status(503).json({
        error:
          'Cloudflare R2 storage is not configured on the server. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, and R2_BUCKET_NAME in environment secrets.',
      });
      return;
    }

    const authResult = await verifyFirebaseAdminBearerToken(req.headers.authorization);
    if (!authResult.authorized) {
      res.status(401).json({error: authResult.reason ?? 'Administrator authorization required.'});
      return;
    }

    const rawCategory = String(req.query['category'] ?? '').trim();
    if (!isValidR2Category(rawCategory)) {
      res.status(400).json({error: 'Invalid upload category. Use materials, updates, or sections.'});
      return;
    }

    const rawItemId = String(req.query['itemId'] ?? 'image').trim();
    const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);

    try {
      const uploaded = await putObjectToR2({
        config,
        category: rawCategory,
        itemSlug: rawItemId,
        body,
      });
      res.status(201).json(uploaded);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not upload image to Cloudflare R2.';
      const statusCode =
        message.includes('Unsupported') || message.includes('Image size') ? 400 : 502;
      res.status(statusCode).json({error: message});
    }
  },
);

/**
 * Streams uploaded images from Cloudflare R2 to the UI when served via /api/r2/images/...
 */
app.get('/api/r2/images/:folder/:filename', async (req, res) => {
  const objectKey = `${String(req.params.folder ?? '')}/${String(req.params.filename ?? '')}`;
  if (!isValidR2ObjectKey(objectKey)) {
    res.status(400).json({error: 'Invalid image path.'});
    return;
  }

  const config = readR2Config();
  if (!config) {
    res.status(503).json({error: 'Cloudflare R2 storage is not configured.'});
    return;
  }

  try {
    const obj = await getObjectFromR2(config, objectKey);
    if (!obj) {
      res.status(404).json({error: 'Image not found in Cloudflare R2.'});
      return;
    }

    res.setHeader('Content-Type', obj.contentType);
    res.setHeader('Content-Length', String(obj.body.byteLength));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (obj.etag) {
      res.setHeader('ETag', obj.etag);
    }
    res.send(obj.body);
  } catch {
    res.status(502).json({error: 'Failed to retrieve image from Cloudflare R2.'});
  }
});

/**
 * Authenticated administrator cleanup for replaced or deleted R2 images.
 */
app.delete('/api/r2/images/:folder/:filename', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const objectKey = `${String(req.params.folder ?? '')}/${String(req.params.filename ?? '')}`;
  if (!isValidR2ObjectKey(objectKey)) {
    res.status(400).json({error: 'Invalid image key.'});
    return;
  }

  const config = readR2Config();
  if (!config) {
    res.status(503).json({error: 'Cloudflare R2 storage is not configured.'});
    return;
  }

  const authResult = await verifyFirebaseAdminBearerToken(req.headers.authorization);
  if (!authResult.authorized) {
    res.status(401).json({error: authResult.reason ?? 'Administrator authorization required.'});
    return;
  }

  try {
    const deleted = await deleteObjectFromR2(config, objectKey);
    res.json({deleted, key: objectKey});
  } catch {
    res.status(502).json({deleted: false, error: 'Failed to delete object from Cloudflare R2.'});
  }
});

/**
 * Serve pre-warmed Firestore storefront images and materials instantly from server memory.
 */
app.get('/api/storefront-snapshot', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const snapshot = await getCachedServerStorefrontSnapshot();
    if (!snapshot) {
      res.status(503).json({error: 'Storefront snapshot temporarily unavailable'});
      return;
    }
    res.json(snapshot);
  } catch {
    res.status(503).json({error: 'Storefront snapshot temporarily unavailable'});
  }
});

app.post('/api/storefront-cache/refresh', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const authResult = await verifyFirebaseAdminBearerToken(req.headers.authorization);
  if (!authResult.authorized) {
    res.status(401).json({refreshed: false, error: authResult.reason ?? 'Administrator authorization required.'});
    return;
  }
  try {
    const fresh = await refreshServerStorefrontSnapshotCache();
    res.json({refreshed: Boolean(fresh), fetchedAtMs: fresh?.fetchedAtMs ?? Date.now()});
  } catch {
    res.status(500).json({refreshed: false});
  }
});

app.get('/api/maps-config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const apiKey = (process.env['VITE_GOOGLE_MAPS_API_KEY'] || '').trim();
  res.json({apiKey});
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application,
 * with a guaranteed SPA index fallback so deep links never fail on refresh.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then(async (response) => {
      if (response) {
        await writeResponseToNodeResponse(response, res);
        return;
      }

      const indexHtml = join(browserDistFolder, 'index.html');
      const indexCsrHtml = join(browserDistFolder, 'index.csr.html');
      if (existsSync(indexHtml)) {
        res.sendFile(indexHtml);
        return;
      }
      if (existsSync(indexCsrHtml)) {
        res.sendFile(indexCsrHtml);
        return;
      }
      next();
    })
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
