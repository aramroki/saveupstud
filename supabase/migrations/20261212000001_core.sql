-- Admission (ENT) schema. Safe to run more than once.
create extension if not exists pg_trgm;

create table if not exists universities (
  code text primary key,
  name_short text not null,
  name_full text,
  city text,
  website text
);

create table if not exists gop (
  code text primary key,
  name text not null
);

create table if not exists grant_scores (
  id bigint generated always as identity primary key,
  university_code text not null references universities(code),
  gop_code text not null references gop(code),
  year int not null check (year between 2020 and 2100),
  study_form text not null check (study_form in ('очная полная', 'очная сокращенная')),
  quota text not null check (quota in ('общий конкурс', 'сельская квота')),
  min_score int not null check (min_score between 0 and 140),
  grants_count int not null check (grants_count >= 0),
  source_label text not null,
  source_url text,
  unique (university_code, gop_code, year, study_form, quota)
);

create index if not exists grant_scores_gop_idx on grant_scores (gop_code);
create index if not exists grant_scores_university_idx on grant_scores (university_code);
create index if not exists grant_scores_min_score_idx on grant_scores (min_score);
create index if not exists gop_name_trgm_idx on gop using gin (name gin_trgm_ops);

-- Kept empty until official subject-to-program data is loaded.
create table if not exists gop_subjects (
  gop_code text references gop(code),
  subject_a text not null,
  subject_b text not null,
  source_url text
);

comment on table universities is 'Universities referenced by admission grants';
comment on table gop is 'Educational programme codes (ГОП)';
comment on table grant_scores is 'Minimum grant winner scores by year, study form and quota';
comment on table gop_subjects is 'Profile subjects per programme; populated only from official rules';
comment on column grant_scores.min_score is 'Minimum score of grant winners, not an admission cutoff';
