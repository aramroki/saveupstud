import path from "node:path";
import { createAdminClient } from "../src/lib/db/admin";
import {
  benchmarkKey,
  benchmarkRowSchema,
  type BenchmarkRow,
} from "../src/lib/validation/benchmarks";
import { readCsv } from "./lib/csv";
import { printCounts, printIssues } from "./lib/report";
import { fetchAll, upsertBatches, type DatabaseRow } from "./lib/supabase";

const filePath = process.argv[2] ?? path.join(process.cwd(), "data", "benchmarks.csv");

async function main(): Promise<void> {
  const rawRows = readCsv(filePath);
  if (rawRows.length === 0) {
    console.log(`No benchmark rows in ${filePath}; nothing to import.`);
    return;
  }

  const valid: BenchmarkRow[] = [];
  const rejected: string[] = [];
  const seen = new Set<string>();
  const schema = benchmarkRowSchema();
  rawRows.forEach((row, index) => {
    const parsed = schema.safeParse(row);
    if (!parsed.success) {
      rejected.push(`line ${index + 2}: ${parsed.error.message}`);
      return;
    }
    const key = benchmarkKey(parsed.data);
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

  const benchmarks = valid.flatMap((row) => {
    const cityId = cityIds.get(row.city);
    if (cityId === undefined) return [];
    return [
      {
        city_id: cityId,
        category: row.category,
        name: row.name,
        unit: row.unit,
        value_kzt: row.value_kzt,
        price_date: row.price_date,
        source_label: row.source_label,
        source_url: row.source_url || null,
        is_demo: false,
      },
    ];
  });
  await upsertBatches(
    client,
    "benchmarks",
    benchmarks as DatabaseRow[],
    "city_id,category,name,price_date",
  );

  printCounts("Benchmark import", {
    read: rawRows.length,
    imported: benchmarks.length,
    rejected: rejected.length,
    cities: cities.length,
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
