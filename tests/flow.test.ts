/**
 * End-to-end voice flow through the same pure code the UI uses:
 * speak items → correct by voice → discount → finalize → payment → invoice totals.
 */
import { describe, expect, it } from 'vitest';
import { applyParse, billTotals, emptyBill, replaceLineItem, setLineQty, type BillState } from '../src/lib/bill';
import { parseUtterance } from '../src/lib/parser';
import { SEED_CATALOG } from '../src/data/catalog';
import { SAMPLE_PHRASES } from '../src/data/samples';

function say(state: BillState, text: string) {
  return applyParse(state, parseUtterance(text, SEED_CATALOG), SEED_CATALOG);
}
const qtyOf = (s: BillState, id: string) => s.lines.find((l) => l.itemId === id)?.qty;

describe('full voice billing flow', () => {
  it('speak → correct → discount → finalize → pay', () => {
    let s = emptyBill();
    s = say(s, 'rendu kilo sugar, oru Aavin milk, moonu Parle-G').state;
    expect(s.lines.map((l) => l.itemId)).toEqual(['sugar', 'milk-aavin', 'parle-g']);
    expect(billTotals(s).grandTotal).toBe(14400);

    s = say(s, 'sugar moonu kilo pannu').state;
    expect(qtyOf(s, 'sugar')).toBe(3);

    s = say(s, 'remove Parle-G').state;
    expect(qtyOf(s, 'parle-g')).toBeUndefined();

    s = say(s, '10 percent discount').state;
    const t = billTotals(s);
    expect(t.discount).toBe(1600);
    expect(t.grandTotal).toBe(14400);

    const fin = say(s, 'bill pannu');
    expect(fin.finalize).toBe(true);
    const pay = say(fin.state, 'UPI');
    expect(pay.payment).toBe('upi');
  });

  it('saying the same item again adds to its quantity', () => {
    let s = say(emptyBill(), 'rendu kilo sugar').state;
    s = say(s, 'oru kilo sugar').state;
    expect(s.lines).toHaveLength(1);
    expect(qtyOf(s, 'sugar')).toBe(3);
  });

  it('undo reverts the last change; clear empties the bill', () => {
    let s = say(emptyBill(), 'oru maggi').state;
    s = say(s, 'moonu parle g').state;
    s = say(s, 'undo').state;
    expect(s.lines.map((l) => l.itemId)).toEqual(['maggi']);
    s = say(s, 'clear bill').state;
    expect(s.lines).toHaveLength(0);
    s = say(s, 'undo').state;
    expect(s.lines.map((l) => l.itemId)).toEqual(['maggi']);
  });

  it('low-confidence items wait for yes / no', () => {
    let s = say(emptyBill(), 'white sugar').state;
    expect(s.lines[0].status).toBe('confirm');
    s = say(s, 'aama').state;
    expect(s.lines[0].status).toBe('ok');

    let s2 = say(emptyBill(), 'white sugar').state;
    s2 = say(s2, 'illa').state;
    expect(s2.lines).toHaveLength(0);
  });

  it('not-found phrases are reported, never added', () => {
    const r = say(emptyBill(), 'xyz qwerty');
    expect(r.state.lines).toHaveLength(0);
    expect(r.events[0]).toMatchObject({ kind: 'notFound' });
  });

  it('removing something not on the bill is a no-op with a message', () => {
    const r = say(say(emptyBill(), 'oru maggi').state, 'remove sugar');
    expect(r.state.lines).toHaveLength(1);
    expect(r.events[0]).toMatchObject({ kind: 'nothing', reason: 'notInBill' });
  });

  it('change-quantity for an item not yet on the bill adds it', () => {
    const s = say(emptyBill(), 'make sugar 2').state;
    expect(qtyOf(s, 'sugar')).toBe(2);
  });

  it('Hindi flow', () => {
    let s = say(emptyBill(), 'do kilo cheeni aur ek maggi').state;
    s = say(s, 'cheeni ko teen karo').state;
    expect(qtyOf(s, 'sugar')).toBe(3);
    s = say(s, 'maggi hatao').state;
    expect(s.lines).toHaveLength(1);
    const fin = say(s, 'bill bana do');
    expect(fin.finalize).toBe(true);
  });

  it('tap edits: set quantity, pick an alternative', () => {
    let s = say(emptyBill(), 'good').state;
    const id = s.lines[0].id;
    s = replaceLineItem(s, id, SEED_CATALOG.find((c) => c.id === 'good-day')!);
    expect(s.lines[0]).toMatchObject({ itemId: 'good-day', status: 'ok' });
    s = setLineQty(s, id, 4);
    expect(s.lines[0].qty).toBe(4);
    s = setLineQty(s, id, 0);
    expect(s.lines).toHaveLength(0);
  });

  it('every "Try a sample" chip produces something on the bill or a command', () => {
    for (const sample of SAMPLE_PHRASES) {
      const r = parseUtterance(sample.text, SEED_CATALOG);
      expect(r.actions.length, sample.text).toBeGreaterThan(0);
      const bad = r.actions.flatMap((a) => (a.kind === 'items' ? a.items : [])).filter((i) => i.status === 'notfound');
      expect(bad, sample.text).toEqual([]);
    }
  });
});
