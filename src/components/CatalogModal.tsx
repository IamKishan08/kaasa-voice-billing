import { Download, Pencil, Plus, RotateCcw, Search, Trash2, Upload } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Modal } from './Modal';
import { catalogToCsv, parseCatalogCsv, slugify } from '../lib/csv';
import { formatINR, toPaise } from '../lib/gst';
import type { CatalogItem, GstRate } from '../lib/types';
import { unitLabel, type CatalogUnit } from '../lib/units';

interface Props {
  open: boolean;
  onClose: () => void;
  catalog: CatalogItem[];
  onChange: (c: CatalogItem[]) => void;
  onReset: () => void;
  notify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

const EMPTY: CatalogItem = { id: '', name: '', nameTa: '', aliases: [], unit: 'pc', price: 0, gstRate: 5, hsn: '' };

function ItemForm({ item, onSave, onCancel }: { item: CatalogItem; onSave: (i: CatalogItem) => void; onCancel: () => void }) {
  const [d, setD] = useState({ ...item, aliasText: item.aliases.join(', '), priceText: item.price ? String(item.price) : '' });
  const valid = d.name.trim() && Number(d.priceText) > 0;
  return (
    <form
      className="grid gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSave({
          id: d.id || slugify(d.name),
          name: d.name.trim(),
          nameTa: d.nameTa.trim(),
          nameHi: (d.nameHi ?? '').trim() || undefined,
          aliases: d.aliasText.split(/[,|;]/).map((a) => a.trim()).filter(Boolean),
          unit: d.unit,
          price: Math.round(Number(d.priceText) * 100) / 100,
          gstRate: d.gstRate,
          hsn: d.hsn.trim(),
          pack: d.pack,
        });
      }}
    >
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Name (English)</span>
        <input className="input" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} required autoFocus />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Name (Tamil)</span>
        <input className="input font-tamil" lang="ta" value={d.nameTa} onChange={(e) => setD({ ...d, nameTa: e.target.value })} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Name (Hindi)</span>
        <input className="input" lang="hi" value={d.nameHi ?? ''} onChange={(e) => setD({ ...d, nameHi: e.target.value })} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">What people say (comma separated — transliterations, brand, Hindi, mis-hearings)</span>
        <input className="input" value={d.aliasText} onChange={(e) => setD({ ...d, aliasText: e.target.value })} placeholder="sakkarai, cheeni, shugar" />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Unit</span>
        <select className="input" value={d.unit} onChange={(e) => setD({ ...d, unit: e.target.value as CatalogUnit })}>
          <option value="kg">kg (loose)</option>
          <option value="l">litre (loose)</option>
          <option value="pc">piece</option>
          <option value="pack">packet</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">Price ₹ per unit</span>
        <input className="input" inputMode="decimal" value={d.priceText} onChange={(e) => setD({ ...d, priceText: e.target.value })} required />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">GST rate</span>
        <select className="input" value={d.gstRate} onChange={(e) => setD({ ...d, gstRate: Number(e.target.value) as GstRate })}>
          {[0, 5, 12, 18, 40].map((r) => (
            <option key={r} value={r}>
              {r}%
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-slate-600">HSN</span>
        <input className="input" value={d.hsn} onChange={(e) => setD({ ...d, hsn: e.target.value })} />
      </label>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={!valid}>
          Save item
        </button>
      </div>
    </form>
  );
}

export function CatalogModal({ open, onClose, catalog, onChange, onReset, notify }: Props) {
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<CatalogItem | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return catalog;
    return catalog.filter((c) => [c.name, c.nameTa, c.nameHi ?? '', ...c.aliases].some((x) => x.toLowerCase().includes(s)));
  }, [catalog, q]);

  const save = (item: CatalogItem) => {
    const isNew = !editing?.id;
    if (isNew) {
      let id = item.id;
      while (catalog.some((c) => c.id === id)) id += '-2';
      onChange([...catalog, { ...item, id }]);
    } else onChange(catalog.map((c) => (c.id === item.id ? item : c)));
    setEditing(null);
    notify('success', `Saved ${item.name}`);
  };

  const importCsv = async (file: File) => {
    const { items, errors } = parseCatalogCsv(await file.text());
    if (!items.length) {
      notify('error', errors[0] ?? 'No rows found');
      return;
    }
    const byId = new Map(catalog.map((c) => [c.id, c]));
    for (const it of items) byId.set(it.id, { ...byId.get(it.id), ...it });
    onChange([...byId.values()]);
    notify(errors.length ? 'info' : 'success', `Imported ${items.length} items${errors.length ? ` (${errors.length} warnings)` : ''}`);
  };

  const exportCsv = () => {
    const blob = new Blob([catalogToCsv(catalog)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kaasa-catalog.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Modal open={open} onClose={onClose} title={`Catalog · ${catalog.length} items`} wide>
      <div className="mb-3 flex flex-wrap gap-2">
        <label className="relative min-w-[12rem] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search name, Tamil name or alias" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search catalog" />
        </label>
        <button className="btn-primary" onClick={() => setEditing({ ...EMPTY })}>
          <Plus className="h-4 w-4" /> Add
        </button>
        <button className="btn-ghost" onClick={() => fileRef.current?.click()} title="Columns: name,nameTa,nameHi,aliases,unit,price,gstRate,hsn">
          <Upload className="h-4 w-4" /> CSV
        </button>
        <button className="btn-ghost" onClick={exportCsv} aria-label="Export CSV">
          <Download className="h-4 w-4" />
        </button>
        <button
          className="btn-ghost"
          onClick={() => {
            if (window.confirm('Reset the catalog to the sample items? Your edits will be lost.')) onReset();
          }}
          aria-label="Reset catalog"
          title="Reset to sample catalog"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void importCsv(f);
            e.target.value = '';
          }}
        />
      </div>
      {editing && (
        <div className="mb-3">
          <ItemForm item={editing} onSave={save} onCancel={() => setEditing(null)} />
        </div>
      )}
      <ul className="divide-y divide-slate-100 rounded-2xl ring-1 ring-slate-200">
        {filtered.map((c) => (
          <li key={c.id} className="flex items-center gap-3 px-4 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink-900">
                {c.name} <span className="font-tamil font-normal text-slate-500" lang="ta">· {c.nameTa}</span>
                {c.nameHi && <span className="font-normal text-slate-500" lang="hi"> · {c.nameHi}</span>}
              </p>
              <p className="truncate text-xs text-slate-500">{c.aliases.slice(0, 6).join(', ')}</p>
            </div>
            <div className="text-right">
              <p className="tabular text-sm font-bold">
                {formatINR(toPaise(c.price))}
                <span className="text-xs font-normal text-slate-500">/{unitLabel(c.unit)}</span>
              </p>
              <p className="text-[11px] text-slate-500">GST {c.gstRate}% · HSN {c.hsn || '—'}</p>
            </div>
            <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`}>
              <Pencil className="h-4 w-4" />
            </button>
            <button
              className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"
              onClick={() => onChange(catalog.filter((x) => x.id !== c.id))}
              aria-label={`Delete ${c.name}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
        {!filtered.length && <li className="px-4 py-8 text-center text-sm text-slate-500">No items match “{q}”.</li>}
      </ul>
    </Modal>
  );
}
