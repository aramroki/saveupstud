import "server-only";
import { cacheLife } from "next/cache";
import { getAnonClient } from "@/lib/db/client";
import type { AdmissionRow } from "@/lib/db/types";
import { decodeCursor, encodeCursor, type Tuple } from "./logic";
import { type SearchParams, universityCodes } from "./schema";

type JoinedGrant = {
  id: number;
  university_code: string;
  gop_code: string;
  year: number;
  study_form: AdmissionRow["study_form"];
  quota: AdmissionRow["quota"];
  min_score: number;
  grants_count: number;
  source_label: string;
  source_url: string | null;
  gop: { name: string } | null;
  universities: { name_short: string } | null;
};

const selectColumns =
  "id, university_code, gop_code, year, study_form, quota, min_score, grants_count, source_label, source_url, gop!inner(name), universities!inner(name_short)";

function toAdmissionRow(row: JoinedGrant): AdmissionRow {
  return {
    id: row.id,
    university_code: row.university_code,
    gop_code: row.gop_code,
    year: row.year,
    study_form: row.study_form,
    quota: row.quota,
    min_score: row.min_score,
    grants_count: row.grants_count,
    source_label: row.source_label,
    source_url: row.source_url,
    university_name: row.universities?.name_short ?? row.university_code,
    gop_name: row.gop?.name ?? row.gop_code,
  };
}

export type QueryResult = {
  rows: AdmissionRow[];
  error: string | null;
};

export type SearchPageResult = QueryResult & { nextCursor: string | null };

function cursorForRow(row: AdmissionRow, sort: SearchParams["sort"], total: number): Tuple {
  switch (sort) {
    case "delta":
      return [Math.abs(total - row.min_score), row.min_score, row.id];
    case "min_score":
      return [row.min_score, row.id, 0];
    case "university":
      return [row.university_name, row.min_score, row.id];
  }
}

export async function countAdmissionMatches(params: SearchParams): Promise<number | null> {
  const client = getAnonClient();
  if (!client) return null;

  try {
    let query = client
      .from("grant_scores")
      .select("id, gop!inner(name)", { count: "exact", head: true })
      .eq("year", params.year);
    const codes = universityCodes(params);
    if (codes.length > 0) query = query.in("university_code", codes);
    if (params.study_form) query = query.eq("study_form", params.study_form);
    if (params.quota) query = query.eq("quota", params.quota);
    if (params.q) query = query.ilike("gop.name", `%${params.q}%`);
    const { count, error } = await query;
    if (error) return null;
    return count;
  } catch {
    return null;
  }
}

export async function searchAdmissionPage(
  params: SearchParams,
  total: number,
): Promise<SearchPageResult> {
  const client = getAnonClient();
  if (!client) return { rows: [], error: "no-db", nextCursor: null };

  try {
    const cursor = decodeCursor(params.cursor);
    let cursorDelta: number | null = null;
    let cursorMin: number | null = null;
    let cursorId: number | null = null;
    let cursorName: string | null = null;
    if (cursor) {
      if (params.sort === "delta") {
        cursorDelta = Number(cursor[0]);
        cursorMin = cursor[1];
        cursorId = cursor[2];
      } else if (params.sort === "min_score") {
        cursorMin = Number(cursor[0]);
        cursorId = cursor[1];
      } else {
        cursorName = String(cursor[0]);
        cursorMin = cursor[1];
        cursorId = cursor[2];
      }
    }

    const { data, error } = await client.rpc("search_admission", {
      p_total: total,
      p_q: params.q,
      p_universities: universityCodes(params),
      p_study_form: params.study_form ?? null,
      p_quota: params.quota ?? null,
      p_year: params.year,
      p_sort: params.sort,
      p_cursor_delta: cursorDelta,
      p_cursor_min: cursorMin,
      p_cursor_id: cursorId,
      p_cursor_name: cursorName,
      p_limit: 25,
    });
    if (error) return { rows: [], error: "db-error", nextCursor: null };

    const fetched = (data ?? []) as unknown as AdmissionRow[];
    const hasMore = fetched.length > 24;
    const rows = hasMore ? fetched.slice(0, 24) : fetched;
    const last = rows.at(-1);
    return {
      rows,
      error: null,
      nextCursor: hasMore && last ? encodeCursor(cursorForRow(last, params.sort, total)) : null,
    };
  } catch {
    return { rows: [], error: "db-error", nextCursor: null };
  }
}

export async function getProgramRows(gopCode: string): Promise<QueryResult> {
  const client = getAnonClient();
  if (!client) return { rows: [], error: "no-db" };
  try {
    const { data, error } = await client
      .from("grant_scores")
      .select(selectColumns)
      .eq("gop_code", gopCode);
    if (error) return { rows: [], error: "db-error" };
    return {
      rows: ((data ?? []) as unknown as JoinedGrant[]).map(toAdmissionRow),
      error: null,
    };
  } catch {
    return { rows: [], error: "db-error" };
  }
}

export async function getUniversityRows(code: string): Promise<QueryResult> {
  const client = getAnonClient();
  if (!client) return { rows: [], error: "no-db" };
  try {
    const { data, error } = await client
      .from("grant_scores")
      .select(selectColumns)
      .eq("university_code", code);
    if (error) return { rows: [], error: "db-error" };
    return {
      rows: ((data ?? []) as unknown as JoinedGrant[]).map(toAdmissionRow),
      error: null,
    };
  } catch {
    return { rows: [], error: "db-error" };
  }
}

export async function getUniversities(): Promise<{ code: string; name: string }[]> {
  "use cache";
  cacheLife("days");
  const client = getAnonClient();
  if (!client) return [];
  try {
    const { data, error } = await client
      .from("universities")
      .select("code, name_short")
      .order("name_short");
    if (error) return [];
    return ((data ?? []) as unknown as { code: string; name_short: string }[]).map((row) => ({
      code: row.code,
      name: row.name_short,
    }));
  } catch {
    return [];
  }
}

export async function getStats(): Promise<{
  universities: number | null;
  programmes: number | null;
}> {
  "use cache";
  cacheLife("days");
  const client = getAnonClient();
  if (!client) return { universities: null, programmes: null };
  try {
    const [universities, programmes] = await Promise.all([
      client.from("universities").select("*", { count: "exact", head: true }),
      client.from("gop").select("*", { count: "exact", head: true }),
    ]);
    return {
      universities: universities.error ? null : universities.count,
      programmes: programmes.error ? null : programmes.count,
    };
  } catch {
    return { universities: null, programmes: null };
  }
}

export async function getSitemapCodes(): Promise<{
  gops: string[];
  universities: string[];
}> {
  "use cache";
  cacheLife("days");
  const client = getAnonClient();
  if (!client) return { gops: [], universities: [] };
  try {
    const [gops, universities] = await Promise.all([
      client.from("gop").select("code"),
      client.from("universities").select("code"),
    ]);
    return {
      gops: gops.error
        ? []
        : ((gops.data ?? []) as unknown as { code: string }[]).map((row) => row.code),
      universities: universities.error
        ? []
        : ((universities.data ?? []) as unknown as { code: string }[]).map((row) => row.code),
    };
  } catch {
    return { gops: [], universities: [] };
  }
}
