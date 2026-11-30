/**
 * Voice capture with two engines:
 *  - 'browser': Web Speech API (no key). continuous=false with auto-restart, 5 alternatives.
 *  - 'sarvam' : MediaRecorder clips cut on silence, sent to /api/stt (key stays on the server).
 * Both share one microphone stream + AnalyserNode so the UI can draw a real level meter.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type Engine = 'browser' | 'sarvam';
export type VoiceErrorKind = 'denied' | 'nomic' | 'unsupported' | 'insecure' | 'network' | 'sarvam';

export interface VoiceOptions {
  engine: Engine;
  lang: string;
  keyterms: string[];
  onFinal: (alternatives: string[]) => void;
  onInterim: (text: string) => void;
  onError: (kind: VoiceErrorKind, detail?: string) => void;
}

export const browserSpeechSupported = (): boolean =>
  typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

export const recorderSupported = (): boolean =>
  typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;

function pickMime(): string {
  const options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
  for (const m of options) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {
      /* ignore */
    }
  }
  return '';
}

export function useVoice(opts: VoiceOptions) {
  const [listening, setListening] = useState(false);
  const [uploading, setUploading] = useState(0);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const wantRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const mediaRecRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const netFailsRef = useRef(0);

  const releaseMic = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    ctxRef.current?.close().catch(() => undefined);
    ctxRef.current = null;
  }, []);

  const openMic = useCallback(async (): Promise<boolean> => {
    if (!window.isSecureContext) {
      optsRef.current.onError('insecure');
      return false;
    }
    if (!navigator.mediaDevices?.getUserMedia) return false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      streamRef.current = stream;
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      src.connect(analyser);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      return true;
    } catch (e) {
      const name = (e as DOMException).name;
      optsRef.current.onError(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'nomic');
      return false;
    }
  }, []);

  /* ---------------- browser engine ---------------- */
  const startBrowser = useCallback(() => {
    const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Ctor) {
      optsRef.current.onError('unsupported');
      return;
    }
    const rec = new Ctor();
    rec.lang = optsRef.current.lang;
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 5;
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) {
          const alts: string[] = [];
          for (let j = 0; j < r.length; j++) if (r[j]?.transcript) alts.push(r[j].transcript);
          netFailsRef.current = 0;
          if (alts.length) optsRef.current.onFinal(alts);
        } else interim += r[0]?.transcript ?? '';
      }
      if (interim) optsRef.current.onInterim(interim);
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        wantRef.current = false;
        optsRef.current.onError('denied');
      } else if (e.error === 'network') {
        netFailsRef.current += 1;
        if (netFailsRef.current >= 3) {
          wantRef.current = false;
          optsRef.current.onError('network');
        }
      } else if (e.error === 'audio-capture') {
        wantRef.current = false;
        optsRef.current.onError('nomic');
      }
      // 'no-speech' and 'aborted' are normal: the loop restarts on 'end'
    };
    rec.onend = () => {
      recRef.current = null;
      if (wantRef.current) window.setTimeout(() => wantRef.current && startBrowser(), 120);
      else {
        setListening(false);
        releaseMic();
      }
    };
    recRef.current = rec;
    try {
      rec.start();
    } catch {
      /* already started */
    }
  }, [releaseMic]);

  /* ---------------- sarvam engine ---------------- */
  const sendClip = useCallback(async (blob: Blob) => {
    setUploading((n) => n + 1);
    try {
      const { lang, keyterms } = optsRef.current;
      const res = await fetch(`/api/stt?lang=${encodeURIComponent(lang)}`, {
        method: 'POST',
        headers: {
          'content-type': blob.type || 'audio/webm',
          'x-keyterms': encodeURIComponent(JSON.stringify(keyterms.slice(0, 50))),
        },
        body: blob,
      });
      const body = (await res.json().catch(() => ({}))) as { transcript?: string; error?: string };
      if (!res.ok) optsRef.current.onError('sarvam', body.error ?? `HTTP ${res.status}`);
      else if (body.transcript) optsRef.current.onFinal([body.transcript]);
    } catch {
      optsRef.current.onError('sarvam', 'Could not reach the server');
    } finally {
      setUploading((n) => n - 1);
    }
  }, []);

  const startClip = useCallback(() => {
    const stream = streamRef.current;
    const analyser = analyserRef.current;
    if (!stream || !analyser || !wantRef.current) return;
    const mime = pickMime();
    const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    const startedAt = performance.now();
    let heard = false;
    let lastLoud = startedAt;
    let discard = false;
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
      if (!discard && heard && chunks.length) void sendClip(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
      mediaRecRef.current = null;
      if (wantRef.current) startClip();
    };
    const buf = new Float32Array(analyser.fftSize);
    timerRef.current = window.setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      const now = performance.now();
      if (rms > 0.025) {
        heard = true;
        lastLoud = now;
      }
      const silentFor = now - lastLoud;
      if ((heard && silentFor > 1100) || now - startedAt > 15000) rec.state === 'recording' && rec.stop();
      else if (!heard && now - startedAt > 8000) {
        discard = true;
        if (rec.state === 'recording') rec.stop();
      }
    }, 100);
    mediaRecRef.current = rec;
    rec.start(250);
  }, [sendClip]);

  /* ---------------- public API ---------------- */
  const stop = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
    if (mediaRecRef.current?.state === 'recording') mediaRecRef.current.stop();
    if (!recRef.current) releaseMic();
    else window.setTimeout(releaseMic, 400);
  }, [releaseMic]);

  const start = useCallback(async () => {
    if (wantRef.current) return;
    const { engine } = optsRef.current;
    if (engine === 'browser' && !browserSpeechSupported()) {
      optsRef.current.onError('unsupported');
      return;
    }
    if (engine === 'sarvam' && !recorderSupported()) {
      optsRef.current.onError('unsupported');
      return;
    }
    wantRef.current = true;
    netFailsRef.current = 0;
    const ok = await openMic();
    if (!wantRef.current) {
      releaseMic();
      return;
    }
    if (engine === 'sarvam') {
      if (!ok) {
        wantRef.current = false;
        return;
      }
      setListening(true);
      startClip();
    } else {
      setListening(true);
      startBrowser();
    }
  }, [openMic, releaseMic, startBrowser, startClip]);

  const toggle = useCallback(() => (wantRef.current ? stop() : void start()), [start, stop]);

  // restart with new settings when language / engine change mid-listening
  useEffect(() => {
    if (!wantRef.current) return;
    stop();
    const t = window.setTimeout(() => void start(), 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.engine, opts.lang]);

  useEffect(() => () => {
    wantRef.current = false;
    try {
      recRef.current?.abort();
    } catch {
      /* ignore */
    }
    releaseMic();
  }, [releaseMic]);

  return { listening, uploading: uploading > 0, start, stop, toggle, analyserRef };
}
