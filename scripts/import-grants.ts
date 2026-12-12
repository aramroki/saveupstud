import path from "node:path";
import { createAdminClient } from "../src/lib/db/admin";
import {
  displayUniversityName,
  grantKey,
  grantRowSchema,
  type GrantRow,
} from "../src/lib/validation/grants";
import { readCsv } from "./lib/csv";
import { printCounts, printIssues } from "./lib/report";
import { fetchAll, upsertBatches, type DatabaseRow } from "./lib/supabase";

const filePath = process.argv[2] ?? path.join(process.cwd(), "data", "grant_scores_all.csv");

async function main(): Promise<void> {
  const rawRows = readCsv(filePath);
  if (rawRows.length === 0) {
    console.error(`ERROR: no rows in ${filePath}`);
    process.exit(1);
  }

  const valid: GrantRow[] = [];
  const rejected: string[] = [];
  rawRows.forEach((row, index) => {
    const parsed = grantRowSchema.safeParse(row);
    if (parsed.success) {
      valid.push(parsed.data);
    } else {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");
      rejected.push(`line ${index + 2}: ${details}`);
    }
  });

  const universities = new Map<string, string>();
  const programmes = new Map<string, string>();
  const unknownCodes = new Set<string>();
  for (const row of valid) {
    const name = displayUniversityName(row.university_code, row.university);
    if (name.startsWith("Код ")) unknownCodes.add(row.university_code);
    universities.set(row.university_code, name);
    if (!programmes.has(row.gop_code)) programmes.set(row.gop_code, row.gop_name);
  }
  for (const code of [...unknownCodes].sort()) {
    console.warn(
      `WARNING: university code ${code} has no official name; saved as "Код ${code} (название уточняется)"`,
    );
  }

  const client = createAdminClient();
  const existing = await fetchAll(
    client,
    "grant_scores",
    "university_code,gop_code,year,study_form,quota",
  );
  const existingKeys = new Set(
    existing.map((row) =>
      grantKey({
        university_code: String(row.university_code),
        gop_code: String(row.gop_code),
        year: Number(row.year),
        study_form: String(row.study_form) as GrantRow["study_form"],
        quota: String(row.quota) as GrantRow["quota"],
      }),
    ),
  );

  await upsertBatches(
    client,
    "universities",
    [...universities].map(([code, name_short]) => ({ code, name_short })) as DatabaseRow[],
    "code",
  );
  await upsertBatches(
    client,
    "gop",
    [...programmes].map(([code, name]) => ({ code, name })) as DatabaseRow[],
    "code",
  );
  await upsertBatches(
    client,
    "grant_scores",
    valid.map((row) => ({
      university_code: row.university_code,
      gop_code: row.gop_code,
      year: row.year,
      study_form: row.study_form,
      quota: row.quota,
      min_score: row.min_score,
      grants_count: row.grants_count,
      source_label: row.source,
      source_url: null,
    })) as DatabaseRow[],
    "university_code,gop_code,year,study_form,quota",
  );

  let added = 0;
  let updated = 0;
  for (const row of valid) {
    if (existingKeys.has(grantKey(row))) updated += 1;
    else added += 1;
  }

  printCounts("Grant import", {
    read: rawRows.length,
    added,
    updated,
    rejected: rejected.length,
    universities: universities.size,
    programmes: programmes.size,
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
