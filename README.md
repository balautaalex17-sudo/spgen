# Lobby

Home physiotherapy with camera correction, built for PoliHack v.20. The patient follows a plan at home, the camera checks each rep, and the physiotherapist sees every patient's week, chats with them and runs group sessions live.

- `/` landing page
- `/app` the patient app (Overview, Plan, Marketplace, Meet, Help); under 768 px a phone layout
- `/terapeut` the physiotherapist app (Overview, Patients, Calendar, Chat)
- `/exercitiu/<slug>/camera` an exercise with live pose correction (MediaPipe, runs in the browser)
- `/meeting/<room>` group video sessions (LiveKit), with the patients' reps checked live for the physiotherapist
- `/autentificare`, `/inregistrare`, `/parola-uitata` accounts (Supabase Auth, emailed PIN), then `/date-corporale` and `/ce-te-doare`
- `/demo` the motion tracking demo on a camera or a video file

Patients, sessions and reviews shown are sample data and are labelled as such on screen. No payment is taken.

## Run

```
npm install
npm run dev
```

Then open http://localhost:3000. Accounts need `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` (see `.env.example`); video meetings need the three `LIVEKIT_*` values. Without them the apps open with sample data.

Tests: `node --test scripts/*.test.mjs` (motion analysis) and the database check below.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind 4, React Three Fiber, MediaPipe Tasks Vision, Supabase (Postgres, Auth, Storage), LiveKit. Deployed as a Cloudflare Worker through OpenNext (`docs/cloudflare.md`).

Server code is layered in `src/server/<feature>/`: repository (Supabase calls only) → service (rules, validation) → controller (HTTP). `src/app/api/**/route.ts` only re-export controllers.

## Security

- **Row level security on every table.** The server talks to Supabase only with the public key and the user's own session, never a service key, so Postgres decides what each account may read or write. Migrations in `supabase/migrations/`.
- **RLS check:** `supabase/tests/rls-check.mjs` runs every migration in PGlite and tries 64 reads and writes as a visitor, two patients and a physiotherapist (other people's body data, plans, sessions, chat, video clips, role changes). Run it with `PGLITE=<path to @electric-sql/pglite dist/index.js> node supabase/tests/rls-check.mjs`.
- **Proxy** (`src/proxy.ts`): refuses cross-site writes to the API, answers 401 to API calls without a session, sends signed-out visitors of the apps to sign-in, keeps patients and physiotherapists in their own app (role read from the database, not from the token), and hides the `/dev` tools in production.
- **Roles:** physiotherapist accounts are invite-only (`private.trainer_invites`); the role helpers the policies use live in a schema the API does not expose.
- **Headers** (`next.config.ts`): no framing, `nosniff`, strict referrer, HSTS, camera and microphone for this site only.
- **Secrets:** only in `.env.local` (git-ignored) and the hosting provider. LiveKit tokens are signed on the server; the browser never sees the API secret.

## Docs

- `DESIGN.md` the look and where each screen's code lives
- `docs/meeting.md` video meetings and live exercise supervision
- `docs/motion-acuratete.md` how the pose analysis works and its limits
- `docs/cloudflare.md` deployment
- `docs/research/probleme+ex.md` the conditions and exercises the plans are built from
