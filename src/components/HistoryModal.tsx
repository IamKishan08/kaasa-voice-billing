import { History, ReceiptText } from 'lucide-react';
import { Modal } from './Modal';
import { formatINR } from '../lib/gst';
import { isToday, type Invoice } from '../lib/invoice';

export function HistoryModal({ open, onClose, history, onOpen }: { open: boolean; onClose: () => void; history: Invoice[]; onOpen: (inv: Invoice) => void }) {
  const today = history.filter((h) => isToday(h.createdAt));
  const todayTotal = today.reduce((a, h) => a + h.totals.grandTotal, 0);
  return (
    <Modal open={open} onClose={onClose} title="Bill history">
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-ink-900 p-4 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-saffron-300">Today’s sales</p>
          <p className="tabular text-2xl font-extrabold">{formatINR(todayTotal)}</p>
        </div>
        <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Bills today</p>
          <p className="tabular text-2xl font-extrabold text-emerald-900">{today.length}</p>
        </div>
      </div>
      {history.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center text-slate-500">
          <History className="h-8 w-8" />
          <p>No bills yet. Finished bills appear here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-2xl ring-1 ring-slate-200">
          {history.map((h) => (
            <li key={h.no}>
              <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-slate-50" onClick={() => onOpen(h)}>
                <ReceiptText className="h-5 w-5 text-saffron-600" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink-900">{h.no}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(h.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} · {h.lines.length} items ·{' '}
                    {h.payment.toUpperCase()}
                  </p>
                </div>
                <span className="tabular font-bold text-ink-900">{formatINR(h.totals.grandTotal)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
