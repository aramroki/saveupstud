import { writeFileSync } from "node:fs";
import { parse } from "csv-parse/sync";

export const PRICE_HEADER = [
  "city",
  "store",
  "store_category",
  "item",
  "item_category",
  "unit",
  "price_kzt",
  "date",
  "source_label",
  "source_url",
] as const;

export type PriceCsvRow = Record<(typeof PRICE_HEADER)[number], string>;

export function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function formatCsv(header: readonly string[], rows: string[][]): string {
  return [header.join(","), ...rows.map((row) => row.map(csvEscape).join(","))].join("\n") + "\n";
}

export function parseCsv(content: string): Record<string, string>[] {
  if (content.trim().length === 0) return [];
  return parse(content, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];
}

export function toPriceRow(row: Record<string, string>): PriceCsvRow {
  return {
    city: row.city ?? "",
    store: row.store ?? "",
    store_category: row.store_category ?? "",
    item: row.item ?? "",
    item_category: row.item_category ?? "",
    unit: row.unit ?? "",
    price_kzt: row.price_kzt ?? "",
    date: row.date ?? "",
    source_label: row.source_label ?? "",
    source_url: row.source_url ?? "",
  };
}

export function writePriceCsv(filePath: string, rows: PriceCsvRow[]): void {
  writeFileSync(
    filePath,
    formatCsv(
      PRICE_HEADER,
      rows.map((row) => PRICE_HEADER.map((key) => row[key] ?? "")),
    ),
    "utf8",
  );
}

export function rebuildItemsCsv(rows: PriceCsvRow[]): string {
  const items = [
    ...new Map(
      rows.map((row) => [
        `${row.item}|${row.item_category}|${row.unit}`,
        [row.item, row.item_category, row.unit],
      ]),
    ).values(),
  ].sort((a, b) => a[0]!.localeCompare(b[0]!, "ru") || a[2]!.localeCompare(b[2]!, "ru"));
  return formatCsv(["item", "category", "unit"], items);
}

export function rebuildStoresCsv(rows: PriceCsvRow[]): string {
  const stores = [
    ...new Map(
      rows.map((row) => [
        `${row.city}|${row.store}|${row.store_category}`,
        [row.city, row.store, row.store_category],
      ]),
    ).values(),
  ].sort((a, b) => a[0]!.localeCompare(b[0]!, "ru") || a[1]!.localeCompare(b[1]!, "ru"));
  return formatCsv(["city", "name", "category"], stores);
}

export function replaceStoreRows(
  existing: PriceCsvRow[],
  store: string,
  collected: PriceCsvRow[],
): PriceCsvRow[] {
  const kept = existing.filter((row) => row.store !== store);
  return [...kept, ...collected];
}
