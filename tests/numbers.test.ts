import { describe, expect, it } from 'vitest';
import { parseNumberAt } from '../src/lib/numbers';
import { normalize } from '../src/lib/normalize';
import { isUnitToken } from '../src/lib/units';

const num = (text: string) => {
  const tokens = normalize(text).split(' ');
  return parseNumberAt(tokens, 0, isUnitToken)?.value ?? null;
};

describe('digits and decimals', () => {
  it.each([
    ['2', 2],
    ['1.5', 1.5],
    ['250', 250],
    ['0.25', 0.25],
    ['௨', 2], // Tamil digit
    ['௧௦', 10],
    ['५', 5], // Devanagari digit
  ])('%s → %d', (t, v) => expect(num(t)).toBe(v));
});

describe('English number words', () => {
  it.each([
    ['one', 1], ['two kilo', 2], ['three', 3], ['four', 4], ['five', 5], ['six', 6], ['seven', 7], ['eight', 8],
    ['nine', 9], ['ten', 10], ['twelve', 12], ['twenty', 20], ['twenty five', 25], ['thirty', 30], ['fifty', 50],
    ['hundred', null], ['two hundred fifty', 250], ['half', 0.5], ['quarter', 0.25], ['one and half', 1.5],
    ['one and a half', 1.5], ['two and half kilo', 2.5],
  ])('%s → %s', (t, v) => expect(num(t)).toBe(v));
});

describe('Tamil transliterated number words', () => {
  it.each([
    ['oru', 1], ['onnu', 1], ['onru', 1], ['rendu', 2], ['irandu', 2], ['moonu', 3], ['munu', 3], ['naalu', 4],
    ['nalu', 4], ['anju', 5], ['aindhu', 5], ['aaru', 6], ['ezhu', 7], ['ettu', 8], ['onbadhu', 9], ['pathu', 10],
    ['arai', 0.5], ['kaal kilo', 0.25], ['mukkaal', 0.75], ['oru arai', 1.5], ['onnara', 1.5], ['rendara', 2.5],
  ])('%s → %d', (t, v) => expect(num(t)).toBe(v));
});

describe('Tamil script number words', () => {
  it.each([
    ['ஒன்று', 1], ['ஒரு', 1], ['இரண்டு', 2], ['ரெண்டு', 2], ['மூன்று', 3], ['மூணு', 3], ['நான்கு', 4], ['நாலு', 4],
    ['ஐந்து', 5], ['ஆறு', 6], ['ஏழு', 7], ['எட்டு', 8], ['ஒன்பது', 9], ['பத்து', 10], ['அரை', 0.5],
    ['கால் கிலோ', 0.25],
  ])('%s → %d', (t, v) => expect(num(t)).toBe(v));
});

describe('Hindi number words', () => {
  it.each([
    ['ek', 1], ['do kilo', 2], ['teen', 3], ['char', 4], ['paanch', 5], ['chhe', 6], ['saat', 7], ['aath', 8],
    ['nau', 9], ['das', 10], ['aadha', 0.5], ['dedh', 1.5], ['dhai', 2.5], ['saadhe teen', 3.5],
    ['एक', 1], ['दो किलो', 2], ['तीन', 3], ['डेढ़', 1.5], ['ढाई', 2.5],
  ])('%s → %d', (t, v) => expect(num(t)).toBe(v));

  it('does not read "do" in "bana do" as a number', () => {
    expect(parseNumberAt(['do', 'karo'], 0)).toBeNull();
  });
  it('does not read the article "a" as a number unless a unit follows', () => {
    expect(parseNumberAt(['a', 'sugar'], 0, isUnitToken)).toBeNull();
    expect(parseNumberAt(['a', 'kilo'], 0, isUnitToken)?.value).toBe(1);
  });
});
