import { describe, expect, it } from "vitest";
import { generatePlan, replaceMeal } from "../../src/features/food/planner";
import { input, prices, recipes } from "../fixtures/food-data";

describe("food planner", () => {
  it("is deterministic for the same seed", () => {
    const a = generatePlan(input(), recipes, prices);
    const b = generatePlan(input(), recipes, prices);
    expect(a.meals).toEqual(b.meals);
    expect(a.totalTiyn).toBe(b.totalTiyn);
  });

  it("produces a different menu for a different seed", () => {
    const a = generatePlan(input(), recipes, prices);
    const b = generatePlan(input({ seed: 2 }), recipes, prices);
    expect(a.meals.map((meal) => meal.recipeName)).not.toEqual(
      b.meals.map((meal) => meal.recipeName),
    );
  });

  it("respects diet tags, equipment and prep time", () => {
    const plan = generatePlan(
      input({
        dietTags: ["без мяса"],
        equipment: ["чайник"],
        maxPrepMinutes: 10,
        mealsPerDay: 4,
      }),
      recipes,
      prices,
    );
    const names = plan.meals.map((meal) => meal.recipeName);
    expect(names).toContain("Бутерброд");
    expect(names).toContain("Перекус");
    expect(names).not.toContain("Каша");
    expect(names).not.toContain("Суп");
  });

  it("skips recipes excluded by name", () => {
    const plan = generatePlan(input({ exclusions: ["суп"] }), recipes, prices);
    expect(plan.meals.map((meal) => meal.recipeName)).not.toContain("Суп");
  });

  it("aggregates the shopping list by item and store for all people", () => {
    const plan = generatePlan(input({ days: 1, mealsPerDay: 4 }), recipes, prices);
    const breadLines = plan.shopping.filter((line) => line.itemName === "Хлеб");
    expect(breadLines.length).toBeGreaterThan(0);
    expect(breadLines.reduce((sum, line) => sum + line.quantity, 0)).toBeGreaterThan(0);
    expect(plan.perPersonTiyn).toBe(Math.floor(plan.totalTiyn / 2));
    expect(plan.perDayTiyn).toBe(plan.totalTiyn);
  });

  it("chooses cheaper stores with up-to-3 mode", () => {
    const one = generatePlan(input(), recipes, prices);
    const three = generatePlan(input({ mode: "up-to-3-stores" }), recipes, prices);
    expect(three.totalTiyn).toBeLessThanOrEqual(one.totalTiyn);
  });

  it("fits a budget when cheaper alternatives exist", () => {
    const plan = generatePlan(input({ budgetKzt: "50000" }), recipes, prices);
    expect(plan.budgetTiyn).toBe(5000000);
    expect(plan.totalTiyn).toBeLessThanOrEqual(plan.budgetTiyn ?? 0);
    expect(plan.withinBudget).toBe(true);
  });

  it("honestly reports when a budget cannot be met", () => {
    const plan = generatePlan(input({ budgetKzt: "1" }), recipes, prices);
    expect(plan.withinBudget).toBe(false);
  });

  it("reports missing data instead of inventing it", () => {
    const plan = generatePlan(input(), recipes, []);
    expect(plan.meals).toEqual([]);
    expect(plan.shopping).toEqual([]);
    expect(plan.totalTiyn).toBe(0);
    expect(plan.missing).toContain("Крупа");
  });

  it("rounds pack goods up to whole packs in the shopping list", () => {
    const snack = {
      id: 99,
      name: "Перекус",
      mealType: "snack" as const,
      dietTags: [],
      equipment: [],
      prepMinutes: 3,
      ingredients: [{ itemId: 2, itemName: "Хлеб", qtyPerServing: 0.3, unit: "шт" }],
    };
    const plan = generatePlan(
      input({ days: 1, mealsPerDay: 4, people: 1 }),
      [...recipes, snack],
      prices,
    );
    const bread = plan.shopping.find((line) => line.itemName === "Хлеб");
    expect(bread).toBeDefined();
    expect(Number.isInteger(bread!.quantity)).toBe(true);
    expect(bread!.quantity).toBeGreaterThan(0);
  });

  it("replaces one meal without rebuilding the whole menu", () => {
    const plan = generatePlan(input({ days: 1, mealsPerDay: 4 }), recipes, prices);
    const next = replaceMeal(plan, 0, input(), recipes, prices);
    expect(next.meals).toHaveLength(plan.meals.length);
    expect(next.meals[0]?.recipeId).not.toBe(plan.meals[0]?.recipeId);
  });
});
