-- Supports year filtering and min_score ordering in search_admission.
create index if not exists grant_scores_year_min_idx
  on grant_scores (year, min_score, id);

comment on index grant_scores_year_min_idx is 'Year + min_score keyset ordering for admission search';
