import { describe, expect, it } from 'vitest';
import { applyParse, billTotals, emptyBill, type BillState } from '../src/lib/bill';
import { parseUtterance } from '../src/lib/parser';
import { regionalName } from '../src/lib/names';
import { SEED_CATALOG } from '../src/data/catalog';
import type { Command } from '../src/lib/types';

const items = (text: string) =>
  parseUtterance(text, SEED_CATALOG)
    .actions.flatMap((a) => (a.kind === 'items' ? a.items : []))
    .map((i) => [i.item?.id ?? null, i.qty, i.status]);
const commands = (text: string): Command[] =>
  parseUtterance(text, SEED_CATALOG).actions.flatMap((a) => (a.kind === 'command' ? [a.command] : []));
const say = (s: BillState, t: string) => applyParse(s, parseUtterance(t, SEED_CATALOG), SEED_CATALOG);

describe('Hindi catalog', () => {
  it('every product has a Hindi (Devanagari) name', () => {
    const missing = SEED_CATALOG.filter((c) => !c.nameHi || !/[ऀ-ॿ]/.test(c.nameHi)).map((c) => c.id);
    expect(missing).toEqual([]);
  });
  it('item ids are unique', () => {
    expect(new Set(SEED_CATALOG.map((c) => c.id)).size).toBe(SEED_CATALOG.length);
  });
  it('shows the Hindi name in Hindi mode and Tamil otherwise', () => {
    const sugar = SEED_CATALOG.find((c) => c.id === 'sugar')!;
    expect(regionalName(sugar, 'hi-IN').text).toBe('चीनी');
    expect(regionalName(sugar, 'ta-IN').text).toBe('சர்க்கரை');
  });
});

describe('Hindi in Devanagari', () => {
  it.each<[string, (string | number)[][]]>([
    ['दो किलो चीनी, एक अमूल मक्खन, आधा किलो प्याज़ और दो मैगी', [['sugar', 2, 'ok'], ['butter-amul', 1, 'ok'], ['onion', 0.5, 'ok'], ['maggi', 2, 'ok']]],
    ['एक किलो राजमा और डेढ़ किलो काबुली चना', [['rajma', 1, 'ok'], ['kabuli-chana', 1.5, 'ok']]],
    ['एक सरसों का तेल', [['oil-mustard', 1, 'ok']]],
    ['दो पैकेट हल्दीराम भुजिया', [['bhujia', 2, 'ok']]],
    ['एक हींग और एक गरम मसाला', [['hing', 1, 'ok'], ['garam-masala', 1, 'ok']]],
    ['ढाई किलो आलू', [['potato', 2.5, 'ok']]],
    ['एक दर्जन अंडे', [['eggs', 12, 'ok']]],
    ['पाँच लस्सी', [['lassi', 5, 'ok']]],
  ])('%s', (text, expected) => expect(items(text)).toEqual(expected));
});

describe('Hinglish (Latin script)', () => {
  it.each<[string, (string | number)[][]]>([
    ['dedh kilo rajma, ek Fortune sarson tel, do packet Haldiram bhujia', [['rajma', 1.5, 'ok'], ['oil-mustard', 1, 'ok'], ['bhujia', 2, 'ok']]],
    ['ek amul doodh aur do kurkure', [['milk-amul', 1, 'ok'], ['kurkure', 2, 'ok']]],
    ['aadha kilo bhindi, ek gobhi, ek palak', [['bhindi', 0.5, 'ok'], ['gobi', 1, 'ok'], ['palak', 1, 'ok']]],
    ['ek kilo masoor dal', [['dal-masoor', 1, 'ok']]],
    ['ek hara dhaniya', [['dhaniya-leaves', 1, 'ok']]],
    ['ek dhaniya powder', [['dhaniya-powder', 1, 'ok']]],
    ['saadhe teen kilo kala chana', [['kala-chana', 3.5, 'ok']]],
  ])('%s', (text, expected) => expect(items(text)).toEqual(expected));
});

describe('Hindi commands in Devanagari', () => {
  it.each<[string, Command]>([
    ['चीनी को तीन किलो करो', { type: 'setQty', query: 'चीनी', qty: 3, unit: 'kg' }],
    ['मैगी हटाओ', { type: 'remove', query: 'मैगी' }],
    ['बिल बना दो', { type: 'finalize' }],
    ['सब हटाओ', { type: 'clear' }],
    ['नया बिल', { type: 'clear' }],
    ['पिछला हटाओ', { type: 'undo' }],
    ['दस प्रतिशत छूट', { type: 'discount', kind: 'percent', value: 10 }],
    ['हाँ', { type: 'confirm' }],
    ['नहीं', { type: 'deny' }],
    ['कैश', { type: 'payment', mode: 'cash' }],
    ['फोनपे', { type: 'payment', mode: 'upi' }],
    ['पेटीएम', { type: 'payment', mode: 'upi' }],
  ])('"%s"', (text, cmd) => expect(commands(text)).toEqual([cmd]));
});

describe('full Hindi voice flow', () => {
  it('order → fix → remove → finalize → pay, entirely in Hindi', () => {
    let s = say(emptyBill(), 'दो किलो चीनी, एक अमूल मक्खन, दो मैगी').state;
    expect(s.lines.map((l) => l.itemId)).toEqual(['sugar', 'butter-amul', 'maggi']);
    s = say(s, 'चीनी को तीन किलो करो').state;
    expect(s.lines.find((l) => l.itemId === 'sugar')?.qty).toBe(3);
    s = say(s, 'मैगी हटाओ').state;
    expect(s.lines).toHaveLength(2);
    // sugar 3 × 46 + Amul butter 60 = ₹198
    expect(billTotals(s).grandTotal).toBe(19800);
    const fin = say(s, 'बिल बना दो');
    expect(fin.finalize).toBe(true);
    expect(say(fin.state, 'यूपीआई').payment).toBe('upi');
    expect(s.lines[0].nameHi).toBe('चीनी');
  });
});
