import { grantKey, type GrantRow } from "./grants";
import { priceKey, type PriceRow } from "./prices";
import type { RecipeItemRow, RecipeRow } from "./recipes";

export type IntegrityIssue = {
  level: "error" | "warning";
  code: string;
  message: string;
};

const error = (code: string, message: string): IntegrityIssue => ({
  level: "error",
  code,
  message,
});

function percentile(sorted: number[], fraction: number): number {
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  if (lower === upper) return sorted[lower] ?? 0;
  const low = sorted[lower] ?? 0;
  const high = sorted[upper] ?? 0;
  return low + (high - low) * (position - lower);
}

export function validateGrantsIntegrity(rows: GrantRow[]): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const seenKeys = new Set<string>();
  const gopNames = new Map<string, string>();
  const universityNames = new Map<string, string>();

  for (const row of rows) {
    const key = grantKey(row);
    if (seenKeys.has(key)) {
      issues.push(error("duplicate_grant", `Duplicate grant row: ${key}`));
    }
    seenKeys.add(key);

    if (!row.source.trim()) {
      issues.push(error("missing_source", `Missing source for ${key}`));
    }

    const knownGopName = gopNames.get(row.gop_code);
    if (knownGopName && knownGopName !== row.gop_name) {
      issues.push(error("conflicting_gop_name", `Conflicting names for ГОП ${row.gop_code}`));
    }
    gopNames.set(row.gop_code, row.gop_name);

    if (row.university_code === "111" || row.university_code === "529") continue;
    const knownUniversityName = universityNames.get(row.university_code);
    if (knownUniversityName && knownUniversityName !== row.university) {
      issues.push(
        error(
          "conflicting_university_name",
          `Conflicting names for university ${row.university_code}`,
        ),
      );
    }
    universityNames.set(row.university_code, row.university);
  }

  return issues;
}

export type PriceIntegrityOptions = {
  now?: Date;
  maxAgeDays?: number;
  knownCities?: Set<string>;
  knownStores?: Set<string>;
  knownItems?: Set<string>;
};

export function validatePricesIntegrity(
  rows: PriceRow[],
  options: PriceIntegrityOptions = {},
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const now = options.now ?? new Date();
  const maxAgeDays = options.maxAgeDays ?? 90;
  const oldestAllowed = new Date(now.getTime() - maxAgeDays * 86_400_000)
    .toISOString()
    .slice(0, 10);

  const seen = new Set<string>();
  const byItem = new Map<string, number[]>();

  for (const row of rows) {
    const key = priceKey(row);
    if (seen.has(key)) {
      issues.push(error("duplicate_price", `Duplicate price: ${key}`));
    }
    seen.add(key);

    if (!row.source_label.trim()) {
      issues.push(error("missing_source", `Missing source for price: ${key}`));
    }
    if (row.date < oldestAllowed) {
      issues.push(error("stale_price", `Price older than ${maxAgeDays} days: ${key}`));
    }
    if (options.knownCities && !options.knownCities.has(row.city)) {
      issues.push(error("orphan_city", `Unknown city: ${row.city}`));
    }
    if (options.knownStores && !options.knownStores.has(row.store)) {
      issues.push(error("orphan_store", `Unknown store: ${row.store}`));
    }
    if (options.knownItems && !options.knownItems.has(row.item)) {
      issues.push(error("orphan_item", `Unknown item: ${row.item}`));
    }

    const group = `${row.city}|${row.item}|${row.unit}`;
    const values = byItem.get(group) ?? [];
    values.push(row.price_kzt);
    byItem.set(group, values);
  }

  for (const [group, values] of byItem) {
    if (values.length < 5) continue;
    const sorted = [...values].sort((a, b) => a - b);
    const first = percentile(sorted, 0.25);
    const third = percentile(sorted, 0.75);
    const iqr = third - first;
    if (iqr <= 0) continue;
    const lower = first - 1.5 * iqr;
    const upper = third + 1.5 * iqr;
    const [city, item, unit] = group.split("|");
    for (const value of values) {
      if (value < lower || value > upper) {
        issues.push(
          error("price_outlier", `Price outlier for ${item} (${city}, ${unit}): ${value}`),
        );
      }
    }
  }

  return issues;
}

export function validateRecipesIntegrity(
  recipes: RecipeRow[],
  recipeItems: RecipeItemRow[],
  knownItemNames?: Set<string>,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const names = new Set<string>();

  for (const recipe of recipes) {
    if (names.has(recipe.name)) {
      issues.push(error("duplicate_recipe", `Duplicate recipe: ${recipe.name}`));
    }
    names.add(recipe.name);
  }

  for (const item of recipeItems) {
    if (!names.has(item.recipe_name)) {
      issues.push(error("orphan_recipe", `Unknown recipe: ${item.recipe_name}`));
    }
    if (knownItemNames && !knownItemNames.has(item.item_name)) {
      issues.push(error("orphan_item", `Unknown item: ${item.item_name}`));
    }
  }

  return issues;
}
