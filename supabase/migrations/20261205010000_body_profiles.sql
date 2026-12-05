-- Body data a patient enters right after creating the account: sex, age, weight, height.
-- One row per user; the user reads and writes only their own row.
create type public.body_sex as enum ('female', 'male');

create table public.body_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  sex public.body_sex not null,
  age_years smallint not null check (age_years between 10 and 110),
  weight_kg numeric(4, 1) not null check (weight_kg between 20 and 300),
  height_cm numeric(4, 1) not null check (height_cm between 100 and 230),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.body_profiles enable row level security;

create policy "body_profiles: read own" on public.body_profiles
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "body_profiles: insert own" on public.body_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "body_profiles: update own" on public.body_profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.body_profiles from anon;
revoke insert, update on public.body_profiles from authenticated;
grant select on public.body_profiles to authenticated;
grant insert (user_id, sex, age_years, weight_kg, height_cm) on public.body_profiles to authenticated;
-- user_id is listed because an upsert sets every column it sends; the policies keep it equal to auth.uid().
grant update (user_id, sex, age_years, weight_kg, height_cm) on public.body_profiles to authenticated;

create trigger body_profiles_touch_updated_at
  before update on public.body_profiles
  for each row execute function public.touch_updated_at();
