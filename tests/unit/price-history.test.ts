import { describe, expect, it } from "vitest";
import {
  buildPriceHistory,
  sparklinePoints,
  summarizeHistory,
} from "../../src/features/budget/history";
import type { PriceHistoryPoint } from "../../src/features/budget/types";

const rows: PriceHistoryPoint[] = [
  { itemId: 1, storeId: 1, date: "2026-11-29", priceKzt: "520" },
  { itemId: 1, storeId: 1, date: "2026-11-15", priceKzt: "549" },
  { itemId: 1, storeId: 1, date: "2026-11-29", priceKzt: "510" },
  { itemId: 1, storeId: 2, date: "2026-11-15", priceKzt: "499" },
  { itemId: 2, storeId: 1, date: "2026-11-15", priceKzt: "200" },
];

describe("price history", () => {
  it("sorts by date and keeps the last value per date", () => {
    const points = buildPriceHistory(rows, 1, 1);
    expect(points).toEqual([
      { date: "2026-11-15", tiyn: 54900 },
      { date: "2026-11-29", tiyn: 51000 },
    ]);
  });

  it("separates stores and items", () => {
    expect(buildPriceHistory(rows, 1, 2)).toHaveLength(1);
    expect(buildPriceHistory(rows, 9, 9)).toEqual([]);
  });

  it("summarizes change over the period", () => {
    const summary = summarizeHistory(buildPriceHistory(rows, 1, 1));
    expect(summary?.changeTiyn).toBe(-3900);
    expect(summary?.firstDate).toBe("2026-11-15");
    expect(summary?.lastDate).toBe("2026-11-29");
    expect(summarizeHistory([])).toBeNull();
  });

  it("builds sparkline points within bounds", () => {
    const points = buildPriceHistory(rows, 1, 1);
    const coords = sparklinePoints(points).split(" ");
    expect(coords).toHaveLength(2);
    for (const coord of coords) {
      const [x, y] = coord.split(",").map(Number);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(120);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(28);
    }
    expect(sparklinePoints([])).toBe("");
  });
});
