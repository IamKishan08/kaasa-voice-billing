import { describe, expect, it } from 'vitest';
import { allocate, computeTotals, divRoundHalfUp, formatINR, lineAmount, toPaise } from '../src/lib/gst';
import { amountInWords, numberToIndianWords } from '../src/lib/words';
import { jaroWinkler, levenshtein, phoneticKey } from '../src/lib/fuzzy';

describe('rounding helpers', () => {
  it.each([
    [5, 2, 3], [4, 2, 2], [1, 3, 0], [2, 3, 1], [15, 10, 2], [14, 10, 1], [0, 7, 0],
  ])('divRoundHalfUp(%d, %d) = %d', (n, d, r) => expect(divRoundHalfUp(n, d)).toBe(r));

  it('toPaise avoids float drift', () => {
    expect(toPaise(46.1)).toBe(4610);
    expect(toPaise(0.29)).toBe(29);
    expect(toPaise(1.005)).toBe(101);
  });
  it('line amount rounds once', () => {
    expect(lineAmount(0.25, 15800)).toBe(3950);
    expect(lineAmount(0.333, 4600)).toBe(1532); // 1531.8 → 1532
    expect(lineAmount(1.5, 6200)).toBe(9300);
  });
  it('allocate splits exactly by largest remainder', () => {
    expect(allocate(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(allocate(1600, [13800, 2200])).toEqual([1380, 220]);
    expect(allocate(0, [5, 5])).toEqual([0, 0]);
  });
});

describe('GST — inclusive prices', () => {
  it('splits CGST/SGST equally and adds back to the MRP', () => {
    const t = computeTotals([{ amount: 9200, gstRate: 5 }]);
    expect(t.lines[0]).toMatchObject({ cgst: 219, sgst: 219, taxable: 8762, total: 9200 });
  });
  it('0% items carry no tax', () => {
    const t = computeTotals([{ amount: 2200, gstRate: 0 }]);
    expect(t.cgst + t.sgst).toBe(0);
    expect(t.taxable).toBe(2200);
  });
  it('12% and 18% slabs', () => {
    expect(computeTotals([{ amount: 11200, gstRate: 12 }]).lines[0]).toMatchObject({ taxable: 10000, cgst: 600 });
    expect(computeTotals([{ amount: 11800, gstRate: 18 }]).lines[0]).toMatchObject({ taxable: 10000, cgst: 900 });
  });
  it('the sample bill: sugar 2kg + Aavin milk + 3 Parle-G = ₹144', () => {
    const t = computeTotals([
      { amount: 9200, gstRate: 5 },
      { amount: 2200, gstRate: 0 },
      { amount: 3000, gstRate: 5 },
    ]);
    expect(t.total).toBe(14400);
    expect(t.cgst).toBe(290);
    expect(t.grandTotal).toBe(14400);
    expect(t.roundOff).toBe(0);
    expect(t.slabs.map((s) => s.rate)).toEqual([0, 5]);
  });
  it('round-off up to the nearest rupee', () => {
    const t = computeTotals([{ amount: 3950, gstRate: 0 }]);
    expect(t.grandTotal).toBe(4000);
    expect(t.roundOff).toBe(50);
  });
  it('round-off down', () => {
    const t = computeTotals([{ amount: 1240, gstRate: 5 }]);
    expect(t.grandTotal).toBe(1200);
    expect(t.roundOff).toBe(-40);
  });
  it('percent discount applies before the tax split, proportionally', () => {
    const t = computeTotals([{ amount: 13800, gstRate: 5 }, { amount: 2200, gstRate: 0 }], { kind: 'percent', value: 10 });
    expect(t.discount).toBe(1600);
    expect(t.lines[0]).toMatchObject({ net: 12420, cgst: 296, taxable: 11828 });
    expect(t.lines[1].net).toBe(1980);
    expect(t.grandTotal).toBe(14400);
  });
  it('flat discount never exceeds the bill', () => {
    const t = computeTotals([{ amount: 3000, gstRate: 5 }], { kind: 'flat', value: 50 });
    expect(t.discount).toBe(3000);
    expect(t.grandTotal).toBe(0);
  });
  it('slab table sums match the bill totals', () => {
    const t = computeTotals([
      { amount: 4610, gstRate: 5 }, { amount: 1999, gstRate: 18 }, { amount: 777, gstRate: 5 }, { amount: 4000, gstRate: 40 },
    ], { kind: 'percent', value: 7.5 });
    const s = t.slabs.reduce((a, x) => a + x.taxable + x.cgst + x.sgst, 0);
    expect(s).toBe(t.total);
    expect(t.taxable + t.cgst + t.sgst).toBe(t.total);
  });
});

describe('GST — exclusive prices', () => {
  it('adds tax on top', () => {
    const t = computeTotals([{ amount: 10000, gstRate: 18 }], null, false);
    expect(t.lines[0]).toMatchObject({ taxable: 10000, cgst: 900, sgst: 900, total: 11800 });
  });
});

describe('formatting', () => {
  it('Indian digit grouping', () => {
    expect(formatINR(12345650)).toBe('₹1,23,456.50');
    expect(formatINR(99900)).toBe('₹999.00');
    expect(formatINR(1000000000)).toBe('₹1,00,00,000.00');
  });
  it('amount in words (lakh / crore)', () => {
    expect(amountInWords(24500)).toBe('Rupees Two Hundred Forty Five Only');
    expect(amountInWords(24550)).toBe('Rupees Two Hundred Forty Five and Fifty Paise Only');
    expect(numberToIndianWords(12345678)).toBe('One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight');
    expect(numberToIndianWords(100000)).toBe('One Lakh');
  });
});

describe('fuzzy primitives', () => {
  it('levenshtein', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
  });
  it('jaro-winkler', () => {
    expect(jaroWinkler('martha', 'marhta')).toBeCloseTo(0.961, 3);
    expect(jaroWinkler('abc', 'xyz')).toBe(0);
  });
  it('phonetic key folds Indian-English spellings', () => {
    expect(phoneticKey('shugar')).toBe(phoneticKey('sugar'));
    expect(phoneticKey('biskut')).toBe(phoneticKey('biscuit'));
    expect(phoneticKey('aavin')).toBe(phoneticKey('avin'));
  });
});
