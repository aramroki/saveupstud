import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
const migrations = readdirSync(migrationsDir)
  .filter((name) => name.endsWith(".sql"))
  .sort()
  .map((name) => readFileSync(path.join(migrationsDir, name), "utf8"));
const allSql = migrations.join("\n");
const rlsSql = migrations.find((sql) => sql.includes("create policy")) ?? "";

const tables = [
  "universities",
  "gop",
  "grant_scores",
  "gop_subjects",
  "cities",
  "stores",
  "items",
  "prices",
  "benchmarks",
  "recipes",
  "recipe_items",
];

describe("database permissions", () => {
  it("creates every table with RLS and a public SELECT policy", () => {
    for (const table of tables) {
      expect(allSql).toContain(`create table if not exists ${table}`);
      expect(rlsSql).toContain(`alter table ${table} enable row level security`);
      expect(rlsSql).toContain(
        `create policy "public_select_${table}" on ${table} for select to anon, authenticated`,
      );
    }
  });

  it("revokes all write privileges from anon and authenticated", () => {
    expect(rlsSql).toContain(
      "revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated",
    );
    expect(rlsSql).toContain(
      "alter default privileges in schema public revoke insert, update, delete, truncate on tables from anon, authenticated",
    );
  });

  it("keeps the latest_prices view invoker-safe", () => {
    expect(allSql).toContain("security_invoker = true");
  });
});
