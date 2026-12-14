import { kztToTiyn } from "@/features/budget/money";
import type { PriceView } from "@/features/budget/types";
import type {
  MealType,
  PlanResult,
  PlannedMeal,
  PlannerInput,
  PriceLine,
  Recipe,
  ShoppingLine,
} from "./types";

const MEAL_ORDER: MealType[] = ["breakfast", "lunch", "dinner", "snack"];
const MAX_STORES = 3;

type Option = {
  recipe: Recipe;
  costTiyn: number;
  lines: PriceLine[];
  storeNames: string[];
};

function combinations(values: number[], size: number): number[][] {
  if (size === 0) return [[]];
  const result: number[][] = [];
  for (let index = 0; index <= values.length - size; index += 1) {
    for (const rest of combinations(values.slice(index + 1), size - 1)) {
      result.push([values[index], ...rest]);
    }
  }
  return result;
}

function bestOption(
  recipe: Recipe,
  prices: PriceView[],
  input: PlannerInput,
): { option: Option | null; missingItems: string[] } {
  const candidates = new Map<number, PriceLine[]>();
  const missingItems: string[] = [];

  for (const ingredient of recipe.ingredients) {
    const lines = prices
      .filter((price) => price.storeCityId === input.cityId && price.itemId === ingredient.itemId)
      .map((price) => ({
        itemId: price.itemId,
        itemName: ingredient.itemName,
        unit: ingredient.unit,
        storeId: price.storeId,
        storeName: price.storeName,
        priceKzt: price.priceKzt,
      }))
      .sort((a, b) => kztToTiyn(a.priceKzt) - kztToTiyn(b.priceKzt));
    if (lines.length === 0) missingItems.push(ingredient.itemName);
    else candidates.set(ingredient.itemId, lines);
  }
  if (candidates.size !== recipe.ingredients.length) return { option: null, missingItems };

  const costOf = (lines: PriceLine[]): number =>
    lines.reduce(
      (sum, line) =>
        sum +
        kztToTiyn(line.priceKzt) *
          (recipe.ingredients.find((item) => item.itemId === line.itemId)?.qtyPerServing ?? 0),
      0,
    );

  let best: Option | null = null;
  if (input.mode === "one-store") {
    const storeIds = [
      ...new Set([...candidates.values()].flatMap((lines) => lines.map((line) => line.storeId))),
    ].sort((a, b) => a - b);
    for (const storeId of storeIds) {
      const lines = recipe.ingredients.flatMap((ingredient) => {
        const line = candidates.get(ingredient.itemId)?.find((item) => item.storeId === storeId);
        return line ? [line] : [];
      });
      if (lines.length !== recipe.ingredients.length) continue;
      const costTiyn = costOf(lines);
      if (!best || costTiyn < best.costTiyn) {
        best = { recipe, costTiyn, lines, storeNames: [lines[0]?.storeName ?? ""] };
      }
    }
    return { option: best, missingItems };
  }

  const storeIds = [
    ...new Set(
      [...candidates.values()].flatMap((lines) => lines.slice(0, 5).map((line) => line.storeId)),
    ),
  ].sort((a, b) => a - b);
  for (let size = 1; size <= MAX_STORES; size += 1) {
    for (const combo of combinations(storeIds, size)) {
      const lines = recipe.ingredients.flatMap((ingredient) => {
        const line = candidates
          .get(ingredient.itemId)
          ?.filter((item) => combo.includes(item.storeId))
          .sort((a, b) => kztToTiyn(a.priceKzt) - kztToTiyn(b.priceKzt))[0];
        return line ? [line] : [];
      });
      if (lines.length !== recipe.ingredients.length) continue;
      const costTiyn = costOf(lines);
      if (!best || costTiyn < best.costTiyn) {
        best = {
          recipe,
          costTiyn,
          lines,
          storeNames: [...new Set(lines.map((line) => line.storeName))],
        };
      }
    }
  }
  return { option: best, missingItems };
}

function isEligible(recipe: Recipe, input: PlannerInput): boolean {
  if (!input.dietTags.every((tag) => recipe.dietTags.includes(tag))) return false;
  if (!input.equipment.every((tool) => recipe.equipment.includes(tool))) return false;
  if (
    input.maxPrepMinutes !== null &&
    (recipe.prepMinutes === null || recipe.prepMinutes > input.maxPrepMinutes)
  ) {
    return false;
  }
  return !input.exclusions.some((word) =>
    recipe.name.toLowerCase().includes(word.trim().toLowerCase()),
  );
}

function prepare(
  input: PlannerInput,
  recipes: Recipe[],
  prices: PriceView[],
): { options: Option[]; missing: string[] } {
  const options: Option[] = [];
  const missing = new Set<string>();
  for (const recipe of [...recipes].sort((a, b) => a.id - b.id)) {
    if (!isEligible(recipe, input)) continue;
    const { option, missingItems } = bestOption(recipe, prices, input);
    if (option) options.push(option);
    else for (const name of missingItems) missing.add(name);
  }
  return { options, missing: [...missing].sort() };
}

function buildMeals(input: PlannerInput, options: Option[]): PlannedMeal[] {
  const meals: PlannedMeal[] = [];
  const mealTypes = MEAL_ORDER.slice(0, Math.max(2, Math.min(4, input.mealsPerDay)));
  for (let day = 0; day < input.days; day += 1) {
    mealTypes.forEach((mealType, index) => {
      const pool = options
        .filter((option) => option.recipe.mealType === mealType)
        .sort((a, b) => a.recipe.id - b.recipe.id);
      if (pool.length === 0) return;
      const previous = meals.find(
        (meal) => meal.day === day - 1 && meal.mealType === mealType,
      )?.recipeId;
      const available = pool.filter((option) => option.recipe.id !== previous);
      const usable = available.length > 0 ? available : pool;
      const selected = usable[(input.seed + day * 7 + index * 5) % usable.length];
      if (!selected) return;
      meals.push({
        day,
        mealType,
        recipeId: selected.recipe.id,
        recipeName: selected.recipe.name,
        servingCostTiyn: selected.costTiyn,
        storeNames: selected.storeNames,
      });
    });
  }
  return meals;
}

function totalOf(meals: PlannedMeal[], people: number): number {
  return meals.reduce((sum, meal) => sum + meal.servingCostTiyn, 0) * people;
}

function fitBudget(
  meals: PlannedMeal[],
  options: Option[],
  budgetTiyn: number,
  people: number,
): { meals: PlannedMeal[]; withinBudget: boolean } {
  const next = [...meals];
  for (let guard = 0; guard < 100 && totalOf(next, people) > budgetTiyn; guard += 1) {
    let worstIndex = -1;
    next.forEach((meal, index) => {
      if (worstIndex === -1 || meal.servingCostTiyn > next[worstIndex].servingCostTiyn) {
        worstIndex = index;
      }
    });
    if (worstIndex < 0) break;
    const target = next[worstIndex];
    const cheaper = options
      .filter(
        (option) =>
          option.recipe.mealType === target.mealType && option.costTiyn < target.servingCostTiyn,
      )
      .sort((a, b) => a.costTiyn - b.costTiyn)[0];
    if (!cheaper) break;
    next[worstIndex] = {
      ...target,
      recipeId: cheaper.recipe.id,
      recipeName: cheaper.recipe.name,
      servingCostTiyn: cheaper.costTiyn,
      storeNames: cheaper.storeNames,
    };
  }
  return { meals: next, withinBudget: totalOf(next, people) <= budgetTiyn };
}

function shoppingList(meals: PlannedMeal[], options: Option[], people: number): ShoppingLine[] {
  type Accumulator = ShoppingLine & { unitPriceTiyn: number; rawQuantity: number };
  const byKey = new Map<string, Accumulator>();
  for (const meal of meals) {
    const option = options.find((item) => item.recipe.id === meal.recipeId);
    if (!option) continue;
    for (const line of option.lines) {
      const ingredient = option.recipe.ingredients.find((item) => item.itemId === line.itemId);
      if (!ingredient) continue;
      const key = `${line.itemId}|${line.storeId}`;
      const quantity = ingredient.qtyPerServing * people;
      const current = byKey.get(key);
      if (current) {
        current.rawQuantity += quantity;
      } else {
        byKey.set(key, {
          itemName: line.itemName,
          unit: line.unit,
          storeName: line.storeName,
          quantity,
          costTiyn: 0,
          unitPriceTiyn: kztToTiyn(line.priceKzt),
          rawQuantity: quantity,
        });
      }
    }
  }
  // Packs are bought whole; weighed goods are rounded to 2 decimals.
  return [...byKey.values()]
    .map(({ unitPriceTiyn, rawQuantity, ...line }) => {
      const quantity =
        line.unit === "шт" ? Math.ceil(rawQuantity - 1e-9) : Math.round(rawQuantity * 100) / 100;
      return { ...line, quantity, costTiyn: quantity * unitPriceTiyn };
    })
    .sort((a, b) => a.storeName.localeCompare(b.storeName, "ru"));
}

function finalize(
  meals: PlannedMeal[],
  input: PlannerInput,
  options: Option[],
  missing: string[],
): PlanResult {
  const budgetTiyn = input.budgetKzt.trim() === "" ? null : kztToTiyn(input.budgetKzt);
  const fitted =
    budgetTiyn !== null && budgetTiyn > 0
      ? fitBudget(meals, options, budgetTiyn, input.people)
      : { meals, withinBudget: true };
  const totalTiyn = totalOf(fitted.meals, input.people);
  return {
    meals: fitted.meals,
    shopping: shoppingList(fitted.meals, options, input.people),
    totalTiyn,
    perPersonTiyn: input.people > 0 ? Math.floor(totalTiyn / input.people) : 0,
    perDayTiyn: input.days > 0 ? Math.floor(totalTiyn / input.days) : 0,
    budgetTiyn,
    withinBudget: fitted.withinBudget,
    missing,
    note: missing.length > 0 ? missing.join(", ") : null,
  };
}

export function generatePlan(
  input: PlannerInput,
  recipes: Recipe[],
  prices: PriceView[],
): PlanResult {
  const normalized: PlannerInput = {
    ...input,
    people: Math.max(1, Math.min(10, input.people)),
    days: Math.max(1, Math.min(31, input.days)),
    mealsPerDay: Math.max(2, Math.min(4, input.mealsPerDay)),
  };
  const { options, missing } = prepare(normalized, recipes, prices);
  const meals = buildMeals(normalized, options);
  return finalize(meals, normalized, options, missing);
}

export function replaceMeal(
  plan: PlanResult,
  index: number,
  input: PlannerInput,
  recipes: Recipe[],
  prices: PriceView[],
): PlanResult {
  const target = plan.meals[index];
  if (!target) return plan;
  const { options, missing } = prepare(input, recipes, prices);
  const pool = options
    .filter((option) => option.recipe.mealType === target.mealType)
    .sort((a, b) => a.recipe.id - b.recipe.id);
  if (pool.length === 0) return plan;
  const current = pool.findIndex((option) => option.recipe.id === target.recipeId);
  const next = pool[(current + 1) % pool.length];
  if (!next) return plan;
  const meals = [...plan.meals];
  meals[index] = {
    ...target,
    recipeId: next.recipe.id,
    recipeName: next.recipe.name,
    servingCostTiyn: next.costTiyn,
    storeNames: next.storeNames,
  };
  return finalize(meals, input, options, missing);
}
