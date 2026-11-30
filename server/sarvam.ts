/**
 * Sarvam AI speech-to-text proxy logic, shared by the Express server and the Vercel functions.
 * The API key never leaves the server.
 * Docs: https://docs.sarvam.ai/api-reference-docs/speech-to-text/transcribe
 */

export interface SttConfig {
  apiKey: string;
  url: string;
  model: string;
  mode: string;
}

export const DEFAULT_STT_URL = 'https://api.sarvam.ai/speech-to-text';
export const DEFAULT_STT_MODEL = 'saaras:v4';
export const DEFAULT_STT_MODE = 'codemix';

const LANGS = new Set(['ta-IN', 'hi-IN', 'en-IN', 'unknown']);
const MAX_BYTES = 10 * 1024 * 1024;

export function readConfig(env: NodeJS.ProcessEnv = process.env): SttConfig {
  return {
    apiKey: (env.SARVAM_API_KEY ?? '').trim(),
    url: (env.SARVAM_STT_URL ?? '').trim() || DEFAULT_STT_URL,
    model: (env.SARVAM_STT_MODEL ?? '').trim() || DEFAULT_STT_MODEL,
    mode: (env.SARVAM_STT_MODE ?? '').trim() || DEFAULT_STT_MODE,
  };
}

/** A key counts as set only if it is non-empty and not the .env.example placeholder. */
export function isSarvamEnabled(cfg: SttConfig): boolean {
  return cfg.apiKey.length > 0 && !/^your_/i.test(cfg.apiKey);
}

export class SttError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

function extensionFor(contentType: string): string {
  if (contentType.includes('webm')) return 'webm';
  if (contentType.includes('ogg')) return 'ogg';
  if (contentType.includes('wav')) return 'wav';
  if (contentType.includes('mp4') || contentType.includes('m4a') || contentType.includes('aac')) return 'm4a';
  if (contentType.includes('mpeg') || contentType.includes('mp3')) return 'mp3';
  return 'webm';
}

export function parseKeyterms(raw: string | undefined | null): string[] {
  if (!raw) return [];
  try {
    const arr = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(arr)) return [];
    return arr.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length < 60).slice(0, 50);
  } catch {
    return [];
  }
}

export interface SttRequest {
  audio: Uint8Array;
  contentType: string;
  language: string;
  keyterms?: string[];
}

export async function transcribe(req: SttRequest, cfg: SttConfig): Promise<{ transcript: string; languageCode: string | null }> {
  if (!isSarvamEnabled(cfg)) {
    throw new SttError(503, 'SARVAM_KEY_NOT_SET', 'Sarvam key not set — using browser speech');
  }
  if (!req.audio || req.audio.byteLength === 0) throw new SttError(400, 'EMPTY_AUDIO', 'No audio received');
  if (req.audio.byteLength > MAX_BYTES) throw new SttError(413, 'AUDIO_TOO_LARGE', 'Audio clip is too long');
  const language = LANGS.has(req.language) ? req.language : 'unknown';
  const contentType = (req.contentType || 'audio/webm').split(';')[0].trim();

  const form = new FormData();
  form.append('file', new Blob([req.audio], { type: contentType }), `speech.${extensionFor(contentType)}`);
  form.append('model', cfg.model);
  form.append('language_code', language);
  if (cfg.model.startsWith('saaras')) form.append('mode', cfg.mode);
  if (cfg.model.startsWith('saaras:v4') && req.keyterms?.length) form.append('keyterms', JSON.stringify(req.keyterms));

  let res: Response;
  try {
    res = await fetch(cfg.url, {
      method: 'POST',
      headers: { 'api-subscription-key': cfg.apiKey },
      body: form,
      signal: AbortSignal.timeout(25_000),
    });
  } catch (e) {
    throw new SttError(502, 'SARVAM_UNREACHABLE', `Could not reach Sarvam: ${(e as Error).name}`);
  }
  const body = (await res.json().catch(() => null)) as
    | { transcript?: string; language_code?: string | null; error?: { message?: string } }
    | null;
  if (!res.ok) {
    const msg = body?.error?.message ?? `Sarvam returned HTTP ${res.status}`;
    throw new SttError(res.status === 401 || res.status === 403 ? 502 : res.status >= 500 ? 502 : 400, 'SARVAM_ERROR', msg);
  }
  return { transcript: (body?.transcript ?? '').trim(), languageCode: body?.language_code ?? null };
}
