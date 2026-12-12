import type { SearchParams } from "./schema";
import type { EntScores } from "@/lib/config/ent";

export function resultsHref(params: SearchParams, cursor?: string | null): string {
  const query = new URLSearchParams();
  query.set("history", String(params.history));
  query.set("mathLiteracy", String(params.mathLiteracy));
  query.set("readingLiteracy", String(params.readingLiteracy));
  query.set("profileA", String(params.profileA));
  query.set("profileB", String(params.profileB));
  query.set("q", params.q);
  query.set("universities", params.universities);
  query.set("year", String(params.year));
  query.set("sort", params.sort);
  if (params.study_form) query.set("study_form", params.study_form);
  if (params.quota) query.set("quota", params.quota);
  if (cursor) query.set("cursor", cursor);
  return `/abiturient/results?${query.toString()}`;
}

export function scoresHref(scores: EntScores): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(scores)) query.set(key, String(value));
  return `/abiturient/results?${query.toString()}`;
}
