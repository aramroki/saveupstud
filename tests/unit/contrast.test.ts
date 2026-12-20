import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, mixRgb, parseHex } from "../../src/lib/contrast";

function token(css: string, name: string, block: "light" | "dark"): string {
  const source =
    block === "light"
      ? css.slice(0, css.indexOf("@media (prefers-color-scheme: dark)"))
      : css.slice(css.indexOf("@media (prefers-color-scheme: dark)"));
  const match = source.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!match?.[1]) throw new Error(`Missing ${name} in ${block} tokens`);
  return match[1];
}

describe("badge contrast", () => {
  const css = readFileSync("src/styles/tokens.css", "utf8");

  it("keeps near, minimum and stale badges at least 4.5:1", () => {
    for (const theme of ["light", "dark"] as const) {
      const bg = parseHex(token(css, "--app-color-bg", theme));
      for (const name of ["--app-color-success", "--app-color-warning"] as const) {
        const fg = parseHex(token(css, name, theme));
        const tinted = mixRgb(fg, bg, 0.15);
        expect(contrastRatio(fg, tinted), `${theme} ${name}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
