import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CornerDownLeft, Keyboard, Sparkles } from 'lucide-react';
import { useState, type MutableRefObject } from 'react';
import { LevelMeter } from './LevelMeter';
import { MicButton, type Phase } from './MicButton';
import { SAMPLE_PHRASES } from '../data/samples';
import { formatQty } from '../lib/gst';
import { unitLabel } from '../lib/units';
import type { Command, ParseResult } from '../lib/types';

interface Props {
  phase: Phase;
  onMic: () => void;
  analyserRef: MutableRefObject<AnalyserNode | null>;
  interim: string;
  finalText: string;
  lastParse: ParseResult | null;
  banner: string | null;
  engineNote: string;
  onSample: (text: string) => void;
  onSubmitText: (text: string) => void;
}

export function commandLabel(c: Command): string {
  switch (c.type) {
    case 'finalize':
      return 'Finalize bill';
    case 'payment':
      return `Payment: ${c.mode.toUpperCase()}`;
    case 'remove':
      return `Remove “${c.query}”`;
    case 'setQty':
      return `Change “${c.query}” → ${formatQty(c.qty)}${c.unit ? ' ' + c.unit : ''}`;
    case 'undo':
      return 'Undo';
    case 'clear':
      return 'Clear bill';
    case 'discount':
      return c.value === 0 ? 'Remove discount' : c.kind === 'percent' ? `Discount ${c.value}%` : `Discount ₹${c.value}`;
    case 'confirm':
      return 'Yes, confirm';
    case 'deny':
      return 'No, remove suggestion';
  }
}

function UnderstoodChips({ parse }: { parse: ParseResult }) {
  const chips: { key: string; text: string; tone: string; title?: string }[] = [];
  parse.actions.forEach((a, i) => {
    if (a.kind === 'command') {
      chips.push({ key: `c${i}`, text: commandLabel(a.command), tone: 'bg-indigo-100 text-indigo-800 ring-indigo-200' });
    } else
      a.items.forEach((it, j) => {
        if (!it.item) {
          chips.push({ key: `i${i}-${j}`, text: `Not found: “${it.phrase}”`, tone: 'bg-rose-50 text-rose-700 ring-rose-200' });
          return;
        }
        const tone =
          it.status === 'ok' ? 'bg-emerald-50 text-emerald-800 ring-emerald-200' : 'bg-amber-50 text-amber-800 ring-amber-300';
        chips.push({
          key: `i${i}-${j}`,
          text: `${formatQty(it.qty)} ${unitLabel(it.item.unit, it.qty)} · ${it.item.name}${it.status === 'confirm' ? ' ?' : ''}`,
          tone,
          title: `heard “${it.phrase}” · match ${Math.round(it.score * 100)}%`,
        });
      });
  });
  if (!chips.length) return <p className="text-sm text-slate-400">Didn’t catch an item — try again or tap a sample.</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {chips.map((c, idx) => (
        <motion.span
          key={c.key}
          title={c.title}
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: idx * 0.05 }}
          className={`chip ring-1 ${c.tone}`}
        >
          {c.text}
        </motion.span>
      ))}
    </div>
  );
}

const PHASE_TEXT: Record<Phase, string> = {
  idle: 'Tap the mic or press Space',
  listening: 'Listening… speak your items',
  processing: 'Understanding…',
  added: 'Added to bill',
};

export function VoicePanel(p: Props) {
  const [typed, setTyped] = useState('');
  const submit = () => {
    const t = typed.trim();
    if (!t) return;
    p.onSubmitText(t);
    setTyped('');
  };
  return (
    <section className="card flex flex-col gap-5 p-5 sm:p-6" aria-label="Voice input">
      {p.banner && (
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900 ring-1 ring-amber-200" role="status">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{p.banner}</span>
        </div>
      )}

      <div className="hidden flex-col items-center gap-3 pt-2 md:flex">
        <MicButton phase={p.phase} onClick={p.onMic} />
        <LevelMeter analyserRef={p.analyserRef} active={p.phase !== 'idle'} />
        <p className="text-sm font-semibold text-ink-800">{PHASE_TEXT[p.phase]}</p>
        <p className="text-xs text-slate-500">{p.engineNote}</p>
      </div>
      <div className="flex items-center justify-between gap-3 md:hidden">
        <div>
          <p className="text-sm font-semibold text-ink-800">{PHASE_TEXT[p.phase]}</p>
          <p className="text-xs text-slate-500">{p.engineNote}</p>
        </div>
        <div className="w-32">
          <LevelMeter analyserRef={p.analyserRef} active={p.phase !== 'idle'} />
        </div>
      </div>

      <div className="min-h-[88px] rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100" aria-live="polite">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">You said</p>
        {p.interim || p.finalText ? (
          <p className="text-lg leading-snug">
            {p.finalText && <span className="font-bold text-ink-900">{p.finalText} </span>}
            {p.interim && <span className="text-slate-400">{p.interim}</span>}
          </p>
        ) : (
          <p className="text-slate-400">
            e.g. <span className="font-medium text-slate-500">“rendu kilo sugar, oru Aavin milk”</span>
          </p>
        )}
        <AnimatePresence mode="wait">
          {p.lastParse && (
            <motion.div key={p.lastParse.transcript} className="mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">What I understood</p>
              <UnderstoodChips parse={p.lastParse} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-saffron-500" /> Try a sample — no mic needed
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PHRASES.map((s) => (
            <button
              key={s.text}
              onClick={() => p.onSample(s.text)}
              className="group rounded-xl bg-white px-3 py-2 text-left text-xs ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:ring-saffron-400"
              title={s.text}
            >
              <span className="block text-[10px] font-bold uppercase tracking-wide text-saffron-600">{s.lang}</span>
              <span className="line-clamp-1 max-w-[15rem] font-medium text-ink-800">{s.text}</span>
            </button>
          ))}
        </div>
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <label className="relative flex-1">
          <span className="sr-only">Type what you’d say</span>
          <Keyboard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Type what you’d say…"
            aria-label="Type what you'd say"
          />
        </label>
        <button className="btn-primary" type="submit" aria-label="Add typed text">
          <CornerDownLeft className="h-4 w-4" /> <span className="hidden sm:inline">Add</span>
        </button>
      </form>
    </section>
  );
}
