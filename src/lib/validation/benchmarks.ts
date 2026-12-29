import { z } from "zod";
import { isHttpUrlOrEmpty } from "../security/safe-url";
import { spendingCategories } from "./prices";

export const benchmarkRowSchema = z.object({
  city: z.string().trim().min(1),
  category: z.enum(spendingCategories),
  name: z.string().trim().min(1),
  unit: z.string().trim().min(1),
  value_kzt: z.coerce.number().positive().finite(),
  price_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD"),
  source_label: z.string().trim().min(1),
  source_url: z
    .string()
    .trim()
    .refine(isHttpUrlOrEmpty, "source_url must be empty or an http(s) URL"),
});

export type BenchmarkRow = z.infer<typeof benchmarkRowSchema>;

export function benchmarkKey(
  row: Pick<BenchmarkRow, "city" | "category" | "name" | "price_date">,
): string {
  return [row.city, row.category, row.name, row.price_date].join("|");
}
