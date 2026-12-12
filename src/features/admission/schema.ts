import { z } from "zod";
import { quotas, studyForms } from "@/lib/validation/grants";

export function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export const scoreParamsSchema = z.object({
  history: z.coerce.number().int().min(0).max(20).default(0),
  mathLiteracy: z.coerce.number().int().min(0).max(10).default(0),
  readingLiteracy: z.coerce.number().int().min(0).max(10).default(0),
  profileA: z.coerce.number().int().min(0).max(50).default(0),
  profileB: z.coerce.number().int().min(0).max(50).default(0),
});

export const searchParamsSchema = scoreParamsSchema.extend({
  q: z.string().trim().max(200).default(""),
  universities: z.string().trim().max(500).default(""),
  study_form: z.enum(studyForms).optional(),
  quota: z.enum(quotas).optional(),
  year: z.coerce.number().int().min(2020).max(2100).default(2026),
  sort: z.enum(["delta", "min_score", "university"]).default("delta"),
  cursor: z.string().max(500).optional(),
});

export type SearchParams = z.infer<typeof searchParamsSchema>;

export function parseSearchParams(
  raw: Record<string, string | string[] | undefined>,
): SearchParams | null {
  const normalized: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(raw)) {
    normalized[key] =
      key === "universities" && Array.isArray(value) ? value.join(",") : firstValue(value);
  }
  const parsed = searchParamsSchema.safeParse(normalized);
  return parsed.success ? parsed.data : null;
}

export function universityCodes(params: SearchParams): string[] {
  return params.universities
    .split(",")
    .map((code) => code.trim())
    .filter(Boolean);
}
