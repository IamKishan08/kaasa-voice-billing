/**
 * Spoken-number parsing for English, Tamil (transliterated + script, via normalize) and Hindi.
 */

const SIMPLE: Record<string, number> = {
  // English
  zero: 0, one: 1, won: 1, a: 1, an: 1, two: 2, to: 2, too: 2, three: 3, tree: 3, four: 4, for: 4,
  five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13,
  fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  half: 0.5, quarter: 0.25,
  // Tamil (transliterated)
  oru: 1, onnu: 1, onru: 1, ondru: 1, rendu: 2, randu: 2, irandu: 2, erandu: 2, rendo: 2,
  moonu: 3, munu: 3, moondru: 3, mundru: 3, mooonu: 3, naalu: 4, nalu: 4, naangu: 4, nangu: 4,
  anju: 5, aindhu: 5, ainthu: 5, ainju: 5, aaru: 6, ezhu: 7, elu: 7, yezhu: 7,
  ettu: 8, yettu: 8, onbadhu: 9, onbathu: 9, ombadhu: 9, pathu: 10, patthu: 10, padhu: 10,
  pathinanju: 15, irupathu: 20, aimbathu: 50, ambathu: 50, nooru: 100,
  arai: 0.5, kaal: 0.25, mukkaal: 0.75, mukkal: 0.75, onnara: 1.5, onnarai: 1.5, onrarai: 1.5,
  rendara: 2.5, rendarai: 2.5, moonara: 3.5, moonarai: 3.5,
  // Hindi
  ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, che: 6, chah: 6,
  chhah: 6, saat: 7, sat: 7, aath: 8, ath: 8, nau: 9, das: 10, gyarah: 11, barah: 12, pandrah: 15,
  bees: 20, pachas: 50, sau: 100, aadha: 0.5, adha: 0.5, aadhi: 0.5, dedh: 1.5, dhed: 1.5, derh: 1.5,
  dhai: 2.5, dhaai: 2.5, adhai: 2.5, paav: 0.25, pav: 0.25,
};

const TENS: Record<string, number> = {
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/** Words that double as ordinary words — accepted as numbers only with supporting context. */
const WEAK = new Set(['a', 'an', 'to', 'too', 'for', 'won', 'tree', 'che', 'sat', 'tin', 'ath', 'do', 'kaal', 'pav']);

export interface NumberMatch {
  value: number;
  /** number of tokens consumed */
  length: number;
}

const DIGITS = /^\d+(\.\d+)?$/;

export function isNumberWord(t: string): boolean {
  return DIGITS.test(t) || t in SIMPLE || t in TENS;
}

/**
 * Parse a number starting at tokens[i]. Handles digits, decimals, "one and half", "oru arai",
 * "two hundred fifty", "twenty five", "saadhe teen", "sava kilo". Returns null if not a number.
 * Weak words ("a", "to", "do"…) count only when followed by a unit, "and half", or (for Hindi
 * "do") when not used as a verb.
 */
export function parseNumberAt(
  tokens: string[],
  i: number,
  isUnit: (t: string) => boolean = () => false,
): NumberMatch | null {
  const t = tokens[i];
  if (t === undefined) return null;

  if (t === 'sadhe' || t === 'saadhe' || t === 'sade' || t === 'saade') {
    const n = parseNumberAt(tokens, i + 1, isUnit);
    return n ? { value: n.value + 0.5, length: n.length + 1 } : null;
  }
  if (t === 'sava' || t === 'savva') {
    const n = parseNumberAt(tokens, i + 1, isUnit);
    return n && n.value >= 1 ? { value: n.value + 0.25, length: n.length + 1 } : { value: 1.25, length: 1 };
  }

  let value: number;
  let length = 1;
  const next = tokens[i + 1];
  if (DIGITS.test(t)) value = parseFloat(t);
  else if (t in TENS) {
    value = TENS[t];
    if (next && next in SIMPLE && SIMPLE[next] >= 1 && SIMPLE[next] <= 9 && !WEAK.has(next)) {
      value += SIMPLE[next];
      length = 2;
    }
  } else if (t in SIMPLE) {
    if (WEAK.has(t)) {
      const supported =
        next !== undefined && (isUnit(next) || next === 'and' || next === 'half' || next === 'arai' || next === 'hundred');
      const hindiDo = t === 'do' && next !== undefined && !['karo', 'kar', 'do', 'na', 'ji'].includes(next);
      const kaal = t === 'kaal' && next !== undefined;
      if (!supported && !hindiDo && !kaal) return null;
    }
    value = SIMPLE[t];
  } else return null;

  // hundreds: "two hundred fifty", "2 hundred"
  if (tokens[i + length] === 'hundred') {
    value = (value || 1) * 100;
    length += 1;
    const save = length;
    if (tokens[i + length] === 'and') length += 1;
    const rest = parseNumberAt(tokens, i + length, isUnit);
    if (rest && rest.value >= 1 && rest.value < 100) {
      value += rest.value;
      length += rest.length;
    } else length = save;
  }

  // "one and half", "two and a half", "one and quarter"
  const a = tokens[i + length], b = tokens[i + length + 1], c = tokens[i + length + 2];
  if (a === 'and' && (b === 'half' || b === 'quarter')) {
    value += b === 'half' ? 0.5 : 0.25;
    length += 2;
  } else if (a === 'and' && b === 'a' && (c === 'half' || c === 'quarter')) {
    value += c === 'half' ? 0.5 : 0.25;
    length += 3;
  } else if ((a === 'arai' || a === 'half') && value >= 1 && Number.isInteger(value)) {
    // "oru arai" = 1.5, "rendu arai" = 2.5
    value += 0.5;
    length += 1;
  }
  return { value, length };
}

/** Find the first number anywhere in the tokens. */
export function findNumber(
  tokens: string[],
  isUnit?: (t: string) => boolean,
): { value: number; index: number; length: number } | null {
  for (let i = 0; i < tokens.length; i++) {
    const m = parseNumberAt(tokens, i, isUnit);
    if (m) return { value: m.value, index: i, length: m.length };
  }
  return null;
}
