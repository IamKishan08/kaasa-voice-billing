import { useEffect, useState } from 'react';
import { Modal } from './Modal';
import type { ShopSettings } from '../lib/invoice';

export function SettingsModal({ open, onClose, settings, onSave }: { open: boolean; onClose: () => void; settings: ShopSettings; onSave: (s: ShopSettings) => void }) {
  const [draft, setDraft] = useState(settings);
  useEffect(() => {
    if (open) setDraft(settings);
  }, [open, settings]);
  const field = (key: 'shopName' | 'address' | 'gstin' | 'phone', label: string) => (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
      <input className="input" value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
    </label>
  );
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Shop settings"
      footer={
        <div className="flex justify-end gap-2">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            onClick={() => {
              onSave({ ...draft, shopName: draft.shopName.trim() || settings.shopName, gstin: draft.gstin.trim().toUpperCase() });
              onClose();
            }}
          >
            Save
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {field('shopName', 'Shop name')}
        {field('address', 'Address')}
        {field('gstin', 'GSTIN')}
        {field('phone', 'Phone')}
        <label className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-3 ring-1 ring-slate-200">
          <span>
            <span className="block text-sm font-semibold text-ink-900">Catalog prices include GST (MRP)</span>
            <span className="block text-xs text-slate-500">Off = GST is added on top of the catalog price.</span>
          </span>
          <input type="checkbox" className="h-5 w-5 accent-amber-500" checked={draft.inclusive} onChange={(e) => setDraft({ ...draft, inclusive: e.target.checked })} />
        </label>
      </div>
    </Modal>
  );
}
