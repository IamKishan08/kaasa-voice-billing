import type { CatalogUnit, PackInfo, Unit } from './units';

export type GstRate = 0 | 5 | 12 | 18 | 40;

export interface CatalogItem {
  id: string;
  name: string;
  /** Tamil-script name */
  nameTa: string;
  /** Hindi (Devanagari) name */
  nameHi?: string;
  /** transliterations, brand names, Hindi/Tamil names, common mis-hearings */
  aliases: string[];
  unit: CatalogUnit;
  /** GST-inclusive MRP per unit, in rupees (2 decimals max) */
  price: number;
  gstRate: GstRate;
  hsn: string;
  /** for packets: what one packet holds, so "1 litre" of 500 ml milk = 2 packets */
  pack?: PackInfo;
}

export type MatchStatus = 'ok' | 'confirm' | 'notfound';

export interface Candidate {
  item: CatalogItem;
  score: number;
}

export interface MatchResult {
  item: CatalogItem | null;
  score: number;
  status: MatchStatus;
  /** next-best candidates (max 3), for "Did you mean…" */
  alternatives: Candidate[];
}

export interface ParsedItem extends MatchResult {
  /** the words that were matched against the catalog */
  phrase: string;
  /** quantity in the catalog's selling unit (after conversion) */
  qty: number;
  spokenQty: number | null;
  spokenUnit: Unit | null;
}

export type PaymentMode = 'cash' | 'upi' | 'card';

export type Command =
  | { type: 'finalize' }
  | { type: 'payment'; mode: PaymentMode }
  | { type: 'remove'; query: string }
  | { type: 'setQty'; query: string; qty: number; unit: Unit | null }
  | { type: 'undo' }
  | { type: 'clear' }
  | { type: 'discount'; kind: 'percent' | 'flat'; value: number }
  | { type: 'confirm' }
  | { type: 'deny' };

/** One clause of an utterance is either a command or a list of items. */
export type Action = { kind: 'command'; command: Command } | { kind: 'items'; items: ParsedItem[] };

export interface ParseResult {
  transcript: string;
  normalized: string;
  actions: Action[];
}

/** Score thresholds from the spec. */
export const AUTO_ADD = 0.85;
export const SUGGEST = 0.6;
