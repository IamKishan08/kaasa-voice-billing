import type { UiLang } from './speak';

/** The second (regional-script) name shown under the English name: Hindi in Hindi mode, Tamil otherwise. */
export function regionalName(x: { nameTa: string; nameHi?: string }, lang: UiLang): { text: string; lang: 'hi' | 'ta' } {
  if (lang === 'hi-IN' && x.nameHi) return { text: x.nameHi, lang: 'hi' };
  return { text: x.nameTa, lang: 'ta' };
}
