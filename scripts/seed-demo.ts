import { createAdminClient } from "../src/lib/db/admin";
import { getDemoCatalog } from "../src/features/budget/demo";
import { getFoodDemo } from "../src/features/food/demo";
import { fetchAll, upsertBatches, type DatabaseRow } from "./lib/supabase";

/**
 * Seeds clearly-marked demo data (is_demo=true).
 * Demo rows stay hidden unless NEXT_PUBLIC_SHOW_DEMO=true.
 */
async function main(): Promise<void> {
  const budget = getDemoCatalog();
  const food = getFoodDemo();
  const client = createAdminClient();

  await upsertBatches(
    client,
    "cities",
    budget.cities.map((city) => ({ name: city.name, region: city.region })) as DatabaseRow[],
    "name",
  );
  const cityRows = await fetchAll(client, "cities", "id,name");
  const cityId = Number(cityRows.find((row) => row.name === "Демо-город")?.id);
  if (!cityId) throw new Error("Demo city was not created");

  const storeNames = [...new Set([...budget.prices, ...food.prices].map((p) => p.storeName))];
  await upsertBatches(
    client,
    "stores",
    storeNames.map((name) => ({
      city_id: cityId,
      name,
      chain: null,
      category: "food",
      address: null,
      website: null,
      source_url: null,
      is_demo: true,
    })) as DatabaseRow[],
    "city_id,name",
  );
  const storeRows = await fetchAll(client, "stores", "id,city_id,name");
  const storeIds = new Map(storeRows.map((row) => [String(row.name), Number(row.id)]));

  const itemMap = new Map<string, { name: string; category: string; unit: string }>();
  for (const price of [...budget.prices, ...food.prices]) {
    itemMap.set(`${price.itemName}|${price.unit}`, {
      name: price.itemName,
      category: price.category,
      unit: price.unit,
    });
  }
  for (const recipe of food.recipes) {
    for (const ingredient of recipe.ingredients) {
      const key = `${ingredient.itemName}|${ingredient.unit}`;
      if (!itemMap.has(key)) {
        itemMap.set(key, { name: ingredient.itemName, category: "food", unit: ingredient.unit });
      }
    }
  }
  await upsertBatches(
    client,
    "items",
    [...itemMap.values()].map((item) => ({ ...item, is_demo: true })) as DatabaseRow[],
    "name,unit",
  );
  const itemRows = await fetchAll(client, "items", "id,name,unit");
  const itemIds = new Map(itemRows.map((row) => [`${row.name}|${row.unit}`, Number(row.id)]));
  const itemIdsByName = new Map(itemRows.map((row) => [String(row.name), Number(row.id)]));

  const priceKey = (p: { itemName: string; unit: string; storeName: string; priceDate: string }) =>
    `${p.itemName}|${p.unit}|${p.storeName}|${p.priceDate}`;
  const mergedPrices = [
    ...new Map(
      [...budget.prices, ...food.prices].map((price) => [priceKey(price), price]),
    ).values(),
  ];
  await upsertBatches(
    client,
    "prices",
    mergedPrices.map((price) => ({
      item_id: itemIds.get(`${price.itemName}|${price.unit}`),
      store_id: storeIds.get(price.storeName),
      price_kzt: price.priceKzt,
      price_date: price.priceDate,
      source_label: price.sourceLabel,
      source_url: price.sourceUrl,
      is_demo: true,
    })) as DatabaseRow[],
    "item_id,store_id,price_date",
  );

  await upsertBatches(
    client,
    "benchmarks",
    budget.benchmarks.map((row) => ({
      city_id: cityId,
      category: row.category,
      name: row.name,
      unit: row.unit,
      value_kzt: row.valueKzt,
      price_date: row.priceDate,
      source_label: row.sourceLabel,
      source_url: row.sourceUrl,
      is_demo: true,
    })) as DatabaseRow[],
    "city_id,category,name,price_date",
  );

  await upsertBatches(
    client,
    "recipes",
    food.recipes.map((recipe) => ({
      name: recipe.name,
      meal_type: recipe.mealType,
      diet_tags: recipe.dietTags,
      equipment: recipe.equipment,
      prep_minutes: recipe.prepMinutes,
      is_demo: true,
    })) as DatabaseRow[],
    "name",
  );
  const recipeRows = await fetchAll(client, "recipes", "id,name");
  const recipeIds = new Map(recipeRows.map((row) => [String(row.name), Number(row.id)]));

  const links = food.recipes.flatMap((recipe) =>
    recipe.ingredients.map((ingredient) => ({
      recipe_id: recipeIds.get(recipe.name),
      item_id: itemIdsByName.get(ingredient.itemName),
      qty_per_serving: ingredient.qtyPerServing,
      unit: ingredient.unit,
    })),
  );
  await upsertBatches(client, "recipe_items", links as DatabaseRow[], "recipe_id,item_id");

  console.log("Demo seed complete");
  console.log(`  city: Демо-город (${cityId})`);
  console.log(`  stores: ${storeNames.length}`);
  console.log(`  items: ${itemMap.size}`);
  console.log(`  prices: ${mergedPrices.length}`);
  console.log(`  benchmarks: ${budget.benchmarks.length}`);
  console.log(`  recipes: ${food.recipes.length}`);
  console.log(`  recipe_items: ${links.length}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
