import { kztToTiyn } from "@/features/budget/money";
import type { BudgetCatalog, SpendingCategory } from "@/features/budget/types";
import { TYPICAL_BASKET } from "./config";

export type ComparisonLine = {
  label: string;
  tiyn: number;
  date: string;
  source: string;
  unit?: string;
};

export type CityComparison = {
  cityId: number;
  cityName: string;
  benchmarkTiyn: number;
  basketTiyn: number | null;
  totalTiyn: number | null;
  basketComplete: boolean;
  missing: string[];
  lines: ComparisonLine[];
  dormLines: ComparisonLine[];
};

export type ExcludedCity = {
  cityId: number;
  cityName: string;
  missing: string[];
};

export type CompareResult = {
  rows: CityComparison[];
  excluded: ExcludedCity[];
  cheapestCityId: number | null;
};

const BENCHMARK_CATEGORIES: readonly SpendingCategory[] = [
  "housing",
  "utilities",
  "transport",
  "communication",
];

function isRentBenchmark(name: string): boolean {
  return name.toLowerCase().includes("аренд");
}

function isDormBenchmark(name: string): boolean {
  return name.toLowerCase().includes("общежит");
}

export function compareCities(cityIds: number[], catalog: BudgetCatalog): CompareResult {
  const rows: CityComparison[] = [];
  const excluded: ExcludedCity[] = [];

  for (const cityId of cityIds) {
    const city = catalog.cities.find((item) => item.id === cityId);
    if (!city) continue;

    const lines: ComparisonLine[] = [];
    const dormLines: ComparisonLine[] = [];
    const missing: string[] = [];

    for (const row of catalog.benchmarks.filter((item) => item.cityId === cityId)) {
      if (row.category === "housing" && isDormBenchmark(row.name)) {
        dormLines.push({
          label: row.name,
          tiyn: kztToTiyn(row.valueKzt),
          date: row.priceDate,
          source: row.sourceLabel,
          unit: row.unit,
        });
        continue;
      }
      if (!BENCHMARK_CATEGORIES.includes(row.category)) continue;
      // Dormitories are an alternative to renting, not an addition to it.
      if (row.category === "housing" && !isRentBenchmark(row.name)) continue;
      lines.push({
        label: row.name,
        tiyn: kztToTiyn(row.valueKzt),
        date: row.priceDate,
        source: row.sourceLabel,
      });
    }

    for (const item of TYPICAL_BASKET) {
      const candidates = catalog.prices.filter(
        (price) =>
          price.storeCityId === cityId &&
          price.unit === item.unit &&
          price.itemName.trim().toLowerCase() === item.name.toLowerCase(),
      );
      if (candidates.length === 0) {
        missing.push(item.name);
        continue;
      }
      const cheapest = candidates.reduce((best, price) =>
        kztToTiyn(price.priceKzt) < kztToTiyn(best.priceKzt) ? price : best,
      );
      lines.push({
        label: `${item.name} × ${item.monthlyQuantity} ${item.unit}`,
        tiyn: kztToTiyn(cheapest.priceKzt) * item.monthlyQuantity,
        date: cheapest.priceDate,
        source: cheapest.sourceLabel,
      });
    }

    const benchmarkTiyn = lines
      .filter((line) =>
        catalog.benchmarks.some((row) => row.cityId === cityId && row.name === line.label),
      )
      .reduce((sum, line) => sum + line.tiyn, 0);
    const basketComplete = missing.length === 0;
    const basketTiyn = basketComplete
      ? lines.reduce((sum, line) => sum + line.tiyn, 0) - benchmarkTiyn
      : null;

    if (benchmarkTiyn === 0 && !basketComplete && dormLines.length === 0) {
      excluded.push({ cityId, cityName: city.name, missing });
      continue;
    }

    rows.push({
      cityId,
      cityName: city.name,
      benchmarkTiyn,
      basketTiyn,
      totalTiyn: basketTiyn === null ? null : basketTiyn + benchmarkTiyn,
      basketComplete,
      missing,
      lines,
      dormLines,
    });
  }

  const cheapest = rows.reduce<CityComparison | null>((best, row) => {
    if (row.totalTiyn === null) return best;
    if (best === null || best.totalTiyn === null || row.totalTiyn < best.totalTiyn) return row;
    return best;
  }, null);

  return {
    rows,
    excluded,
    cheapestCityId: cheapest?.cityId ?? null,
  };
}
