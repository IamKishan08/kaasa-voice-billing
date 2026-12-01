/**
 * Voice capture with the browser's built-in Web Speech API (Chrome / Edge, no key needed).
 * continuous=false with auto-restart while the mic is on, 5 alternatives per phrase.
 * A parallel microphone stream feeds an AnalyserNode so the UI can draw a real level meter.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

export type VoiceErrorKind = 'denied' | 'nomic' | 'unsupported' | 'insecure' | 'network';

export interface VoiceOptions {
  lang: string;
  onFinal: (alternatives: string[]) => void;
  onInterim: (text: string) => void;
  onError: (kind: VoiceErrorKind) => void;
}

export const browserSpeechSupported = (): boolean =>
  typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);

/**
 * Phones (Android Chrome especially) let only one consumer hold the microphone. Opening a second
 * stream for the level meter steals it from speech recognition ("audio-capture"), so on phones we
 * skip the meter and let recognition own the mic.
 */
export const isMobileDevice = (): boolean =>
  typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

export function useVoice(opts: VoiceOptions) {
  const [listening, setListening] = useState(false);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  const wantRef = useRef(false);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const netFailsRef = useRef(0);
  const meterOffRef = useRef(isMobileDevice());
  const lastFinalRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });

  const releaseMic = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    ctxRef.current?.close().catch(() => undefined);
    ctxRef.current = null;
  }, []);

  /** Open the mic only for the level meter; recognition works even if this fails. */
  const openMeter = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (!wantRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      ctx.createMediaStreamSource(stream).connect(analyser);
      ctxRef.current = ctx;
      analyserRef.current = analyser;
    } catch (e) {
      const name = (e as DOMException).name;
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        wantRef.current = false;
        recRef.current?.abort();
        optsRef.current.onError('denied');
      }
    }
  }, []);

  const startRecognition = useCallback(() => {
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
          // Android Chrome can deliver the same final phrase twice; never bill it twice
          const key = (alts[0] ?? '').trim().toLowerCase();
          const now = Date.now();
          if (key && key === lastFinalRef.current.text && now - lastFinalRef.current.at < 2500) continue;
          lastFinalRef.current = { text: key, at: now };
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
        if (streamRef.current) {
          // our level meter is holding the mic: give it back to recognition and keep listening
          meterOffRef.current = true;
          releaseMic();
        } else {
          wantRef.current = false;
          optsRef.current.onError('nomic');
        }
      }
      // 'no-speech' and 'aborted' are normal: the loop restarts on 'end'
    };
    rec.onend = () => {
      recRef.current = null;
      if (wantRef.current) window.setTimeout(() => wantRef.current && startRecognition(), 120);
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

  const stop = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
    if (!recRef.current) releaseMic();
    else window.setTimeout(releaseMic, 400);
  }, [releaseMic]);

  const start = useCallback(() => {
    if (wantRef.current) return;
    if (!browserSpeechSupported()) {
      optsRef.current.onError('unsupported');
      return;
    }
    if (!window.isSecureContext) {
      optsRef.current.onError('insecure');
      return;
    }
    wantRef.current = true;
    netFailsRef.current = 0;
    setListening(true);
    startRecognition();
    if (!meterOffRef.current) void openMeter();
  }, [openMeter, startRecognition]);

  const toggle = useCallback(() => (wantRef.current ? stop() : start()), [start, stop]);

  // restart with the new language when it changes mid-listening
  useEffect(() => {
    if (!wantRef.current) return;
    stop();
    const t = window.setTimeout(start, 450);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.lang]);

  useEffect(
    () => () => {
      wantRef.current = false;
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
      releaseMic();
    },
    [releaseMic],
  );

  return { listening, start, stop, toggle, analyserRef };
}
