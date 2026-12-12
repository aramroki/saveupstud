import path from "node:path";
import { createAdminClient } from "../src/lib/db/admin";
import { priceKey, priceRowSchema, type PriceRow } from "../src/lib/validation/prices";
import { readCsv } from "./lib/csv";
import { printCounts, printIssues } from "./lib/report";
import { fetchAll, upsertBatches, type DatabaseRow } from "./lib/supabase";

const filePath = process.argv[2] ?? path.join(process.cwd(), "data", "prices.csv");

async function main(): Promise<void> {
  const rawRows = readCsv(filePath);
  if (rawRows.length === 0) {
    console.log(`No price rows in ${filePath}; nothing to import.`);
    return;
  }

  const schema = priceRowSchema();
  const valid: PriceRow[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  rawRows.forEach((row, index) => {
    const parsed = schema.safeParse(row);
    if (!parsed.success) {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      rejected.push(`line ${index + 2}: ${details}`);
      return;
    }
    const key = priceKey(parsed.data);
    if (seen.has(key)) {
      rejected.push(`line ${index + 2}: duplicate ${key}`);
      return;
    }
    seen.add(key);
    valid.push(parsed.data);
  });

  const client = createAdminClient();
  const cities = [...new Set(valid.map((row) => row.city))].sort();
  await upsertBatches(client, "cities", cities.map((name) => ({ name })) as DatabaseRow[], "name");

  const cityRows = await fetchAll(client, "cities", "id,name");
  const cityIds = new Map(cityRows.map((row) => [String(row.name), Number(row.id)]));

  const stores = [
    ...new Map(
      valid.map((row) => [
        `${row.city}|${row.store}`,
        {
          city_id: cityIds.get(row.city),
          name: row.store,
          category: row.store_category,
          source_url: row.source_url || null,
        },
      ]),
    ).values(),
  ].filter((store) => store.city_id !== undefined);
  await upsertBatches(client, "stores", stores as DatabaseRow[], "city_id,name");

  const storeRows = await fetchAll(client, "stores", "id,city_id,name");
  const storeIds = new Map(storeRows.map((row) => [`${row.city_id}|${row.name}`, Number(row.id)]));

  const items = [
    ...new Map(
      valid.map((row) => [
        `${row.item}|${row.unit}`,
        { name: row.item, category: row.item_category, unit: row.unit },
      ]),
    ).values(),
  ];
  await upsertBatches(client, "items", items as DatabaseRow[], "name,unit");

  const itemRows = await fetchAll(client, "items", "id,name,unit");
  const itemIds = new Map(itemRows.map((row) => [`${row.name}|${row.unit}`, Number(row.id)]));

  const prices = valid.flatMap((row) => {
    const itemId = itemIds.get(`${row.item}|${row.unit}`);
    const storeId = storeIds.get(`${cityIds.get(row.city)}|${row.store}`);
    if (itemId === undefined || storeId === undefined) return [];
    return [
      {
        item_id: itemId,
        store_id: storeId,
        price_kzt: row.price_kzt,
        price_date: row.date,
        source_label: row.source_label,
        source_url: row.source_url || null,
      },
    ];
  });

  await upsertBatches(client, "prices", prices as DatabaseRow[], "item_id,store_id,price_date");

  printCounts("Price import", {
    read: rawRows.length,
    imported: prices.length,
    rejected: rejected.length,
    cities: cities.length,
    stores: stores.length,
    items: items.length,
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
