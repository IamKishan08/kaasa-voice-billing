/**
 * Voice-command detection (runs before item parsing). Works on normalized tokens, so Tamil and
 * Devanagari words have already been mapped to their latin forms by normalize().
 */
import { findNumber } from './numbers';
import { isUnitToken, unitOf } from './units';
import type { Command, PaymentMode } from './types';

const phrases = (list: string[]) => list.map((p) => p.split(' '));

const CLEAR = phrases([
  'clear bill', 'clear all', 'clear', 'ellam cancel', 'ellam vendam', 'ellathayum cancel', 'new bill',
  'puthu bill', 'pudhu bill', 'naya bill', 'reset', 'reset bill', 'sab hatao', 'sab cancel', 'cancel all',
  'cancel bill', 'cancel the bill', 'start again',
]);

const UNDO = phrases([
  'undo', 'last item vendam', 'last vendam', 'last item venda', 'kadaisi vendam', 'kadaisi item vendam',
  'pichhla hatao', 'pichla hatao', 'pichhla item hatao', 'last hatao', 'remove last', 'remove last item',
  'remove the last item', 'delete last', 'delete last item', 'last item remove', 'last item cancel',
  'cancel last', 'cancel last item', 'go back',
]);

const FINALIZE = phrases([
  'bill pannu', 'bill pannunga', 'bill panni', 'bill podu', 'bill podunga', 'bill poodu', 'bill bana do',
  'bill banao', 'bill bana', 'bill karo', 'bill kar do', 'bill kardo', 'bill print', 'make bill',
  'make the bill', 'generate bill', 'print bill', 'print the bill', 'print', 'total', 'total enna',
  'mottham', 'finish', 'done', 'mudinchidhu', 'mudinjidhu', 'mudinjathu', 'mudinjiduchu', 'checkout',
  'check out', 'thats all', 'that is all', 'bas itna', 'avlo thaan', 'avlodhan', 'avlothan', 'avlo than',
]);

const PAYMENT: Record<string, PaymentMode> = {
  cash: 'cash', kash: 'cash', nakad: 'cash', panam: 'cash', rokda: 'cash',
  upi: 'upi', gpay: 'upi', googlepay: 'upi', phonepe: 'upi', paytm: 'upi', bhim: 'upi', qr: 'upi', online: 'upi',
  card: 'card', debit: 'card', credit: 'card', swipe: 'card',
};
const PAYMENT_PAIRS: Record<string, PaymentMode> = { 'google pay': 'upi', 'phone pe': 'upi', 'g pay': 'upi' };
const PAYMENT_FILLER = new Set(['la', 'le', 'se', 'mein', 'payment', 'pay', 'by', 'through', 'via', 'paid', 'mode', 'in', 'il', 'ah', 'than', 'thaan', 'only', 'pannunga', 'pannu', 'karo', 'card']);

const YES = new Set(['yes', 'yeah', 'yep', 'yup', 'aama', 'aamaa', 'ama', 'aam', 'haan', 'han', 'haa', 'ha', 'ji', 'ok', 'okay', 'sari', 'seri', 'correct', 'right', 'confirm', 'theek', 'hai', 'ithu', 'adhu', 'add', 'that', 'one', 'pannu']);
const YES_CORE = new Set(['yes', 'yeah', 'yep', 'yup', 'aama', 'aamaa', 'ama', 'aam', 'haan', 'han', 'haa', 'ok', 'okay', 'sari', 'seri', 'correct', 'right', 'confirm', 'theek']);
const NO = new Set(['no', 'nope', 'illa', 'illai', 'nahi', 'nahin', 'na', 'vendam', 'venda', 'wrong', 'thappu', 'galat', 'not', 'that', 'cancel']);
const NO_CORE = new Set(['no', 'nope', 'illa', 'illai', 'nahi', 'nahin', 'vendam', 'venda', 'wrong', 'thappu', 'galat']);

const DISCOUNT_WORDS = new Set(['discount', 'kazhivu', 'thallupadi', 'chhoot', 'chhut', 'chut', 'off', 'concession', 'kammi', 'less']);
const PERCENT_WORDS = new Set(['percent', 'percentage', 'per', 'sathaveetham', 'pratishat', 'pc']);
const RUPEE_WORDS = new Set(['rupees', 'rupee', 'rs', 'rupaye', 'rupay', 'rupa', 'ruba', 'roopa', 'inr', 'bucks']);

const REMOVE_PREFIX = new Set(['remove', 'delete', 'cancel', 'hatao', 'eduthudu', 'eduthudunga', 'edu', 'drop', 'minus', 'nikalo']);
const REMOVE_SUFFIX = phrases([
  'vendam', 'venda', 'venam', 'vaendam', 'vendaam', 'hatao', 'hata do', 'hatado', 'hata dijiye', 'nikalo',
  'nikal do', 'remove', 'remove pannu', 'remove pannunga', 'cancel', 'cancel pannu', 'delete', 'eduthudu',
  'eduthudunga', 'mat do', 'nahi chahiye', 'venaam',
]);

const SET_VERBS = new Set(['change', 'make', 'set', 'update', 'pannu', 'panni', 'pannunga', 'karo', 'kar', 'kardo', 'aakku', 'akku', 'aakkunga', 'maathu', 'maaththu', 'mathu', 'badlo', 'badal', 'correct', 'podunga']);
const SET_GLUE = new Set(['to', 'ko', 'as', 'into', 'aa', 'ah', 'do', 'it', 'the', 'quantity', 'qty']);
const ADD_WORDS = new Set(['add', 'innum', 'extra', 'more', 'aur', 'plus', 'additional']);

/** Find a phrase (token sequence) in tokens; returns its start index or -1. */
export function findPhrase(tokens: string[], phrase: string[]): number {
  outer: for (let i = 0; i + phrase.length <= tokens.length; i++) {
    for (let j = 0; j < phrase.length; j++) if (tokens[i + j] !== phrase[j]) continue outer;
    return i;
  }
  return -1;
}

function isExactly(tokens: string[], list: string[][]): boolean {
  return list.some((p) => p.length === tokens.length && findPhrase(tokens, p) === 0);
}

function detectPayment(tokens: string[]): PaymentMode | null {
  const joined = tokens.join(' ');
  for (const [k, v] of Object.entries(PAYMENT_PAIRS)) if (joined.includes(k)) return v;
  for (const t of tokens) if (t in PAYMENT && t !== 'card') return PAYMENT[t];
  if (tokens.includes('card')) return 'card';
  return null;
}

/** A payment-only clause: "cash", "UPI la", "GPay", "card se". */
function paymentOnly(tokens: string[]): PaymentMode | null {
  const mode = detectPayment(tokens);
  if (!mode || tokens.length > 4) return null;
  const rest = tokens.filter((t) => !(t in PAYMENT) && !PAYMENT_FILLER.has(t) && !['google', 'phone', 'pe', 'g'].includes(t));
  return rest.length === 0 ? mode : null;
}

export interface FinalizeSplit {
  before: string[];
  after: string[];
}

/** Locate a finalize phrase; tokens before it may be items ("rendu kilo sugar, bill pannu"). */
export function splitFinalize(tokens: string[]): FinalizeSplit | null {
  let best: { at: number; len: number } | null = null;
  for (const p of FINALIZE) {
    const at = findPhrase(tokens, p);
    if (at >= 0 && (!best || at < best.at || (at === best.at && p.length > best.len))) best = { at, len: p.length };
  }
  if (!best) return null;
  return { before: tokens.slice(0, best.at), after: tokens.slice(best.at + best.len) };
}

function detectDiscount(tokens: string[]): Command | null {
  if (!tokens.some((t) => DISCOUNT_WORDS.has(t))) return null;
  // "remove discount", "no discount", "discount vendam"
  if (tokens.some((t) => ['remove', 'no', 'vendam', 'venda', 'hatao', 'cancel', 'illa', 'nahi'].includes(t)) && !findNumber(tokens)) {
    return { type: 'discount', kind: 'flat', value: 0 };
  }
  const n = findNumber(tokens.filter((t) => t !== 'a' && t !== 'per'));
  if (!n) return null;
  const isPercent = tokens.some((t) => PERCENT_WORDS.has(t));
  const isRupee = tokens.some((t) => RUPEE_WORDS.has(t));
  const kind = isPercent ? 'percent' : isRupee ? 'flat' : n.value <= 50 ? 'percent' : 'flat';
  if (kind === 'percent' && n.value > 100) return null;
  return { type: 'discount', kind, value: n.value };
}

function detectRemove(tokens: string[]): Command | null {
  if (REMOVE_PREFIX.has(tokens[0]) && tokens.length > 1) {
    return { type: 'remove', query: tokens.slice(1).filter((t) => t !== 'the' && t !== 'item').join(' ') };
  }
  for (const p of REMOVE_SUFFIX) {
    const at = findPhrase(tokens, p);
    if (at > 0 && at + p.length === tokens.length) {
      const q = tokens.slice(0, at).filter((t) => !['the', 'item', 'that', 'antha', 'andha', 'wo', 'yeh', 'ye'].includes(t));
      if (q.length) return { type: 'remove', query: q.join(' ') };
    }
  }
  return null;
}

function detectSetQty(tokens: string[]): Command | null {
  if (tokens.some((t) => ADD_WORDS.has(t))) return null;
  if (!tokens.some((t) => SET_VERBS.has(t))) return null;
  const core = tokens.filter((t) => !SET_VERBS.has(t) && !SET_GLUE.has(t));
  const n = findNumber(core, isUnitToken);
  if (!n) return null;
  const unitTok = core[n.index + n.length];
  const unit = unitTok && isUnitToken(unitTok) ? unitOf(unitTok) : null;
  const query = core.filter((_, i) => i < n.index || i >= n.index + n.length + (unit ? 1 : 0)).join(' ');
  if (!query) return null;
  return { type: 'setQty', query, qty: n.value, unit };
}

/**
 * Detect a single-clause command. Returns null when the clause should be parsed as items.
 * (finalize is handled separately because it can trail an item list.)
 */
export function detectCommand(tokens: string[]): Command | null {
  if (!tokens.length) return null;
  if (isExactly(tokens, CLEAR)) return { type: 'clear' };
  if (isExactly(tokens, UNDO)) return { type: 'undo' };
  if (tokens.length <= 3 && tokens.every((t) => YES.has(t)) && tokens.some((t) => YES_CORE.has(t))) return { type: 'confirm' };
  if (tokens.length <= 3 && tokens.every((t) => NO.has(t)) && tokens.some((t) => NO_CORE.has(t))) return { type: 'deny' };
  const pay = paymentOnly(tokens);
  if (pay) return { type: 'payment', mode: pay };
  const disc = detectDiscount(tokens);
  if (disc) return disc;
  // clear/undo phrases with a little noise around them
  if (CLEAR.some((p) => p.length > 1 && findPhrase(tokens, p) >= 0) && tokens.length <= 4) return { type: 'clear' };
  if (UNDO.some((p) => p.length > 1 && findPhrase(tokens, p) >= 0) && tokens.length <= 5) return { type: 'undo' };
  return detectRemove(tokens) ?? detectSetQty(tokens);
}

export { detectPayment };
