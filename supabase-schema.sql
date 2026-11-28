-- Run once in Supabase SQL Editor ONLY if using Option B (Supabase Postgres persistence).
-- No Storage bucket or Supabase Auth tables required.
create table if not exists public.portfolio_kv (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_kv enable row level security;
-- Service Role key bypasses RLS on the server; public anon clients cannot read/write directly.
