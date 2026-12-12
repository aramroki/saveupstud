import path from "node:path";
import { createAdminClient } from "../src/lib/db/admin";
import {
  recipeItemRowSchema,
  recipeRowSchema,
  type RecipeItemRow,
  type RecipeRow,
} from "../src/lib/validation/recipes";
import { readCsv } from "./lib/csv";
import { printCounts, printIssues } from "./lib/report";
import { fetchAll, upsertBatches, type DatabaseRow } from "./lib/supabase";

const recipesPath = path.join(process.cwd(), "data", "recipes.csv");
const itemsPath = path.join(process.cwd(), "data", "recipe_items.csv");

async function main(): Promise<void> {
  const rawRecipes = readCsv(recipesPath);
  const rawItems = readCsv(itemsPath);
  if (rawRecipes.length === 0 && rawItems.length === 0) {
    console.log("No recipe files found; nothing to import.");
    return;
  }

  const rejected: string[] = [];
  const recipes: RecipeRow[] = [];
  rawRecipes.forEach((row, index) => {
    const parsed = recipeRowSchema.safeParse(row);
    if (parsed.success) recipes.push(parsed.data);
    else rejected.push(`recipes.csv line ${index + 2}: ${parsed.error.message}`);
  });

  const recipeItems: RecipeItemRow[] = [];
  rawItems.forEach((row, index) => {
    const parsed = recipeItemRowSchema.safeParse(row);
    if (parsed.success) recipeItems.push(parsed.data);
    else rejected.push(`recipe_items.csv line ${index + 2}: ${parsed.error.message}`);
  });

  const client = createAdminClient();
  const itemRows = await fetchAll(client, "items", "id,name,unit");
  const itemIds = new Map(itemRows.map((row) => [String(row.name), Number(row.id)]));

  const knownItems = recipeItems.filter((row) => {
    const exists = itemIds.has(row.item_name);
    if (!exists) {
      rejected.push(`recipe_items.csv: unknown item "${row.item_name}"`);
    }
    return exists;
  });

  await upsertBatches(
    client,
    "recipes",
    recipes.map((row) => ({
      name: row.name,
      meal_type: row.meal_type,
      diet_tags: row.diet_tags,
      equipment: row.equipment,
      prep_minutes: row.prep_minutes ?? null,
      is_demo: row.is_demo ?? false,
    })) as DatabaseRow[],
    "name",
  );

  const savedRecipes = await fetchAll(client, "recipes", "id,name");
  const recipeIds = new Map(savedRecipes.map((row) => [String(row.name), Number(row.id)]));

  const links = knownItems.flatMap((row) => {
    const recipeId = recipeIds.get(row.recipe_name);
    const itemId = itemIds.get(row.item_name);
    if (recipeId === undefined || itemId === undefined) return [];
    return [
      {
        recipe_id: recipeId,
        item_id: itemId,
        qty_per_serving: row.qty_per_serving,
        unit: row.unit,
      },
    ];
  });
  await upsertBatches(client, "recipe_items", links as DatabaseRow[], "recipe_id,item_id");

  printCounts("Recipe import", {
    recipes: recipes.length,
    links: links.length,
    rejected: rejected.length,
  });
  printIssues(
    rejected.map((message) => ({
      level: "error" as const,
      code: "invalid_row",
      message,
    })),
  );
  if (rejected.length > 0) process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
