export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type DietTag = "без мяса" | "вегетарианское" | "без молочного" | "халяль";
export type EquipmentOption = "плита" | "чайник" | "микроволновка";
export type StoreMode = "one-store" | "up-to-3-stores";

export type RecipeIngredient = {
  itemId: number;
  itemName: string;
  qtyPerServing: number;
  unit: string;
};

export type Recipe = {
  id: number;
  name: string;
  mealType: MealType;
  dietTags: string[];
  equipment: string[];
  prepMinutes: number | null;
  ingredients: RecipeIngredient[];
};

export type PlannerInput = {
  people: number;
  days: number;
  mealsPerDay: number;
  budgetKzt: string;
  dietTags: DietTag[];
  equipment: EquipmentOption[];
  maxPrepMinutes: number | null;
  exclusions: string[];
  mode: StoreMode;
  seed: number;
  cityId: number | null;
};

export type PriceLine = {
  itemId: number;
  itemName: string;
  unit: string;
  storeId: number;
  storeName: string;
  priceKzt: string;
};

export type PlannedMeal = {
  day: number;
  mealType: MealType;
  recipeId: number;
  recipeName: string;
  servingCostTiyn: number;
  storeNames: string[];
};

export type ShoppingLine = {
  itemName: string;
  unit: string;
  storeName: string;
  quantity: number;
  costTiyn: number;
};

export type PlanResult = {
  meals: PlannedMeal[];
  shopping: ShoppingLine[];
  totalTiyn: number;
  perPersonTiyn: number;
  perDayTiyn: number;
  budgetTiyn: number | null;
  withinBudget: boolean;
  missing: string[];
  note: string | null;
};
