-- TAMILGOAT V12 FINAL — run in Supabase SQL Editor.
-- Then create an Auth user in Authentication > Users and insert that user's UUID into profiles.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.catalog (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  year integer,
  category text,
  rating numeric(3,1),
  poster text not null,
  description text,
  watch_url text,
  featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.catalog enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "catalog public read" on public.catalog;
create policy "catalog public read" on public.catalog for select using (true);

drop policy if exists "theme public read" on public.site_settings;
create policy "theme public read" on public.site_settings for select using (true);

drop policy if exists "admin profiles read own" on public.profiles;
create policy "admin profiles read own" on public.profiles for select using (auth.uid() = id);

drop policy if exists "admins insert catalog" on public.catalog;
create policy "admins insert catalog" on public.catalog for insert with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists "admins update catalog" on public.catalog;
create policy "admins update catalog" on public.catalog for update using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists "admins delete catalog" on public.catalog;
create policy "admins delete catalog" on public.catalog for delete using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists "admins insert settings" on public.site_settings;
create policy "admins insert settings" on public.site_settings for insert with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

drop policy if exists "admins update settings" on public.site_settings;
create policy "admins update settings" on public.site_settings for update using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

insert into public.site_settings(key,value)
values ('theme','{"hero_title":"TAMILGOAT","hero_subtitle":"Featured","hero_image":"assets/hero.svg","accent":"#e50914"}'::jsonb)
on conflict (key) do nothing;

-- After creating your admin Auth user, replace USER_UUID below and run:
-- insert into public.profiles(id, role) values ('USER_UUID','admin')
-- on conflict (id) do update set role='admin';
