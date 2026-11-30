/** Speak the bill total aloud. Fails silently when no speech synthesis or voice is available. */
export type UiLang = 'ta-IN' | 'en-IN' | 'hi-IN';

function pickVoice(prefix: string): SpeechSynthesisVoice | null {
  try {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    return voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ?? null;
  } catch {
    return null;
  }
}

export function totalPhrase(rupees: number, lang: UiLang, hasNativeVoice: boolean): { text: string; lang: string } {
  if (lang === 'ta-IN') return hasNativeVoice ? { text: `மொத்தம் ${rupees} ரூபாய்`, lang: 'ta-IN' } : { text: `Mottham ${rupees} rupees`, lang: 'en-IN' };
  if (lang === 'hi-IN') return hasNativeVoice ? { text: `कुल ${rupees} रुपये`, lang: 'hi-IN' } : { text: `Kul ${rupees} rupaye`, lang: 'en-IN' };
  return { text: `Total ${rupees} rupees`, lang: 'en-IN' };
}

export function speakTotal(rupees: number, lang: UiLang): void {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const native = lang === 'en-IN' ? null : pickVoice(lang.slice(0, 2));
    const phrase = totalPhrase(rupees, lang, !!native);
    const u = new SpeechSynthesisUtterance(phrase.text);
    u.lang = phrase.lang;
    const voice = native ?? pickVoice('en-in') ?? pickVoice('en');
    if (voice) u.voice = voice;
    u.rate = 0.95;
    synth.cancel();
    synth.speak(u);
  } catch {
    /* no voice — silent */
  }
}
