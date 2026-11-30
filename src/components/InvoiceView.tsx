import { formatINR, formatQty, lineAmount } from '../lib/gst';
import type { Invoice } from '../lib/invoice';
import { regionalName } from '../lib/names';
import { unitLabel } from '../lib/units';
import { amountInWords } from '../lib/words';

const PAY_LABEL = { cash: 'Cash', upi: 'UPI', card: 'Card' } as const;

/** A GST tax invoice. Prints cleanly on A4 and on 80 mm thermal paper (see index.css). */
export function InvoiceView({ inv }: { inv: Invoice }) {
  const t = inv.totals;
  const date = new Date(inv.createdAt);
  return (
    <article id="invoice-print" className="mx-auto max-w-2xl rounded-2xl bg-white p-1 text-[13px] text-ink-900 sm:p-2">
      <header className="border-b border-dashed border-slate-300 pb-3 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Tax Invoice</p>
        <h3 className="mt-1 text-xl font-extrabold">{inv.shop.shopName}</h3>
        <p className="text-xs text-slate-600">{inv.shop.address}</p>
        <p className="text-xs text-slate-600">
          GSTIN: <span className="font-semibold">{inv.shop.gstin || '—'}</span>
          {inv.shop.phone && <> · Ph: {inv.shop.phone}</>}
        </p>
      </header>

      <div className="flex flex-wrap justify-between gap-2 border-b border-dashed border-slate-300 py-2 text-xs">
        <span>
          Invoice <span className="font-bold">{inv.no}</span>
        </span>
        <span>
          {date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })},{' '}
          {date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
        </span>
        <span>
          Paid by <span className="font-bold">{PAY_LABEL[inv.payment]}</span>
        </span>
      </div>

      <table className="tabular mt-2 w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-300 text-[10px] uppercase tracking-wide text-slate-500">
            <th className="py-1.5 pr-1 font-semibold">Item</th>
            <th className="hide-thermal py-1.5 pr-1 font-semibold">HSN</th>
            <th className="py-1.5 pr-1 text-right font-semibold">Qty</th>
            <th className="py-1.5 pr-1 text-right font-semibold">Rate</th>
            <th className="hide-thermal py-1.5 pr-1 text-right font-semibold">GST</th>
            <th className="py-1.5 text-right font-semibold">Amount</th>
          </tr>
        </thead>
        <tbody>
          {inv.lines.map((l) => (
            <tr key={l.id} className="border-b border-slate-100 align-top">
              <td className="py-1.5 pr-1">
                <span className="font-semibold">{l.name}</span>
                <span className="font-tamil block text-[11px] text-slate-500" lang={regionalName(l, inv.lang ?? 'ta-IN').lang}>
                  {regionalName(l, inv.lang ?? 'ta-IN').text}
                </span>
              </td>
              <td className="hide-thermal py-1.5 pr-1 text-slate-600">{l.hsn}</td>
              <td className="py-1.5 pr-1 text-right">
                {formatQty(l.qty)} {unitLabel(l.unit, l.qty)}
              </td>
              <td className="py-1.5 pr-1 text-right">{formatINR(l.price)}</td>
              <td className="hide-thermal py-1.5 pr-1 text-right">{l.gstRate}%</td>
              <td className="py-1.5 text-right font-semibold">{formatINR(lineAmount(l.qty, l.price))}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="tabular mt-3 space-y-1 text-xs">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatINR(t.gross)}</span>
        </div>
        {t.discount > 0 && (
          <div className="flex justify-between">
            <span>Discount</span>
            <span>−{formatINR(t.discount)}</span>
          </div>
        )}
        {t.roundOff !== 0 && (
          <div className="flex justify-between">
            <span>Round-off</span>
            <span>
              {t.roundOff > 0 ? '+' : ''}
              {formatINR(t.roundOff)}
            </span>
          </div>
        )}
        <div className="flex justify-between border-y border-slate-900 py-1.5 text-base font-extrabold">
          <span>TOTAL</span>
          <span>{formatINR(t.grandTotal)}</span>
        </div>
        <p className="pt-1 text-[11px] italic text-slate-600">{amountInWords(t.grandTotal)}</p>
      </div>

      <table className="tabular mt-3 w-full text-right text-[11px]">
        <caption className="pb-1 text-left text-[10px] font-bold uppercase tracking-wide text-slate-500">GST summary</caption>
        <thead>
          <tr className="border-b border-slate-300 text-slate-500">
            <th className="py-1 text-left font-semibold">Rate</th>
            <th className="py-1 font-semibold">Taxable</th>
            <th className="py-1 font-semibold">CGST</th>
            <th className="py-1 font-semibold">SGST</th>
            <th className="hide-thermal py-1 font-semibold">Total tax</th>
          </tr>
        </thead>
        <tbody>
          {t.slabs.map((s) => (
            <tr key={s.rate} className="border-b border-slate-100">
              <td className="py-1 text-left">{s.rate}%</td>
              <td className="py-1">{formatINR(s.taxable)}</td>
              <td className="py-1">{formatINR(s.cgst)}</td>
              <td className="py-1">{formatINR(s.sgst)}</td>
              <td className="hide-thermal py-1">{formatINR(s.cgst + s.sgst)}</td>
            </tr>
          ))}
          <tr className="font-bold">
            <td className="py-1 text-left">Total</td>
            <td className="py-1">{formatINR(t.taxable)}</td>
            <td className="py-1">{formatINR(t.cgst)}</td>
            <td className="py-1">{formatINR(t.sgst)}</td>
            <td className="hide-thermal py-1">{formatINR(t.cgst + t.sgst)}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-1 text-[10px] text-slate-500">
        Prices {inv.shop.inclusive ? 'include' : 'exclude'} GST. Intra-state supply (CGST + SGST).
      </p>

      <footer className="mt-4 border-t border-dashed border-slate-300 pt-3 text-center">
        <p className="text-sm font-bold">
          Thank you! · <span className="font-tamil" lang="ta">நன்றி!</span> · धन्यवाद
        </p>
        <p className="mt-1 text-[10px] text-slate-500">Billed by voice with Kaasa · kaasa.vektorlabs.in</p>
      </footer>
    </article>
  );
}
