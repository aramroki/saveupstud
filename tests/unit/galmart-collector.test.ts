import { describe, expect, it } from "vitest";
import {
  cityHeaders,
  isGalmartAvailable,
  parseGalmartProduct,
  productUrl,
  resolveGalmartCities,
  shelfPrice,
} from "../../scripts/collect-galmart-prices";
import { GROCERY_GROUPS } from "../../scripts/lib/grocery-match";

const potato = GROCERY_GROUPS.find((group) => group.item === "Картофель")!;
const bread = GROCERY_GROUPS.find((group) => group.item === "Хлеб")!;

describe("Galmart collector parsing, units, and city IDs", () => {
  it("resolves Almaty and Astana from the shops payload", () => {
    const cities = resolveGalmartCities([
      { id: 1, title: "Алматы" },
      { id: 2, title: "Астана" },
    ]);
    expect(cities).toEqual([
      { id: "1", name: "Алматы" },
      { id: "2", name: "Астана" },
    ]);
    expect(() => resolveGalmartCities([{ id: 1, title: "Алматы" }])).toThrow(/Астана/);
  });

  it("always sends the City header and never omits it", () => {
    expect(cityHeaders("1")).toMatchObject({ City: "1" });
    expect(cityHeaders("2").City).toBe("2");
  });

  it("parses catalog JSON and uses unit_price as the shelf price", () => {
    const product = parseGalmartProduct({
      id: 9597,
      title: "Картофель, вес, Казахстан",
      unit: "кг",
      unit_price: 319,
      old_unit_price: null,
      price: 319,
      old_price: null,
      available: true,
      inventory: 10,
    });
    expect(product?.unit_price).toBe(319);
    expect(shelfPrice(product!, potato)).toBe(319);
    expect(productUrl(9597)).toBe("https://galmart.kz/product/9597");
  });

  it("uses unit_price for weighted nets instead of the pack price", () => {
    const product = parseGalmartProduct({
      id: 18002,
      title: "Картофель свежий в сетке",
      unit: "кг",
      unit_price: 1164,
      price: 388,
      available: true,
      inventory: 4,
    });
    expect(shelfPrice(product!, potato)).toBe(1164);
  });

  it("records the current unit_price when a promo old price is present", () => {
    const product = parseGalmartProduct({
      id: 147514,
      title: "Хлеб бородинский galmart, 400 г",
      unit: "шт",
      unit_price: 500,
      old_unit_price: 550,
      price: 500,
      old_price: 550,
      available: true,
      inventory: 3,
    });
    expect(shelfPrice(product!, bread)).toBe(500);
  });

  it("rejects unavailable goods and unit mismatches", () => {
    const missing = parseGalmartProduct({
      id: 1,
      title: "Хлеб домашний galmart шт",
      unit: "шт",
      unit_price: 214,
      available: false,
      inventory: 0,
    });
    expect(isGalmartAvailable(missing!)).toBe(false);
    const weightedBread = parseGalmartProduct({
      id: 10056,
      title: "Хлеб тостовый galmart вес",
      unit: "кг",
      unit_price: 960,
      available: true,
      inventory: 2,
    });
    expect(shelfPrice(weightedBread!, bread)).toBeNull();
  });

  it("treats a missing product payload as not found", () => {
    expect(parseGalmartProduct(null)).toBeNull();
    expect(parseGalmartProduct({ title: "Хлеб" })).toBeNull();
  });
});
