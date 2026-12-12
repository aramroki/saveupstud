import { describe, expect, it } from "vitest";
import { ENT_MAX_TOTAL, ENT_SUBJECTS, entScoresSchema, totalScore } from "../../src/lib/config/ent";

describe("ENT configuration", () => {
  it("adds up to 140", () => {
    expect(ENT_MAX_TOTAL).toBe(140);
    expect(ENT_SUBJECTS.history.max).toBe(20);
    expect(ENT_SUBJECTS.mathLiteracy.max).toBe(10);
    expect(ENT_SUBJECTS.readingLiteracy.max).toBe(10);
    expect(ENT_SUBJECTS.profileA.max).toBe(50);
    expect(ENT_SUBJECTS.profileB.max).toBe(50);
  });

  it("validates integer scores within subject limits", () => {
    const valid = {
      history: 20,
      mathLiteracy: 10,
      readingLiteracy: 10,
      profileA: 50,
      profileB: 50,
    };
    expect(entScoresSchema.safeParse(valid).success).toBe(true);
    expect(totalScore(valid)).toBe(140);
    expect(entScoresSchema.safeParse({ ...valid, profileA: 51 }).success).toBe(false);
    expect(entScoresSchema.safeParse({ ...valid, history: 1.5 }).success).toBe(false);
  });
});
