-- The plan a patient picks after entering body data, and the live sessions a Pro patient books.
-- No payments yet: prices are shown and stored with each booking, nothing is charged.
create type public.plan_kind as enum ('basic', 'pro');
create type public.plan_status as enum ('active', 'canceled');

-- One row per patient. Canceling keeps the row (status 'canceled') so the history is not lost.
create table public.subscriptions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  plan public.plan_kind not null,
  status public.plan_status not null default 'active',
  started_at timestamptz not null default now(),
  canceled_at timestamptz,
  -- Pro: the diagnosis as the doctor wrote it, and the catalog diagnosis it was matched to.
  diagnosis_text text check (char_length(diagnosis_text) <= 1000),
  diagnosis_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

create policy "subscriptions: read own" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "subscriptions: insert own" on public.subscriptions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "subscriptions: update own" on public.subscriptions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.subscriptions from anon;
revoke insert, update on public.subscriptions from authenticated;
grant select on public.subscriptions to authenticated;
grant insert (user_id, plan, status, started_at, canceled_at, diagnosis_text, diagnosis_key) on public.subscriptions to authenticated;
grant update (user_id, plan, status, started_at, canceled_at, diagnosis_text, diagnosis_key) on public.subscriptions to authenticated;

create trigger subscriptions_touch_updated_at
  before update on public.subscriptions
  for each row execute function public.touch_updated_at();

-- Online sessions with a physiotherapist, one hour each, paid per session.
create type public.session_status as enum ('requested', 'confirmed', 'canceled');

create table public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  starts_at timestamptz not null,
  status public.session_status not null default 'requested',
  -- Set by the default, not by the patient.
  price_ron integer not null default 69 check (price_ron >= 0),
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index live_sessions_user_starts on public.live_sessions (user_id, starts_at);
-- A patient cannot hold two sessions at the same hour.
create unique index live_sessions_one_per_slot on public.live_sessions (user_id, starts_at) where status <> 'canceled';

alter table public.live_sessions enable row level security;

create policy "live_sessions: read own" on public.live_sessions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "live_sessions: request own" on public.live_sessions
  for insert to authenticated with check ((select auth.uid()) = user_id and status = 'requested');
-- Patients may only cancel; confirming is for the therapist side.
create policy "live_sessions: cancel own" on public.live_sessions
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and status = 'canceled');

revoke all on public.live_sessions from anon;
revoke insert, update on public.live_sessions from authenticated;
grant select on public.live_sessions to authenticated;
grant insert (user_id, starts_at, note) on public.live_sessions to authenticated;
grant update (status) on public.live_sessions to authenticated;

create trigger live_sessions_touch_updated_at
  before update on public.live_sessions
  for each row execute function public.touch_updated_at();
