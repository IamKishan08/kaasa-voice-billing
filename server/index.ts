/**
 * Kaasa Voice Billing server: serves the built React app. Zero configuration — no .env, no keys.
 * Speech recognition runs in the browser and all parsing / GST maths run client-side, so the
 * server only needs to serve static files (plus a health check for Docker).
 */
import express from 'express';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const distDir =
  [resolve(here, '../../dist'), resolve(here, '../dist'), resolve(process.cwd(), 'dist')].find((d) =>
    existsSync(resolve(d, 'index.html')),
  ) ?? resolve(process.cwd(), 'dist');

const app = express();
app.disable('x-powered-by');

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'kaasa-voice-billing' });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

if (existsSync(resolve(distDir, 'index.html'))) {
  app.use(express.static(distDir, { index: false, maxAge: '1h' }));
  app.get('*', (_req, res) => {
    res.sendFile(resolve(distDir, 'index.html'));
  });
} else {
  app.get('*', (_req, res) => {
    res.status(503).send('Frontend not built. Run "npm run build" (or use docker compose up --build).');
  });
}

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`Kaasa Voice Billing listening on http://localhost:${port}`);
});
