-- Run in Supabase SQL Editor so client #admin changes save to the database
create table if not exists public.site_configs (
  site_slug text primary key,
  site_title text not null,
  admin_version text,
  sections jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_configs enable row level security;

drop policy if exists "Allow anon read/write for site_configs" on public.site_configs;
create policy "Allow anon read/write for site_configs"
  on public.site_configs
  for all
  using (true)
  with check (true);
