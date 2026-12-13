import "dotenv/config";
import { Client } from "pg";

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

async function main(): Promise<void> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.log("DATABASE_URL is not set; skipping live database permission check.");
    return;
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();
  try {
    const violations: string[] = [];

    const rls = await client.query<{ relname: string }>(
      `select c.relname from pg_class c
       join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity`,
    );
    for (const row of rls.rows) {
      if (tables.includes(row.relname)) {
        violations.push(`RLS is disabled on ${row.relname}`);
      }
    }

    const policies = await client.query<{ tablename: string; roles: string[] | string }>(
      `select tablename, roles from pg_policies
       where schemaname = 'public' and cmd = 'SELECT'`,
    );
    for (const table of tables) {
      const roles = policies.rows
        .filter((row) => row.tablename === table)
        .flatMap((row) =>
          Array.isArray(row.roles) ? row.roles : String(row.roles).replace(/[{}]/g, "").split(","),
        );
      if (!roles.includes("anon") || !roles.includes("authenticated")) {
        violations.push(`Missing SELECT policy for anon/authenticated on ${table}`);
      }
    }

    const grants = await client.query<{
      table_name: string;
      grantee: string;
      privilege_type: string;
    }>(
      `select table_name, grantee, privilege_type
       from information_schema.role_table_grants
       where table_schema = 'public' and grantee in ('anon', 'authenticated')`,
    );
    for (const row of grants.rows) {
      if (row.privilege_type !== "SELECT") {
        violations.push(
          `Forbidden privilege ${row.privilege_type} for ${row.grantee} on ${row.table_name}`,
        );
      }
    }

    if (violations.length > 0) {
      for (const violation of violations) console.error(`ERROR: ${violation}`);
      process.exitCode = 1;
    } else {
      console.log("Database permissions OK: read-only access for anon/authenticated.");
    }
  } finally {
    await client.end();
  }
}

async function run(): Promise<void> {
  // The shared pooler can drop an idle TLS connection; retry briefly.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await main();
      return;
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }
}

run().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
