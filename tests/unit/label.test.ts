import { describe, expect, it } from "vitest";
import { deltaText, labelFor } from "../../src/features/admission/logic";

describe("labelFor", () => {
  const min = 100;

  it("uses the documented boundaries", () => {
    expect(labelFor(min - 6, min)).toBe("below");
    expect(labelFor(min - 5, min)).toBe("near");
    expect(labelFor(min + 4, min)).toBe("near");
    expect(labelFor(min + 5, min)).toBe("above");
  });

  it("supports a custom margin", () => {
    expect(labelFor(104, min, 10)).toBe("near");
    expect(labelFor(89, min, 10)).toBe("below");
  });
});

describe("deltaText", () => {
  it("describes the gap without probabilities", () => {
    expect(deltaText(105, 100)).toBe("запас 5");
    expect(deltaText(95, 100)).toBe("не хватает 5");
    expect(deltaText(100, 100)).toBe("совпадает");
  });
});
