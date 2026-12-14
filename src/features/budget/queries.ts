import "server-only";
import { cacheLife } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAnonClient } from "@/lib/db/client";
import type { SpendingCategory } from "./types";
import type { BenchmarkView, BudgetCatalog, CityView, PriceView } from "./types";

type Row = Record<string, unknown>;

async function fetchAll(client: SupabaseClient, table: string, columns: string): Promise<Row[]> {
  const pageSize = 1000;
  const rows: Row[] = [];
  let start = 0;
  for (;;) {
    const { data, error } = await client
      .from(table)
      .select(columns)
      .range(start, start + pageSize - 1);
    if (error) throw new Error(`Cannot read ${table}: ${error.message}`);
    const batch = (data ?? []) as unknown as Row[];
    rows.push(...batch);
    if (batch.length < pageSize) return rows;
    start += pageSize;
  }
}

const emptyCatalog: BudgetCatalog = { cities: [], prices: [], benchmarks: [], history: [] };

export async function getBudgetCatalog(): Promise<BudgetCatalog> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  const client = getAnonClient();
  if (!client) return emptyCatalog;

  try {
    const [cityRows, storeRows, itemRows, priceRows, benchmarkRows, historyRows] =
      await Promise.all([
        fetchAll(client, "cities", "id,name,region"),
        fetchAll(client, "stores", "id,city_id,name,category,is_demo"),
        fetchAll(client, "items", "id,name,category,unit,is_demo"),
        fetchAll(
          client,
          "latest_prices",
          "item_id,store_id,price_kzt,price_date,source_label,source_url,is_demo",
        ),
        fetchAll(
          client,
          "benchmarks",
          "id,city_id,category,name,unit,value_kzt,price_date,source_label,source_url,is_demo",
        ),
        fetchAll(client, "prices", "item_id,store_id,price_kzt,price_date,is_demo"),
      ]);

    const showDemo = process.env.NEXT_PUBLIC_SHOW_DEMO === "true";
    const visible = (rows: Row[]) => (showDemo ? rows : rows.filter((row) => row.is_demo !== true));
    const demoStores = visible(storeRows);
    const demoItems = visible(itemRows);
    const demoPrices = visible(priceRows);
    const demoBenchmarks = visible(benchmarkRows);

    const stores = new Map(
      demoStores.map((row) => [
        Number(row.id),
        { cityId: Number(row.city_id), name: String(row.name) },
      ]),
    );
    const items = new Map(
      demoItems.map((row) => [
        Number(row.id),
        {
          name: String(row.name),
          category: String(row.category) as SpendingCategory,
          unit: String(row.unit),
        },
      ]),
    );

    const prices: PriceView[] = demoPrices.flatMap((row) => {
      const item = items.get(Number(row.item_id));
      const store = stores.get(Number(row.store_id));
      if (!item || !store) return [];
      return [
        {
          itemId: Number(row.item_id),
          itemName: item.name,
          category: item.category,
          unit: item.unit,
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

    const benchmarks: BenchmarkView[] = demoBenchmarks.map((row) => ({
      id: Number(row.id),
      cityId: Number(row.city_id),
      category: String(row.category) as SpendingCategory,
      name: String(row.name),
      unit: String(row.unit),
      valueKzt: String(row.value_kzt),
      priceDate: String(row.price_date),
      sourceLabel: String(row.source_label),
      sourceUrl: row.source_url === null ? null : String(row.source_url),
      isDemo: row.is_demo === true,
    }));

    const citiesWithData = new Set([
      ...demoStores.map((row) => Number(row.city_id)),
      ...demoBenchmarks.map((row) => Number(row.city_id)),
    ]);
    const cities: CityView[] = cityRows
      .filter((row) => citiesWithData.has(Number(row.id)))
      .map((row) => ({
        id: Number(row.id),
        name: String(row.name),
        region: row.region === null ? null : String(row.region),
      }));

    const historyCutoff = new Date(Date.now() - 180 * 86_400_000).toISOString().slice(0, 10);
    const history = visible(historyRows)
      .filter(
        (row) =>
          String(row.price_date) >= historyCutoff &&
          items.has(Number(row.item_id)) &&
          stores.has(Number(row.store_id)),
      )
      .map((row) => ({
        itemId: Number(row.item_id),
        storeId: Number(row.store_id),
        date: String(row.price_date),
        priceKzt: String(row.price_kzt),
      }));

    return { cities, prices, benchmarks, history };
  } catch {
    return emptyCatalog;
  }
}
