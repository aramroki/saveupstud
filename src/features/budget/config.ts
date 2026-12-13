import type { SpendingCategory } from "./types";

export const BUDGET_CATEGORIES: readonly SpendingCategory[] = [
  "food",
  "housing",
  "utilities",
  "transport",
  "communication",
  "education",
  "clothes",
  "health",
  "entertainment",
  "other",
];

export const CATEGORY_LABELS: Record<SpendingCategory, string> = {
  food: "Продукты",
  housing: "Жильё",
  utilities: "Коммуналка",
  transport: "Транспорт",
  communication: "Связь",
  education: "Образование",
  clothes: "Одежда",
  health: "Здоровье",
  entertainment: "Развлечения",
  other: "Другое",
};

// One month is counted as four weeks. Documented and covered by tests.
export const PERIOD_MULTIPLIER = {
  once: 1,
  weekly: 4,
  monthly: 1,
} as const;

export const STALE_PRICE_DAYS = 60;

export const DEFAULT_RESERVE_PERCENT = 10;

export const BUDGET_HEURISTICS = {
  rentIncomeSharePercent: 30,
  foodIncomeSharePercent: 40,
  cheapestStoreShare: 0.5,
  analogMinSavingPercent: 10,
  note: "эвристика, не финансовая консультация",
} as const;

export const BENCHMARK_CATEGORIES: readonly SpendingCategory[] = [
  "housing",
  "utilities",
  "transport",
  "communication",
];
