/** Units: spoken synonyms → canonical unit, and conversion to the catalog's selling unit. */

export type Unit = 'kg' | 'g' | 'l' | 'ml' | 'pc' | 'pack' | 'dozen';
export type CatalogUnit = 'kg' | 'l' | 'pc' | 'pack';

const UNIT_WORDS: Record<string, Unit> = {
  kg: 'kg', kgs: 'kg', kilo: 'kg', kilos: 'kg', kilogram: 'kg', kilograms: 'kg', killo: 'kg', kelo: 'kg',
  g: 'g', gm: 'g', gms: 'g', gram: 'g', grams: 'g', gramme: 'g', grammes: 'g',
  l: 'l', ltr: 'l', ltrs: 'l', litre: 'l', litres: 'l', liter: 'l', liters: 'l', leter: 'l',
  ml: 'ml', mls: 'ml', millilitre: 'ml', milliliter: 'ml',
  piece: 'pc', pieces: 'pc', pcs: 'pc', pc: 'pc', nos: 'pc', ennam: 'pc', unit: 'pc', units: 'pc',
  packet: 'pack', packets: 'pack', pocket: 'pack', pockets: 'pack', pack: 'pack', packs: 'pack',
  paket: 'pack', pkt: 'pack', box: 'pack', bottle: 'pack', bottles: 'pack', bar: 'pack', bars: 'pack',
  sachet: 'pack', sachets: 'pack', tube: 'pack',
  dozen: 'dozen', dozens: 'dozen', darjan: 'dozen', dajan: 'dozen',
};

export function unitOf(token: string): Unit | null {
  return UNIT_WORDS[token] ?? null;
}

export function isUnitToken(token: string): boolean {
  return token in UNIT_WORDS;
}

export interface PackInfo {
  /** e.g. 0.5 for a 500 ml milk packet */
  size: number;
  unit: 'kg' | 'l';
}

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Convert a spoken quantity + unit into the catalog's selling unit.
 * "250 gram" of a per-kg item → 0.25; "1 litre" of a 500 ml packet → 2; "oru dozen" eggs → 12.
 * If the spoken unit makes no sense for the item, the number is used as-is in the catalog unit.
 */
export function convertQty(qty: number, spoken: Unit | null, catalogUnit: CatalogUnit, pack?: PackInfo): number {
  if (!spoken) return qty;
  if (spoken === 'dozen') return catalogUnit === 'pc' || catalogUnit === 'pack' ? qty * 12 : qty;
  const dim: 'kg' | 'l' | null = spoken === 'kg' || spoken === 'g' ? 'kg' : spoken === 'l' || spoken === 'ml' ? 'l' : null;
  if (!dim) return qty; // "pieces" / "packet" spoken — the number is the count
  const base = spoken === 'g' || spoken === 'ml' ? qty / 1000 : qty;
  if (catalogUnit === 'kg' || catalogUnit === 'l') {
    return dim === catalogUnit ? round3(base) : qty;
  }
  if (pack && pack.unit === dim) {
    return Math.max(1, Math.round(base / pack.size));
  }
  // "100 gram" of an item sold by the piece is ambiguous — bill a single unit
  return spoken === 'g' || spoken === 'ml' ? 1 : qty;
}

export function unitLabel(u: CatalogUnit, qty = 1): string {
  switch (u) {
    case 'kg':
      return 'kg';
    case 'l':
      return 'L';
    case 'pc':
      return qty === 1 ? 'pc' : 'pcs';
    case 'pack':
      return qty === 1 ? 'pkt' : 'pkts';
  }
}
