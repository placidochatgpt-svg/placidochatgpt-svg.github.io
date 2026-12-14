-- Historical draft only, not the current production schema. Do not apply to the existing database.
-- Current username requirements are 5–24 characters; live moderation and rate limits must be verified separately.
begin;
create table if not exists public.mif_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 username text not null check (username ~ '^[A-Za-z0-9_]{5,24}$'),
 updated_at timestamptz not null default now()
);
create unique index if not exists mif_profiles_username_unique on public.mif_profiles(lower(username));
alter table public.mif_profiles enable row level security;
revoke all on public.mif_profiles from anon, authenticated;
grant select,insert,update on public.mif_profiles to authenticated;
create policy mif_profiles_select_own on public.mif_profiles for select to authenticated using ((select auth.uid())=user_id);
create policy mif_profiles_insert_own on public.mif_profiles for insert to authenticated with check ((select auth.uid())=user_id);
create policy mif_profiles_update_own on public.mif_profiles for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
-- Per-account snapshots, no access from guests and no client-writable game scores.
create table if not exists public.mif_tva_progress (
 user_id uuid primary key references auth.users(id) on delete cascade,
 snapshot jsonb not null default '{}'::jsonb check (jsonb_typeof(snapshot)='object' and octet_length(snapshot::text)<=524288),
 revision bigint not null default 0 check (revision>=0),
 updated_at timestamptz not null default now()
);
alter table public.mif_tva_progress enable row level security;
revoke all on public.mif_tva_progress from anon,authenticated;
grant select,insert,update on public.mif_tva_progress to authenticated;
create policy mif_tva_select_own on public.mif_tva_progress for select to authenticated using ((select auth.uid())=user_id);
create policy mif_tva_insert_own on public.mif_tva_progress for insert to authenticated with check ((select auth.uid())=user_id);
create policy mif_tva_update_own on public.mif_tva_progress for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
commit;
