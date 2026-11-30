/**
 * Catalog CSV import. Header (case-insensitive, any order):
 *   name, nameTa, nameHi, aliases, unit, price, gstRate, hsn
 * aliases are separated by "|" or ";". unit is kg / l / pc / pack.
 */
import type { CatalogItem, GstRate } from './types';
import type { CatalogUnit } from './units';

export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

const UNITS: Record<string, CatalogUnit> = { kg: 'kg', kilo: 'kg', l: 'l', litre: 'l', liter: 'l', pc: 'pc', piece: 'pc', pcs: 'pc', nos: 'pc', pack: 'pack', packet: 'pack', pkt: 'pack' };
const RATES = new Set([0, 5, 12, 18, 40]);

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `item-${Math.random().toString(36).slice(2, 8)}`;

export function parseCatalogCsv(text: string): { items: CatalogItem[]; errors: string[] } {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim());
  const errors: string[] = [];
  if (!lines.length) return { items: [], errors: ['File is empty'] };
  const header = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z]/g, ''));
  const col = (n: string) => header.indexOf(n.toLowerCase());
  const ix = { name: col('name'), nameTa: col('nameta'), nameHi: col('namehi'), aliases: col('aliases'), unit: col('unit'), price: col('price'), gst: col('gstrate'), hsn: col('hsn') };
  if (ix.name < 0 || ix.price < 0) return { items: [], errors: ['Header must include at least "name" and "price"'] };
  const items: CatalogItem[] = [];
  const seen = new Set<string>();
  lines.slice(1).forEach((line, n) => {
    const c = parseCsvLine(line);
    const name = c[ix.name]?.trim();
    const price = Number(c[ix.price]);
    if (!name) return errors.push(`Row ${n + 2}: missing name`);
    if (!(price >= 0) || !Number.isFinite(price)) return errors.push(`Row ${n + 2}: bad price "${c[ix.price]}"`);
    const unit = UNITS[(c[ix.unit] ?? '').toLowerCase().trim()] ?? 'pc';
    const gstNum = ix.gst >= 0 ? Number(c[ix.gst]) : 0;
    const gstRate = (RATES.has(gstNum) ? gstNum : 0) as GstRate;
    if (ix.gst >= 0 && !RATES.has(gstNum)) errors.push(`Row ${n + 2}: GST "${c[ix.gst]}" not a valid slab, used 0%`);
    let id = slugify(name);
    while (seen.has(id)) id += '-2';
    seen.add(id);
    items.push({
      id,
      name,
      nameTa: ix.nameTa >= 0 ? c[ix.nameTa] ?? '' : '',
      ...(ix.nameHi >= 0 && c[ix.nameHi] ? { nameHi: c[ix.nameHi] } : {}),
      aliases: ix.aliases >= 0 ? (c[ix.aliases] ?? '').split(/[|;]/).map((a) => a.trim()).filter(Boolean) : [],
      unit,
      price: Math.round(price * 100) / 100,
      gstRate,
      hsn: ix.hsn >= 0 ? c[ix.hsn] ?? '' : '',
    });
  });
  return { items, errors };
}

export function catalogToCsv(items: CatalogItem[]): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const rows = items.map((i) => [i.name, i.nameTa, i.nameHi ?? '', i.aliases.join('|'), i.unit, String(i.price), String(i.gstRate), i.hsn].map(esc).join(','));
  return ['name,nameTa,nameHi,aliases,unit,price,gstRate,hsn', ...rows].join('\n');
}
