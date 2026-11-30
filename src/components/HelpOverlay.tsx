import { Modal } from './Modal';

const STEPS: { title: string; body: string; say?: string }[] = [
  {
    title: 'Open in Chrome or Edge',
    body: 'Voice needs Chrome or Edge on a laptop or Android phone. Allow the microphone when the browser asks. On other browsers, use the sample chips or the type box — everything else works.',
  },
  {
    title: 'Pick your language',
    body: 'Tap தமிழ், English or हिन्दी at the top. Mixing in English item names is fine in every mode. In हिन्दी mode the bill shows Hindi names.',
  },
  {
    title: 'Tap the mic (or press Space) and say the order',
    body: 'Say several items in one breath, quantity before or after the item. The mic stays on until you tap it again.',
    say: '“rendu kilo sugar, oru Aavin milk” · “दो किलो चीनी, एक अमूल मक्खन”',
  },
  {
    title: 'Check the bill',
    body: 'Green = added. Amber = “Did you mean…?” — say yes / aama / haan, or no, or tap the right item. Red = not in the catalog; nothing is added.',
  },
  {
    title: 'Fix anything by voice',
    body: 'Change a quantity, remove an item, undo, clear, or give a discount — see the table below. The + / − / bin buttons work too.',
    say: '“sugar moonu kilo pannu” · “मैगी हटाओ” · “10 percent discount”',
  },
  {
    title: 'Finish and get paid',
    body: 'Say finalize, then the payment mode. The GST invoice opens and the total is read out loud. Print on 80 mm thermal or A4.',
    say: '“bill pannu” → “cash” · “बिल बना दो” → “यूपीआई”',
  },
  {
    title: 'Set up your shop (once)',
    body: 'Settings (gear icon): shop name, address, GSTIN, prices with/without GST. Catalog (book icon): add items with Tamil and Hindi names and the words customers use, or import a CSV.',
  },
];

const SECTIONS: { title: string; rows: [string, string, string, string][] }[] = [
  {
    title: 'Add items',
    rows: [
      ['Add with quantity', 'rendu kilo sugar, oru Aavin milk', 'two kilo sugar and one Aavin milk', 'दो किलो चीनी, एक अमूल दूध'],
      ['Fractions', 'arai kilo thakkali, kaal kilo inji', 'half kilo tomato, quarter kilo ginger', 'आधा किलो प्याज़, डेढ़ किलो आलू'],
      ['Grams / litres / dozen', '250 gram paruppu, oru dozen muttai', '250 grams toor dal, one litre milk', 'एक दर्जन अंडे, एक लीटर सरसों का तेल'],
      ['Quantity after item', 'sugar rendu kilo', 'sugar two kilo', 'cheeni do kilo'],
    ],
  },
  {
    title: 'Correct the bill',
    rows: [
      ['Change quantity', 'sugar moonu kilo pannu', 'make sugar 3 / change sugar to 2', 'चीनी को तीन किलो करो'],
      ['Remove an item', 'Parle-G vendam', 'remove Parle-G', 'मैगी हटाओ'],
      ['Undo last change', 'last item vendam', 'undo', 'पिछला हटाओ'],
      ['Clear everything', 'ellam cancel', 'clear bill / new bill', 'सब हटाओ / नया बिल'],
      ['Discount', 'pathu percent kazhivu', '10 percent discount / discount 50 rupees', 'दस प्रतिशत छूट'],
      ['Answer “Did you mean…?”', 'aama / illa', 'yes / no', 'हाँ / नहीं'],
    ],
  },
  {
    title: 'Finish',
    rows: [
      ['Finalize', 'bill pannu / bill podu / mudinchidhu', 'total / print / done', 'बिल बना दो / bill karo'],
      ['Payment', 'cash / UPI / card', 'cash / GPay / PhonePe / card', 'कैश / यूपीआई / कार्ड'],
    ],
  },
];

export function HelpOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How to use Kaasa Voice Billing" wide>
      <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-saffron-600">Step by step</h3>
      <ol className="mb-6 space-y-3">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink-900 text-sm font-bold text-saffron-400">{i + 1}</span>
            <div>
              <p className="font-semibold text-ink-900">{s.title}</p>
              <p className="text-sm text-slate-600">{s.body}</p>
              {s.say && <p className="mt-1 text-sm font-medium text-ink-800">Say: {s.say}</p>}
            </div>
          </li>
        ))}
      </ol>

      <p className="mb-4 text-sm text-slate-600">
        Keyboard: <kbd className="rounded bg-slate-100 px-1.5 font-mono text-xs">Space</kbd> mic on/off ·{' '}
        <kbd className="rounded bg-slate-100 px-1.5 font-mono text-xs">Enter</kbd> add typed text · <kbd className="rounded bg-slate-100 px-1.5 font-mono text-xs">Esc</kbd> close.
      </p>
      {SECTIONS.map((s) => (
        <div key={s.title} className="mb-5">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-saffron-600">{s.title}</h3>
          <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 font-semibold">Action</th>
                  <th className="px-3 py-2 font-semibold">Tamil / Tanglish</th>
                  <th className="px-3 py-2 font-semibold">English</th>
                  <th className="px-3 py-2 font-semibold">Hindi / Hinglish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {s.rows.map((r) => (
                  <tr key={r[0]}>
                    <td className="px-3 py-2 font-semibold text-ink-800">{r[0]}</td>
                    <td className="px-3 py-2 text-slate-700">“{r[1]}”</td>
                    <td className="px-3 py-2 text-slate-700">“{r[2]}”</td>
                    <td className="px-3 py-2 text-slate-700" lang="hi">
                      “{r[3]}”
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <p className="text-xs text-slate-500">
        Confidence colours: <span className="font-semibold text-emerald-700">green</span> = added,{' '}
        <span className="font-semibold text-amber-700">amber</span> = “Did you mean…?” (say yes/no or tap),{' '}
        <span className="font-semibold text-rose-700">red</span> = not in catalog (never added silently).
      </p>
    </Modal>
  );
}
