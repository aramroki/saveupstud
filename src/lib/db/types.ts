/**
 * Row shapes from supabase/migrations/*.sql.
 * Replace with `supabase gen types typescript` output once a project is linked.
 */
export type UniversityRow = {
  code: string;
  name_short: string;
  name_full: string | null;
  city: string | null;
  website: string | null;
};

export type GopRow = {
  code: string;
  name: string;
};

export type GrantScoreRow = {
  id: number;
  university_code: string;
  gop_code: string;
  year: number;
  study_form: "очная полная" | "очная сокращенная";
  quota: "общий конкурс" | "сельская квота";
  min_score: number;
  grants_count: number;
  source_label: string;
  source_url: string | null;
};

export type AdmissionRow = GrantScoreRow & {
  university_name: string;
  gop_name: string;
};
