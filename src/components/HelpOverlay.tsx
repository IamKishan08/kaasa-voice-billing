import { Modal } from './Modal';

const SECTIONS: { title: string; rows: [string, string, string, string][] }[] = [
  {
    title: 'Add items',
    rows: [
      ['Add with quantity', 'rendu kilo sugar, oru Aavin milk', 'two kilo sugar and one Aavin milk', 'do kilo cheeni, ek Aavin doodh'],
      ['Fractions', 'arai kilo thakkali, kaal kilo inji', 'half kilo tomato, quarter kilo ginger', 'aadha kilo tamatar, dedh kilo aloo'],
      ['Grams / litres / dozen', '250 gram paruppu, oru dozen muttai', '250 grams toor dal, one litre milk', 'ek darjan ande'],
      ['Quantity after item', 'sugar rendu kilo', 'sugar two kilo', 'cheeni do kilo'],
    ],
  },
  {
    title: 'Correct the bill',
    rows: [
      ['Change quantity', 'sugar moonu kilo pannu', 'make sugar 3 / change sugar to 2', 'cheeni ko teen karo'],
      ['Remove an item', 'Parle-G vendam', 'remove Parle-G', 'Parle-G hatao'],
      ['Undo last change', 'last item vendam', 'undo', 'pichhla hatao'],
      ['Clear everything', 'ellam cancel', 'clear bill / new bill', 'sab hatao'],
      ['Discount', 'pathu percent kazhivu', '10 percent discount / discount 50 rupees', 'das percent chhoot'],
      ['Answer “Did you mean…?”', 'aama / illa', 'yes / no', 'haan / nahi'],
    ],
  },
  {
    title: 'Finish',
    rows: [
      ['Finalize', 'bill pannu / bill podu / mudinchidhu', 'total / print / done', 'bill bana do / bill karo'],
      ['Payment', 'cash / UPI / card', 'cash / GPay / PhonePe / card', 'cash / UPI / card'],
    ],
  },
];

export function HelpOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="What you can say" wide>
      <p className="mb-4 text-sm text-slate-600">
        Speak naturally in Tamil, English, Hindi — or mix them. Several items in one breath is fine. Keyboard: <kbd className="rounded bg-slate-100 px-1.5 font-mono text-xs">Space</kbd> mic on/off ·{' '}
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
                    <td className="px-3 py-2 text-slate-700">“{r[3]}”</td>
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
