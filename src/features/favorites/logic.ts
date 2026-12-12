export type Favorite = {
  university_code: string;
  gop_code: string;
  year: number;
  universityName?: string;
  gopName?: string;
  minScore?: number;
};

export const FAVORITES_KEY = "abiturient-kz:favorites:v1";
export const COMPARE_KEY = "abiturient-kz:compare:v1";
export const MAX_FAVORITES = 50;
export const MAX_COMPARE = 4;

type StorageLike = Pick<Storage, "getItem" | "setItem">;

function defaultStorage(): StorageLike | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

function readJson<T>(store: StorageLike | null, key: string, fallback: T): T {
  if (!store) return fallback;
  try {
    const raw = store.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return parsed as T;
  } catch {
    return fallback;
  }
}

function writeJson(store: StorageLike | null, key: string, value: unknown): void {
  if (!store) return;
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be unavailable or full; favourites are non-critical.
  }
}

export function compareKey(item: Pick<Favorite, "university_code" | "gop_code">): string {
  return `${item.university_code}:${item.gop_code}`;
}

export function readFavorites(store = defaultStorage()): Favorite[] {
  const value = readJson<unknown>(store, FAVORITES_KEY, []);
  if (!Array.isArray(value)) return [];
  return value
    .filter(
      (item): item is Favorite =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Favorite).university_code === "string" &&
        typeof (item as Favorite).gop_code === "string" &&
        typeof (item as Favorite).year === "number",
    )
    .slice(0, MAX_FAVORITES);
}

export function addFavorite(item: Favorite, store = defaultStorage()): Favorite[] {
  const current = readFavorites(store);
  if (current.some((favorite) => compareKey(favorite) === compareKey(item))) {
    return current;
  }
  const next = [...current, item].slice(0, MAX_FAVORITES);
  writeJson(store, FAVORITES_KEY, next);
  return next;
}

export function removeFavorite(item: Favorite, store = defaultStorage()): Favorite[] {
  const next = readFavorites(store).filter((favorite) => compareKey(favorite) !== compareKey(item));
  writeJson(store, FAVORITES_KEY, next);
  return next;
}

export function readCompare(store = defaultStorage()): string[] {
  const value = readJson<unknown>(store, COMPARE_KEY, []);
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").slice(0, MAX_COMPARE);
}

export function toggleCompare(key: string, store = defaultStorage()): string[] {
  const current = readCompare(store);
  let next: string[];
  if (current.includes(key)) {
    next = current.filter((item) => item !== key);
  } else if (current.length < MAX_COMPARE) {
    next = [...current, key];
  } else {
    next = current;
  }
  writeJson(store, COMPARE_KEY, next);
  return next;
}
