import { motion } from 'framer-motion';
import { Banknote, CreditCard, Mic, Smartphone } from 'lucide-react';
import { Modal } from './Modal';
import { formatINR } from '../lib/gst';
import type { PaymentMode } from '../lib/types';

const MODES: { mode: PaymentMode; label: string; say: string; Icon: typeof Banknote }[] = [
  { mode: 'cash', label: 'Cash', say: '“cash” · “panam” · “nakad”', Icon: Banknote },
  { mode: 'upi', label: 'UPI', say: '“UPI” · “GPay” · “PhonePe”', Icon: Smartphone },
  { mode: 'card', label: 'Card', say: '“card”', Icon: CreditCard },
];

export function PaymentModal({ open, total, onPick, onClose, listening }: { open: boolean; total: number; onPick: (m: PaymentMode) => void; onClose: () => void; listening: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title="How is the customer paying?">
      <div className="mb-5 rounded-2xl bg-ink-900 px-5 py-4 text-white">
        <p className="text-xs font-semibold uppercase tracking-wider text-saffron-300">Amount to collect</p>
        <p className="tabular text-4xl font-extrabold">{formatINR(total)}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {MODES.map(({ mode, label, say, Icon }, i) => (
          <motion.button
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            onClick={() => onPick(mode)}
            className="flex flex-col items-center gap-2 rounded-2xl p-4 ring-1 ring-slate-200 transition hover:bg-saffron-50 hover:ring-saffron-400"
          >
            <Icon className="h-8 w-8 text-saffron-600" />
            <span className="text-lg font-bold text-ink-900">{label}</span>
            <span className="text-center text-[11px] text-slate-500">{say}</span>
          </motion.button>
        ))}
      </div>
      <p className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Mic className={`h-4 w-4 ${listening ? 'text-saffron-500' : ''}`} />
        {listening ? 'Listening — just say the payment mode.' : 'Tap a mode, or turn on the mic and say it.'}
      </p>
    </Modal>
  );
}
