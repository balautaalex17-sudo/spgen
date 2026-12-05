-- Seats patients book in the physio's group live sessions: the patient app's Meet tab (/app#meet) and the kineto
-- Calendar (/terapeut#calendar) read the same rows, so a seat a patient books shows up for the physio.
-- The sessions themselves are the schedule in src/lib/data/groups.ts (ids like 'l3'); only the seats live here.
-- The server (src/server/groups/) checks that the session exists, is ahead, has a free seat and fits the month.
create table public.group_seats (
  session_id text not null check (char_length(session_id) between 1 and 40),
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (session_id, user_id)
);

create index group_seats_user on public.group_seats (user_id);

alter table public.group_seats enable row level security;

-- Patients see, book and give up only their own seats. Trainer accounts cannot book.
create policy "group_seats: read own" on public.group_seats
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "group_seats: book own" on public.group_seats
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'user')
  );
create policy "group_seats: cancel own" on public.group_seats
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.group_seats from anon, authenticated;
grant select, delete on public.group_seats to authenticated;
grant insert (session_id, user_id) on public.group_seats to authenticated;

-- How many seats each session has, for anyone signed in. Row level security hides other people's rows, so the
-- count goes through this function; it returns no names.
create or replace function public.group_seat_counts()
returns table (session_id text, taken integer)
language sql
stable
security definer
set search_path = ''
as $$
  select s.session_id, count(*)::integer from public.group_seats s group by s.session_id;
$$;

-- Who booked, with their names, newest first: for trainer accounts only (anyone else gets no rows).
create or replace function public.group_seat_people()
returns table (session_id text, full_name text, booked_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select s.session_id, coalesce(nullif(p.full_name, ''), split_part(p.email, '@', 1)), s.created_at
  from public.group_seats s
  join public.profiles p on p.id = s.user_id
  where exists (select 1 from public.profiles me where me.id = (select auth.uid()) and me.role = 'trainer')
  order by s.created_at desc;
$$;

revoke execute on function public.group_seat_counts() from public, anon;
revoke execute on function public.group_seat_people() from public, anon;
grant execute on function public.group_seat_counts() to authenticated;
grant execute on function public.group_seat_people() to authenticated;
