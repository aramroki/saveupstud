import { dictionaries, type Lang } from "@/lib/i18n";
import { BUDGET_HEURISTICS } from "./config";
import { isOutdatedPrice } from "./freshness";
import { formatKzt, kztToTiyn } from "./money";
import type { BudgetResult } from "./logic";
import type { BasketItem, BenchmarkView, PriceView } from "./types";

export type TipContext = {
  lang?: Lang;
  incomeTiyn: number;
  budget: BudgetResult;
  basket: BasketItem[];
  prices: PriceView[];
  benchmarks: BenchmarkView[];
  cityId: number | null;
};

export type Tip = {
  id: string;
  priority: number;
  text: string;
  savingTiyn: number | null;
  heuristic: boolean;
};

type TipRule = {
  id: string;
  priority: number;
  templateKey: keyof (typeof dictionaries)["ru"]["budget"]["tips"];
  heuristic: boolean;
  condition: (context: TipContext) => boolean;
  saving: (context: TipContext) => number | null;
};

function cheapestForItem(context: TipContext, item: BasketItem): number | null {
  const candidates = context.prices
    .filter((price) => price.itemId === item.itemId)
    .map((price) => kztToTiyn(price.priceKzt));
  if (candidates.length === 0) return null;
  return Math.min(...candidates);
}

function cheapestStoreSaving(context: TipContext): number | null {
  let total = 0;
  let compared = 0;
  for (const item of context.basket) {
    const cheapest = cheapestForItem(context, item);
    if (cheapest === null) continue;
    const current = kztToTiyn(item.unitPriceKzt);
    if (current > cheapest) {
      total += (current - cheapest) * item.quantity;
      compared += 1;
    }
  }
  return compared > 0 ? total : null;
}

function analogSaving(context: TipContext): number | null {
  let best: number | null = null;
  for (const item of context.basket) {
    const current = kztToTiyn(item.unitPriceKzt);
    for (const price of context.prices) {
      if (
        price.category === item.category &&
        price.unit === item.unit &&
        price.itemId !== item.itemId
      ) {
        const candidate = kztToTiyn(price.priceKzt);
        const saving = current - candidate;
        if (saving > 0 && saving * 100 >= current * BUDGET_HEURISTICS.analogMinSavingPercent) {
          best = best === null ? saving : Math.max(best, saving);
        }
      }
    }
  }
  return best;
}

function dormVsRent(context: TipContext): number | null {
  const rent = context.benchmarks.find(
    (row) => row.name.toLowerCase().includes("аренд") && !isOutdatedPrice(row.priceDate),
  );
  const dorm = context.benchmarks.find(
    (row) => row.name.toLowerCase().includes("общежит") && !isOutdatedPrice(row.priceDate),
  );
  if (!rent || !dorm) return null;
  const saving = kztToTiyn(rent.valueKzt) - kztToTiyn(dorm.valueKzt);
  return saving > 0 ? saving : null;
}

const rules: TipRule[] = [
  {
    id: "rent-share",
    priority: 10,
    templateKey: "rentShare",
    heuristic: true,
    condition: (context) =>
      context.incomeTiyn > 0 &&
      context.budget.byCategory.housing * 100 >
        context.incomeTiyn * BUDGET_HEURISTICS.rentIncomeSharePercent,
    saving: () => null,
  },
  {
    id: "food-share",
    priority: 9,
    templateKey: "foodShare",
    heuristic: true,
    condition: (context) =>
      context.incomeTiyn > 0 &&
      context.budget.byCategory.food * 100 >
        context.incomeTiyn * BUDGET_HEURISTICS.foodIncomeSharePercent,
    saving: () => null,
  },
  {
    id: "no-reserve",
    priority: 8,
    templateKey: "noReserve",
    heuristic: true,
    condition: (context) => context.incomeTiyn > 0 && context.budget.reserveTiyn === 0,
    saving: () => null,
  },
  {
    id: "dorm-vs-rent",
    priority: 7,
    templateKey: "dormVsRent",
    heuristic: true,
    condition: (context) => dormVsRent(context) !== null,
    saving: dormVsRent,
  },
  {
    id: "cheapest-store",
    priority: 6,
    templateKey: "cheapestStore",
    heuristic: false,
    condition: (context) => context.basket.length > 0 && cheapestStoreSaving(context) !== null,
    saving: cheapestStoreSaving,
  },
  {
    id: "analog-swap",
    priority: 5,
    templateKey: "analogSwap",
    heuristic: false,
    condition: (context) => analogSaving(context) !== null,
    saving: analogSaving,
  },
];

export function generateTips(context: TipContext, limit = 8): Tip[] {
  return rules
    .filter((rule) => rule.condition(context))
    .map((rule) => {
      const savingTiyn = rule.saving(context);
      const template = dictionaries[context.lang ?? "ru"].budget.tips[rule.templateKey];
      const text = (template as string)
        .replace("{saving}", savingTiyn === null ? "" : formatKzt(savingTiyn))
        .replace(
          "{percent}",
          String(
            rule.id === "rent-share"
              ? BUDGET_HEURISTICS.rentIncomeSharePercent
              : BUDGET_HEURISTICS.foodIncomeSharePercent,
          ),
        );
      return { id: rule.id, priority: rule.priority, text, savingTiyn, heuristic: rule.heuristic };
    })
    .sort((a, b) => {
      const left = a.savingTiyn ?? -1;
      const right = b.savingTiyn ?? -1;
      return right - left || b.priority - a.priority;
    })
    .slice(0, limit);
}
