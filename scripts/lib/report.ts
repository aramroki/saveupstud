import type { IntegrityIssue } from "../../src/lib/validation/integrity";

export function printCounts(title: string, counts: Record<string, number>): void {
  console.log(`\n${title}`);
  for (const [label, value] of Object.entries(counts)) {
    console.log(`  ${label}: ${value}`);
  }
}

export function printIssues(issues: IntegrityIssue[]): void {
  for (const issue of issues) {
    console.log(`  [${issue.level}] ${issue.code}: ${issue.message}`);
  }
}

export function fail(message: string): never {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}
