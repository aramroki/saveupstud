-- Budget, prices, benchmarks and recipes. Safe to run more than once.
create table if not exists cities (
  id bigint generated always as identity primary key,
  name text unique not null,
  region text
);

create table if not exists stores (
  id bigint generated always as identity primary key,
  city_id bigint not null references cities(id),
  name text not null,
  chain text,
  category text not null,
  address text,
  website text,
  source_url text,
  is_demo boolean not null default false,
  unique (city_id, name)
);

create table if not exists items (
  id bigint generated always as identity primary key,
  name text not null,
  category text not null,
  unit text not null,
  is_demo boolean not null default false,
  unique (name, unit)
);

create table if not exists prices (
  id bigint generated always as identity primary key,
  item_id bigint not null references items(id),
  store_id bigint not null references stores(id),
  price_kzt numeric(12,2) not null check (price_kzt > 0),
  price_date date not null check (price_date <= current_date),
  source_label text not null,
  source_url text,
  is_demo boolean not null default false,
  unique (item_id, store_id, price_date)
);

create table if not exists benchmarks (
  id bigint generated always as identity primary key,
  city_id bigint not null references cities(id),
  category text not null,
  name text not null,
  unit text not null,
  value_kzt numeric(12,2) not null check (value_kzt > 0),
  price_date date not null,
  source_label text not null,
  source_url text,
  is_demo boolean not null default false,
  unique (city_id, category, name, price_date)
);

create table if not exists recipes (
  id bigint generated always as identity primary key,
  name text not null unique,
  meal_type text not null check (meal_type in ('breakfast', 'lunch', 'dinner', 'snack')),
  diet_tags text[] not null default '{}',
  equipment text[] not null default '{}',
  prep_minutes int check (prep_minutes > 0),
  is_demo boolean not null default false
);

create table if not exists recipe_items (
  id bigint generated always as identity primary key,
  recipe_id bigint not null references recipes(id) on delete cascade,
  item_id bigint not null references items(id),
  qty_per_serving numeric not null check (qty_per_serving > 0),
  unit text not null,
  unique (recipe_id, item_id)
);

create index if not exists prices_item_idx on prices (item_id);
create index if not exists prices_store_idx on prices (store_id);
create index if not exists prices_date_idx on prices (price_date);
create index if not exists stores_city_idx on stores (city_id);
create index if not exists benchmarks_city_idx on benchmarks (city_id);
create index if not exists recipe_items_recipe_idx on recipe_items (recipe_id);

-- security_invoker keeps RLS of the underlying prices table in effect.
drop view if exists latest_prices;
create view latest_prices with (security_invoker = true) as
select distinct on (item_id, store_id) *
from prices
order by item_id, store_id, price_date desc;

comment on table stores is 'Shops and services grouped by city and spending category';
comment on table items is 'Grocery and service positions used in the budget calculator';
comment on table prices is 'Observed prices with source and observation date';
comment on table benchmarks is 'City-level monthly reference values (rent, utilities, transport, etc.)';
comment on table recipes is 'Meal recipes for the deterministic planner';
comment on view latest_prices is 'Latest price per item and store, RLS inherited from prices';
