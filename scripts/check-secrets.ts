import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const patterns = [
  { name: "Supabase secret key", regex: /sb_secret_[A-Za-z0-9_-]{16,}/ },
  {
    name: "Legacy service-role JWT",
    regex: /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/,
  },
  {
    name: "Service-role key in env",
    regex: /SUPABASE_SERVICE_ROLE_KEY=(?!example)\S{20,}/,
  },
  {
    name: "Database password in env",
    regex: /DATABASE_URL=postgresql:\/\/[^:]+:[^@\[\]]{8,}@/,
  },
];

const listed = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
  encoding: "utf8",
});
const files = listed
  .split("\n")
  .map((file) => file.trim())
  .filter(
    (file) =>
      file.length > 0 &&
      !file.startsWith("docs/") &&
      !file.startsWith("tests/") &&
      !file.startsWith("scripts/check-secrets"),
  );

let violations = 0;
for (const file of files) {
  let content: string;
  try {
    content = readFileSync(file, "utf8");
  } catch {
    continue;
  }
  for (const pattern of patterns) {
    if (pattern.regex.test(content)) {
      console.error(`ERROR: ${pattern.name} in ${file}`);
      violations += 1;
    }
  }
}

const example = readFileSync(".env.example", "utf8");
for (const line of example.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
  const [name, ...rest] = trimmed.split("=");
  const value = rest.join("=");
  if (/^NEXT_PUBLIC_.*(SECRET|SERVICE_ROLE|DATABASE_URL|PASSWORD|PRIVATE_KEY)/i.test(name ?? "")) {
    console.error(`ERROR: secret-like name ${name} must not be public in .env.example`);
    violations += 1;
  }
  if (
    (name === "SUPABASE_SECRET_KEY" || name === "SUPABASE_SERVICE_ROLE_KEY") &&
    value &&
    !value.includes("...") &&
    value !== "example"
  ) {
    console.error(`ERROR: ${name} in .env.example must stay a placeholder`);
    violations += 1;
  }
  if (name === "DATABASE_URL" && value && !value.includes("[password]")) {
    console.error("ERROR: DATABASE_URL in .env.example must stay a placeholder");
    violations += 1;
  }
}

if (violations > 0) {
  console.error("Remove the secrets before committing.");
  process.exit(1);
}
console.log("No secrets found in tracked files.");
