import type { BasketItem, BudgetCatalog } from "./types";

/**
 * Replace locally stored basket prices with the current server catalog.
 * When the catalog is empty (no database), keep the local basket unchanged.
 */
export function repriceBasket(items: BasketItem[], catalog: BudgetCatalog): BasketItem[] {
  if (catalog.prices.length === 0 && catalog.benchmarks.length === 0) {
    return items;
  }

  return items.flatMap((item) => {
    const price = catalog.prices.find(
      (row) => row.itemId === item.itemId && row.storeId === item.storeId,
    );
    if (price) {
      return [
        {
          ...item,
          itemName: price.itemName,
          unit: price.unit,
          storeName: price.storeName,
          unitPriceKzt: price.priceKzt,
          category: price.category,
          isDemo: price.isDemo,
        },
      ];
    }

    const benchmark = catalog.benchmarks.find(
      (row) => item.itemId === -row.id && item.storeId === -row.id,
    );
    if (benchmark) {
      return [
        {
          ...item,
          itemName: benchmark.name,
          unit: benchmark.unit,
          storeName: benchmark.sourceLabel,
          unitPriceKzt: benchmark.valueKzt,
          category: benchmark.category,
          isDemo: benchmark.isDemo,
        },
      ];
    }

    return [];
  });
}
