import { z } from "zod";

// TODO: Verify the current ENT format on nct.kz before launch.
// Проверить актуальный формат ЕНТ на nct.kz перед запуском.
export const ENT_SUBJECTS = {
  history: { max: 20, label: "История Казахстана" },
  mathLiteracy: { max: 10, label: "Математическая грамотность" },
  readingLiteracy: { max: 10, label: "Грамотность чтения" },
  profileA: { max: 50, label: "Профильный предмет 1" },
  profileB: { max: 50, label: "Профильный предмет 2" },
} as const;

export const ENT_MAX_TOTAL = Object.values(ENT_SUBJECTS).reduce(
  (sum, subject) => sum + subject.max,
  0,
);

export const entScoresSchema = z.object({
  history: z.coerce.number().int().min(0).max(ENT_SUBJECTS.history.max),
  mathLiteracy: z.coerce.number().int().min(0).max(ENT_SUBJECTS.mathLiteracy.max),
  readingLiteracy: z.coerce.number().int().min(0).max(ENT_SUBJECTS.readingLiteracy.max),
  profileA: z.coerce.number().int().min(0).max(ENT_SUBJECTS.profileA.max),
  profileB: z.coerce.number().int().min(0).max(ENT_SUBJECTS.profileB.max),
});

export type EntScores = z.infer<typeof entScoresSchema>;

export function totalScore(scores: EntScores): number {
  return (
    scores.history +
    scores.mathLiteracy +
    scores.readingLiteracy +
    scores.profileA +
    scores.profileB
  );
}
