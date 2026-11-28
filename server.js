import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const dist = fileURLToPath(new URL('./dist/', import.meta.url));
const index = path.join(dist, 'index.html');
const port = process.env.PORT || 3000;

if (!existsSync(index)) {
  console.error('Missing dist/index.html. Run npm run build first.');
  process.exit(1);
}

const release = createHash('sha256').update(readFileSync(index)).digest('hex').slice(0, 16);
const app = express();
app.disable('x-powered-by');
app.get('/healthz', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ status: 'ok', release, login: '/entrar' });
});
// This entry deliberately bypasses the old PWA navigation fallback.
app.get('/entrar', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-CasaLeve-Release', release);
  res.sendFile(index, { cacheControl: false, etag: false, lastModified: false });
});
app.use(express.static(dist, {
  setHeaders(res, file) {
    if (/^(index\.html|sw\.js|manifest\.webmanifest|registerSW\.js|workbox-.*\.js)$/.test(path.basename(file))) {
      res.setHeader('Cache-Control', 'no-store, max-age=0');
    }
  },
}));

// SPA entry points for all supported markets.
app.get(['/', '/br', '/de', '/es', '/mx', '/us'], (_req, res) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-CasaLeve-Release', release);
  res.sendFile(index);
});

// Missing assets and unknown API routes must return 404, not HTML.
app.use((_req, res) => res.sendStatus(404));

app.listen(port, '0.0.0.0', () => {
  console.log('CasaLeve running on port ' + port);
});
