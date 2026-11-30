import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, ReceiptText, ShoppingBasket, Trash2, Undo2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { BillLine, BillState } from '../lib/bill';
import { formatINR, formatQty, lineAmount, type BillTotals } from '../lib/gst';
import { regionalName } from '../lib/names';
import type { UiLang } from '../lib/speak';
import { unitLabel } from '../lib/units';

interface Props {
  bill: BillState;
  totals: BillTotals;
  onQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onConfirm: (id: string) => void;
  onPickAlt: (id: string, itemId: string) => void;
  onUndo: () => void;
  onClear: () => void;
  onFinalize: () => void;
  lang: UiLang;
}

const step = (l: BillLine) => (l.unit === 'kg' || l.unit === 'l' ? (l.qty < 1 ? 0.25 : 0.5) : 1);

function Row({ line, lang, onQty, onRemove, onConfirm, onPickAlt }: { line: BillLine } & Pick<Props, 'lang' | 'onQty' | 'onRemove' | 'onConfirm' | 'onPickAlt'>) {
  const pending = line.status === 'confirm';
  const second = regionalName(line, lang);
  return (
    <motion.li
      layout
      initial={{ opacity: 0, x: 24, backgroundColor: '#fff7e6' }}
      animate={{ opacity: 1, x: 0, backgroundColor: pending ? '#fffbeb' : '#ffffff' }}
      exit={{ opacity: 0, x: -24, height: 0, paddingTop: 0, paddingBottom: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
      className={`overflow-hidden px-4 py-3 sm:px-5 ${pending ? 'ring-1 ring-inset ring-amber-300' : ''}`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink-900">{line.name}</p>
          <p className="font-tamil truncate text-sm text-slate-500" lang={second.lang}>
            {second.text}
          </p>
          <p className="tabular mt-0.5 text-xs text-slate-500">
            {formatQty(line.qty)} {unitLabel(line.unit, line.qty)} × {formatINR(line.price)}
            <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">GST {line.gstRate}%</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="tabular text-base font-bold text-ink-900">{formatINR(lineAmount(line.qty, line.price))}</p>
          <div className="flex items-center gap-1">
            <button className="rounded-lg p-1.5 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50" onClick={() => onQty(line.id, line.qty - step(line))} aria-label={`Decrease ${line.name}`}>
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button className="rounded-lg p-1.5 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50" onClick={() => onQty(line.id, line.qty + step(line))} aria-label={`Increase ${line.name}`}>
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button className="rounded-lg p-1.5 text-rose-600 ring-1 ring-rose-100 hover:bg-rose-50" onClick={() => onRemove(line.id)} aria-label={`Remove ${line.name}`}>
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
      {pending && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-semibold text-amber-800">Heard “{line.heard}” — did you mean</span>
          <button className="chip bg-amber-500 text-white hover:bg-amber-600" onClick={() => onConfirm(line.id)}>
            <Check className="h-3 w-3" /> {line.name}
          </button>
          {line.alternatives.map((a) => (
            <button key={a.itemId} className="chip bg-white text-ink-800 ring-1 ring-amber-300 hover:bg-amber-100" onClick={() => onPickAlt(line.id, a.itemId)}>
              {a.name}
            </button>
          ))}
          <span className="text-amber-700">· say “yes / aama / haan” or “no”</span>
        </div>
      )}
    </motion.li>
  );
}

export function BillPanel(p: Props) {
  const { totals, bill } = p;
  const count = bill.lines.length;
  const listRef = useRef<HTMLUListElement>(null);
  const prevCount = useRef(count);
  // keep the newest line in view when items are added by voice
  useEffect(() => {
    const el = listRef.current;
    if (el && count > prevCount.current) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    prevCount.current = count;
  }, [count]);
  const row = (label: string, value: string, cls = '') => (
    <div className={`flex justify-between text-sm ${cls}`}>
      <span className="text-slate-500">{label}</span>
      <span className="tabular font-medium text-ink-800">{value}</span>
    </div>
  );
  return (
    <section className="card flex min-h-[420px] flex-col overflow-hidden" aria-label="Current bill">
      <header className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-5 w-5 text-saffron-600" />
          <h2 className="whitespace-nowrap text-base font-bold text-ink-900">Current bill</h2>
          <span className="chip whitespace-nowrap bg-slate-100 text-slate-600">{count} item{count === 1 ? '' : 's'}</span>
        </div>
        <div className="flex gap-1.5">
          <button className="btn-ghost px-3 py-1.5 text-xs" onClick={p.onUndo} disabled={!bill.history.length} aria-label="Undo">
            <Undo2 className="h-3.5 w-3.5" /> Undo
          </button>
          <button className="btn-ghost px-3 py-1.5 text-xs" onClick={p.onClear} disabled={!count} aria-label="Clear bill">
            Clear
          </button>
        </div>
      </header>

      {count === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-saffron-50 text-saffron-500">
            <ShoppingBasket className="h-8 w-8" />
          </div>
          <p className="font-semibold text-ink-800">No items yet</p>
          <p className="max-w-xs text-sm text-slate-500">
            Tap the mic and say <span className="font-semibold text-ink-800">“rendu kilo sugar, oru Aavin milk”</span> — or tap a sample.
          </p>
        </div>
      ) : (
        <ul ref={listRef} className="scrollbar-thin flex-1 divide-y divide-slate-100 overflow-y-auto md:max-h-[calc(100vh-440px)] md:min-h-[240px]">
          <AnimatePresence initial={false}>
            {bill.lines.map((l) => (
              <Row key={l.id} line={l} lang={p.lang} onQty={p.onQty} onRemove={p.onRemove} onConfirm={p.onConfirm} onPickAlt={p.onPickAlt} />
            ))}
          </AnimatePresence>
        </ul>
      )}

      <footer className="space-y-1.5 border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-5">
        {row('Subtotal (MRP)', formatINR(totals.gross))}
        {totals.discount > 0 &&
          row(
            `Discount${bill.discount?.kind === 'percent' ? ` (${bill.discount.value}%)` : ''}`,
            '−' + formatINR(totals.discount),
            '[&>span:last-child]:text-emerald-700',
          )}
        {row('Taxable value', formatINR(totals.taxable))}
        {row('CGST', formatINR(totals.cgst))}
        {row('SGST', formatINR(totals.sgst))}
        {totals.roundOff !== 0 && row('Round-off', (totals.roundOff > 0 ? '+' : '') + formatINR(totals.roundOff))}
        <div className="flex items-end justify-between pt-2">
          <span className="text-sm font-bold uppercase tracking-wide text-slate-500">Grand total</span>
          <motion.span key={totals.grandTotal} initial={{ scale: 1.08 }} animate={{ scale: 1 }} className="tabular text-3xl font-extrabold text-ink-900">
            {formatINR(totals.grandTotal)}
          </motion.span>
        </div>
        <button className="btn-saffron mt-3 w-full py-3.5 text-base" onClick={p.onFinalize} disabled={!count}>
          Finalize bill <span className="text-xs font-medium opacity-70">(say “{p.lang === 'hi-IN' ? 'bill bana do' : p.lang === 'en-IN' ? 'total' : 'bill pannu'}”)</span>
        </button>
      </footer>
    </section>
  );
}
