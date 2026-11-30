/**
 * Text normalisation for mixed Tamil / Hindi / English shop speech.
 * Pure functions — no React, no I/O — so the parser runs offline and is testable.
 */

const TAMIL_DIGITS = '௦௧௨௩௪௫௬௭௮௯';
const DEVANAGARI_DIGITS = '०१२३४५६७८९';

/** Tamil-script and Devanagari words mapped to the latin tokens the parser understands. */
const SCRIPT_WORDS: Record<string, string> = {
  // Tamil numbers
  'ஒன்று': 'onnu', 'ஒரு': 'oru', 'ஒண்ணு': 'onnu', 'ஓர்': 'oru',
  'இரண்டு': 'irandu', 'ரெண்டு': 'rendu', 'இரெண்டு': 'rendu',
  'மூன்று': 'moonu', 'மூணு': 'moonu', 'மூனு': 'moonu',
  'நான்கு': 'naalu', 'நாலு': 'naalu', 'ஐந்து': 'anju', 'அஞ்சு': 'anju', 'ஐஞ்சு': 'anju',
  'ஆறு': 'aaru', 'ஏழு': 'ezhu', 'எட்டு': 'ettu', 'ஒன்பது': 'onbadhu', 'பத்து': 'pathu',
  'இருபது': 'irupathu', 'ஐம்பது': 'aimbathu', 'நூறு': 'nooru',
  'அரை': 'arai', 'கால்': 'kaal', 'முக்கால்': 'mukkaal', 'ஒன்றரை': 'onnara', 'ஒண்ணரை': 'onnara',
  'ரெண்டரை': 'rendara',
  // Tamil units
  'கிலோ': 'kilo', 'கிராம்': 'gram', 'லிட்டர்': 'litre', 'மில்லி': 'ml',
  'பாக்கெட்': 'packet', 'பாக்கெட்டு': 'packet', 'எண்ணம்': 'piece', 'பீஸ்': 'piece', 'டஜன்': 'dozen',
  // Tamil commands
  'வேண்டாம்': 'vendam', 'வேணாம்': 'vendam', 'வேண்டா': 'venda', 'பில்': 'bill', 'போடு': 'podu',
  'பண்ணு': 'pannu', 'பண்ணுங்க': 'pannu', 'மொத்தம்': 'total', 'டோட்டல்': 'total', 'எல்லாம்': 'ellam',
  'கேன்சல்': 'cancel', 'முடிஞ்சது': 'mudinchidhu', 'முடிந்தது': 'mudinchidhu', 'ஆமா': 'aama', 'ஆம்': 'aama',
  'சரி': 'sari', 'இல்லை': 'illa', 'இல்ல': 'illa', 'தள்ளுபடி': 'kazhivu', 'கழிவு': 'kazhivu',
  'சதவீதம்': 'percent', 'பர்சன்ட்': 'percent', 'ரூபாய்': 'rupees', 'ரூபா': 'rupees', 'கேஷ்': 'cash',
  'கார்டு': 'card', 'பணம்': 'cash', 'மற்றும்': 'matrum', 'அப்புறம்': 'then', 'அப்பறம்': 'then',
  'ரிமூவ்': 'remove', 'டெலீட்': 'delete', 'அன்டூ': 'undo', 'பிரிண்ட்': 'print', 'கடைசி': 'kadaisi',
  'யுபிஐ': 'upi', 'ஜிபே': 'gpay',
  // Hindi numbers / units / commands (Devanagari)
  'एक': 'ek', 'दो': 'do', 'तीन': 'teen', 'चार': 'char', 'पांच': 'paanch', 'पाच': 'paanch', 'छह': 'chhe',
  'छः': 'chhe', 'छे': 'chhe', 'सात': 'saat', 'आठ': 'aath', 'नौ': 'nau', 'दस': 'das', 'बीस': 'bees',
  'पचास': 'pachas', 'सौ': 'sau', 'आधा': 'aadha', 'आधी': 'aadha', 'डेढ': 'dedh', 'ढाई': 'dhai',
  'साढे': 'saadhe', 'सवा': 'sava', 'पाव': 'paav',
  'किलो': 'kilo', 'ग्राम': 'gram', 'लीटर': 'litre', 'लिटर': 'litre', 'पैकेट': 'packet', 'दर्जन': 'dozen',
  'हटाओ': 'hatao', 'हटा': 'hata', 'निकालो': 'nikalo', 'बिल': 'bill', 'बनाओ': 'banao', 'बना': 'bana',
  'करो': 'karo', 'कर': 'kar', 'को': 'ko', 'और': 'aur', 'फिर': 'then', 'कैश': 'cash',
  'नकद': 'cash', 'कार्ड': 'card', 'हां': 'haan', 'नहीं': 'nahi', 'नही': 'nahi',
  'छूट': 'discount', 'डिस्काउंट': 'discount', 'प्रतिशत': 'percent', 'परसेंट': 'percent', 'रुपये': 'rupees',
  'रुपए': 'rupees', 'रुपया': 'rupees', 'टोटल': 'total', 'प्रिंट': 'print', 'पिछला': 'pichhla',
  'सब': 'sab', 'यूपीआई': 'upi', 'चाहिए': 'chahiye', 'दीजिए': 'dijiye', 'दे': 'de',
  'ग्यारह': 'gyarah', 'बारह': 'barah', 'पंद्रह': 'pandrah', 'पीस': 'piece', 'नग': 'piece', 'बोतल': 'bottle',
  'मिलीलीटर': 'ml', 'एमएल': 'ml', 'केजी': 'kg', 'देना': 'dena', 'दीजिये': 'dijiye', 'भैया': 'bhaiya',
  'कैंसल': 'cancel', 'कैंसिल': 'cancel', 'डिलीट': 'delete', 'रिमूव': 'remove', 'अनडू': 'undo', 'नया': 'naya',
  'पेटीएम': 'paytm', 'फोनपे': 'phonepe', 'गूगल': 'google', 'पे': 'pe', 'जीपे': 'gpay', 'ठीक': 'theek',
  'है': 'hai', 'जी': 'ji', 'बदलो': 'badlo', 'कम': 'kammi', 'बस': 'bas', 'इतना': 'itna', 'हो': 'ho', 'गया': 'gaya',
  'ऑनलाइन': 'online', 'पैसे': 'cash',
};

/** Convert Tamil and Devanagari digits to ASCII. */
export function toAsciiDigits(text: string): string {
  let out = '';
  for (const ch of text) {
    const t = TAMIL_DIGITS.indexOf(ch);
    const d = DEVANAGARI_DIGITS.indexOf(ch);
    out += t >= 0 ? String(t) : d >= 0 ? String(d) : ch;
  }
  return out;
}

/** Normalise one sentence into lowercase, space-separated tokens in a common form. */
export function normalize(input: string): string {
  let s = toAsciiDigits(input.normalize('NFC')).toLowerCase();
  s = s.replace(/़/g, '').replace(/ँ/g, 'ं'); // nukta; chandrabindu → anusvara
  s = s.replace(/₹\s*(\d+(?:\.\d+)?)/g, '$1 rupees ').replace(/₹/g, ' rupees ');
  s = s.replace(/(\d)\s*%/g, '$1 percent ').replace(/%/g, ' percent ');
  s = s.replace(/(\d),(\d{3})/g, '$1$2'); // 1,000 → 1000
  s = s.replace(/[,;|\n।]/g, ' , ');
  s = s.replace(/(\d)\.(\d)/g, '$1\u0001$2'); // protect decimals from punctuation stripping
  s = s.replace(/[^a-z0-9\u0001஀-௿ऀ-ॿ, ]+/g, ' ');
  s = s.replace(/\u0001/g, '.');
  s = s.replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2'); // 2kg → 2 kg
  const tokens = s
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => SCRIPT_WORDS[t] ?? t);
  return tokens
    .join(' ')
    .replace(/(\s*,\s*)+/g, ' , ')
    .replace(/^\s*,\s*|\s*,\s*$/g, '')
    .trim();
}

export function tokenize(text: string): string[] {
  const n = normalize(text);
  return n ? n.split(' ') : [];
}
