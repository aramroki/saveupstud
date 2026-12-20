import type { AdmissionRow } from "@/lib/db/types";

export type Label = "above" | "near" | "below";
export type SortMode = "delta" | "min_score" | "university";

export function labelFor(total: number, minScore: number, margin = 5): Label {
  if (total >= minScore + margin) return "above";
  if (total >= minScore - margin) return "near";
  return "below";
}

export function deltaText(
  total: number,
  minScore: number,
  labels: { surplus: string; shortfall: string; equal: string } = {
    surplus: "запас {delta}",
    shortfall: "не хватает {delta}",
    equal: "совпадает",
  },
): string {
  const delta = total - minScore;
  if (delta > 0) return labels.surplus.replace("{delta}", String(delta));
  if (delta < 0) return labels.shortfall.replace("{delta}", String(Math.abs(delta)));
  return labels.equal;
}

export type Tuple = [string | number, number, number];

function tupleFor(row: AdmissionRow, sort: SortMode, total: number): Tuple {
  switch (sort) {
    case "delta":
      return [Math.abs(total - row.min_score), row.min_score, row.id];
    case "min_score":
      return [row.min_score, row.id, 0];
    case "university":
      return [row.university_name, row.min_score, row.id];
  }
}

function compareTuples(a: Tuple, b: Tuple): number {
  for (let index = 0; index < a.length; index += 1) {
    const left = a[index];
    const right = b[index];
    if (left < right) return -1;
    if (left > right) return 1;
  }
  return 0;
}

export function sortRows(rows: AdmissionRow[], sort: SortMode, total: number): AdmissionRow[] {
  return [...rows].sort((a, b) =>
    compareTuples(tupleFor(a, sort, total), tupleFor(b, sort, total)),
  );
}

export function encodeCursor(tuple: Tuple): string {
  const bytes = new TextEncoder().encode(JSON.stringify(tuple));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeCursor(cursor: string | null | undefined): Tuple | null {
  if (!cursor) return null;
  try {
    const normalized = cursor.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(normalized);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (
      Array.isArray(parsed) &&
      parsed.length === 3 &&
      (typeof parsed[0] === "string" || typeof parsed[0] === "number") &&
      typeof parsed[1] === "number" &&
      typeof parsed[2] === "number"
    ) {
      return parsed as Tuple;
    }
    return null;
  } catch {
    return null;
  }
}

export function paginateRows(
  rows: AdmissionRow[],
  sort: SortMode,
  total: number,
  cursor: string | null | undefined,
  limit = 24,
): { items: AdmissionRow[]; nextCursor: string | null } {
  const sorted = sortRows(rows, sort, total);
  const after = decodeCursor(cursor);
  const start = after
    ? sorted.findIndex((row) => compareTuples(tupleFor(row, sort, total), after) > 0)
    : 0;
  const from = start < 0 ? sorted.length : start;
  const items = sorted.slice(from, from + limit);
  const last = items.at(-1);
  const nextCursor =
    last && from + limit < sorted.length ? encodeCursor(tupleFor(last, sort, total)) : null;
  return { items, nextCursor };
}
