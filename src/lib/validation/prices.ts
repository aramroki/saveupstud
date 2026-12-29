import { z } from "zod";
import { isHttpUrlOrEmpty } from "../security/safe-url";

export const spendingCategories = [
  "food",
  "housing",
  "utilities",
  "transport",
  "communication",
  "education",
  "clothes",
  "health",
  "entertainment",
  "other",
] as const;

export function priceRowSchema(now: Date = new Date()) {
  const today = now.toISOString().slice(0, 10);
  return z.object({
    city: z.string().trim().min(1),
    store: z.string().trim().min(1),
    store_category: z.enum(spendingCategories),
    item: z.string().trim().min(1),
    item_category: z.enum(spendingCategories),
    unit: z.string().trim().min(1),
    price_kzt: z.coerce.number().positive().finite(),
    date: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD")
      .refine((value) => !Number.isNaN(Date.parse(value)), "invalid date")
      .refine((value) => value <= today, "date must not be in the future"),
    source_label: z.string().trim().min(1),
    source_url: z
      .string()
      .trim()
      .refine(isHttpUrlOrEmpty, "source_url must be empty or an http(s) URL"),
  });
}

export type PriceRow = z.infer<ReturnType<typeof priceRowSchema>>;

export function priceKey(row: Pick<PriceRow, "city" | "item" | "store" | "date">): string {
  return [row.city, row.item, row.store, row.date].join("|");
}
