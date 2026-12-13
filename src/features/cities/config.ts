export type TypicalItem = {
  name: string;
  category: "food" | "transport" | "communication";
  unit: string;
  monthlyQuantity: number;
};

/** Reference basket only: names and quantities, no prices. Prices come from the database. */
export const TYPICAL_BASKET: readonly TypicalItem[] = [
  { name: "Хлеб", category: "food", unit: "шт", monthlyQuantity: 30 },
  { name: "Молоко", category: "food", unit: "л", monthlyQuantity: 20 },
  { name: "Макароны", category: "food", unit: "шт", monthlyQuantity: 8 },
  { name: "Картофель", category: "food", unit: "кг", monthlyQuantity: 10 },
  { name: "Курица", category: "food", unit: "шт", monthlyQuantity: 4 },
  { name: "Яйца", category: "food", unit: "шт", monthlyQuantity: 2 },
];

export const MAX_COMPARE_CITIES = 4;
export const MIN_COMPARE_CITIES = 2;
