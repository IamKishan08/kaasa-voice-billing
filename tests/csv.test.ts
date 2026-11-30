import { describe, expect, it } from 'vitest';
import { catalogToCsv, parseCatalogCsv, parseCsvLine } from '../src/lib/csv';
import { parseUtterance } from '../src/lib/parser';
import { invoiceNumber } from '../src/lib/invoice';
import { totalPhrase } from '../src/lib/speak';

describe('catalog CSV import', () => {
  it('parses quoted fields', () => {
    expect(parseCsvLine('a,"b, c","d ""e"""')).toEqual(['a', 'b, c', 'd "e"']);
  });
  it('imports rows and maps units / GST slabs', () => {
    const csv = 'name,nameTa,aliases,unit,price,gstRate,hsn\nKadalai Mittai,கடலை மிட்டாய்,kadalai mittai|chikki,pc,5,5,1704\nPanangkalkandu,,palm candy,kg,400,7,1701';
    const { items, errors } = parseCatalogCsv(csv);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ name: 'Kadalai Mittai', unit: 'pc', price: 5, gstRate: 5, aliases: ['kadalai mittai', 'chikki'] });
    expect(items[1].gstRate).toBe(0);
    expect(errors[0]).toMatch(/not a valid slab/);
  });
  it('rejects a file without name/price columns', () => {
    expect(parseCatalogCsv('foo,bar\n1,2').errors[0]).toMatch(/name/);
  });
  it('round-trips through export', () => {
    const { items } = parseCatalogCsv('name,price,unit,gstRate\nTest Item,12.5,kg,18');
    const again = parseCatalogCsv(catalogToCsv(items)).items;
    expect(again[0]).toMatchObject({ name: 'Test Item', price: 12.5, unit: 'kg', gstRate: 18 });
  });
  it('imported items are immediately recognised by voice', () => {
    const { items } = parseCatalogCsv('name,aliases,unit,price,gstRate\nKadalai Mittai,chikki,pc,5,5');
    const r = parseUtterance('anju kadalai mittai', items);
    const it0 = r.actions[0].kind === 'items' ? r.actions[0].items[0] : null;
    expect(it0?.item?.name).toBe('Kadalai Mittai');
    expect(it0?.qty).toBe(5);
  });
});

describe('invoice numbering and spoken total', () => {
  it('uses the Indian financial year', () => {
    expect(invoiceNumber(7, new Date(2026, 10, 30))).toBe('KVB/2627/00007');
    expect(invoiceNumber(12, new Date(2027, 1, 2))).toBe('KVB/2627/00012');
  });
  it('speaks Tamil / Hindi / English totals', () => {
    expect(totalPhrase(245, 'ta-IN', true).text).toBe('மொத்தம் 245 ரூபாய்');
    expect(totalPhrase(245, 'ta-IN', false).text).toBe('Mottham 245 rupees');
    expect(totalPhrase(245, 'hi-IN', false).text).toBe('Kul 245 rupaye');
    expect(totalPhrase(245, 'en-IN', false).text).toBe('Total 245 rupees');
  });
});
