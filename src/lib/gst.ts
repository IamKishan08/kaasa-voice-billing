/**
 * GST maths in integer paise — no floating-point drift.
 *
 * Inclusive (default): line amount is GST-inclusive MRP × qty. Per line,
 *   CGST = SGST = round_half_up(amount × rate / (2 × (100 + rate)))
 *   taxable = amount − CGST − SGST            (so every line adds back up exactly)
 * Exclusive: taxable = amount; CGST = SGST = round_half_up(taxable × rate / 200).
 * A bill discount is applied to line amounts before the tax split, allocated proportionally
 * (largest-remainder, so the shares add up to the discount exactly). The grand total is rounded
 * half-up to the nearest rupee and the difference shown as round-off.
 */

/** Round-half-up integer division for non-negative integers. */
export function divRoundHalfUp(n: number, d: number): number {
  if (d <= 0) throw new Error('divisor must be positive');
  if (n < 0) return -divRoundHalfUp(-n, d);
  return Math.floor((2 * n + d) / (2 * d));
}

/** Rupees (≤2 decimals) → integer paise. */
export function toPaise(rupees: number): number {
  return Math.round(Number((rupees * 100).toFixed(4)));
}

export function paiseToRupees(p: number): number {
  return p / 100;
}

/** qty (≤3 decimals) × unit price in paise → amount in paise, rounded once. */
export function lineAmount(qty: number, unitPricePaise: number): number {
  const milli = Math.round(qty * 1000);
  return divRoundHalfUp(milli * unitPricePaise, 1000);
}

export type Discount = { kind: 'percent'; value: number } | { kind: 'flat'; value: number };

export interface TaxLineInput {
  amount: number; // paise
  gstRate: number;
}

export interface TaxLine {
  gross: number;
  discount: number;
  net: number;
  taxable: number;
  cgst: number;
  sgst: number;
  total: number;
  gstRate: number;
}

export interface SlabSummary {
  rate: number;
  taxable: number;
  cgst: number;
  sgst: number;
}

export interface BillTotals {
  lines: TaxLine[];
  gross: number;
  discount: number;
  taxable: number;
  cgst: number;
  sgst: number;
  total: number;
  roundOff: number;
  grandTotal: number;
  slabs: SlabSummary[];
}

export function discountAmount(gross: number, d: Discount | null): number {
  if (!d || gross <= 0 || !(d.value > 0)) return 0;
  if (d.kind === 'percent') {
    const bp = Math.round(Math.min(d.value, 100) * 100); // basis points
    return divRoundHalfUp(gross * bp, 10000);
  }
  return Math.min(toPaise(d.value), gross);
}

/** Split `total` across `weights` proportionally; integer shares that sum exactly to total. */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum <= 0 || total <= 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const shares = raw.map(Math.floor);
  let rem = total - shares.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => ({ i, frac: r - Math.floor(r) })).sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (const o of order) {
    if (rem <= 0) break;
    shares[o.i] += 1;
    rem -= 1;
  }
  return shares;
}

export function computeTotals(inputs: TaxLineInput[], discount: Discount | null = null, inclusive = true): BillTotals {
  const gross = inputs.reduce((a, l) => a + l.amount, 0);
  const disc = discountAmount(gross, discount);
  const shares = allocate(disc, inputs.map((l) => l.amount));
  const lines: TaxLine[] = inputs.map((l, i) => {
    const net = l.amount - shares[i];
    const r = l.gstRate;
    if (inclusive) {
      const half = divRoundHalfUp(net * r, 2 * (100 + r));
      return { gross: l.amount, discount: shares[i], net, taxable: net - 2 * half, cgst: half, sgst: half, total: net, gstRate: r };
    }
    const half = divRoundHalfUp(net * r, 200);
    return { gross: l.amount, discount: shares[i], net, taxable: net, cgst: half, sgst: half, total: net + 2 * half, gstRate: r };
  });
  const sum = (f: (l: TaxLine) => number) => lines.reduce((a, l) => a + f(l), 0);
  const total = sum((l) => l.total);
  const grandTotal = divRoundHalfUp(total, 100) * 100;
  const slabMap = new Map<number, SlabSummary>();
  for (const l of lines) {
    const s = slabMap.get(l.gstRate) ?? { rate: l.gstRate, taxable: 0, cgst: 0, sgst: 0 };
    s.taxable += l.taxable;
    s.cgst += l.cgst;
    s.sgst += l.sgst;
    slabMap.set(l.gstRate, s);
  }
  return {
    lines,
    gross,
    discount: disc,
    taxable: sum((l) => l.taxable),
    cgst: sum((l) => l.cgst),
    sgst: sum((l) => l.sgst),
    total,
    roundOff: grandTotal - total,
    grandTotal,
    slabs: [...slabMap.values()].sort((a, b) => a.rate - b.rate),
  };
}

/** ₹1,23,456.50 — Indian digit grouping, always two decimals. */
export function formatINR(paise: number, decimals = 2): string {
  const neg = paise < 0;
  const abs = Math.abs(paise);
  const rupees = Math.floor(abs / 100);
  const p = abs % 100;
  const s = String(rupees);
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  const grouped = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3 : last3;
  const dec = decimals ? '.' + String(p).padStart(2, '0') : '';
  return `${neg ? '−' : ''}₹${grouped}${dec}`;
}

export function formatQty(q: number): string {
  return String(Math.round(q * 1000) / 1000);
}
