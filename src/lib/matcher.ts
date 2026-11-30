/**
 * Catalog matcher: exact alias → token match → fuzzy (Jaro-Winkler + Levenshtein) → phonetic.
 * Returns a score in [0,1]; ≥0.85 auto-adds, 0.6–0.85 asks "Did you mean…?", <0.6 is "not found".
 */
import { normalize } from './normalize';
import { phoneticKey, similarity } from './fuzzy';
import { AUTO_ADD, SUGGEST, type Candidate, type CatalogItem, type MatchResult } from './types';

interface IndexedKey {
  text: string;
  tokens: string[];
  compact: string;
  phonetic: string;
}

interface IndexedItem {
  item: CatalogItem;
  keys: IndexedKey[];
}

const cache = new WeakMap<CatalogItem[], IndexedItem[]>();

function indexKey(raw: string): IndexedKey | null {
  const text = normalize(raw).replace(/ , /g, ' ');
  if (!text) return null;
  const tokens = text.split(' ');
  return { text, tokens, compact: tokens.join(''), phonetic: tokens.map(phoneticKey).join(' ') };
}

export function buildIndex(catalog: CatalogItem[]): IndexedItem[] {
  const hit = cache.get(catalog);
  if (hit) return hit;
  const idx = catalog.map((item) => {
    const seen = new Set<string>();
    const keys: IndexedKey[] = [];
    for (const raw of [item.name, item.nameTa, item.nameHi ?? '', ...item.aliases]) {
      const k = indexKey(raw);
      if (k && !seen.has(k.text)) {
        seen.add(k.text);
        keys.push(k);
      }
    }
    return { item, keys };
  });
  cache.set(catalog, idx);
  return idx;
}

/** Per-token similarity with a phonetic boost; weak similarities count as zero. */
function tokenSim(a: string, b: string): number {
  if (a === b) return 1;
  let s = similarity(a, b);
  if (a.length > 3 && b.length > 3) {
    const pa = phoneticKey(a);
    if (pa.length >= 3 && pa === phoneticKey(b)) s = Math.max(s, 0.93);
  }
  return s >= 0.75 ? s : 0;
}

function weightedCoverage(from: string[], to: string[]): number {
  let total = 0;
  let got = 0;
  for (const t of from) {
    const w = t.length;
    total += w;
    let best = 0;
    for (const u of to) best = Math.max(best, tokenSim(t, u));
    got += w * best;
  }
  return total ? got / total : 0;
}

/** Score how well a spoken phrase (already normalized tokens) matches one catalog key. */
export function scoreKey(phrase: string[], key: IndexedKey): number {
  const text = phrase.join(' ');
  if (text === key.text) return 1;
  const compact = phrase.join('');
  if (compact === key.compact) return 0.99;

  // all key tokens present verbatim inside a longer phrase ("white sugar" ⊃ "sugar")
  const exactSubset = key.tokens.every((t) => phrase.includes(t));

  const whole = Math.max(similarity(text, key.text), similarity(compact, key.compact));
  const recall = weightedCoverage(key.tokens, phrase);
  const precision = weightedCoverage(phrase, key.tokens);
  const token = recall * (0.5 + 0.5 * precision);
  const pk = phrase.map(phoneticKey).join(' ');
  const phon = pk === key.phonetic && pk.replace(/ /g, '').length >= 3 && compact.length > 3 ? 0.92 : 0;
  let score = Math.max(whole, token, phon);
  if (exactSubset) score = Math.max(score, Math.min(0.84, 0.6 + 0.4 * precision));
  // very short phrases are risky: cap fuzzy (non-exact) matches below auto-add
  if (compact.length <= 3 && score < 1) score = Math.min(score, 0.8);
  return Math.min(score, 0.98);
}

export function matchPhrase(phraseText: string, catalog: CatalogItem[]): MatchResult {
  const phrase = normalize(phraseText).replace(/ , /g, ' ').split(' ').filter(Boolean);
  return matchTokens(phrase, catalog);
}

export function matchTokens(phrase: string[], catalog: CatalogItem[]): MatchResult {
  if (!phrase.length) return { item: null, score: 0, status: 'notfound', alternatives: [] };
  const ranked: Candidate[] = buildIndex(catalog)
    .map(({ item, keys }) => ({ item, score: Math.max(...keys.map((k) => scoreKey(phrase, k))) }))
    .sort((a, b) => b.score - a.score);
  const best = ranked[0];
  if (!best || best.score < SUGGEST) {
    return {
      item: null,
      score: best?.score ?? 0,
      status: 'notfound',
      alternatives: ranked.slice(0, 3).filter((c) => c.score >= 0.45),
    };
  }
  // two items nearly tied → ask instead of guessing
  const second = ranked[1];
  let status: MatchResult['status'] = best.score >= AUTO_ADD ? 'ok' : 'confirm';
  if (status === 'ok' && best.score < 1 && second && best.score - second.score < 0.03) status = 'confirm';
  return {
    item: best.item,
    score: round2(best.score),
    status,
    alternatives: ranked.slice(1, 4).filter((c) => c.score >= 0.45).map((c) => ({ ...c, score: round2(c.score) })),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
