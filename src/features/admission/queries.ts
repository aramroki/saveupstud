import "server-only";
import { cacheLife } from "next/cache";
import { getAnonClient } from "@/lib/db/client";
import type { AdmissionRow } from "@/lib/db/types";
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

export async function searchAdmission(params: SearchParams): Promise<QueryResult> {
  const client = getAnonClient();
  if (!client) return { rows: [], error: "no-db" };

  try {
    let query = client.from("grant_scores").select(selectColumns).eq("year", params.year);
    const codes = universityCodes(params);
    if (codes.length > 0) query = query.in("university_code", codes);
    if (params.q) query = query.ilike("gop.name", `%${params.q}%`);
    if (params.study_form) query = query.eq("study_form", params.study_form);
    if (params.quota) query = query.eq("quota", params.quota);

    const { data, error } = await query.limit(2000);
    if (error) return { rows: [], error: "db-error" };
    return {
      rows: ((data ?? []) as unknown as JoinedGrant[]).map(toAdmissionRow),
      error: null,
    };
  } catch {
    return { rows: [], error: "db-error" };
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
