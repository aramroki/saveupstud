-- Public read-only access. Writes are only possible with the service-role key
-- from local import scripts. Safe to run more than once.
grant usage on schema public to anon, authenticated;

alter table universities enable row level security;
drop policy if exists "public_select_universities" on universities;
create policy "public_select_universities" on universities for select to anon, authenticated using (true);

alter table gop enable row level security;
drop policy if exists "public_select_gop" on gop;
create policy "public_select_gop" on gop for select to anon, authenticated using (true);

alter table grant_scores enable row level security;
drop policy if exists "public_select_grant_scores" on grant_scores;
create policy "public_select_grant_scores" on grant_scores for select to anon, authenticated using (true);

alter table gop_subjects enable row level security;
drop policy if exists "public_select_gop_subjects" on gop_subjects;
create policy "public_select_gop_subjects" on gop_subjects for select to anon, authenticated using (true);

alter table cities enable row level security;
drop policy if exists "public_select_cities" on cities;
create policy "public_select_cities" on cities for select to anon, authenticated using (true);

alter table stores enable row level security;
drop policy if exists "public_select_stores" on stores;
create policy "public_select_stores" on stores for select to anon, authenticated using (true);

alter table items enable row level security;
drop policy if exists "public_select_items" on items;
create policy "public_select_items" on items for select to anon, authenticated using (true);

alter table prices enable row level security;
drop policy if exists "public_select_prices" on prices;
create policy "public_select_prices" on prices for select to anon, authenticated using (true);

alter table benchmarks enable row level security;
drop policy if exists "public_select_benchmarks" on benchmarks;
create policy "public_select_benchmarks" on benchmarks for select to anon, authenticated using (true);

alter table recipes enable row level security;
drop policy if exists "public_select_recipes" on recipes;
create policy "public_select_recipes" on recipes for select to anon, authenticated using (true);

alter table recipe_items enable row level security;
drop policy if exists "public_select_recipe_items" on recipe_items;
create policy "public_select_recipe_items" on recipe_items for select to anon, authenticated using (true);

revoke all privileges on all tables in schema public from anon, authenticated;
grant select on all tables in schema public to anon, authenticated;

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public grant select on tables to anon, authenticated;

-- The service role bypasses RLS and is the only writer used by local scripts.
grant select, insert, update, delete on all tables in schema public to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
