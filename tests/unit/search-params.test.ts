import { describe, expect, it } from "vitest";
import { parseSearchParams, universityCodes } from "../../src/features/admission/schema";
import { resultsHref } from "../../src/features/admission/urls";

describe("URL parameters", () => {
  it("parses scores and filters", () => {
    const parsed = parseSearchParams({
      history: "20",
      mathLiteracy: "10",
      readingLiteracy: "10",
      profileA: "50",
      profileB: "50",
      q: "Психология",
      universities: ["141", "142"],
      sort: "min_score",
    });
    expect(parsed?.history).toBe(20);
    expect(parsed?.sort).toBe("min_score");
    expect(universityCodes(parsed!)).toEqual(["141", "142"]);
  });

  it("rejects out-of-range scores", () => {
    expect(parseSearchParams({ profileA: "51" })).toBeNull();
  });

  it("round-trips through the results link", () => {
    const parsed = parseSearchParams({ history: "15", q: "IT" });
    expect(parsed).not.toBeNull();
    const href = resultsHref(parsed!);
    const reparsed = parseSearchParams(
      Object.fromEntries(new URLSearchParams(href.split("?")[1] ?? "")),
    );
    expect(reparsed?.history).toBe(15);
    expect(reparsed?.q).toBe("IT");
  });
});
