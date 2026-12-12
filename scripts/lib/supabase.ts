import type { SupabaseClient } from "@supabase/supabase-js";

export type DatabaseRow = Record<string, unknown>;

export async function fetchAll(
  client: SupabaseClient,
  table: string,
  columns: string,
): Promise<DatabaseRow[]> {
  const pageSize = 1000;
  const rows: DatabaseRow[] = [];
  let start = 0;

  for (;;) {
    const { data, error } = await client
      .from(table)
      .select(columns)
      .range(start, start + pageSize - 1);
    if (error) throw new Error(`Cannot read ${table}: ${error.message}`);
    const batch = (data ?? []) as unknown as DatabaseRow[];
    rows.push(...batch);
    if (batch.length < pageSize) return rows;
    start += pageSize;
  }
}

export async function upsertBatches(
  client: SupabaseClient,
  table: string,
  rows: DatabaseRow[],
  onConflict?: string,
): Promise<void> {
  const batchSize = 500;
  for (let index = 0; index < rows.length; index += batchSize) {
    const batch = rows.slice(index, index + batchSize);
    const { error } = await client.from(table).upsert(batch, { onConflict });
    if (error) throw new Error(`Cannot write ${table}: ${error.message}`);
  }
}
