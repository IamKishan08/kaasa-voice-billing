/**
 * Kaasa Voice Billing server: serves the built React app and proxies Sarvam STT.
 * Works with zero configuration — no .env and no API keys needed.
 */
import express, { type NextFunction, type Request, type Response } from 'express';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isSarvamEnabled, parseKeyterms, readConfig, SttError, transcribe } from './sarvam.js';

const here = dirname(fileURLToPath(import.meta.url));
const distDir =
  [resolve(here, '../../dist'), resolve(here, '../dist'), resolve(process.cwd(), 'dist')].find((d) =>
    existsSync(resolve(d, 'index.html')),
  ) ?? resolve(process.cwd(), 'dist');

const app = express();
app.disable('x-powered-by');

app.get('/api/config', (_req, res) => {
  res.json({ sarvamEnabled: isSarvamEnabled(readConfig()) });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/stt', express.raw({ type: () => true, limit: '12mb' }), async (req: Request, res: Response) => {
  try {
    const audio = Buffer.isBuffer(req.body) ? new Uint8Array(req.body) : new Uint8Array();
    const result = await transcribe(
      {
        audio,
        contentType: String(req.headers['content-type'] ?? 'audio/webm'),
        language: String(req.query.lang ?? 'unknown'),
        keyterms: parseKeyterms(req.header('x-keyterms')),
      },
      readConfig(),
    );
    res.json(result);
  } catch (e) {
    if (e instanceof SttError) {
      res.status(e.status).json({ error: e.message, code: e.code });
      return;
    }
    console.error('[stt] unexpected error', (e as Error).message);
    res.status(500).json({ error: 'Speech service error', code: 'INTERNAL' });
  }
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

app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status ?? 500;
  res.status(status).json({ error: err.type === 'entity.too.large' ? 'Audio clip is too long' : 'Server error' });
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => {
  const sarvam = isSarvamEnabled(readConfig());
  console.log(`Kaasa Voice Billing listening on http://localhost:${port}`);
  console.log(sarvam ? 'Sarvam STT: enabled' : 'Sarvam STT: key not set — the app will use browser speech recognition');
});
