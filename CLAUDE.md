@AGENTS.md

# spgen

Next.js 16 (App Router, `src/`, TypeScript, Tailwind 4, ESLint). Repo: github.com/balautaalex17-sudo/spgen, branch `main`.

- Run npm scripts from PowerShell (`npm run dev`, `npm run build`, `npm run lint`), not the Bash tool.
- Read the version-matched Next.js docs in `node_modules/next/dist/docs/` before writing Next.js code.
- On the macOS checkout, Node comes from Homebrew (`/opt/homebrew/bin`), not on the Bash tool's PATH: prefix commands with `export PATH=/opt/homebrew/bin:$PATH`. Dev server: `.claude/launch.json` (`spgen-dev`, port 3000).

## Auth backend (Supabase, project `spgen`, ref `cwsmeufjydowrzujjeaq`, eu-central-1)
- Layers in `src/server/`: `*.repository.ts` (Supabase calls only) → `auth.service.ts` (validation, rules, error → Romanian message) → `auth.controller.ts` (HTTP). `src/app/api/auth/**/route.ts` only re-export controller methods.
- Endpoints: `register`, `confirm`, `resend`, `login`, `logout`, `me` (GET), `password/forgot`, `password/verify`, `password/reset`. Errors are `{ error: { code, message } }`; the browser client is `src/lib/auth-api.ts`.
- Roles: `public.profiles.role` = `user` (patient → `/program`) or `trainer` (→ `/terapeut`), filled by the `on_auth_user_created` trigger from sign-up metadata. Users can update only `full_name`. SQL in `supabase/migrations/`.
- PINs are Supabase email OTPs: the "Confirm sign up" and "Reset password" templates contain `{{ .Token }}` (set 2026-12-05, Romanian text). Supabase only lets you edit templates once custom SMTP is on; the project sends through Gmail SMTP (`smtp.gmail.com:465`, app password), set by the owner in the dashboard. Sign-up returning `email_send_failed` = SMTP refused: read the Supabase auth logs (535 = Username must be the full Gmail address, password its app password). No password rules of our own; Supabase still requires 6 characters.
- Reset: `password/verify` sets the httpOnly `lobby_pw_reset` cookie (15 min); `password/reset` refuses without it.
- `src/proxy.ts` only refreshes the session cookie; pages are not guarded. Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`.env.example`). The live room still keys off `NEXT_PUBLIC_SUPABASE_ANON_KEY`, left unset so it stays local.
- Testing PINs without email: seed a user in `auth.users` with `confirmation_token` (or `recovery_token` + `recovery_sent_at`) = `encode(digest(email || '123456','sha224'),'hex')`; then `123456` verifies. Supabase rejects `example.com` at sign-up.
- Pages: `/autentificare`, `/inregistrare`, `/parola-uitata` in `src/app/(auth)/`; `AccountMenu` in both shells.
- Body data (patients only): `public.body_profiles` (sex, age_years, weight_kg, height_cm; migration `20261205010000_body_profiles.sql`), layers in `src/server/body/`, API `GET`/`PUT /api/profile/body` (403 `patients_only` for trainers), page `/date-corporale`. `Account.needsBodyProfile` sends patients without a row there instead of `/program` after confirm/login; limits live in `body.types.ts` and the table's CHECKs, keep them equal.
- Plans (migration `20261205020000_plans_and_sessions.sql`): `subscriptions` (one row per patient, `basic`/`pro`, `active`/`canceled`, Pro diagnosis text + matched key) and `live_sessions` (Pro, 69 lei each, patients may only request or cancel). Layers in `src/server/plans/`; API `/api/plan` (GET/PUT), `/api/plan/cancel`, `/api/plan/diagnosis`, `/api/sessions` (GET/POST), `/api/sessions/cancel`. Prices and texts in `src/lib/plans.ts` (Basic free, Pro 59 lei/lună); no payment is taken yet and the screens say so.
- Sign-up order: account → `/date-corporale` → `/alege-plan` → `/start` (`Account.redirectTo` picks the first missing step). Client plan state: `src/lib/use-plan.ts`; `PlanSync` in the patient shell forces zone mode without Pro. Pro-only: diagnosis tab on `/start` (free text matched by `src/lib/data/diagnosis-match.ts`), camera (`TrackingWindow` popup on the exercise page, `ProOnly` on `/camera`), `/programari`. `/profil` changes or cancels the plan.
- Basic = 6 exercises per zone (`PREVENTION_PROGRAM`), Pro = 8 per diagnosis (`DIAGNOSES[].program`). 27 exercises, each with its own synthetic motion and analyzer; `work/check-rules.ts` takes several rules per exercise and still reports 2 `footDown` problems on the old balance holds.
- API controllers catch errors through `errorResponse`, which calls `unstable_rethrow` first: without it the build's prerender of GET handlers turned the `cookies()` signal into a logged 500.

## Lobby app (branch `feat/lobby-app`, worktree `projects/spgen-lobby`)
- The main checkout `projects/spgen` may be in use by another session on another branch: work on Lobby in this worktree, never switch branches there.
- Plan and decisions: `docs/plan/lobby-implementation-plan.md`; shared APIs and rules for screen builders: `docs/plan/build-notes.md`; the three inspiration images: `docs/plan/inspo/`.
- Dev server on port 3217 (`npm run dev -- --port 3217`).
- Cache Components is on: dynamic routes need `generateStaticParams` and their params awaited inside `<Suspense>`; no `useSearchParams`; server components can't call `new Date()` while prerendering (pass fixed dates, as `synthRecording` does).
- 3D model `public/models/anatomy-male.glb` (meshopt): the group `skin` holds a mesh also named `skin` (loader renames it `skin_1`), so take the mesh from the group's children, never `nodes.skin`.
- Pose: MediaPipe tasks-vision 1.3.0 (wasm from jsDelivr, `pose_landmarker_lite` from storage.googleapis.com). `/dev/pose-check` renders the 3D body and runs the real model on it (all 13 points found): use it to check detection after any change to `src/lib/pose`. `work/check-rules.ts` (`npx -y tsx work/check-rules.ts`) checks every exercise rule against the synthetic motions.
- Everything shown (patients, sessions, reviews) is sample data and is labelled on screen; products and prices are Decathlon pages read on 2026-12-04.
- `/terapeut` is the one-to-one copy of `docs/plan/inspo/goal-patient-dashboard.png` (code in `src/app/terapeut/_overview/`): a fixed 1536x921 stage scaled to the window, every box absolutely placed with a `data-ref`. The other therapist screens sit in the `(sidebar)` route group with the old shell. Copy tools in `work/goal/`: `measure.mjs` (capture + boxes), `compare.py` (box diff and side-by-side vs `ref-1536.png`), `interact.mjs` (click checks), `critic-brief.md`. Playwright and Pillow live outside the repo (scratchpad), so reinstall them before reuse. Alex stopped the loop at round 3 (2026-12-05).
- 3D markers: plain DOM buttons moved from `useFrame` projections (`muscle-figure-scene.tsx`), not drei `Html`, whose per-marker React roots logged "synchronously unmount a root" errors. Canvases inside a CSS-scaled stage need `resize={{ offsetSize: true }}`.
- Bone close-ups per zone (`public/renders/<zone>-bones.png`) come from `/dev/render-knee`: `work/goal/render-bones.mjs` then `crop_bones.py`.

## Keeping this file current
At the end of every task, add project-specific lessons here (commands, gotchas, decisions); correct or delete anything that turned out wrong. Keep it short.
