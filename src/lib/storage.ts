import type { Category, Lot } from "./lots";

const KEY = "flipsole.lots.v1";
const CATEGORY_KEYS: Category[] = ["sneakers", "watches", "clothing"];

function normalize(lot: Lot): Lot {
  const raw = (lot as Partial<Lot>).category;
  const category = raw && CATEGORY_KEYS.includes(raw) ? raw : "sneakers";
  return { ...lot, category };
}

export function loadLots(): Lot[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Lot => typeof item === "object" && item !== null)
      .map(normalize);
  } catch {
    return [];
  }
}

export function clearLots(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked; nothing to erase.
  }
}

export function saveLots(lots: Lot[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lots));
  } catch {
    // Storage full or blocked; the session still works, it just won't persist.
  }
}
