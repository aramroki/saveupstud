import { describe, expect, it } from "vitest";
import { compareCities } from "../../src/features/cities/logic";
import type { BenchmarkView, BudgetCatalog, PriceView } from "../../src/features/budget/types";

const base = {
  priceDate: "2026-12-01",
  sourceLabel: "fixture",
  sourceUrl: null,
  isDemo: false,
};

const price = (
  cityId: number,
  itemId: number,
  itemName: string,
  unit: string,
  priceKzt: string,
): PriceView => ({
  itemId,
  itemName,
  unit,
  storeId: itemId,
  storeName: "Магазин",
  storeCityId: cityId,
  priceKzt,
  category: "food" as const,
  ...base,
});

const benchmark = (
  cityId: number,
  category: "housing" | "utilities",
  name: string,
  valueKzt: string,
): BenchmarkView => ({
  id: cityId * 10 + (category === "housing" ? 1 : 2),
  cityId,
  category,
  name,
  unit: "мес",
  valueKzt,
  ...base,
});

function catalog(): BudgetCatalog {
  return {
    history: [],
    cities: [
      { id: 1, name: "Алматы", region: null },
      { id: 2, name: "Астана", region: null },
      { id: 3, name: "Шымкент", region: null },
    ],
    prices: [
      price(1, 1, "Хлеб", "шт", "200"),
      price(1, 2, "Молоко", "л", "400"),
      price(1, 3, "Макароны", "шт", "345"),
      price(1, 4, "Картофель", "кг", "249"),
      price(1, 5, "Курица", "шт", "2475"),
      price(1, 6, "Яйца", "шт", "1939"),
      price(2, 1, "Хлеб", "шт", "250"),
      price(2, 2, "Молоко", "л", "450"),
      price(2, 3, "Макароны", "шт", "400"),
      price(2, 4, "Картофель", "кг", "300"),
      price(2, 5, "Курица", "шт", "2600"),
    ],
    benchmarks: [
      benchmark(1, "housing", "Аренда", "150000"),
      benchmark(1, "utilities", "Коммуналка", "20000"),
      benchmark(2, "housing", "Аренда", "120000"),
      benchmark(2, "utilities", "Коммуналка", "18000"),
      benchmark(3, "housing", "Аренда 1-комнатной квартиры (вне центра)", "160500"),
      benchmark(3, "utilities", "Коммунальные услуги (85 м²)", "16666.67"),
    ],
  };
}

describe("city comparison", () => {
  it("keeps a city with benchmarks and shows a dash when the grocery basket is incomplete", () => {
    const result = compareCities([1, 2], catalog());
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0]?.cityName).toBe("Алматы");
    expect(result.rows[0]?.basketComplete).toBe(true);
    expect(result.rows[1]?.cityName).toBe("Астана");
    expect(result.rows[1]?.basketComplete).toBe(false);
    expect(result.rows[1]?.basketTiyn).toBeNull();
    expect(result.rows[1]?.totalTiyn).toBeNull();
    expect(result.rows[1]?.missing).toEqual(["Яйца"]);
    expect(result.cheapestCityId).toBe(1);
  });

  it("marks the cheapest complete city and keeps sources", () => {
    const data = catalog();
    data.prices.push(price(2, 6, "Яйца", "шт", "1800"));
    const result = compareCities([1, 2], data);
    expect(result.rows).toHaveLength(2);
    expect(result.cheapestCityId).toBe(2);
    expect(result.rows[0]?.lines[0]?.source).toBe("fixture");
    expect(result.rows[0]?.lines[0]?.date).toBe("2026-12-01");
  });

  it("does not add dormitory cost on top of rent in the city total", () => {
    const data = catalog();
    data.prices.push(price(2, 6, "Яйца", "шт", "1800"));
    const withoutDorm = compareCities([1, 2], data);
    data.benchmarks.push({
      id: 99,
      cityId: 1,
      category: "housing",
      name: "Общежитие (AlmaU Student Point)",
      unit: "мес",
      valueKzt: "65000",
      priceDate: "2026-07-28",
      sourceLabel: "fixture",
      sourceUrl: null,
      isDemo: false,
    });
    const withDorm = compareCities([1, 2], data);
    expect(withDorm.rows[0]?.totalTiyn).toBe(withoutDorm.rows[0]?.totalTiyn);
    expect(withDorm.rows[0]?.dormLines).toEqual([
      expect.objectContaining({ label: "Общежитие (AlmaU Student Point)", unit: "мес" }),
    ]);
  });

  it("compares a city that has cost-of-living benchmarks but no grocery prices", () => {
    const result = compareCities([1, 3], catalog());
    const shymkent = result.rows.find((row) => row.cityName === "Шымкент");
    expect(shymkent).toBeDefined();
    expect(shymkent?.basketComplete).toBe(false);
    expect(shymkent?.basketTiyn).toBeNull();
    expect(shymkent?.totalTiyn).toBeNull();
    expect(shymkent?.benchmarkTiyn).toBeGreaterThan(0);
    expect(shymkent?.missing).toEqual([
      "Хлеб",
      "Молоко",
      "Макароны",
      "Картофель",
      "Курица",
      "Яйца",
    ]);
    expect(result.excluded).toEqual([]);
  });

  it("never invents an average for a city without data", () => {
    const result = compareCities([4], catalog());
    expect(result.rows).toEqual([]);
    expect(result.cheapestCityId).toBeNull();
  });
});
