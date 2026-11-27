-- Rawaq menu schema. Run once in the Supabase SQL editor, then run seed.sql.
-- The site only talks to Supabase from server functions with the service role key,
-- so Row Level Security allows public READ and nothing else.

create extension if not exists pgcrypto;

create table if not exists public.menu_groups (
  id        text primary key,
  title     text not null,
  title_ar  text,
  position  int  not null default 0
);

create table if not exists public.menu_categories (
  id        text primary key,
  group_id  text not null references public.menu_groups(id) on delete cascade,
  title     text not null,
  chip      text,                       -- label in the navigation, null = hidden from navigation
  title_ar  text,
  style     text not null default 'list' check (style in ('list', 'pills')),
  note      text,
  position  int  not null default 0
);

create table if not exists public.menu_items (
  id           uuid primary key default gen_random_uuid(),
  category_id  text not null references public.menu_categories(id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 80),
  price        int  check (price is null or (price >= 0 and price <= 1000000)),
  description  text check (description is null or char_length(description) <= 200),
  tag          text check (tag is null or char_length(tag) <= 20),
  available    boolean not null default true,
  position     int  not null default 0,
  updated_at   timestamptz not null default now()
);

create index if not exists menu_items_category_idx on public.menu_items (category_id, position);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists menu_items_touch on public.menu_items;
create trigger menu_items_touch before update on public.menu_items
  for each row execute function public.touch_updated_at();

alter table public.menu_groups     enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items      enable row level security;

drop policy if exists "public read groups"     on public.menu_groups;
drop policy if exists "public read categories" on public.menu_categories;
drop policy if exists "public read items"      on public.menu_items;
create policy "public read groups"     on public.menu_groups     for select using (true);
create policy "public read categories" on public.menu_categories for select using (true);
create policy "public read items"      on public.menu_items      for select using (available);
