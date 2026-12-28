import { describe, expect, it } from "vitest";
import { isComparableMinimum } from "../../src/features/budget/min-price";

describe("isComparableMinimum", () => {
  it("does not mark a single price as the minimum", () => {
    expect(isComparableMinimum([1500000], 1500000)).toBe(false);
  });

  it("does not mark equal prices as the minimum", () => {
    expect(isComparableMinimum([990000, 990000], 990000)).toBe(false);
  });

  it("marks only the lowest price when several prices exist", () => {
    expect(isComparableMinimum([25000, 22000], 22000)).toBe(true);
    expect(isComparableMinimum([25000, 22000], 25000)).toBe(false);
  });
});
