import path from "node:path";
import { describe, expect, it } from "vitest";
import { readCsv } from "../../scripts/lib/csv";
import { displayUniversityName, grantRowSchema } from "../../src/lib/validation/grants";
import { priceRowSchema } from "../../src/lib/validation/prices";
import { benchmarkRowSchema } from "../../src/lib/validation/benchmarks";
import { recipeRowSchema } from "../../src/lib/validation/recipes";

const now = new Date("2026-12-12T00:00:00Z");

describe("grant validation", () => {
  it("reads and validates fixture rows", () => {
    const rows = readCsv(path.join(process.cwd(), "tests/fixtures/grants-mini.csv"));
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(grantRowSchema.safeParse(row).success).toBe(true);
    }
  });

  it("rejects scores above 140 and unknown study forms", () => {
    const base = {
      university: "ABU",
      university_code: "141",
      gop_code: "B016",
      gop_name: "Test",
      year: "2026",
      study_form: "очная полная",
      quota: "общий конкурс",
      min_score: "141",
      grants_count: "1",
      source: "fixture",
    };
    expect(grantRowSchema.safeParse(base).success).toBe(false);
    expect(
      grantRowSchema.safeParse({ ...base, min_score: "46", study_form: "заочная" }).success,
    ).toBe(false);
  });

  it("replaces unknown university names", () => {
    expect(displayUniversityName("111", "Код 111")).toBe("Код 111 (название уточняется)");
    expect(displayUniversityName("529", "Код 529")).toBe("Код 529 (название уточняется)");
    expect(displayUniversityName("141", "ABU")).toBe("ABU");
  });
});

describe("price validation", () => {
  const base = {
    city: "Алматы",
    store: "Store",
    store_category: "food",
    item: "Хлеб",
    item_category: "food",
    unit: "шт",
    price_kzt: "250",
    date: "2026-12-01",
    source_label: "site",
    source_url: "",
  };

  it("accepts a valid price", () => {
    expect(priceRowSchema(now).safeParse(base).success).toBe(true);
  });

  it("rejects future dates and non-positive prices", () => {
    expect(priceRowSchema(now).safeParse({ ...base, date: "2026-12-13" }).success).toBe(false);
    expect(priceRowSchema(now).safeParse({ ...base, price_kzt: "0" }).success).toBe(false);
    expect(priceRowSchema(now).safeParse({ ...base, source_label: "" }).success).toBe(false);
  });
});

describe("benchmark validation", () => {
  const base = {
    city: "Шымкент",
    category: "housing",
    name: "Аренда 1-комнатной квартиры (вне центра)",
    unit: "мес",
    value_kzt: "160500",
    price_date: "2026-12-01",
    source_label: "Numbeo",
    source_url: "https://www.numbeo.com/cost-of-living/in/Shymkent-Kazakhstan",
  };

  it("accepts a valid benchmark and rejects future dates", () => {
    expect(benchmarkRowSchema(now).safeParse(base).success).toBe(true);
    expect(benchmarkRowSchema(now).safeParse({ ...base, price_date: "2026-12-13" }).success).toBe(
      false,
    );
  });
});

describe("recipe validation", () => {
  it("parses comma-separated tags and equipment", () => {
    const parsed = recipeRowSchema.parse({
      name: "Soup",
      meal_type: "lunch",
      diet_tags: "без мяса, вегетарианское",
      equipment: "плита",
      prep_minutes: "20",
    });
    expect(parsed.diet_tags).toEqual(["без мяса", "вегетарианское"]);
    expect(parsed.equipment).toEqual(["плита"]);
  });
});
