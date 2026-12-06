// Row level security check: runs every migration in supabase/migrations (in order) in PGlite, with stand-ins for
// Supabase's auth and storage schemas, then acts as anon, two patients and a trainer the way PostgREST does
// (role anon/authenticated + the JWT's sub) and checks what each can read and write.
//
// PGlite is not a project dependency. Install it in any scratch folder and point PGLITE at it:
//   npm i @electric-sql/pglite            (in a scratch folder)
//   PGLITE=<folder>/node_modules/@electric-sql/pglite/dist/index.js node supabase/tests/rls-check.mjs
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

if (!process.env.PGLITE) {
  console.error("Set PGLITE to @electric-sql/pglite's dist/index.js (see the comment at the top).");
  process.exit(2);
}
const { PGlite } = await import(pathToFileURL(process.env.PGLITE).href);
const db = new PGlite();
const results = [];
const ok = (name, cond, info = "") => results.push(`${cond ? "PASS" : "FAIL"} ${name}${info ? `  (${info})` : ""}`);

// Supabase stand-ins: roles, auth.uid() from the JWT's sub, and the storage columns the policies touch.
await db.exec(`
  create role anon nologin; create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  -- Supabase's default: every new public table is granted to anon and authenticated; RLS and the migrations narrow it.
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$
    select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
  grant usage on schema storage to anon, authenticated;
  grant select, insert on storage.objects to anon, authenticated;
`);

const dir = new URL("../migrations/", import.meta.url);
for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  try {
    await db.exec(readFileSync(new URL(f, dir), "utf8"));
  } catch (e) {
    console.error(`migration ${f} failed: ${e.message}`);
    process.exit(1);
  }
}

const P1 = "00000000-0000-4000-8000-000000000001";
const P2 = "00000000-0000-4000-8000-000000000002";
const TR = "00000000-0000-4000-8000-0000000000aa";
const X = "00000000-0000-4000-8000-0000000000bb";

/** Sign-up as Supabase Auth does it: a row in auth.users, the trigger makes the profile. */
const signUp = async (id, email, meta) => {
  try {
    await db.query(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3::jsonb)`, [id, email, JSON.stringify(meta)]);
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
};

/** Runs SQL as an account (or anon when uid is null), like PostgREST. Returns { rows } or { error: code }. */
async function as(uid, sql, params = []) {
  try {
    return await db.transaction(async (tx) => {
      await tx.exec(`set local role ${uid ? "authenticated" : "anon"}`);
      await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid ?? ""]);
      return { rows: (await tx.query(sql, params)).rows };
    });
  } catch (e) {
    return { error: e.code ?? e.message };
  }
}
const denied = (r) => Boolean(r.error);
const rows = (r) => r.rows?.length ?? -1;

// --- Every table in public has row level security --------------------------------------------------------------
const tables = (await db.query(`select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r'`)).rows;
// The chat migration (20261205040000) may not be in this checkout yet; its checks run when it is.
const hasChat = tables.some((t) => t.relname === "chat_messages");
ok(`public has the ${hasChat ? 6 : 5} app tables`, tables.length === (hasChat ? 6 : 5), tables.map((t) => t.relname).join(", "));
for (const t of tables) ok(`RLS on public.${t.relname}`, t.relrowsecurity);

// --- Sign-up and trainer invites -------------------------------------------------------------------------------
ok("patient sign-up makes a patient", (await signUp(P1, "p1@spgen.test", { role: "user", full_name: "Ana Pacient" })).ok);
await signUp(P2, "p2@spgen.test", { full_name: "Bogdan" });
ok("trainer sign-up without an invite is refused", /trainer_not_invited/.test((await signUp(X, "intrus@spgen.test", { role: "trainer" })).error ?? ""));
ok("refused sign-up leaves no profile", (await db.query(`select 1 from public.profiles where id = $1`, [X])).rows.length === 0);
await db.query(`insert into private.trainer_invites (email) values ('t@spgen.test')`).catch((e) => ok("invite list exists", false, e.message));
ok("invited trainer sign-up works", (await signUp(TR, "T@spgen.test", { role: "trainer", full_name: "Irina Pavel" })).ok);
const roleOf = async (id) => (await db.query(`select role from public.profiles where id = $1`, [id])).rows[0]?.role;
ok("roles from the trigger", (await roleOf(P1)) === "user" && (await roleOf(P2)) === "user" && (await roleOf(TR)) === "trainer");
ok("patients can't read the invite list", denied(await as(P1, `select * from private.trainer_invites`)));
ok("anon can't read the invite list", denied(await as(null, `select * from private.trainer_invites`)));

// --- anon sees and writes nothing ------------------------------------------------------------------------------
for (const t of tables) ok(`anon can't read public.${t.relname}`, denied(await as(null, `select * from public.${t.relname}`)) || rows(await as(null, `select * from public.${t.relname}`)) === 0);
ok("anon can't insert a profile", denied(await as(null, `insert into public.profiles (id, email) values ($1, 'a@b.c')`, [X])));

// --- profiles --------------------------------------------------------------------------------------------------
ok("patient reads only own profile", rows(await as(P1, `select * from public.profiles`)) === 1);
ok("patient can change own name", !denied(await as(P1, `update public.profiles set full_name = 'Ana P' where id = $1`, [P1])));
ok("patient can't make themself a trainer", denied(await as(P1, `update public.profiles set role = 'trainer' where id = $1`, [P1])));
ok("patient can't rename someone else", rows(await as(P1, `update public.profiles set full_name = 'x' where id = $1 returning id`, [P2])) === 0);
ok("patient can't delete a profile", denied(await as(P1, `delete from public.profiles where id = $1`, [P1])));
ok("patient can't truncate profiles", denied(await as(P1, `truncate public.profiles cascade`)));

// --- body_profiles ---------------------------------------------------------------------------------------------
const body = (uid, owner) => as(uid, `insert into public.body_profiles (user_id, sex, age_years, weight_kg, height_cm) values ($1, 'female', 30, 60, 165)`, [owner]);
ok("patient saves own body data", !denied(await body(P1, P1)));
ok("patient can't save body data for another", denied(await body(P1, P2)));
ok("other patient can't read it", rows(await as(P2, `select * from public.body_profiles`)) === 0);
ok("trainer can't read it", rows(await as(TR, `select * from public.body_profiles`)) === 0);
ok("body limits enforced", denied(await as(P2, `insert into public.body_profiles (user_id, sex, age_years, weight_kg, height_cm) values ($1, 'male', 5, 60, 165)`, [P2])));

// --- subscriptions and live sessions ---------------------------------------------------------------------------
ok("patient picks own plan", !denied(await as(P1, `insert into public.subscriptions (user_id, plan) values ($1, 'pro')`, [P1])));
ok("patient can't pick a plan for another", denied(await as(P1, `insert into public.subscriptions (user_id, plan) values ($1, 'pro')`, [P2])));
ok("other patient can't read the plan", rows(await as(P2, `select * from public.subscriptions`)) === 0);
ok("patient requests a session", !denied(await as(P1, `insert into public.live_sessions (user_id, starts_at) values ($1, now() + interval '1 day')`, [P1])));
ok("patient can't set a session confirmed", denied(await as(P1, `insert into public.live_sessions (user_id, starts_at, status) values ($1, now() + interval '2 day', 'confirmed')`, [P1])));
ok("patient can't set the price", denied(await as(P1, `insert into public.live_sessions (user_id, starts_at, price_ron) values ($1, now() + interval '3 day', 0)`, [P1])));
ok("patient can't confirm own session", denied(await as(P1, `update public.live_sessions set status = 'confirmed' where user_id = $1`, [P1])));
ok("patient cancels own session", rows(await as(P1, `update public.live_sessions set status = 'canceled' where user_id = $1 returning id`, [P1])) === 1);
ok("other patient can't read sessions", rows(await as(P2, `select * from public.live_sessions`)) === 0);

// --- group seats -----------------------------------------------------------------------------------------------
ok("patient books a seat", !denied(await as(P1, `insert into public.group_seats (session_id, user_id) values ('l2', $1)`, [P1])));
ok("patient can't book for another", denied(await as(P1, `insert into public.group_seats (session_id, user_id) values ('l2', $1)`, [P2])));
ok("trainer can't book", denied(await as(TR, `insert into public.group_seats (session_id, user_id) values ('l2', $1)`, [TR])));
ok("other patient can't see the seat", rows(await as(P2, `select * from public.group_seats`)) === 0);
ok("counts show the seat, no names", (await as(P2, `select * from public.group_seat_counts()`)).rows?.[0]?.taken === 1);
ok("patients get no booker names", rows(await as(P2, `select * from public.group_seat_people()`)) === 0);
ok("trainer sees who booked", (await as(TR, `select * from public.group_seat_people()`)).rows?.[0]?.full_name === "Ana P");
ok("anon can't call seat counts", denied(await as(null, `select * from public.group_seat_counts()`)));

ok("role helpers not callable by anon", denied(await as(null, `select private.is_trainer()`)));

// --- chat and clip storage (when the chat migration is there) ---------------------------------------------------
if (hasChat) {
const msg = (uid, patient, sender, text) => as(uid, `insert into public.chat_messages (id, patient_id, sender_id, body) values (gen_random_uuid(), $1, $2, $3)`, [patient, sender, text]);
ok("patient writes in own thread", !denied(await msg(P1, P1, P1, "Mă doare genunchiul")));
ok("patient can't write in another thread", denied(await msg(P1, P2, P1, "x")));
ok("patient can't write as the trainer", denied(await msg(P1, P1, TR, "x")));
ok("trainer answers a patient", !denied(await msg(TR, P1, TR, "Fă podul fesier")));
ok("trainer can't open a thread for a trainer", denied(await msg(TR, TR, TR, "x")));
ok("other patient can't read the thread", rows(await as(P2, `select * from public.chat_messages`)) === 0 && rows(await as(P2, `select * from public.chat_feed()`)) === 0);
ok("trainer reads the thread", rows(await as(TR, `select * from public.chat_feed()`)) === 2);
ok("patient can't delete messages", denied(await as(P1, `delete from public.chat_messages`)));
ok("old public role helpers are gone", denied(await as(P1, `select public.chat_is_patient($1)`, [P2])));

const upload = (uid, path) => as(uid, `insert into storage.objects (bucket_id, name, owner) values ('chat-videos', $1, $2)`, [path, uid]);
ok("patient uploads into own folder", !denied(await upload(P1, `${P1}/m1.mp4`)));
ok("patient can't upload into another folder", denied(await upload(P1, `${P2}/m1.mp4`)));
ok("trainer can't upload clips", denied(await upload(TR, `${TR}/m1.mp4`)));
ok("other patient can't see the clip", rows(await as(P2, `select * from storage.objects`)) === 0);
ok("trainer sees the clip", rows(await as(TR, `select * from storage.objects`)) === 1);
}

for (const r of results) console.log(r);
const failed = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
