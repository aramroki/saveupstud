import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("plist advisory regression", () => {
  it("locks every plist package to a version patched for GHSA-rwwr-mcmf-whxp", () => {
    const lock = readFileSync("pnpm-lock.yaml", "utf8");
    const versions = [...lock.matchAll(/^  plist@(\d+)\.(\d+)\.(\d+):/gm)].map((match) => ({
      major: Number(match[1]),
      minor: Number(match[2]),
      patch: Number(match[3]),
    }));
    expect(versions.length).toBeGreaterThan(0);
    for (const version of versions) {
      const patched =
        version.major > 5 ||
        (version.major === 5 && (version.minor > 0 || (version.minor === 0 && version.patch >= 1)));
      expect(patched, `plist ${version.major}.${version.minor}.${version.patch}`).toBe(true);
    }
  });
});
