import { describe, expect, it } from "vitest";
import { emptyCategoryTotals, calculateBudget } from "../../src/features/budget/logic";
import { generateTips, type TipContext } from "../../src/features/budget/tips";
import type { BasketItem, PriceView } from "../../src/features/budget/types";

const basketItem: BasketItem = {
  key: "1-1-monthly",
  itemId: 1,
  itemName: "Хлеб",
  category: "food",
  unit: "шт",
  storeId: 1,
  storeName: "Дорогой магазин",
  unitPriceKzt: "250",
  quantity: 2,
  period: "monthly",
  isDemo: false,
};

const price = (overrides: Partial<PriceView> = {}): PriceView => ({
  itemId: 1,
  itemName: "Хлеб",
  category: "food",
  unit: "шт",
  storeId: 1,
  storeName: "Дорогой магазин",
  storeCityId: 1,
  priceKzt: "250",
  priceDate: "2026-12-01",
  sourceLabel: "fixture",
  sourceUrl: null,
  isDemo: false,
  ...overrides,
});

function context(overrides: Partial<TipContext> = {}): TipContext {
  const totals = emptyCategoryTotals();
  totals.housing = 20000000;
  const budget = calculateBudget({ incomeKzt: "500000", categoryTotals: totals });
  return {
    incomeTiyn: 50000000,
    budget,
    basket: [],
    prices: [],
    benchmarks: [],
    cityId: 1,
    ...overrides,
  };
}

describe("budget tips", () => {
  it("returns rent-share heuristic without an invented saving", () => {
    const tips = generateTips(context());
    const rent = tips.find((tip) => tip.id === "rent-share");
    expect(rent).toBeDefined();
    expect(rent?.savingTiyn).toBeNull();
    expect(rent?.heuristic).toBe(true);
  });

  it("computes savings only from real prices", () => {
    const tips = generateTips(
      context({
        basket: [basketItem],
        prices: [price(), price({ storeId: 2, storeName: "Дешёвый", priceKzt: "220" })],
      }),
    );
    const store = tips.find((tip) => tip.id === "cheapest-store");
    expect(store?.savingTiyn).toBe(6000);
    expect(store?.text).toContain("60 ₸");
  });

  it("compares dorm and rent benchmarks", () => {
    const tips = generateTips(
      context({
        benchmarks: [
          {
            id: 1,
            cityId: 1,
            category: "housing",
            name: "Аренда 1к",
            unit: "мес",
            valueKzt: "180000",
            priceDate: "2026-12-01",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
          {
            id: 2,
            cityId: 1,
            category: "housing",
            name: "Общежитие",
            unit: "мес",
            valueKzt: "40000",
            priceDate: "2026-12-01",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
        ],
      }),
    );
    const dorm = tips.find((tip) => tip.id === "dorm-vs-rent");
    expect(dorm?.savingTiyn).toBe(14000000);
    expect(tips[0]?.id).toBe("dorm-vs-rent");
  });

  it("skips a saving based only on an outdated dorm price", () => {
    const tips = generateTips(
      context({
        benchmarks: [
          {
            id: 1,
            cityId: 1,
            category: "housing",
            name: "Аренда 1к",
            unit: "мес",
            valueKzt: "232952",
            priceDate: "2026-12-12",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
          {
            id: 2,
            cityId: 1,
            category: "housing",
            name: "Общежитие (КазНУ граждане РК)",
            unit: "мес",
            valueKzt: "15000",
            priceDate: "2024-08-07",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
        ],
      }),
    );
    expect(tips.find((tip) => tip.id === "dorm-vs-rent")).toBeUndefined();
  });

  it("uses a fresh dorm price when an outdated dorm is listed first", () => {
    const tips = generateTips(
      context({
        benchmarks: [
          {
            id: 1,
            cityId: 1,
            category: "housing",
            name: "Аренда 1к",
            unit: "мес",
            valueKzt: "232952",
            priceDate: "2026-12-12",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
          {
            id: 2,
            cityId: 1,
            category: "housing",
            name: "Общежитие (КазНУ граждане РК)",
            unit: "мес",
            valueKzt: "15000",
            priceDate: "2024-08-07",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
          {
            id: 3,
            cityId: 1,
            category: "housing",
            name: "Общежитие (свежий источник)",
            unit: "мес",
            valueKzt: "65000",
            priceDate: "2026-12-01",
            sourceLabel: "fixture",
            sourceUrl: null,
            isDemo: false,
          },
        ],
      }),
    );
    const dorm = tips.find((tip) => tip.id === "dorm-vs-rent");
    expect(dorm?.savingTiyn).toBe(16795200);
  });

  it("limits the list to at most eight tips", () => {
    const totals = emptyCategoryTotals();
    totals.food = 25000000;
    totals.housing = 25000000;
    const budget = calculateBudget({ incomeKzt: "500000", categoryTotals: totals });
    const tips = generateTips(context({ budget, basket: [basketItem], prices: [price()] }));
    expect(tips.length).toBeGreaterThan(0);
    expect(tips.length).toBeLessThanOrEqual(8);
  });
});
