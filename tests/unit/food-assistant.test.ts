import { describe, expect, it } from "vitest";
import { parseAssistantRequest } from "../../src/features/food/assistant";

describe("Seivi assistant parser", () => {
  it("understands people, days, budget and store mode", () => {
    const parsed = parseAssistantRequest(
      "ужин без мяса на двоих на 3 дня, бюджет 15000, один магазин",
    );
    expect(parsed.people).toBe(2);
    expect(parsed.days).toBe(3);
    expect(parsed.budgetKzt).toBe("15000");
    expect(parsed.dietTags).toContain("без мяса");
    expect(parsed.mode).toBe("one-store");
    expect(parsed.recognized).toBe(true);
  });

  it("understands numeric people, weeks and currency", () => {
    const parsed = parseAssistantRequest("на 4 человек на неделю, до 20 000 тг, 2 раза в день");
    expect(parsed.people).toBe(4);
    expect(parsed.days).toBe(7);
    expect(parsed.budgetKzt).toBe("20000");
    expect(parsed.mealsPerDay).toBe(2);
  });

  it("understands diet tags and equipment", () => {
    const parsed = parseAssistantRequest(
      "вегетарианское, без молочного, халяль, только чайник и микроволновка",
    );
    expect(parsed.dietTags).toEqual(
      expect.arrayContaining(["вегетарианское", "без молочного", "халяль"]),
    );
    expect(parsed.equipment).toEqual(expect.arrayContaining(["чайник", "микроволновка"]));
  });

  it("does not treat diet words as exclusions", () => {
    const parsed = parseAssistantRequest("без мяса, не люблю суп");
    expect(parsed.exclusions).toEqual(["суп"]);
  });

  it("reports unrecognized requests honestly", () => {
    const parsed = parseAssistantRequest("привет");
    expect(parsed.recognized).toBe(false);
  });
});
