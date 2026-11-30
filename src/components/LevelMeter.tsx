import { useEffect, useRef, type MutableRefObject } from 'react';

/** Real microphone level from a Web Audio AnalyserNode, drawn on a canvas (no React re-renders per frame). */
export function LevelMeter({ analyserRef, active }: { analyserRef: MutableRefObject<AnalyserNode | null>; active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let raf = 0;
    const bars = 28;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w < 40 || h < 4) {
        // hidden (e.g. the desktop meter on a phone) — skip drawing
        raf = requestAnimationFrame(draw);
        return;
      }
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const analyser = analyserRef.current;
      let data: Uint8Array | null = null;
      if (active && analyser) {
        data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
      }
      const slot = w / bars;
      const gap = Math.min(4, slot * 0.35);
      const bw = Math.max(1, slot - gap);
      for (let i = 0; i < bars; i++) {
        // mirror around the centre for a symmetric waveform look
        const k = Math.abs(i - (bars - 1) / 2) / (bars / 2);
        const bin = data ? data[Math.floor(4 + k * 60)] / 255 : 0;
        const idle = active ? 0.08 : 0.05;
        const v = Math.max(idle, bin * (1 - k * 0.35));
        const bh = Math.max(4, v * h);
        ctx.fillStyle = active ? `rgba(255,159,28,${0.45 + v * 0.55})` : 'rgba(148,163,184,0.45)';
        const x = i * slot;
        const y = (h - bh) / 2;
        if (typeof ctx.roundRect === 'function') {
          ctx.beginPath();
          ctx.roundRect(x, y, bw, bh, Math.min(bw, bh) / 2);
          ctx.fill();
        } else ctx.fillRect(x, y, bw, bh);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [analyserRef, active]);
  return <canvas ref={canvasRef} className="h-12 w-full max-w-xs" aria-hidden="true" />;
}
