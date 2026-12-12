import type { AdmissionRow } from "../../src/lib/db/types";

export function admissionRows(count = 30): AdmissionRow[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    university_code: String(100 + (index % 3)),
    university_name: ["Алматы", "Астана", "Караганда"][index % 3] ?? "Вуз",
    gop_code: `B${String(index).padStart(3, "0")}`,
    gop_name: `Программа ${index + 1}`,
    year: 2026,
    study_form: "очная полная",
    quota: "общий конкурс",
    min_score: 40 + index,
    grants_count: 1,
    source_label: "fixture",
    source_url: null,
  }));
}
