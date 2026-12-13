import type { CityView, PriceView } from "@/features/budget/types";
import type { Recipe } from "./types";

/** Clearly fake recipes and prices, shown only when NEXT_PUBLIC_SHOW_DEMO=true. */
export function getFoodDemo(): {
  recipes: Recipe[];
  prices: PriceView[];
  cities: CityView[];
} {
  const base = {
    priceDate: "2026-12-01",
    sourceLabel: "ДЕМО-источник",
    sourceUrl: null,
    isDemo: true,
    category: "food" as const,
    storeCityId: -1,
  };
  const prices: PriceView[] = [
    {
      itemId: -1,
      itemName: "Демо: хлеб",
      unit: "шт",
      storeId: -1,
      storeName: "Демо-магазин А",
      priceKzt: "250",
      ...base,
    },
    {
      itemId: -1,
      itemName: "Демо: хлеб",
      unit: "шт",
      storeId: -2,
      storeName: "Демо-магазин Б",
      priceKzt: "220",
      ...base,
    },
    {
      itemId: -2,
      itemName: "Демо: молоко",
      unit: "л",
      storeId: -1,
      storeName: "Демо-магазин А",
      priceKzt: "480",
      ...base,
    },
    {
      itemId: -3,
      itemName: "Демо: крупа",
      unit: "кг",
      storeId: -2,
      storeName: "Демо-магазин Б",
      priceKzt: "900",
      ...base,
    },
    {
      itemId: -4,
      itemName: "Демо: овощи",
      unit: "кг",
      storeId: -1,
      storeName: "Демо-магазин А",
      priceKzt: "600",
      ...base,
    },
  ];
  const recipes: Recipe[] = [
    {
      id: -1,
      name: "Демо: каша с молоком",
      mealType: "breakfast",
      dietTags: ["вегетарианское"],
      equipment: ["плита"],
      prepMinutes: 15,
      ingredients: [
        { itemId: -3, itemName: "Демо: крупа", qtyPerServing: 0.1, unit: "кг" },
        { itemId: -2, itemName: "Демо: молоко", qtyPerServing: 0.2, unit: "л" },
      ],
    },
    {
      id: -2,
      name: "Демо: овощной суп",
      mealType: "lunch",
      dietTags: ["вегетарианское", "без мяса"],
      equipment: ["плита"],
      prepMinutes: 30,
      ingredients: [
        { itemId: -4, itemName: "Демо: овощи", qtyPerServing: 0.3, unit: "кг" },
        { itemId: -3, itemName: "Демо: крупа", qtyPerServing: 0.08, unit: "кг" },
      ],
    },
    {
      id: -3,
      name: "Демо: бутерброд",
      mealType: "dinner",
      dietTags: ["вегетарианское"],
      equipment: ["чайник", "микроволновка"],
      prepMinutes: 5,
      ingredients: [
        { itemId: -1, itemName: "Демо: хлеб", qtyPerServing: 2, unit: "шт" },
        { itemId: -2, itemName: "Демо: молоко", qtyPerServing: 0.1, unit: "л" },
      ],
    },
    {
      id: -4,
      name: "Демо: овощной перекус",
      mealType: "snack",
      dietTags: ["вегетарианское", "без мяса", "халяль"],
      equipment: ["чайник"],
      prepMinutes: 3,
      ingredients: [{ itemId: -4, itemName: "Демо: овощи", qtyPerServing: 0.2, unit: "кг" }],
    },
  ];
  return { recipes, prices, cities: [{ id: -1, name: "Демо-город", region: null }] };
}
