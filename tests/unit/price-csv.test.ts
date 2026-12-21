import { describe, expect, it } from "vitest";
import {
  csvEscape,
  formatCsv,
  rebuildStoresCsv,
  replaceStoreRows,
  type PriceCsvRow,
} from "../../scripts/lib/price-csv";

const row = (overrides: Partial<PriceCsvRow> = {}): PriceCsvRow => ({
  city: "Алматы",
  store: "Arbuz",
  store_category: "food",
  item: "Хлеб",
  item_category: "food",
  unit: "шт",
  price_kzt: "250",
  date: "2026-12-14",
  source_label: "Arbuz.kz (адресная витрина, 14.12.2026)",
  source_url: "https://arbuz.kz/ru/almaty/catalog/item/287731",
  ...overrides,
});

describe("price CSV helpers", () => {
  it("quotes only fields that need it", () => {
    expect(csvEscape("Magnum")).toBe("Magnum");
    expect(csvEscape("Arbuz.kz (адресная витрина, 14.12.2026)")).toBe(
      '"Arbuz.kz (адресная витрина, 14.12.2026)"',
    );
  });

  it("replaces the collected store snapshot and keeps other stores", () => {
    const existing = [
      row(),
      row({ store: "Magnum", source_label: "Magnum (magnum.kz)", date: "2026-12-14" }),
      row({ date: "2026-12-21", price_kzt: "240" }),
    ];
    const collected = [row({ date: "2026-12-21", price_kzt: "255" })];
    const merged = replaceStoreRows(existing, "Arbuz", collected);
    expect(merged.filter((item) => item.store === "Magnum")).toHaveLength(1);
    expect(merged.filter((item) => item.store === "Arbuz")).toHaveLength(1);
    expect(merged.find((item) => item.store === "Arbuz")?.price_kzt).toBe("255");
  });

  it("rebuilds stores from remaining prices", () => {
    const csv = rebuildStoresCsv([
      row(),
      row({ city: "Астана", store: "Galmart", source_label: "Galmart (galmart.kz)" }),
    ]);
    expect(csv).toContain("Алматы,Arbuz,food");
    expect(csv).toContain("Астана,Galmart,food");
    expect(formatCsv(["a"], [["b,c"]])).toContain('"b,c"');
  });
});
