import { existsSync, readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";

export function readCsv(filePath: string): Record<string, string>[] {
  if (!existsSync(filePath)) return [];
  const content = readFileSync(filePath, "utf8");
  if (content.trim().length === 0) return [];
  return parse(content, {
    bom: true,
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as Record<string, string>[];
}
