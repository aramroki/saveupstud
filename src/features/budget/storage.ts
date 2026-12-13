import type { BasketItem, SpendingCategory } from "./types";

export const CITY_KEY = "abiturient-kz:city:v1";
export const BASKET_KEY = "abiturient-kz:basket:v1";
export const MANUAL_KEY = "abiturient-kz:budget-manual:v1";
export const INCOME_KEY = "abiturient-kz:income:v1";
export const MAX_BASKET_ITEMS = 50;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

function read<T>(store: StorageLike | null, key: string, fallback: T): T {
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(store: StorageLike | null, key: string, value: unknown): void {
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is optional; the app still works for this session.
  }
}

export function readCityId(store = defaultStorage()): number | null {
  const value = read<unknown>(store, CITY_KEY, null);
  return typeof value === "number" ? value : null;
}

export function writeCityId(id: number, store = defaultStorage()): void {
  write(store, CITY_KEY, id);
}

export function readBasket(store = defaultStorage()): BasketItem[] {
  const value = read<unknown>(store, BASKET_KEY, []);
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is BasketItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as BasketItem).key === "string" &&
        typeof (item as BasketItem).itemId === "number" &&
        typeof (item as BasketItem).unitPriceKzt === "string" &&
        typeof (item as BasketItem).quantity === "number",
    )
    .slice(0, MAX_BASKET_ITEMS);
}

export function writeBasket(items: BasketItem[], store = defaultStorage()): void {
  write(store, BASKET_KEY, items.slice(0, MAX_BASKET_ITEMS));
}

export function addToBasket(item: BasketItem, store = defaultStorage()): BasketItem[] {
  const current = readBasket(store);
  const existing = current.find((entry) => entry.key === item.key);
  const next = existing
    ? current.map((entry) => (entry.key === item.key ? item : entry))
    : [...current, item];
  writeBasket(next, store);
  return next.slice(0, MAX_BASKET_ITEMS);
}

export function removeFromBasket(key: string, store = defaultStorage()): BasketItem[] {
  const next = readBasket(store).filter((item) => item.key !== key);
  writeBasket(next, store);
  return next;
}

export function readManual(store = defaultStorage()): Partial<Record<SpendingCategory, string>> {
  const value = read<unknown>(store, MANUAL_KEY, {});
  return value && typeof value === "object"
    ? (value as Partial<Record<SpendingCategory, string>>)
    : {};
}

export function writeManual(
  values: Partial<Record<SpendingCategory, string>>,
  store = defaultStorage(),
): void {
  write(store, MANUAL_KEY, values);
}

export function readIncome(store = defaultStorage()): string {
  const value = read<unknown>(store, INCOME_KEY, "");
  return typeof value === "string" ? value : "";
}

export function writeIncome(value: string, store = defaultStorage()): void {
  write(store, INCOME_KEY, value);
}
