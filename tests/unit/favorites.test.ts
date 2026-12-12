import { describe, expect, it } from "vitest";
import {
  MAX_COMPARE,
  MAX_FAVORITES,
  addFavorite,
  compareKey,
  readCompare,
  readFavorites,
  removeFavorite,
  toggleCompare,
  type Favorite,
} from "../../src/features/favorites/logic";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

const item: Favorite = {
  university_code: "141",
  gop_code: "B016",
  year: 2026,
};

describe("favourites and compare storage", () => {
  it("adds, deduplicates and removes favourites", () => {
    const store = fakeStorage();
    addFavorite(item, store);
    addFavorite(item, store);
    expect(readFavorites(store)).toEqual([item]);
    removeFavorite(item, store);
    expect(readFavorites(store)).toEqual([]);
  });

  it("respects the 50-item limit", () => {
    const store = fakeStorage();
    for (let index = 0; index < MAX_FAVORITES + 10; index += 1) {
      addFavorite({ ...item, gop_code: `B${index}` }, store);
    }
    expect(readFavorites(store)).toHaveLength(MAX_FAVORITES);
  });

  it("keeps at most 4 items for comparison", () => {
    const store = fakeStorage();
    for (let index = 0; index < 6; index += 1) {
      toggleCompare(`141:B${index}`, store);
    }
    expect(readCompare(store)).toHaveLength(MAX_COMPARE);
    expect(compareKey(item)).toBe("141:B016");
  });

  it("survives corrupt stored JSON", () => {
    const store = fakeStorage({ "abiturient-kz:favorites:v1": "{broken" });
    expect(readFavorites(store)).toEqual([]);
  });
});
