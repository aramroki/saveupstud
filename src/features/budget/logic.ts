import { BUDGET_CATEGORIES, DEFAULT_RESERVE_PERCENT, PERIOD_MULTIPLIER } from "./config";
import { kztToTiyn, shareBasisPoints } from "./money";
import type { BasketItem, CategoryTotals, SpendingCategory } from "./types";

export function emptyCategoryTotals(): CategoryTotals {
  return Object.fromEntries(BUDGET_CATEGORIES.map((category) => [category, 0])) as CategoryTotals;
}

export function monthlyTiyn(
  unitPriceKzt: string,
  quantity: number,
  period: keyof typeof PERIOD_MULTIPLIER,
): number {
  return kztToTiyn(unitPriceKzt) * quantity * PERIOD_MULTIPLIER[period];
}

export function basketTotals(items: BasketItem[]): {
  byCategory: CategoryTotals;
  total: number;
} {
  const byCategory = emptyCategoryTotals();
  for (const item of items) {
    byCategory[item.category] += monthlyTiyn(item.unitPriceKzt, item.quantity, item.period);
  }
  const total = Object.values(byCategory).reduce((sum, value) => sum + value, 0);
  return { byCategory, total };
}

export type BudgetInput = {
  incomeKzt: string;
  categoryTotals: CategoryTotals;
  manualKzt?: Partial<Record<SpendingCategory, string>>;
  reservePercent?: number;
};

export type BudgetResult = {
  incomeTiyn: number;
  spentTiyn: number;
  remainingTiyn: number;
  reserveTiyn: number;
  byCategory: CategoryTotals;
  sharesBp: Record<SpendingCategory, number | null>;
};

export function calculateBudget(input: BudgetInput): BudgetResult {
  const incomeTiyn = kztToTiyn(input.incomeKzt);
  const percent = input.reservePercent ?? DEFAULT_RESERVE_PERCENT;
  const byCategory = emptyCategoryTotals();

  for (const category of BUDGET_CATEGORIES) {
    const manual = input.manualKzt?.[category];
    byCategory[category] =
      manual !== undefined && manual !== "" ? kztToTiyn(manual) : input.categoryTotals[category];
  }

  const spentTiyn = Object.values(byCategory).reduce((sum, value) => sum + value, 0);
  const reserveTiyn = Math.floor((incomeTiyn * percent) / 100);
  const sharesBp = Object.fromEntries(
    BUDGET_CATEGORIES.map((category) => [
      category,
      shareBasisPoints(byCategory[category], incomeTiyn),
    ]),
  ) as Record<SpendingCategory, number | null>;

  return {
    incomeTiyn,
    spentTiyn,
    remainingTiyn: incomeTiyn - spentTiyn,
    reserveTiyn,
    byCategory,
    sharesBp,
  };
}

export function topCategories(
  byCategory: CategoryTotals,
  limit = 3,
): { category: SpendingCategory; tiyn: number }[] {
  return BUDGET_CATEGORIES.map((category) => ({ category, tiyn: byCategory[category] }))
    .filter((entry) => entry.tiyn > 0)
    .sort((a, b) => b.tiyn - a.tiyn)
    .slice(0, limit);
}
