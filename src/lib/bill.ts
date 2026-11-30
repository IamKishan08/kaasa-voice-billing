/**
 * Bill state machine: applies parsed voice actions to the bill. Pure — the React app and the
 * tests drive exactly the same code.
 */
import { computeTotals, lineAmount, toPaise, type BillTotals, type Discount } from './gst';
import { matchPhrase } from './matcher';
import { convertQty, round3, type CatalogUnit } from './units';
import type { Candidate, CatalogItem, Command, GstRate, ParsedItem, ParseResult, PaymentMode } from './types';

export interface BillLine {
  id: string;
  itemId: string;
  name: string;
  nameTa: string;
  nameHi?: string;
  unit: CatalogUnit;
  qty: number;
  /** unit price in paise */
  price: number;
  gstRate: GstRate;
  hsn: string;
  /** 'confirm' = added from a 0.6–0.85 match; shopkeeper should say yes/no */
  status: 'ok' | 'confirm';
  score: number;
  heard: string;
  alternatives: { itemId: string; name: string; nameTa: string; score: number }[];
}

export interface BillState {
  lines: BillLine[];
  discount: Discount | null;
  /** snapshots for undo */
  history: { lines: BillLine[]; discount: Discount | null }[];
  seq: number;
}

export type BillEvent =
  | { kind: 'added'; name: string; qty: number; unit: CatalogUnit; status: 'ok' | 'confirm' }
  | { kind: 'updated'; name: string; qty: number; unit: CatalogUnit }
  | { kind: 'removed'; name: string }
  | { kind: 'notFound'; phrase: string; suggestions: string[] }
  | { kind: 'confirmed'; name: string }
  | { kind: 'undone' }
  | { kind: 'cleared' }
  | { kind: 'discount'; discount: Discount | null }
  | { kind: 'nothing'; reason: 'empty' | 'noPending' | 'notInBill' | 'nothingToUndo'; detail?: string };

export interface ApplyOutcome {
  state: BillState;
  events: BillEvent[];
  finalize: boolean;
  payment: PaymentMode | null;
}

export const emptyBill = (): BillState => ({ lines: [], discount: null, history: [], seq: 0 });

function snapshot(s: BillState): BillState {
  return { ...s, history: [...s.history.slice(-30), { lines: s.lines, discount: s.discount }] };
}

const altOf = (c: Candidate) => ({ itemId: c.item.id, name: c.item.name, nameTa: c.item.nameTa, score: c.score });

function lineFrom(p: ParsedItem, item: CatalogItem, id: string): BillLine {
  return {
    id,
    itemId: item.id,
    name: item.name,
    nameTa: item.nameTa,
    nameHi: item.nameHi,
    unit: item.unit,
    qty: round3(p.qty),
    price: toPaise(item.price),
    gstRate: item.gstRate,
    hsn: item.hsn,
    status: p.status === 'ok' ? 'ok' : 'confirm',
    score: p.score,
    heard: p.phrase,
    alternatives: p.alternatives.map(altOf),
  };
}

export function addItem(state: BillState, p: ParsedItem, events: BillEvent[]): BillState {
  if (!p.item || p.status === 'notfound') {
    events.push({ kind: 'notFound', phrase: p.phrase, suggestions: p.alternatives.map((a) => a.item.name) });
    return state;
  }
  const item = p.item;
  const existing = state.lines.find((l) => l.itemId === item.id && l.status === 'ok');
  if (existing && p.status === 'ok') {
    const qty = round3(existing.qty + p.qty);
    events.push({ kind: 'updated', name: item.name, qty, unit: item.unit });
    return { ...state, lines: state.lines.map((l) => (l === existing ? { ...l, qty } : l)) };
  }
  const seq = state.seq + 1;
  events.push({ kind: 'added', name: item.name, qty: round3(p.qty), unit: item.unit, status: p.status === 'ok' ? 'ok' : 'confirm' });
  return { ...state, seq, lines: [...state.lines, lineFrom(p, item, `L${seq}`)] };
}

/** Find the bill line a spoken name refers to — matched only against items already on the bill. */
export function findLine(state: BillState, query: string, catalog: CatalogItem[]): BillLine | null {
  if (!state.lines.length) return null;
  const onBill = new Set(state.lines.map((l) => l.itemId));
  const subset = catalog.filter((c) => onBill.has(c.id));
  const m = matchPhrase(query, subset);
  if (m.item && m.score >= 0.6) {
    const hits = state.lines.filter((l) => l.itemId === m.item!.id);
    return hits[hits.length - 1] ?? null;
  }
  return null;
}

function applyCommand(
  state: BillState,
  cmd: Command,
  catalog: CatalogItem[],
  events: BillEvent[],
): { state: BillState; finalize?: boolean; payment?: PaymentMode } {
  switch (cmd.type) {
    case 'finalize':
      return { state, finalize: true };
    case 'payment':
      return { state, payment: cmd.mode };
    case 'clear':
      if (!state.lines.length && !state.discount) {
        events.push({ kind: 'nothing', reason: 'empty' });
        return { state };
      }
      events.push({ kind: 'cleared' });
      return { state: { ...snapshot(state), lines: [], discount: null } };
    case 'undo': {
      const prev = state.history[state.history.length - 1];
      if (!prev) {
        events.push({ kind: 'nothing', reason: 'nothingToUndo' });
        return { state };
      }
      events.push({ kind: 'undone' });
      return { state: { ...state, lines: prev.lines, discount: prev.discount, history: state.history.slice(0, -1) } };
    }
    case 'discount': {
      const discount: Discount | null = cmd.value > 0 ? { kind: cmd.kind, value: cmd.value } : null;
      events.push({ kind: 'discount', discount });
      return { state: { ...snapshot(state), discount } };
    }
    case 'confirm': {
      const pending = [...state.lines].reverse().find((l) => l.status === 'confirm');
      if (!pending) {
        events.push({ kind: 'nothing', reason: 'noPending' });
        return { state };
      }
      events.push({ kind: 'confirmed', name: pending.name });
      return { state: { ...snapshot(state), lines: mergeConfirmed(state.lines, pending.id) } };
    }
    case 'deny': {
      const pending = [...state.lines].reverse().find((l) => l.status === 'confirm');
      if (!pending) {
        events.push({ kind: 'nothing', reason: 'noPending' });
        return { state };
      }
      events.push({ kind: 'removed', name: pending.name });
      return { state: { ...snapshot(state), lines: state.lines.filter((l) => l.id !== pending.id) } };
    }
    case 'remove': {
      const line = findLine(state, cmd.query, catalog);
      if (!line) {
        events.push({ kind: 'nothing', reason: 'notInBill', detail: cmd.query });
        return { state };
      }
      events.push({ kind: 'removed', name: line.name });
      return { state: { ...snapshot(state), lines: state.lines.filter((l) => l.id !== line.id) } };
    }
    case 'setQty': {
      const line = findLine(state, cmd.query, catalog);
      if (!line) {
        // not on the bill yet → treat "sugar moonu kilo pannu" as an add
        const m = matchPhrase(cmd.query, catalog);
        const p: ParsedItem = {
          ...m,
          phrase: cmd.query,
          qty: m.item ? convertQty(cmd.qty, cmd.unit, m.item.unit, m.item.pack) : cmd.qty,
          spokenQty: cmd.qty,
          spokenUnit: cmd.unit,
        };
        return { state: addItem(snapshot(state), p, events) };
      }
      const qty = round3(convertQty(cmd.qty, cmd.unit, line.unit, catalog.find((c) => c.id === line.itemId)?.pack));
      if (qty <= 0) {
        events.push({ kind: 'removed', name: line.name });
        return { state: { ...snapshot(state), lines: state.lines.filter((l) => l.id !== line.id) } };
      }
      events.push({ kind: 'updated', name: line.name, qty, unit: line.unit });
      return { state: { ...snapshot(state), lines: state.lines.map((l) => (l.id === line.id ? { ...l, qty, status: 'ok' } : l)) } };
    }
  }
}

/** Confirm a pending line; if the same item is already on the bill, merge quantities. */
function mergeConfirmed(lines: BillLine[], id: string): BillLine[] {
  const line = lines.find((l) => l.id === id);
  if (!line) return lines;
  const twin = lines.find((l) => l.id !== id && l.itemId === line.itemId && l.status === 'ok');
  if (twin) return lines.filter((l) => l.id !== id).map((l) => (l === twin ? { ...l, qty: round3(l.qty + line.qty) } : l));
  return lines.map((l) => (l.id === id ? { ...l, status: 'ok' as const, alternatives: [] } : l));
}

export function applyParse(state: BillState, result: ParseResult, catalog: CatalogItem[]): ApplyOutcome {
  const events: BillEvent[] = [];
  let s = state;
  let finalize = false;
  let payment: PaymentMode | null = null;
  for (const action of result.actions) {
    if (action.kind === 'items') {
      const before = s;
      for (const it of action.items) s = addItem(s, it, events);
      if (s !== before) s = { ...s, history: [...before.history.slice(-30), { lines: before.lines, discount: before.discount }] };
    } else {
      const r = applyCommand(s, action.command, catalog, events);
      s = r.state;
      if (r.finalize) finalize = true;
      if (r.payment) payment = r.payment;
    }
  }
  return { state: s, events, finalize, payment };
}

/* ---------- direct UI edits (tap) ---------- */

export function setLineQty(state: BillState, id: string, qty: number): BillState {
  const q = round3(qty);
  if (q <= 0) return removeLine(state, id);
  return { ...snapshot(state), lines: state.lines.map((l) => (l.id === id ? { ...l, qty: q } : l)) };
}

export function removeLine(state: BillState, id: string): BillState {
  return { ...snapshot(state), lines: state.lines.filter((l) => l.id !== id) };
}

export function confirmLine(state: BillState, id: string): BillState {
  return { ...snapshot(state), lines: mergeConfirmed(state.lines, id) };
}

/** Replace a suggested line with one of its alternatives (the "Did you mean…" pill). */
export function replaceLineItem(state: BillState, id: string, item: CatalogItem): BillState {
  const lines = state.lines.map((l) =>
    l.id === id
      ? { ...l, itemId: item.id, name: item.name, nameTa: item.nameTa, nameHi: item.nameHi, unit: item.unit, price: toPaise(item.price), gstRate: item.gstRate, hsn: item.hsn, status: 'ok' as const, score: 1, alternatives: [] }
      : l,
  );
  return { ...snapshot(state), lines };
}

export function billTotals(state: BillState, inclusive = true): BillTotals {
  return computeTotals(
    state.lines.map((l) => ({ amount: lineAmount(l.qty, l.price), gstRate: l.gstRate })),
    state.discount,
    inclusive,
  );
}
