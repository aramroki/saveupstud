-- Server-side admission search with keyset pagination.
-- Safe to run more than once.
create or replace function public.search_admission(
  p_total int,
  p_q text default '',
  p_universities text[] default '{}',
  p_study_form text default null,
  p_quota text default null,
  p_year int default 2026,
  p_sort text default 'delta',
  p_cursor_delta int default null,
  p_cursor_min int default null,
  p_cursor_id bigint default null,
  p_cursor_name text default null,
  p_limit int default 25
)
returns table (
  id bigint,
  university_code text,
  gop_code text,
  year int,
  study_form text,
  quota text,
  min_score int,
  grants_count int,
  source_label text,
  source_url text,
  university_name text,
  gop_name text
)
language plpgsql
stable
security invoker
set search_path = public
as $$
begin
  if p_sort = 'min_score' then
    return query
    select gs.id, gs.university_code, gs.gop_code, gs.year, gs.study_form, gs.quota,
           gs.min_score, gs.grants_count, gs.source_label, gs.source_url,
           u.name_short, g.name
    from grant_scores gs
    join universities u on u.code = gs.university_code
    join gop g on g.code = gs.gop_code
    where gs.year = p_year
      and (coalesce(cardinality(p_universities), 0) = 0 or gs.university_code = any (p_universities))
      and (p_study_form is null or gs.study_form = p_study_form)
      and (p_quota is null or gs.quota = p_quota)
      and (coalesce(p_q, '') = '' or g.name ilike '%' || p_q || '%')
      and (p_cursor_min is null or (gs.min_score, gs.id) > (p_cursor_min, p_cursor_id))
    order by gs.min_score asc, gs.id asc
    limit greatest(1, least(p_limit, 100));
  elsif p_sort = 'university' then
    return query
    select gs.id, gs.university_code, gs.gop_code, gs.year, gs.study_form, gs.quota,
           gs.min_score, gs.grants_count, gs.source_label, gs.source_url,
           u.name_short, g.name
    from grant_scores gs
    join universities u on u.code = gs.university_code
    join gop g on g.code = gs.gop_code
    where gs.year = p_year
      and (coalesce(cardinality(p_universities), 0) = 0 or gs.university_code = any (p_universities))
      and (p_study_form is null or gs.study_form = p_study_form)
      and (p_quota is null or gs.quota = p_quota)
      and (coalesce(p_q, '') = '' or g.name ilike '%' || p_q || '%')
      and (p_cursor_name is null or (u.name_short, gs.min_score, gs.id) > (p_cursor_name, p_cursor_min, p_cursor_id))
    order by u.name_short asc, gs.min_score asc, gs.id asc
    limit greatest(1, least(p_limit, 100));
  else
    return query
    select gs.id, gs.university_code, gs.gop_code, gs.year, gs.study_form, gs.quota,
           gs.min_score, gs.grants_count, gs.source_label, gs.source_url,
           u.name_short, g.name
    from grant_scores gs
    join universities u on u.code = gs.university_code
    join gop g on g.code = gs.gop_code
    where gs.year = p_year
      and (coalesce(cardinality(p_universities), 0) = 0 or gs.university_code = any (p_universities))
      and (p_study_form is null or gs.study_form = p_study_form)
      and (p_quota is null or gs.quota = p_quota)
      and (coalesce(p_q, '') = '' or g.name ilike '%' || p_q || '%')
      and (
        p_cursor_delta is null
        or (abs(gs.min_score - p_total), gs.min_score, gs.id) > (p_cursor_delta, p_cursor_min, p_cursor_id)
      )
    order by abs(gs.min_score - p_total) asc, gs.min_score asc, gs.id asc
    limit greatest(1, least(p_limit, 100));
  end if;
end;
$$;

revoke execute on function public.search_admission(
  int, text, text[], text, text, int, text, int, int, bigint, text, int
) from public;

grant execute on function public.search_admission(
  int, text, text[], text, text, int, text, int, int, bigint, text, int
) to anon, authenticated, service_role;

comment on function public.search_admission(
  int, text, text[], text, text, int, text, int, int, bigint, text, int
) is 'Admission search with keyset pagination; RLS of underlying tables applies';
