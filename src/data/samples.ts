/** "Try a sample" chips — they run through exactly the same parser as live voice. */
export interface SamplePhrase {
  label: string;
  lang: 'Tanglish' | 'தமிழ்' | 'English' | 'हिन्दी' | 'Hinglish' | 'Command';
  text: string;
}

export const SAMPLE_PHRASES: SamplePhrase[] = [
  { label: 'Tanglish order', lang: 'Tanglish', text: 'rendu kilo sugar, oru Aavin milk, moonu Parle-G' },
  { label: 'Tamil script', lang: 'தமிழ்', text: 'அரை கிலோ தக்காளி, ஒரு கிலோ வெங்காயம், நாலு முட்டை' },
  { label: 'Hindi order', lang: 'हिन्दी', text: 'दो किलो चीनी, एक अमूल मक्खन, आधा किलो प्याज़ और दो मैगी' },
  { label: 'Hinglish order', lang: 'Hinglish', text: 'dedh kilo rajma, ek Fortune sarson tel, do packet Haldiram bhujia' },
  { label: 'English order', lang: 'English', text: 'one and half kilo ponni rice and 250 gram toor dal and two Maggi' },
  { label: 'Hindi fix', lang: 'हिन्दी', text: 'चीनी को तीन किलो करो' },
  { label: 'Fix quantity', lang: 'Command', text: 'sugar moonu kilo pannu' },
  { label: 'Remove item', lang: 'Command', text: 'Parle-G vendam' },
  { label: 'Discount', lang: 'Command', text: '10 percent discount' },
  { label: 'Finalize', lang: 'Command', text: 'bill pannu' },
];
