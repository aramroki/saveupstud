import type { BudgetCatalog } from "./types";

/** Clearly fake data, shown only when NEXT_PUBLIC_SHOW_DEMO=true. */
export function getDemoCatalog(): BudgetCatalog {
  const priceDate = "2026-12-01";
  const source = "ДЕМО-источник";
  const demo = {
    priceDate,
    sourceLabel: source,
    sourceUrl: null,
    isDemo: true,
  };
  const storeA = { storeId: -1, storeName: "Демо-магазин А", storeCityId: -1 };
  const storeB = { storeId: -2, storeName: "Демо-магазин Б", storeCityId: -1 };
  return {
    cities: [{ id: -1, name: "Демо-город", region: null }],
    prices: [
      {
        itemId: -1,
        itemName: "Демо: хлеб",
        category: "food",
        unit: "шт",
        ...storeA,
        priceKzt: "250",
        ...demo,
      },
      {
        itemId: -1,
        itemName: "Демо: хлеб",
        category: "food",
        unit: "шт",
        ...storeB,
        priceKzt: "220",
        ...demo,
      },
      {
        itemId: -2,
        itemName: "Демо: молоко",
        category: "food",
        unit: "л",
        ...storeA,
        priceKzt: "480",
        ...demo,
      },
      {
        itemId: -3,
        itemName: "Демо: проезд",
        category: "transport",
        unit: "поездка",
        ...storeA,
        priceKzt: "120",
        ...demo,
      },
    ],
    history: [
      { itemId: -1, storeId: -1, date: "2026-11-15", priceKzt: "280" },
      { itemId: -1, storeId: -1, date: "2026-11-29", priceKzt: "265" },
      { itemId: -1, storeId: -1, date: priceDate, priceKzt: "250" },
      { itemId: -1, storeId: -2, date: "2026-11-15", priceKzt: "240" },
      { itemId: -1, storeId: -2, date: "2026-11-29", priceKzt: "230" },
      { itemId: -1, storeId: -2, date: priceDate, priceKzt: "220" },
      { itemId: -2, storeId: -1, date: "2026-11-15", priceKzt: "510" },
      { itemId: -2, storeId: -1, date: "2026-11-29", priceKzt: "495" },
      { itemId: -2, storeId: -1, date: priceDate, priceKzt: "480" },
      { itemId: -3, storeId: -1, date: "2026-11-15", priceKzt: "110" },
      { itemId: -3, storeId: -1, date: "2026-11-29", priceKzt: "115" },
      { itemId: -3, storeId: -1, date: priceDate, priceKzt: "120" },
    ],
    benchmarks: [
      {
        id: -1,
        cityId: -1,
        category: "housing",
        name: "Демо: аренда 1к",
        unit: "мес",
        valueKzt: "180000",
        ...demo,
      },
      {
        id: -2,
        cityId: -1,
        category: "housing",
        name: "Демо: общежитие",
        unit: "мес",
        valueKzt: "40000",
        ...demo,
      },
    ],
  };
}
