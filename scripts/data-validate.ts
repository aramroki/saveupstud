import path from "node:path";
import {
  validateGrantsIntegrity,
  validatePricesIntegrity,
  validateRecipesIntegrity,
  type IntegrityIssue,
} from "../src/lib/validation/integrity";
import { grantRowSchema } from "../src/lib/validation/grants";
import { priceRowSchema } from "../src/lib/validation/prices";
import { benchmarkKey, benchmarkRowSchema } from "../src/lib/validation/benchmarks";
import { recipeItemRowSchema, recipeRowSchema } from "../src/lib/validation/recipes";
import { readCsv } from "./lib/csv";
import { printCounts, printIssues } from "./lib/report";

const dataDir = path.join(process.cwd(), "data");
const file = (name: string) => path.join(dataDir, name);
const issues: IntegrityIssue[] = [];

function addParseIssues(
  rows: Record<string, string>[],
  schema: {
    safeParse: (value: Record<string, string>) => { success: boolean; error?: { message: string } };
  },
  label: string,
): void {
  rows.forEach((row, index) => {
    const parsed = schema.safeParse(row);
    if (!parsed.success && parsed.error) {
      issues.push({
        level: "error",
        code: "invalid_row",
        message: `${label} line ${index + 2}: ${parsed.error.message}`,
      });
    }
  });
}

const grantRowsRaw = readCsv(file("grant_scores_all.csv"));
if (grantRowsRaw.length === 0) {
  console.error(`ERROR: ${file("grant_scores_all.csv")} is missing or empty`);
  process.exit(1);
}
addParseIssues(grantRowsRaw, grantRowSchema, "grant_scores_all.csv");
const grantRows = grantRowsRaw.flatMap((row) => {
  const parsed = grantRowSchema.safeParse(row);
  return parsed.success ? [parsed.data] : [];
});
issues.push(...validateGrantsIntegrity(grantRows));

const priceRowsRaw = readCsv(file("prices.csv"));
const priceRows = priceRowsRaw.flatMap((row) => {
  const parsed = priceRowSchema().safeParse(row);
  if (!parsed.success) {
    issues.push({
      level: "error",
      code: "invalid_row",
      message: `prices.csv: ${parsed.error.message}`,
    });
    return [];
  }
  return [parsed.data];
});

const knownCities = new Set(
  readCsv(file("stores.csv"))
    .map((row) => row.city)
    .filter(Boolean),
);
const knownStores = new Set(
  readCsv(file("stores.csv"))
    .map((row) => row.name || row.store)
    .filter(Boolean),
);
const knownItems = new Set(
  readCsv(file("items.csv"))
    .map((row) => row.item || row.name)
    .filter(Boolean),
);

const benchmarkRowsRaw = readCsv(file("benchmarks.csv"));
const benchmarkSchema = benchmarkRowSchema();
const benchmarkRows = benchmarkRowsRaw.flatMap((row) => {
  const parsed = benchmarkSchema.safeParse(row);
  if (!parsed.success) {
    issues.push({
      level: "error",
      code: "invalid_row",
      message: `benchmarks.csv: ${parsed.error.message}`,
    });
    return [];
  }
  return [parsed.data];
});
const seenBenchmarks = new Set<string>();
const staleBenchmarkBefore = new Date(Date.now() - 90 * 86_400_000).toISOString().slice(0, 10);
for (const row of benchmarkRows) {
  const key = benchmarkKey(row);
  if (seenBenchmarks.has(key)) {
    issues.push({
      level: "error",
      code: "duplicate_benchmark",
      message: `Duplicate benchmark: ${key}`,
    });
  }
  seenBenchmarks.add(key);
  if (!row.source_label.trim()) {
    issues.push({
      level: "error",
      code: "missing_source",
      message: `Missing source for benchmark: ${key}`,
    });
  }
  if (row.price_date < staleBenchmarkBefore) {
    issues.push({
      level: "warning",
      code: "stale_benchmark",
      message: `Benchmark older than 90 days: ${key}`,
    });
  }
}

issues.push(
  ...validatePricesIntegrity(priceRows, {
    knownCities: knownCities.size > 0 ? knownCities : undefined,
    knownStores: knownStores.size > 0 ? knownStores : undefined,
    knownItems: knownItems.size > 0 ? knownItems : undefined,
  }),
);

const recipeRowsRaw = readCsv(file("recipes.csv"));
const recipeItemRowsRaw = readCsv(file("recipe_items.csv"));
const recipes = recipeRowsRaw.flatMap((row) => {
  const parsed = recipeRowSchema.safeParse(row);
  if (!parsed.success) {
    issues.push({
      level: "error",
      code: "invalid_row",
      message: `recipes.csv: ${parsed.error.message}`,
    });
    return [];
  }
  return [parsed.data];
});
const recipeItems = recipeItemRowsRaw.flatMap((row) => {
  const parsed = recipeItemRowSchema.safeParse(row);
  if (!parsed.success) {
    issues.push({
      level: "error",
      code: "invalid_row",
      message: `recipe_items.csv: ${parsed.error.message}`,
    });
    return [];
  }
  return [parsed.data];
});
issues.push(
  ...validateRecipesIntegrity(recipes, recipeItems, knownItems.size > 0 ? knownItems : undefined),
);

const errors = issues.filter((issue) => issue.level === "error");
printCounts("Data validation", {
  grants: grantRows.length,
  prices: priceRows.length,
  recipes: recipes.length,
  recipe_items: recipeItems.length,
  benchmarks: benchmarkRows.length,
  errors: errors.length,
  warnings: issues.length - errors.length,
});
printIssues(issues);

if (errors.length > 0) {
  console.error(`ERROR: ${errors.length} data integrity problem(s) found`);
  process.exit(1);
}
console.log("Data integrity OK");
