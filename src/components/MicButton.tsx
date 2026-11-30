import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Mic, Square } from 'lucide-react';

export type Phase = 'idle' | 'listening' | 'processing' | 'added';

interface Props {
  phase: Phase;
  onClick: () => void;
  size?: 'lg' | 'md';
  disabled?: boolean;
}

export function MicButton({ phase, onClick, size = 'lg', disabled }: Props) {
  const active = phase !== 'idle';
  const dim = size === 'lg' ? 'h-28 w-28' : 'h-20 w-20';
  const icon = size === 'lg' ? 'h-11 w-11' : 'h-8 w-8';
  const label = active ? 'Stop listening (Space)' : 'Start listening (Space)';
  return (
    <div className="relative grid place-items-center">
      <AnimatePresence>
        {phase === 'listening' &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className={`absolute ${dim} rounded-full bg-saffron-500/30`}
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.9, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.6, ease: 'easeOut' }}
            />
          ))}
      </AnimatePresence>
      <motion.button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-pressed={active}
        title={label}
        whileTap={{ scale: 0.94 }}
        className={`relative z-10 grid ${dim} place-items-center rounded-full shadow-xl transition-colors focus-visible:ring-4 focus-visible:ring-saffron-300 disabled:opacity-50 ${
          phase === 'added'
            ? 'bg-emerald-500 text-white shadow-emerald-500/40'
            : active
              ? 'bg-saffron-500 text-ink-950 shadow-saffron-500/50'
              : 'bg-ink-900 text-saffron-400 shadow-ink-900/40 hover:bg-ink-800'
        }`}
      >
        {phase === 'processing' ? (
          <Loader2 className={`${icon} animate-spin`} />
        ) : phase === 'added' ? (
          <Check className={icon} strokeWidth={3} />
        ) : active ? (
          <Square className={size === 'lg' ? 'h-8 w-8' : 'h-6 w-6'} fill="currentColor" />
        ) : (
          <Mic className={icon} strokeWidth={2.2} />
        )}
      </motion.button>
    </div>
  );
}
