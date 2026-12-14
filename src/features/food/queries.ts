import "server-only";
import { cacheLife } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAnonClient } from "@/lib/db/client";
import type { CityView, PriceView } from "@/features/budget/types";
import type { MealType, Recipe } from "./types";

type Row = Record<string, unknown>;

async function fetchAll(client: SupabaseClient, table: string, columns: string): Promise<Row[]> {
  const rows: Row[] = [];
  let start = 0;
  for (;;) {
    const { data, error } = await client
      .from(table)
      .select(columns)
      .range(start, start + 999);
    if (error) throw new Error(`Cannot read ${table}: ${error.message}`);
    const batch = (data ?? []) as unknown as Row[];
    rows.push(...batch);
    if (batch.length < 1000) return rows;
    start += 1000;
  }
}

const empty = { recipes: [] as Recipe[], prices: [] as PriceView[], cities: [] as CityView[] };

export async function getFoodCatalog(): Promise<typeof empty> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  const client = getAnonClient();
  if (!client) return empty;
  try {
    const [cityRows, itemRows, storeRows, priceRows, recipeRows, recipeItemRows] =
      await Promise.all([
        fetchAll(client, "cities", "id,name,region"),
        fetchAll(client, "items", "id,name,unit,is_demo"),
        fetchAll(client, "stores", "id,city_id,name,is_demo"),
        fetchAll(
          client,
          "latest_prices",
          "item_id,store_id,price_kzt,price_date,source_label,source_url,is_demo",
        ),
        fetchAll(client, "recipes", "id,name,meal_type,diet_tags,equipment,prep_minutes,is_demo"),
        fetchAll(client, "recipe_items", "recipe_id,item_id,qty_per_serving,unit"),
      ]);

    const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";
    const visible = (rows: Row[]) => (showDemo ? rows : rows.filter((row) => row.is_demo !== true));
    const demoItems = visible(itemRows);
    const demoStores = visible(storeRows);
    const demoPrices = visible(priceRows);
    const demoRecipes = visible(recipeRows);

    const items = new Map(demoItems.map((row) => [Number(row.id), String(row.name)]));
    const stores = new Map(
      demoStores.map((row) => [
        Number(row.id),
        { name: String(row.name), cityId: Number(row.city_id) },
      ]),
    );

    const prices: PriceView[] = demoPrices.flatMap((row) => {
      const itemName = items.get(Number(row.item_id));
      const store = stores.get(Number(row.store_id));
      if (!itemName || !store) return [];
      return [
        {
          itemId: Number(row.item_id),
          itemName,
          category: "food",
          unit: "шт",
          storeId: Number(row.store_id),
          storeName: store.name,
          storeCityId: store.cityId,
          priceKzt: String(row.price_kzt),
          priceDate: String(row.price_date),
          sourceLabel: String(row.source_label),
          sourceUrl: row.source_url === null ? null : String(row.source_url),
          isDemo: row.is_demo === true,
        },
      ];
    });

    const recipes: Recipe[] = demoRecipes.map((row) => ({
      id: Number(row.id),
      name: String(row.name),
      mealType: String(row.meal_type) as MealType,
      dietTags: Array.isArray(row.diet_tags) ? row.diet_tags.map(String) : [],
      equipment: Array.isArray(row.equipment) ? row.equipment.map(String) : [],
      prepMinutes: row.prep_minutes === null ? null : Number(row.prep_minutes),
      ingredients: recipeItemRows
        .filter((item) => Number(item.recipe_id) === Number(row.id))
        .flatMap((item) => {
          const name = items.get(Number(item.item_id));
          return name
            ? [
                {
                  itemId: Number(item.item_id),
                  itemName: name,
                  qtyPerServing: Number(item.qty_per_serving),
                  unit: String(item.unit),
                },
              ]
            : [];
        }),
    }));

    const citiesWithData = new Set(demoStores.map((row) => Number(row.city_id)));
    const cities: CityView[] = cityRows
      .filter((row) => citiesWithData.has(Number(row.id)))
      .map((row) => ({
        id: Number(row.id),
        name: String(row.name),
        region: row.region === null ? null : String(row.region),
      }));

    return { recipes, prices, cities };
  } catch {
    return empty;
  }
}
