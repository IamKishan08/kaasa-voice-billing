import { billTotals, type BillLine, type BillState } from './bill';
import type { BillTotals, Discount } from './gst';
import type { UiLang } from './speak';
import type { PaymentMode } from './types';

export interface ShopSettings {
  shopName: string;
  address: string;
  gstin: string;
  phone: string;
  /** prices in the catalog include GST (MRP) */
  inclusive: boolean;
}

export const DEFAULT_SETTINGS: ShopSettings = {
  shopName: 'Sri Murugan Stores',
  address: 'No. 12, Usman Road, T. Nagar, Chennai 600017',
  gstin: '33ABCDE1234F1Z5',
  phone: '+91 98400 00000',
  inclusive: true,
};

export interface Invoice {
  no: string;
  createdAt: string;
  shop: ShopSettings;
  lines: BillLine[];
  discount: Discount | null;
  totals: BillTotals;
  payment: PaymentMode;
  /** speech language when billed — decides the regional name printed */
  lang?: UiLang;
}

export function invoiceNumber(seq: number, date = new Date()): string {
  // Indian financial year starts in April: FY 2026-27 → "2627"
  const y = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  const fy = `${String(y).slice(2)}${String(y + 1).slice(2)}`;
  return `KVB/${fy}/${String(seq).padStart(5, '0')}`;
}

export function makeInvoice(bill: BillState, shop: ShopSettings, payment: PaymentMode, seq: number, now = new Date(), lang: UiLang = 'ta-IN'): Invoice {
  return {
    no: invoiceNumber(seq, now),
    createdAt: now.toISOString(),
    shop: { ...shop },
    lines: bill.lines.map((l) => ({ ...l, status: 'ok' as const, alternatives: [] })),
    discount: bill.discount,
    totals: billTotals(bill, shop.inclusive),
    payment,
    lang,
  };
}

export function isToday(iso: string, now = new Date()): boolean {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}
