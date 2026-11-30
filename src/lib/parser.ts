/**
 * Utterance parser: transcript → clauses → (command | items with qty, unit and catalog match).
 * Deterministic, offline, no LLM.
 */
import { detectCommand, detectPayment, splitFinalize } from './commands';
import { matchTokens } from './matcher';
import { normalize } from './normalize';
import { parseNumberAt } from './numbers';
import { convertQty, isUnitToken, unitOf, type Unit } from './units';
import type { Action, CatalogItem, Command, ParsedItem, ParseResult } from './types';

/** Words that separate items in a list. */
const SEPARATORS = new Set(['and', 'um', 'matrum', 'aur', 'plus', 'then', 'also', 'apram', 'appuram', 'apparam', 'phir', 'next', 'innoru', 'aprom']);
/** Clause separators — each clause can be its own command. */
const CLAUSE_BREAKS = new Set([',', 'then', 'apram', 'appuram', 'apparam', 'phir', 'next', 'aprom']);
/** Polite / filler words that never belong to an item name. */
const FILLER = new Set([
  'add', 'podu', 'podunga', 'kodu', 'kudu', 'kudunga', 'kodunga', 'venum', 'veenum', 'vennum', 'vaenum', 'venumnga',
  'chahiye', 'dijiye', 'de', 'dena', 'do', 'give', 'me', 'please', 'pls', 'plz', 'the', 'of', 'ka', 'ki', 'ke', 'ah',
  'a', 'an', 'sir', 'anna', 'akka', 'bhaiya', 'bhai', 'madam', 'la', 'le', 'lo', 'item', 'items', 'oda', 'wala',
  'wali', 'thaanga', 'thanga', 'edunga', 'innum', 'extra', 'more', 'some', 'konjam', 'i', 'want', 'need', 'get',
  'us', 'also', 'okay', 'ok', 'hmm', 'uh', 'umm', 'like', 'just', 'only', 'mattum', 'aprm', 'and', 'with', 'is',
]);
const STRONG_UNITS = new Set(['kilo', 'kilos', 'kg', 'kgs', 'kilogram', 'litre', 'liter', 'litres', 'liters', 'ltr', 'packet', 'packets', 'pocket', 'dozen', 'gram', 'grams', 'piece', 'pieces', 'pcs', 'bottle', 'box']);

const isItemWord = (t: string) => !FILLER.has(t) && !isUnitToken(t) && !SEPARATORS.has(t) && t !== ',';

interface Group {
  tokens: string[];
}

/**
 * Split item tokens into groups, one per item. A new group starts at a separator, or at a
 * number when the current group already has both a quantity and an item, or at an item word
 * after a trailing quantity ("sugar rendu kilo aavin milk").
 */
export function segment(tokens: string[]): Group[] {
  const groups: Group[] = [];
  let cur: string[] = [];
  let hasItem = false;
  let hasQty = false;
  let qtyAfterItem = false;
  const flush = () => {
    if (cur.length) groups.push({ tokens: cur });
    cur = [];
    hasItem = hasQty = qtyAfterItem = false;
  };
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    const num = parseNumberAt(tokens, i, isUnitToken);
    if (num) {
      if (hasQty && hasItem) flush();
      else if (hasQty && !hasItem) flush();
      if (hasItem) qtyAfterItem = true;
      cur.push(...tokens.slice(i, i + num.length));
      hasQty = true;
      i += num.length;
      continue;
    }
    if (SEPARATORS.has(t) || t === ',') {
      flush();
      i++;
      continue;
    }
    if (isItemWord(t)) {
      if (qtyAfterItem) flush();
      hasItem = true;
    }
    cur.push(t);
    i++;
  }
  flush();
  return groups;
}

interface GroupParse {
  qty: number | null;
  unit: Unit | null;
  itemTokens: string[];
}

export function parseGroup(tokens: string[]): GroupParse {
  let qty: number | null = null;
  let unit: Unit | null = null;
  const used = new Set<number>();
  for (let i = 0; i < tokens.length; i++) {
    const n = parseNumberAt(tokens, i, isUnitToken);
    if (!n) continue;
    qty = n.value;
    for (let k = i; k < i + n.length; k++) used.add(k);
    const u = tokens[i + n.length];
    if (u && isUnitToken(u)) {
      unit = unitOf(u);
      used.add(i + n.length);
    }
    break;
  }
  if (!unit) {
    const ui = tokens.findIndex((t, i) => !used.has(i) && STRONG_UNITS.has(t));
    if (ui >= 0) {
      unit = unitOf(tokens[ui]);
      used.add(ui);
    }
  }
  const itemTokens = tokens.filter((t, i) => !used.has(i) && !FILLER.has(t));
  return { qty, unit, itemTokens };
}

function toParsed(gp: GroupParse, catalog: CatalogItem[], tokensOverride?: string[], qtyOverride?: number | null): ParsedItem {
  const itemTokens = tokensOverride ?? gp.itemTokens;
  const m = matchTokens(itemTokens, catalog);
  const spokenQty = qtyOverride !== undefined ? qtyOverride : gp.qty;
  const spokenUnit = qtyOverride !== undefined && qtyOverride === null ? null : gp.unit;
  let qty = spokenQty ?? 1;
  if (m.item) qty = convertQty(qty, spokenUnit, m.item.unit, m.item.pack);
  else if (spokenUnit === 'dozen') qty *= 12;
  if (!(qty > 0)) qty = 1;
  return { ...m, phrase: itemTokens.join(' '), qty, spokenQty, spokenUnit };
}

/**
 * When a group with several words matches poorly as a whole ("sugar aavin milk"), try splitting
 * it into consecutive spans that each match well. The quantity attaches to the first span.
 */
function splitSpans(tokens: string[], catalog: CatalogItem[]): string[][] | null {
  const n = tokens.length;
  if (n < 2 || n > 10) return null;
  // DP over token positions: fewest spans first (keeps "aavin milk" together), then best score
  type Cell = { count: number; score: number; spans: string[][] } | null;
  const best: Cell[] = Array.from({ length: n + 1 }, () => null);
  best[0] = { count: 0, score: 0, spans: [] };
  for (let end = 1; end <= n; end++) {
    for (let start = Math.max(0, end - 4); start < end; start++) {
      const prev = best[start];
      if (!prev) continue;
      const span = tokens.slice(start, end);
      const m = matchTokens(span, catalog);
      if (m.status !== 'ok') continue;
      const cand = { count: prev.count + 1, score: prev.score + m.score, spans: [...prev.spans, span] };
      const cur = best[end];
      if (!cur || cand.count < cur.count || (cand.count === cur.count && cand.score > cur.score)) best[end] = cand;
    }
  }
  const res = best[n];
  return res && res.spans.length >= 2 ? res.spans : null;
}

export function parseItems(tokens: string[], catalog: CatalogItem[]): ParsedItem[] {
  const out: ParsedItem[] = [];
  let pendingQty: { qty: number | null; unit: Unit | null } | null = null;
  for (const g of segment(tokens)) {
    const gp = parseGroup(g.tokens);
    if (!gp.itemTokens.length) {
      // a bare quantity: attach to the previous item if it had none ("sugar, rendu kilo")
      const prev = out[out.length - 1];
      if (prev && prev.spokenQty === null && prev.item && gp.qty !== null) {
        out[out.length - 1] = toParsed({ ...gp, itemTokens: prev.phrase.split(' ') }, catalog);
      } else pendingQty = { qty: gp.qty, unit: gp.unit };
      continue;
    }
    if (pendingQty && gp.qty === null) {
      gp.qty = pendingQty.qty;
      gp.unit = pendingQty.unit;
    }
    pendingQty = null;
    const whole = toParsed(gp, catalog);
    if (whole.status !== 'ok') {
      const spans = splitSpans(gp.itemTokens, catalog);
      if (spans) {
        // adjacent spans naming the same product ("Fortune" + "sarson tel") are one item
        const merged: string[][] = [];
        let prevId: string | null = null;
        for (const span of spans) {
          const id = matchTokens(span, catalog).item?.id ?? null;
          if (id && id === prevId) merged[merged.length - 1] = [...merged[merged.length - 1], ...span];
          else merged.push(span);
          prevId = id;
        }
        if (merged.length === 1) {
          // every piece confidently names the same product: one line, keeping the full heard phrase
          out.push({ ...toParsed(gp, catalog, spans[0]), phrase: merged[0].join(' ') });
          continue;
        }
        merged.forEach((span, i) => out.push(toParsed(gp, catalog, span, i === 0 ? gp.qty : null)));
        continue;
      }
    }
    out.push(whole);
  }
  return out;
}

/** Break an utterance into clauses at commas / "then" so "sugar vendam, rendu kilo rice" works. */
function clauses(tokens: string[]): string[][] {
  const out: string[][] = [];
  let cur: string[] = [];
  for (const t of tokens) {
    if (CLAUSE_BREAKS.has(t)) {
      if (cur.length) out.push(cur);
      cur = [];
    } else cur.push(t);
  }
  if (cur.length) out.push(cur);
  return out;
}

function parseClause(tokens: string[], catalog: CatalogItem[], actions: Action[]): void {
  const fin = splitFinalize(tokens);
  if (fin) {
    if (fin.before.length) parseClause(fin.before, catalog, actions);
    actions.push({ kind: 'command', command: { type: 'finalize' } });
    const mode = fin.after.length ? detectPayment(fin.after) : null;
    if (mode) actions.push({ kind: 'command', command: { type: 'payment', mode } });
    return;
  }
  const cmd: Command | null = detectCommand(tokens);
  if (cmd) {
    actions.push({ kind: 'command', command: cmd });
    return;
  }
  const items = parseItems(tokens, catalog);
  if (items.length) {
    const last = actions[actions.length - 1];
    if (last && last.kind === 'items') last.items.push(...items);
    else actions.push({ kind: 'items', items });
  }
}

export function parseUtterance(transcript: string, catalog: CatalogItem[]): ParseResult {
  const normalized = normalize(transcript);
  const tokens = normalized ? normalized.split(' ') : [];
  const actions: Action[] = [];
  const cls = clauses(tokens);
  // an item list split by commas should stay one list: parse clause by clause, merging items
  for (const c of cls) parseClause(c, catalog, actions);
  return { transcript, normalized, actions };
}

/** How "useful" a parse is — used to pick the best of the recogniser's alternatives. */
export function parseQuality(p: ParseResult): number {
  let s = 0;
  for (const a of p.actions) {
    if (a.kind === 'command') s += 2;
    else
      for (const it of a.items) {
        if (it.status === 'ok') s += 1 + it.score;
        else if (it.status === 'confirm') s += it.score * 0.6;
        else s -= 0.5;
      }
  }
  return s;
}

/** Parse every alternative transcript and keep the one that understood the most. Ties → first. */
export function chooseBest(alternatives: string[], catalog: CatalogItem[]): ParseResult {
  let best: ParseResult | null = null;
  let bestQ = -Infinity;
  for (const alt of alternatives) {
    if (!alt.trim()) continue;
    const p = parseUtterance(alt, catalog);
    const q = parseQuality(p);
    if (q > bestQ + 1e-9) {
      best = p;
      bestQ = q;
    }
  }
  return best ?? parseUtterance(alternatives[0] ?? '', catalog);
}
