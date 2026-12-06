import {copyFileSync, existsSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const browserDir = join(process.cwd(), 'dist', 'app', 'browser');
const csrHtml = join(browserDir, 'index.csr.html');
const indexHtml = join(browserDir, 'index.html');
const routesJson = join(browserDir, '_routes.json');

if (existsSync(browserDir)) {
  if (!existsSync(indexHtml) && existsSync(csrHtml)) {
    copyFileSync(csrHtml, indexHtml);
    console.log('[cloudflare-pages] Created dist/app/browser/index.html from index.csr.html');
  }

  // Ensure Cloudflare Pages invokes Pages Functions only for /api/* routes,
  // while serving static assets and SPA routes (index.html) directly from the edge CDN.
  writeFileSync(
    routesJson,
    JSON.stringify(
      {
        version: 1,
        include: ['/api/*'],
        exclude: [],
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );
  console.log('[cloudflare-pages] Wrote dist/app/browser/_routes.json for /api/* Functions');
}
