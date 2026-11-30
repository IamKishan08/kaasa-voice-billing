import { describe, expect, it } from 'vitest';
import { chooseBest, parseUtterance } from '../src/lib/parser';
import { normalize } from '../src/lib/normalize';
import { SEED_CATALOG } from '../src/data/catalog';
import type { Command, ParsedItem } from '../src/lib/types';

const items = (text: string): ParsedItem[] =>
  parseUtterance(text, SEED_CATALOG).actions.flatMap((a) => (a.kind === 'items' ? a.items : []));
const commands = (text: string): Command[] =>
  parseUtterance(text, SEED_CATALOG).actions.flatMap((a) => (a.kind === 'command' ? [a.command] : []));
const summary = (text: string) => items(text).map((i) => [i.item?.id ?? null, i.qty, i.status]);

describe('normalize', () => {
  it('lowercases, strips punctuation and splits 2kg', () => {
    expect(normalize('Rendu KG Sugar!! 2kg, Parle-G')).toBe('rendu kg sugar 2 kg , parle g');
  });
  it('maps Tamil script words and digits', () => {
    expect(normalize('ரெண்டு கிலோ ௨')).toBe('rendu kilo 2');
  });
  it('maps Devanagari words and strips nukta', () => {
    expect(normalize('दो किलो प्याज़')).toBe('do kilo प्याज');
  });
  it('keeps decimals and converts ₹ and %', () => {
    expect(normalize('1.5 kg, ₹50 off, 10%')).toBe('1.5 kg , 50 rupees off , 10 percent');
  });
});

describe('multi-item sentences', () => {
  it('Tanglish list with commas', () => {
    expect(summary('rendu kilo sugar, oru Aavin milk, moonu Parle-G')).toEqual([
      ['sugar', 2, 'ok'], ['milk-aavin', 1, 'ok'], ['parle-g', 3, 'ok'],
    ]);
  });
  it('list without commas — split on number words', () => {
    expect(summary('rendu kilo sugar oru aavin milk moonu parle g')).toEqual([
      ['sugar', 2, 'ok'], ['milk-aavin', 1, 'ok'], ['parle-g', 3, 'ok'],
    ]);
  });
  it('quantity after the item', () => {
    expect(summary('sugar rendu kilo aavin milk')).toEqual([['sugar', 2, 'ok'], ['milk-aavin', 1, 'ok']]);
  });
  it('quantity after the item, several items', () => {
    expect(summary('maggi rendu good day moonu')).toEqual([['maggi', 2, 'ok'], ['good-day', 3, 'ok']]);
  });
  it('English with "and"', () => {
    expect(summary('one and half kilo ponni rice and 250 gram toor dal')).toEqual([
      ['rice-ponni', 1.5, 'ok'], ['dal-toor', 0.25, 'ok'],
    ]);
  });
  it('Tamil script sentence', () => {
    expect(summary('ரெண்டு கிலோ சர்க்கரை ஒரு ஆவின் பால்')).toEqual([['sugar', 2, 'ok'], ['milk-aavin', 1, 'ok']]);
  });
  it('Tamil script with English words written in Tamil', () => {
    expect(summary('மூணு பார்லே ஜி, ரெண்டு மேகி')).toEqual([['parle-g', 3, 'ok'], ['maggi', 2, 'ok']]);
  });
  it('Hindi in Devanagari', () => {
    expect(summary('दो किलो चीनी और एक पैकेट मैगी')).toEqual([['sugar', 2, 'ok'], ['maggi', 1, 'ok']]);
  });
  it('Hinglish fractions', () => {
    expect(summary('dedh kilo aloo dhai kilo pyaz')).toEqual([['potato', 1.5, 'ok'], ['onion', 2.5, 'ok']]);
  });
  it('Tamil fractions', () => {
    expect(summary('arai kilo tomato kaal kilo inji')).toEqual([['tomato', 0.5, 'ok'], ['ginger', 0.25, 'ok']]);
  });
  it('items with no quantities and no separators', () => {
    expect(summary('sugar aavin milk maggi')).toEqual([['sugar', 1, 'ok'], ['milk-aavin', 1, 'ok'], ['maggi', 1, 'ok']]);
  });
  it('default quantity is 1', () => {
    expect(summary('colgate')).toEqual([['toothpaste', 1, 'ok']]);
  });
  it('polite filler words are ignored', () => {
    expect(summary('anna rendu kilo sugar kudunga')).toEqual([['sugar', 2, 'ok']]);
  });
});

describe('unit conversion', () => {
  it('grams to kg for loose items', () => expect(summary('250 gram sugar')).toEqual([['sugar', 0.25, 'ok']]));
  it('500 g written as 500g', () => expect(summary('500g tomato')).toEqual([['tomato', 0.5, 'ok']]));
  it('litres to 500 ml packets', () => expect(summary('1 litre aavin milk')).toEqual([['milk-aavin', 2, 'ok']]));
  it('dozen eggs', () => expect(summary('oru dozen muttai')).toEqual([['eggs', 12, 'ok']]));
  it('arai dozen banana', () => expect(summary('arai dozen banana')).toEqual([['banana', 6, 'ok']]));
  it('packets stay as count', () => expect(summary('aavin milk rendu packet')).toEqual([['milk-aavin', 2, 'ok']]));
});

describe('fuzzy matching and mis-hearings', () => {
  it.each([
    ['shugar', 'sugar'], ['biskut', 'biscuit-generic'], ['avin milk', 'milk-aavin'], ['maggie', 'maggi'],
    ['parley g', 'parle-g'], ['tomatos', 'tomato'], ['colgat', 'toothpaste'], ['thakkali', 'tomato'],
    ['vengayam', 'onion'], ['chinna vengayam', 'onion-small'], ['urulai kizhangu', 'potato'], ['cheeni', 'sugar'],
  ])('%s → %s', (heard, id) => {
    const [it0] = items(heard);
    expect(it0.item?.id).toBe(id);
    expect(it0.status).toBe('ok');
  });

  it('a partial phrase asks "Did you mean…" instead of auto-adding', () => {
    const [it0] = items('white sugar');
    expect(it0.item?.id).toBe('sugar');
    expect(it0.status).toBe('confirm');
  });
  it('ambiguous short word gets alternatives', () => {
    const [it0] = items('good');
    expect(it0.status).toBe('confirm');
    expect(it0.item?.id).toBe('good-day');
    expect(it0.alternatives.length).toBeGreaterThan(0);
  });
  it('gibberish is "not found", never silently added', () => {
    const [it0] = items('xyz qwerty');
    expect(it0.status).toBe('notfound');
    expect(it0.item).toBeNull();
  });
  it('"aloo" does not phonetically collide with "oil"', () => {
    expect(items('aloo')[0].item?.id).toBe('potato');
  });
});

describe('voice commands', () => {
  it.each<[string, Command]>([
    ['bill pannu', { type: 'finalize' }],
    ['bill podu', { type: 'finalize' }],
    ['total', { type: 'finalize' }],
    ['print', { type: 'finalize' }],
    ['done', { type: 'finalize' }],
    ['mudinchidhu', { type: 'finalize' }],
    ['bill bana do', { type: 'finalize' }],
    ['bill karo', { type: 'finalize' }],
    ['பில் போடு', { type: 'finalize' }],
    ['undo', { type: 'undo' }],
    ['last item vendam', { type: 'undo' }],
    ['pichhla hatao', { type: 'undo' }],
    ['clear bill', { type: 'clear' }],
    ['ellam cancel', { type: 'clear' }],
    ['new bill', { type: 'clear' }],
    ['cash', { type: 'payment', mode: 'cash' }],
    ['UPI', { type: 'payment', mode: 'upi' }],
    ['GPay', { type: 'payment', mode: 'upi' }],
    ['PhonePe', { type: 'payment', mode: 'upi' }],
    ['google pay', { type: 'payment', mode: 'upi' }],
    ['card', { type: 'payment', mode: 'card' }],
    ['yes', { type: 'confirm' }],
    ['aama', { type: 'confirm' }],
    ['haan', { type: 'confirm' }],
    ['ok', { type: 'confirm' }],
    ['no', { type: 'deny' }],
    ['illa', { type: 'deny' }],
    ['nahi', { type: 'deny' }],
    ['remove Parle-G', { type: 'remove', query: 'parle g' }],
    ['Parle G vendam', { type: 'remove', query: 'parle g' }],
    ['sugar venda', { type: 'remove', query: 'sugar' }],
    ['maggi hatao', { type: 'remove', query: 'maggi' }],
    ['delete sugar', { type: 'remove', query: 'sugar' }],
    ['cancel maggi', { type: 'remove', query: 'maggi' }],
    ['sugar moonu kilo pannu', { type: 'setQty', query: 'sugar', qty: 3, unit: 'kg' }],
    ['make sugar 3', { type: 'setQty', query: 'sugar', qty: 3, unit: null }],
    ['sugar ko teen karo', { type: 'setQty', query: 'sugar', qty: 3, unit: null }],
    ['change sugar to 2', { type: 'setQty', query: 'sugar', qty: 2, unit: null }],
    ['10 percent discount', { type: 'discount', kind: 'percent', value: 10 }],
    ['discount 50 rupees', { type: 'discount', kind: 'flat', value: 50 }],
    ['pathu percent kazhivu', { type: 'discount', kind: 'percent', value: 10 }],
    ['₹20 off', { type: 'discount', kind: 'flat', value: 20 }],
  ])('"%s"', (text, cmd) => {
    expect(commands(text)).toEqual([cmd]);
  });

  it('items followed by a finalize phrase', () => {
    const r = parseUtterance('rendu kilo sugar bill pannu', SEED_CATALOG);
    expect(r.actions[0]).toMatchObject({ kind: 'items' });
    expect(r.actions[1]).toEqual({ kind: 'command', command: { type: 'finalize' } });
  });
  it('finalize with payment in one breath', () => {
    expect(commands('bill pannu cash')).toEqual([{ type: 'finalize' }, { type: 'payment', mode: 'cash' }]);
  });
  it('a command clause then an item clause', () => {
    const r = parseUtterance('sugar vendam, rendu kilo rice', SEED_CATALOG);
    expect(r.actions[0]).toEqual({ kind: 'command', command: { type: 'remove', query: 'sugar' } });
    expect(r.actions[1]).toMatchObject({ kind: 'items' });
  });
});

describe('choosing among recogniser alternatives', () => {
  it('picks the alternative that matches the catalog best', () => {
    const best = chooseBest(['render kilo sugar cap', 'rendu kilo sugar'], SEED_CATALOG);
    expect(best.transcript).toBe('rendu kilo sugar');
  });
  it('keeps the first alternative on a tie', () => {
    const best = chooseBest(['oru maggi', 'oru maggi'], SEED_CATALOG);
    expect(best.transcript).toBe('oru maggi');
  });
});
