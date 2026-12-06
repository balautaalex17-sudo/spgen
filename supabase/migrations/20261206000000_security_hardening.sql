-- Security hardening (2026-12-06). Run after every earlier migration (group_seats and chat_messages included).
-- Checked with supabase/tests/rls-check.mjs (PGlite, every table as anon, two patients and a trainer).
--
-- 1. Trainer (kineto) accounts are invite-only. Sign-up metadata is written by the browser, so before this anyone
--    could create a trainer account and read every patient's chat and clips. Now a sign-up asking for the trainer
--    role fails unless its email is in private.trainer_invites. Add one with:
--      insert into private.trainer_invites (email) values ('name@clinic.ro');
-- 2. The role helpers the policies use move from public (callable by anyone signed in through the API, e.g. to
--    probe any user id's role) to the private schema, which the Data API does not expose.
-- 3. Grants: no table privileges for anon, and no TRUNCATE / REFERENCES / TRIGGER (row level security does not
--    cover TRUNCATE) or unused DELETE for signed-in users.

create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

-- 1. Trainer invites --------------------------------------------------------------------------------------------
create table if not exists private.trainer_invites (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
revoke all on private.trainer_invites from public, anon, authenticated;

-- Trainers who already exist keep their accounts.
insert into private.trainer_invites (email)
select lower(email) from public.profiles where role = 'trainer'
on conflict (email) do nothing;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  wants_trainer boolean := new.raw_user_meta_data ->> 'role' = 'trainer';
begin
  if wants_trainer and not exists (select 1 from private.trainer_invites i where i.email = lower(new.email)) then
    raise exception 'trainer_not_invited' using errcode = '42501';
  end if;
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when wants_trainer then 'trainer'::public.account_role else 'user'::public.account_role end
  );
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- 2. Role helpers in the private schema ------------------------------------------------------------------------
create or replace function private.is_trainer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'trainer');
$$;

create or replace function private.is_patient(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = uid and role = 'user');
$$;

revoke execute on function private.is_trainer() from public, anon;
revoke execute on function private.is_patient(uuid) from public, anon;
-- Policies run as the caller, so the caller needs EXECUTE; the schema stays off the Data API.
grant execute on function private.is_trainer() to authenticated;
grant execute on function private.is_patient(uuid) to authenticated;

-- 3. Grants ----------------------------------------------------------------------------------------------------
revoke all on public.profiles, public.body_profiles, public.subscriptions, public.live_sessions, public.group_seats from anon;
revoke insert, delete, truncate, references, trigger on public.profiles from authenticated;
revoke delete, truncate, references, trigger on public.body_profiles, public.subscriptions, public.live_sessions from authenticated;
revoke truncate, references, trigger on public.group_seats from authenticated;

-- 4. Chat (migration 20261205040000), when it is there. This file is idempotent: if the chat migration runs after
-- it, run this one again so the chat policies use the private helpers.
do $chat$
begin
  if to_regclass('public.chat_messages') is null then
    return;
  end if;

  drop policy if exists "chat_messages: read" on public.chat_messages;
  create policy "chat_messages: read" on public.chat_messages
    for select to authenticated using (patient_id = (select auth.uid()) or (select private.is_trainer()));

  drop policy if exists "chat_messages: write" on public.chat_messages;
  create policy "chat_messages: write" on public.chat_messages
    for insert to authenticated with check (
      sender_id = (select auth.uid())
      and (
        (patient_id = (select auth.uid()) and private.is_patient(patient_id))
        or ((select private.is_trainer()) and private.is_patient(patient_id))
      )
    );

  drop policy if exists "chat-videos: patient uploads own" on storage.objects;
  create policy "chat-videos: patient uploads own" on storage.objects
    for insert to authenticated with check (
      bucket_id = 'chat-videos'
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and private.is_patient((select auth.uid()))
    );

  drop policy if exists "chat-videos: read" on storage.objects;
  create policy "chat-videos: read" on storage.objects
    for select to authenticated using (
      bucket_id = 'chat-videos'
      and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_trainer()))
    );

  drop function if exists public.chat_is_trainer();
  drop function if exists public.chat_is_patient(uuid);

  revoke all on public.chat_messages from anon;
  revoke delete, truncate, references, trigger on public.chat_messages from authenticated;
  -- An index for the sender foreign key (deleting a profile cascades through it).
  create index if not exists chat_messages_sender on public.chat_messages (sender_id);
end
$chat$;
