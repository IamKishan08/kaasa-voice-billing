/** Vercel serverless function: POST /api/stt → Sarvam speech-to-text (same logic as the Express server). */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { parseKeyterms, readConfig, SttError, transcribe } from '../server/sarvam.js';

export const config = { api: { bodyParser: false } };

async function readBody(req: IncomingMessage): Promise<Uint8Array> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const b = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as string);
    size += b.length;
    if (size > 12 * 1024 * 1024) throw new SttError(413, 'AUDIO_TOO_LARGE', 'Audio clip is too long');
    chunks.push(b);
  }
  return new Uint8Array(Buffer.concat(chunks));
}

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(body));
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed' });
  try {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const header = (n: string) => {
      const v = req.headers[n];
      return Array.isArray(v) ? v[0] : v;
    };
    const result = await transcribe(
      {
        audio: await readBody(req),
        contentType: header('content-type') ?? 'audio/webm',
        language: url.searchParams.get('lang') ?? 'unknown',
        keyterms: parseKeyterms(header('x-keyterms')),
      },
      readConfig(),
    );
    send(res, 200, result);
  } catch (e) {
    if (e instanceof SttError) return send(res, e.status, { error: e.message, code: e.code });
    send(res, 500, { error: 'Speech service error', code: 'INTERNAL' });
  }
}
