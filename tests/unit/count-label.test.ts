import { describe, expect, it } from "vitest";
import { admissionCountText } from "../../src/features/admission/count-label";

describe("admissionCountText", () => {
  const foundTemplate = "Найдено: {count}";
  const shownTemplate = "На этой странице: {count}";

  it("uses the real total when it is known", () => {
    expect(
      admissionCountText({
        pageSize: 24,
        totalCount: 1816,
        hasMore: true,
        foundTemplate,
        shownTemplate,
      }),
    ).toBe("Найдено: 1816");
  });

  it("does not present the page size as the total when more rows exist", () => {
    expect(
      admissionCountText({
        pageSize: 24,
        totalCount: null,
        hasMore: true,
        foundTemplate,
        shownTemplate,
      }),
    ).toBe("На этой странице: 24");
  });
});
