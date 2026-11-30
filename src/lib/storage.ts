/** localStorage helpers that never throw (private mode, blocked storage, quota). */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — the app keeps working in memory */
  }
}

export const KEYS = {
  catalog: 'kvb.catalog.v1',
  settings: 'kvb.settings.v1',
  history: 'kvb.history.v1',
  invoiceSeq: 'kvb.invoiceSeq.v1',
  onboarded: 'kvb.onboarded.v1',
  bill: 'kvb.bill.v1',
} as const;
