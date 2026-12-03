-- Run this whole file in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  hostname text not null,
  site_key text not null unique,
  secret_key text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.verification_tokens (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites(id) on delete cascade,
  token_hash text not null unique,
  hostname text not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists sites_user_id_idx on public.sites(user_id);
create index if not exists verification_tokens_expiry_idx on public.verification_tokens(expires_at);

alter table public.sites enable row level security;
alter table public.verification_tokens enable row level security;

drop policy if exists "owners read own sites" on public.sites;
create policy "owners read own sites" on public.sites
for select to authenticated using (auth.uid() = user_id);

-- All writes and token operations go through server routes using the service role.
revoke all on public.verification_tokens from anon, authenticated;
revoke insert, update, delete on public.sites from anon, authenticated;
grant select on public.sites to authenticated;
