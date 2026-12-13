import { describe, expect, it } from "vitest";
import {
  formatKzt,
  formatPercent,
  kztToTiyn,
  roundTiynToTenge,
  shareBasisPoints,
} from "../../src/features/budget/money";

describe("money", () => {
  it("converts decimal strings to integer tiyn without floats", () => {
    expect(kztToTiyn("250")).toBe(25000);
    expect(kztToTiyn("250.50")).toBe(25050);
    expect(kztToTiyn("1 234.56")).toBe(123456);
    expect(kztToTiyn("-10.25")).toBe(-1025);
  });

  it("rounds half up only when formatting", () => {
    expect(roundTiynToTenge(123449)).toBe(1234);
    expect(roundTiynToTenge(123450)).toBe(1235);
    expect(roundTiynToTenge(-123450)).toBe(-1235);
    expect(formatKzt(123456)).toBe("1 235 ₸");
    expect(formatKzt(25000)).toBe("250 ₸");
  });

  it("computes shares in basis points", () => {
    expect(shareBasisPoints(25000, 100000)).toBe(2500);
    expect(shareBasisPoints(1000, 0)).toBeNull();
    expect(formatPercent(2500)).toBe("25%");
  });
});
