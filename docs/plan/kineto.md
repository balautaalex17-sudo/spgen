# Kineto account: plan (2026-12-05, waiting for Alex's OK)

From Alex's brief: overview of every linked patient, a patients page with a therapist PIN, a calendar of group sessions with "send link", a meet page that invites the booked patients, a chat that answers the patient's Help tab, and sign-up with nume + prenume + email + parola.

## What exists today

- Sign-up already offers "pacient / kinetoterapeut" (`role = trainer`), and a trainer lands on `/terapeut`. It has one "Nume" field (`profiles.full_name`).
- `/terapeut` is the one-to-one copy of one patient's dashboard (warm grey + yellow, sample data). `/terapeut/live` and `/terapeut/analize` are the orange, unfinished screens in the old sidebar shell.
- Nothing links a patient to a therapist. Every database rule is "read your own row", so a therapist can't read any patient yet.
- Sessions: the patient's Meet tab shows sample group sessions (`LIVE_SESSIONS`); the real `live_sessions` table (teammate 21vldd, behind `/programari`) holds one-to-one requests with no therapist.
- Help chat is sample plus videos kept in the patient's browser. No exercise results are stored anywhere. The app sends no email of its own (Gmail SMTP is wired only to Supabase's sign-up and reset PINs).
- The meeting is ready: fixed room `rehab-test-01`, trainer role in the token, exercise supervision for trainers.

## Decisions (my defaults, change any)

1. **Screens.** `/terapeut` becomes the kineto app: the patient app's top bar, palette and type (near-white page, white bubbles, one yellow, Instrument Sans), tabs Overview, Pacienți, Calendar, Meet, with Chat as the pill on the right where the patient has Help. The current one-patient dashboard moves unchanged to `/terapeut/pacient/[id]` and opens when you click a patient. The orange `/terapeut/live`, `/terapeut/analize` and their sidebar shell come off the navigation now and get deleted once the new screens are in (your OK).
2. **Linking.** Each therapist gets a 6-digit PIN, shown on Pacienți with a copy button. The patient types it on their Meet tab the first time they want live sessions ("Codul kinetoterapeutului tău"); that is the moment they are linked. One therapist per patient; typing another PIN moves them.
3. **Sessions.** The therapist's calendar is the source. The therapist creates group sessions (day, hour, title, zone, 8 seats); the patient's Meet tab lists their therapist's sessions instead of the sample ones; booking a seat writes a `live_sessions` row with the session's id (so `/programari` and the monthly limit keep working; I tell 21vldd).
4. **Names.** Sign-up gets two fields, Prenume and Nume, for both account types. Stored as `first_name`, `last_name`; `full_name` stays "Prenume Nume" so current code keeps working. Age comes from the body data the patient already enters (`age_years`).
5. **Progress.** Real now: name, age, diagnosis (Pro text), plan, sessions done and booked, last message. Progress numbers (repetitions, correct share, trend) are sample and labelled, until phase 5 stores the camera page's results.
6. **Email.** "Trimite linkul participanților" on the next session sends the fixed meeting link with day and hour to every booked patient, from the same Gmail account over SMTP from the server. You put `SMTP_USER` / `SMTP_PASS` (the Gmail app password) in `.env.local` yourself. SMTP from a Cloudflare Worker has to be proven on deploy; if it fails, the fallback is a "mailto" with every address in BCC (not automatic).
7. **Meet invite.** "Pornește ședința" marks the session as started and opens the meeting as trainer. Every booked patient's app checks every 5 seconds; when their session starts, a card appears on their Meet tab ("Irina a pornit ședința · Intră acum") leading to the existing camera check and `/meeting/rehab-test-01?join=1`. Same room for every session.
8. **Chat.** A real `messages` table. The patient's Help tab keeps its approved layout; only its data changes (send and read real messages when linked, sample otherwise). The therapist's Chat: patient list on the left with unread marks, the thread in the middle in the Help tab's bubbles, the patient's card on the right. Refresh every 4 seconds. Videos stay in the patient's browser for now (on screen, as today).
9. **Who sees what.** Kineto APIs answer only trainers (403 otherwise) and only about their linked patients (database rules too). Signed out, `/terapeut` shows sample data labelled "date demonstrative" for the pitch; a signed-in patient is sent to `/app`.

## Screens

| Tab | Shows | Real / sample |
| --- | --- | --- |
| Overview | One row per linked patient: name, age, diagnosis, plan, progress line, next session, unread messages; today's sessions on the side | Real except progress (sample) |
| Pacienți | Nume, Prenume, vârstă, diagnostic, linked since; your PIN with copy; click opens the patient | Real |
| Calendar | Month calendar with session hours (Plan tab's calendar look); create or edit a session; the next one carries "Trimite linkul participanților" and shows when it was sent | Real |
| Meet | Today's sessions with their booked patients; "Pornește ședința" then "Intră în ședință"; who has joined | Real |
| Chat (pill) | Inbox + thread + patient card | Real |

## Scale

- 5 new screens, 1 moved unchanged, 1 sign-up form change, 2 patient-side changes (Meet: PIN, real sessions, invite card; Help: real messages).
- 1 migration: `profiles.pin`, `first_name`, `last_name`; `care_links`; `group_sessions`; `live_sessions.group_session_id`; `messages`; rules for trainers; a PIN lookup that reveals only the therapist's name.
- About 9 endpoints: patients, link by PIN, sessions (list, create, edit), send link, start, invite check, messages (list, send).

## Order

0. **Design gate.** Calendar, Meet and Chat have twins in the patient app (Plan, Meet, Help), so they get mocks straight away. Overview and Pacienți have none: first a few real clinician-dashboard screens as references, you pick, then mocks. All mocks whole-screen at 1528 x 716, numbered from 1501, sent as images. Nothing is built before your pick.
1. **Backend.** Migration on the shared Supabase project (needs your OK, teammates use it), rules, endpoints, a seeded test therapist and two test patients.
2. **Kineto screens** in new files under `src/app/terapeut/_kineto/`, the route switch, the old screens unlinked.
3. **Patient side:** Meet tab PIN + real sessions + invite card; Help on real messages; Prenume/Nume at sign-up.
4. **Email** send link, checked on the deployed Worker.
5. **Optional:** store each camera set's result so Overview progress becomes real.
6. **Check end to end** with two browsers (therapist on `localhost`, patient on `p1.localhost`): sign up both, link by PIN, create a session, book, send link, start, patient sees the invite and joins, chat both ways. Deploy only with your OK.

## Working around other sessions

Another session changed `top-bar.tsx`, `overview.tsx`, `meet-list.tsx` and `meeting-room.tsx` in the last 30 minutes. Kineto goes in new files and routes; the shared top bar gets one small "tabs" option, and the patient's Meet/Help get small hunks, done when that session is idle.
