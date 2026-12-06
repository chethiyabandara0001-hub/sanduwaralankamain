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

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

warmServerStorefrontSnapshotCache();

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

app.post('/api/storefront-cache/refresh', async (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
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
