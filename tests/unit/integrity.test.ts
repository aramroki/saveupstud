import { describe, expect, it } from "vitest";
import {
  validateGrantsIntegrity,
  validatePricesIntegrity,
  validateRecipesIntegrity,
} from "../../src/lib/validation/integrity";
import { grantRowSchema, type GrantRow } from "../../src/lib/validation/grants";
import { priceRowSchema, type PriceRow } from "../../src/lib/validation/prices";

const grant = (overrides: Record<string, string> = {}): GrantRow =>
  grantRowSchema.parse({
    university: "ABU",
    university_code: "141",
    gop_code: "B016",
    gop_name: "Test",
    year: "2026",
    study_form: "очная полная",
    quota: "общий конкурс",
    min_score: "46",
    grants_count: "1",
    source: "fixture",
    ...overrides,
  });

const price = (overrides: Record<string, string> = {}): PriceRow =>
  priceRowSchema(new Date("2026-12-12T00:00:00Z")).parse({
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
    ...overrides,
  });

describe("grant integrity", () => {
  it("detects duplicate keys and conflicting names", () => {
    const issues = validateGrantsIntegrity([
      grant(),
      grant(),
      grant({ gop_code: "B016", gop_name: "Other name", study_form: "очная сокращенная" }),
    ]);
    expect(issues.map((issue) => issue.code)).toContain("duplicate_grant");
    expect(issues.map((issue) => issue.code)).toContain("conflicting_gop_name");
  });
});

describe("price integrity", () => {
  const now = new Date("2026-12-12T00:00:00Z");

  it("detects duplicates, stale prices and orphans", () => {
    const issues = validatePricesIntegrity(
      [price(), price(), price({ date: "2026-08-01", item: "Молоко" })],
      {
        now,
        knownItems: new Set(["Хлеб"]),
      },
    );
    const codes = issues.map((issue) => issue.code);
    expect(codes).toContain("duplicate_price");
    expect(codes).toContain("stale_price");
    expect(codes).toContain("orphan_item");
  });

  it("detects a price outlier only in large enough groups", () => {
    const values = ["100", "105", "110", "115", "120", "900"];
    const issues = validatePricesIntegrity(
      values.map((value, index) => price({ price_kzt: value, store: `Store ${index}` })),
      { now },
    );
    expect(issues.map((issue) => issue.code)).toContain("price_outlier");

    const small = validatePricesIntegrity(
      ["100", "900"].map((value, index) => price({ price_kzt: value, store: `Store ${index}` })),
      { now },
    );
    expect(small.map((issue) => issue.code)).not.toContain("price_outlier");
  });
});

describe("recipe integrity", () => {
  it("detects references to unknown recipes and items", () => {
    const issues = validateRecipesIntegrity(
      [{ name: "Soup", meal_type: "lunch", diet_tags: [], equipment: [] }],
      [
        {
          recipe_name: "Unknown",
          item_name: "Хлеб",
          qty_per_serving: 1,
          unit: "шт",
        },
        {
          recipe_name: "Soup",
          item_name: "Unknown item",
          qty_per_serving: 1,
          unit: "шт",
        },
      ],
      new Set(["Хлеб"]),
    );
    expect(issues.map((issue) => issue.code)).toEqual(
      expect.arrayContaining(["orphan_recipe", "orphan_item"]),
    );
  });
});
