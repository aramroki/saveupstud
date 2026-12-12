import { z } from "zod";

export const mealTypes = ["breakfast", "lunch", "dinner", "snack"] as const;

const commaList = z
  .string()
  .trim()
  .transform((value) =>
    value.length === 0
      ? []
      : value
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean),
  );

export const recipeRowSchema = z.object({
  name: z.string().trim().min(1),
  meal_type: z.enum(mealTypes),
  diet_tags: commaList.pipe(z.array(z.string())),
  equipment: commaList.pipe(z.array(z.string())),
  prep_minutes: z.coerce.number().int().positive().optional(),
  is_demo: z
    .string()
    .trim()
    .transform((value) => value.toLowerCase() === "true")
    .optional(),
});

export const recipeItemRowSchema = z.object({
  recipe_name: z.string().trim().min(1),
  item_name: z.string().trim().min(1),
  qty_per_serving: z.coerce.number().positive().finite(),
  unit: z.string().trim().min(1),
});

export type RecipeRow = z.infer<typeof recipeRowSchema>;
export type RecipeItemRow = z.infer<typeof recipeItemRowSchema>;
