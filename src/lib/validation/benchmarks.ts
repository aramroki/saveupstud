import { z } from "zod";
import { spendingCategories } from "./prices";

export function benchmarkRowSchema(now: Date = new Date()) {
  const today = now.toISOString().slice(0, 10);
  return z.object({
    city: z.string().trim().min(1),
    category: z.enum(spendingCategories),
    name: z.string().trim().min(1),
    unit: z.string().trim().min(1),
    value_kzt: z.coerce.number().positive().finite(),
    price_date: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD")
      .refine((value) => !Number.isNaN(Date.parse(value)), "invalid date")
      .refine((value) => value <= today, "date must not be in the future"),
    source_label: z.string().trim().min(1),
    source_url: z.string().trim(),
  });
}

export type BenchmarkRow = z.infer<ReturnType<typeof benchmarkRowSchema>>;

export function benchmarkKey(
  row: Pick<BenchmarkRow, "city" | "category" | "name" | "price_date">,
): string {
  return [row.city, row.category, row.name, row.price_date].join("|");
}
