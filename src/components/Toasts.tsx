import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

export type ToastKind = 'success' | 'info' | 'warn' | 'error';
export interface Toast {
  id: number;
  kind: ToastKind;
  text: string;
}

const ICON = { success: CheckCircle2, info: Info, warn: AlertTriangle, error: XCircle };
const STYLE: Record<ToastKind, string> = {
  success: 'bg-emerald-600 text-white',
  info: 'bg-ink-900 text-white',
  warn: 'bg-amber-100 text-amber-900 ring-1 ring-amber-300',
  error: 'bg-rose-600 text-white',
};

export function Toasts({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = ICON[t.kind];
          return (
            <motion.button
              key={t.id}
              layout
              onClick={() => onDismiss(t.id)}
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              className={`pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-2.5 text-left text-sm font-medium shadow-lg ${STYLE[t.kind]}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t.text}</span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
