import { z } from "zod";

export const studyForms = ["очная полная", "очная сокращенная"] as const;
export const quotas = ["общий конкурс", "сельская квота"] as const;

export const grantRowSchema = z.object({
  university: z.string().trim().min(1),
  university_code: z.string().trim().min(1),
  gop_code: z.string().trim().min(1),
  gop_name: z.string().trim().min(1),
  year: z.coerce.number().int().min(2020).max(2100),
  study_form: z.enum(studyForms),
  quota: z.enum(quotas),
  min_score: z.coerce.number().int().min(0).max(140),
  grants_count: z.coerce.number().int().min(0),
  source: z.string().trim().min(1),
});

export type GrantRow = z.infer<typeof grantRowSchema>;

// Names for these codes are not present in the source file.
export const unknownUniversityCodes = new Set(["111", "529"]);

export function displayUniversityName(code: string, sourceName: string): string {
  return unknownUniversityCodes.has(code) ? `Код ${code} (название уточняется)` : sourceName;
}

export type GrantKey = Pick<
  GrantRow,
  "university_code" | "gop_code" | "year" | "study_form" | "quota"
>;

export function grantKey(row: GrantKey): string {
  return [row.university_code, row.gop_code, row.year, row.study_form, row.quota].join("|");
}
