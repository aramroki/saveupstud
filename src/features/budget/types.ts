export type SpendingCategory =
  | "food"
  | "housing"
  | "utilities"
  | "transport"
  | "communication"
  | "education"
  | "clothes"
  | "health"
  | "entertainment"
  | "other";

export type CityView = {
  id: number;
  name: string;
  region: string | null;
};

export type PriceView = {
  itemId: number;
  itemName: string;
  category: SpendingCategory;
  unit: string;
  storeId: number;
  storeName: string;
  storeCityId: number;
  priceKzt: string;
  priceDate: string;
  sourceLabel: string;
  sourceUrl: string | null;
  isDemo: boolean;
};

export type BenchmarkView = {
  id: number;
  cityId: number;
  category: SpendingCategory;
  name: string;
  unit: string;
  valueKzt: string;
  priceDate: string;
  sourceLabel: string;
  sourceUrl: string | null;
  isDemo: boolean;
};

export type PriceHistoryPoint = {
  itemId: number;
  storeId: number;
  date: string;
  priceKzt: string;
};

export type BudgetCatalog = {
  cities: CityView[];
  prices: PriceView[];
  benchmarks: BenchmarkView[];
  history: PriceHistoryPoint[];
};

export type BasketPeriod = "once" | "weekly" | "monthly";

export type BasketItem = {
  key: string;
  itemId: number;
  itemName: string;
  category: SpendingCategory;
  unit: string;
  storeId: number;
  storeName: string;
  unitPriceKzt: string;
  quantity: number;
  period: BasketPeriod;
  isDemo: boolean;
};

export type CategoryTotals = Record<SpendingCategory, number>;
