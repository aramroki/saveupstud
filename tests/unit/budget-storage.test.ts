import { describe, expect, it } from "vitest";
import {
  MAX_BASKET_ITEMS,
  addToBasket,
  readBasket,
  readCityId,
  readIncome,
  removeFromBasket,
  writeCityId,
  writeIncome,
} from "../../src/features/budget/storage";
import type { BasketItem } from "../../src/features/budget/types";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

const item = (index: number): BasketItem => ({
  key: `key-${index}`,
  itemId: index,
  itemName: `Item ${index}`,
  category: "food",
  unit: "шт",
  storeId: 1,
  storeName: "Store",
  unitPriceKzt: "100",
  quantity: 1,
  period: "monthly",
  isDemo: false,
});

describe("budget storage", () => {
  it("stores and removes basket items", () => {
    const store = fakeStorage();
    addToBasket(item(1), store);
    addToBasket(item(2), store);
    expect(readBasket(store)).toHaveLength(2);
    removeFromBasket("key-1", store);
    expect(readBasket(store)).toHaveLength(1);
  });

  it("enforces the basket limit", () => {
    const store = fakeStorage();
    for (let index = 0; index < MAX_BASKET_ITEMS + 5; index += 1) {
      addToBasket(item(index), store);
    }
    expect(readBasket(store)).toHaveLength(MAX_BASKET_ITEMS);
  });

  it("survives corrupt JSON", () => {
    const store = fakeStorage({ "abiturient-kz:basket:v1": "{" });
    expect(readBasket(store)).toEqual([]);
  });

  it("stores city and income", () => {
    const store = fakeStorage();
    writeCityId(42, store);
    writeIncome("500000", store);
    expect(readCityId(store)).toBe(42);
    expect(readIncome(store)).toBe("500000");
  });
});
