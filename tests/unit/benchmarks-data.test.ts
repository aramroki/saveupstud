import path from "node:path";
import { describe, expect, it } from "vitest";
import { readCsv } from "../../scripts/lib/csv";
import { benchmarkKey, benchmarkRowSchema } from "../../src/lib/validation/benchmarks";

const TARGET_CITIES = [
  "Алматы",
  "Астана",
  "Шымкент",
  "Караганда",
  "Актобе",
  "Павлодар",
  "Усть-Каменогорск",
  "Костанай",
  "Атырау",
  "Тараз",
  "Актау",
] as const;

describe("benchmarks.csv", () => {
  const rows = readCsv(path.join(process.cwd(), "data", "benchmarks.csv"));
  const schema = benchmarkRowSchema(new Date("2026-12-28T00:00:00Z"));
  const parsed = rows.map((row) => schema.parse(row));

  it("covers the verified student cities and keeps a source on every row", () => {
    const cities = new Set(parsed.map((row) => row.city));
    expect([...cities].sort()).toEqual([...TARGET_CITIES].sort());
    expect(parsed.length).toBeGreaterThan(14);
    for (const row of parsed) {
      expect(row.source_label.length).toBeGreaterThan(0);
      expect(row.source_url.startsWith("https://")).toBe(true);
    }
  });

  it("does not keep the outdated 2024 KazNU dorm row", () => {
    expect(
      parsed.some((row) => row.name.includes("КазНУ") && row.price_date.startsWith("2024")),
    ).toBe(false);
  });

  it("keeps unique city-category-name-date keys", () => {
    const keys = parsed.map((row) => benchmarkKey(row));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("stores rent separately from dormitory rows", () => {
    const almatyHousing = parsed.filter(
      (row) => row.city === "Алматы" && row.category === "housing",
    );
    expect(almatyHousing.some((row) => row.name.includes("Аренда"))).toBe(true);
    expect(almatyHousing.some((row) => row.name.includes("Общежитие"))).toBe(true);
  });
});
