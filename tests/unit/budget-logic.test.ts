import { describe, expect, it } from "vitest";
import {
  basketTotals,
  calculateBudget,
  emptyCategoryTotals,
  monthlyTiyn,
  topCategories,
} from "../../src/features/budget/logic";
import type { BasketItem } from "../../src/features/budget/types";

const item = (overrides: Partial<BasketItem> = {}): BasketItem => ({
  key: "1-1-monthly",
  itemId: 1,
  itemName: "Хлеб",
  category: "food",
  unit: "шт",
  storeId: 1,
  storeName: "Магазин",
  unitPriceKzt: "250",
  quantity: 2,
  period: "monthly",
  isDemo: false,
  ...overrides,
});

describe("basket and budget", () => {
  it("converts periods with the documented four-week month", () => {
    expect(monthlyTiyn("100", 2, "once")).toBe(20000);
    expect(monthlyTiyn("100", 2, "weekly")).toBe(80000);
    expect(monthlyTiyn("100", 2, "monthly")).toBe(20000);
  });

  it("sums basket items by category", () => {
    const totals = basketTotals([
      item(),
      item({ key: "2-1-weekly", itemId: 2, unitPriceKzt: "100", period: "weekly", quantity: 1 }),
      item({
        key: "3-1-once",
        itemId: 3,
        category: "transport",
        unitPriceKzt: "120",
        period: "once",
        quantity: 1,
      }),
    ]);
    expect(totals.byCategory.food).toBe(90000);
    expect(totals.byCategory.transport).toBe(12000);
    expect(totals.total).toBe(102000);
  });

  it("uses manual amounts, reserve and shares", () => {
    const totals = emptyCategoryTotals();
    totals.food = 10000000;
    totals.housing = 15000000;
    const result = calculateBudget({
      incomeKzt: "500000",
      categoryTotals: totals,
      manualKzt: { housing: "120000" },
      reservePercent: 10,
    });
    expect(result.byCategory.housing).toBe(12000000);
    expect(result.spentTiyn).toBe(22000000);
    expect(result.remainingTiyn).toBe(28000000);
    expect(result.reserveTiyn).toBe(5000000);
    expect(result.sharesBp.food).toBe(2000);
  });

  it("lists the largest categories first", () => {
    const totals = emptyCategoryTotals();
    totals.food = 30000;
    totals.housing = 90000;
    totals.transport = 10000;
    expect(topCategories(totals, 2)).toEqual([
      { category: "housing", tiyn: 90000 },
      { category: "food", tiyn: 30000 },
    ]);
  });
});
