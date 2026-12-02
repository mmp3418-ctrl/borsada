-- Borsada platform schema + RLS for publishable/anon key access
-- Run once in Supabase SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.platform_settings (
  id integer primary key default 1 check (id = 1),
  platform_name_ar text not null default 'بورصة ليبيا',
  platform_name_en text not null default 'Libya Bourse',
  subtitle_ar text not null default 'منصة عربية لمتابعة الأسهم العالمية مع ملاحظات وتوقعات السوق',
  subtitle_en text not null default 'An Arabic platform for global stocks with live market notes and predictions',
  usd_to_lyd_rate numeric not null default 7.5,
  news_enabled boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.stocks (
  id uuid primary key default gen_random_uuid(),
  symbol text not null unique,
  name_ar text not null,
  name_en text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.market_notes (
  id uuid primary key default gen_random_uuid(),
  symbol text not null,
  name_ar text not null default '',
  name_en text not null default '',
  title_ar text not null default '',
  title_en text not null default '',
  signal text not null check (signal in ('buy', 'sell', 'watch')),
  entry_price numeric not null default 0,
  target_price numeric not null default 0,
  stop_loss numeric not null default 0,
  note_ar text not null default '',
  note_en text not null default '',
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.hidden_news (
  news_id text primary key,
  created_at timestamptz not null default now()
);

create index if not exists stocks_is_active_idx on public.stocks (is_active);
create index if not exists market_notes_symbol_idx on public.market_notes (symbol);
create index if not exists market_notes_updated_at_idx on public.market_notes (updated_at desc);

insert into public.platform_settings (id)
values (1)
on conflict (id) do nothing;

insert into public.stocks (symbol, name_ar, name_en, is_active)
values
  ('AAPL', 'شركة أبل', 'Apple Inc.', true),
  ('TSLA', 'شركة تسلا', 'Tesla Inc.', true),
  ('NVDA', 'شركة إنفيديا', 'NVIDIA Corp.', true),
  ('MSFT', 'شركة مايكروسوفت', 'Microsoft Corp.', true)
on conflict (symbol) do nothing;

alter table public.platform_settings enable row level security;
alter table public.stocks enable row level security;
alter table public.market_notes enable row level security;
alter table public.hidden_news enable row level security;

drop policy if exists "platform_settings_select" on public.platform_settings;
drop policy if exists "platform_settings_upsert" on public.platform_settings;
drop policy if exists "platform_settings_update" on public.platform_settings;
drop policy if exists "stocks_select" on public.stocks;
drop policy if exists "stocks_insert" on public.stocks;
drop policy if exists "stocks_update" on public.stocks;
drop policy if exists "stocks_delete" on public.stocks;
drop policy if exists "market_notes_select" on public.market_notes;
drop policy if exists "market_notes_insert" on public.market_notes;
drop policy if exists "market_notes_update" on public.market_notes;
drop policy if exists "market_notes_delete" on public.market_notes;
drop policy if exists "hidden_news_select" on public.hidden_news;
drop policy if exists "hidden_news_insert" on public.hidden_news;
drop policy if exists "hidden_news_delete" on public.hidden_news;

-- Open policies for publishable key (demo admin + public site)
create policy "platform_settings_select"
  on public.platform_settings for select to anon, authenticated using (true);
create policy "platform_settings_upsert"
  on public.platform_settings for insert to anon, authenticated with check (true);
create policy "platform_settings_update"
  on public.platform_settings for update to anon, authenticated using (true) with check (true);

create policy "stocks_select"
  on public.stocks for select to anon, authenticated using (true);
create policy "stocks_insert"
  on public.stocks for insert to anon, authenticated with check (true);
create policy "stocks_update"
  on public.stocks for update to anon, authenticated using (true) with check (true);
create policy "stocks_delete"
  on public.stocks for delete to anon, authenticated using (true);

create policy "market_notes_select"
  on public.market_notes for select to anon, authenticated using (true);
create policy "market_notes_insert"
  on public.market_notes for insert to anon, authenticated with check (true);
create policy "market_notes_update"
  on public.market_notes for update to anon, authenticated using (true) with check (true);
create policy "market_notes_delete"
  on public.market_notes for delete to anon, authenticated using (true);

create policy "hidden_news_select"
  on public.hidden_news for select to anon, authenticated using (true);
create policy "hidden_news_insert"
  on public.hidden_news for insert to anon, authenticated with check (true);
create policy "hidden_news_delete"
  on public.hidden_news for delete to anon, authenticated using (true);

-- Realtime (safe to re-run)
do $$
begin
  begin
    alter publication supabase_realtime add table public.platform_settings;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.stocks;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.market_notes;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.hidden_news;
  exception when duplicate_object then null;
  end;
end $$;
