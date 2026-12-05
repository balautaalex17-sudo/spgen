@AGENTS.md

# spgen

Next.js 16 (App Router, `src/`, TypeScript, Tailwind 4, ESLint). Repo: github.com/balautaalex17-sudo/spgen, branch `main`.

- Run npm scripts from PowerShell (`npm run dev`, `npm run build`, `npm run lint`), not the Bash tool.
- Read the version-matched Next.js docs in `node_modules/next/dist/docs/` before writing Next.js code.
- On the macOS checkout, Node comes from Homebrew (`/opt/homebrew/bin`), not on the Bash tool's PATH: prefix commands with `export PATH=/opt/homebrew/bin:$PATH`. Dev server: `.claude/launch.json` (`spgen-dev`, port 3000).

## Auth backend (Supabase, project `spgen`, ref `cwsmeufjydowrzujjeaq`, eu-central-1)
- Layers in `src/server/`: `*.repository.ts` (Supabase calls only) → `auth.service.ts` (validation, rules, error → Romanian message) → `auth.controller.ts` (HTTP). `src/app/api/auth/**/route.ts` only re-export controller methods.
- Endpoints: `register`, `confirm`, `resend`, `login`, `logout`, `me` (GET), `password/forgot`, `password/verify`, `password/reset`. Errors are `{ error: { code, message } }`; the browser client is `src/lib/auth-api.ts`.
- Roles: `public.profiles.role` = `user` (patient → `/app`) or `trainer` (→ `/terapeut`), filled by the `on_auth_user_created` trigger from sign-up metadata (`HOME_BY_ROLE` in `auth.service.ts`). Users can update only `full_name`. SQL in `supabase/migrations/`.
- PINs are Supabase email OTPs: the "Confirm sign up" and "Reset password" templates contain `{{ .Token }}` (Romanian text). Templates are editable only with custom SMTP on; the project sends through Gmail SMTP (`smtp.gmail.com:465`, app password), set by the owner in the dashboard. Sign-up returning `email_send_failed` = SMTP refused: read the Supabase auth logs (535 = Username must be the full Gmail address, password its app password). No password rules of our own; Supabase still requires 6 characters.
- Reset: `password/verify` sets the httpOnly `lobby_pw_reset` cookie (15 min); `password/reset` refuses without it.
- `src/proxy.ts` only refreshes the session cookie; pages are not guarded. Env: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`.env.example`). The live room still keys off `NEXT_PUBLIC_SUPABASE_ANON_KEY`, left unset so it stays local.
- Testing PINs without email: seed a user in `auth.users` with `confirmation_token` (or `recovery_token` + `recovery_sent_at`) = `encode(digest(email || '123456','sha224'),'hex')`; then `123456` verifies. Supabase rejects `example.com` at sign-up.
- Pages: `/autentificare`, `/inregistrare`, `/parola-uitata` in `src/app/(auth)/`; `AccountMenu` in both shells.
- Body data (patients only): `public.body_profiles` (sex, age_years, weight_kg, height_cm), layers in `src/server/body/`, API `GET`/`PUT /api/profile/body` (403 `patients_only` for trainers), page `/date-corporale`. `Account.needsBodyProfile` sends patients without a row there instead of `/app` after confirm/login; limits live in `body.types.ts` and the table's CHECKs, keep them equal.

## Lobby app (branch `feat/lobby-app`, worktree `projects/spgen-lobby`)

### Working here
- The main checkout `projects/spgen` may be in use by another session on another branch: work on Lobby in this worktree, never switch branches there. Other sessions often edit `overview.tsx`, `frame.tsx` and `today/*` at the same time: use small Edit hunks, never rewrite those files.
- Dev server on port 3217 (`npm run dev -- --port 3217`).
- Before every push: `git fetch`, then `git merge origin/main` (teammate 21vldd adds files to `main` through GitHub's web upload). Build the exact commit in a fresh detached worktree (`git worktree add --detach ../spgen-build <sha>`, `npm ci`, `npx next build`), because a peer mid-refactor can pass tsc and still fail the build. Serve tunnels from that worktree (`next start --port 3300`), never from this dev server, and remove it afterwards (a running `next start` locks its `node_modules`). Auth routes need Supabase keys in `.env.local`; without them `/app` and `/terapeut` still work, login doesn't.
- Cache Components is on: dynamic routes need `generateStaticParams` and their params awaited inside `<Suspense>`; no `useSearchParams`; server components can't call `new Date()` while prerendering (pass fixed dates, as `synthRecording` does). Library code can read the clock too: shadcn Calendar needs a fixed `today` prop. date-fns' ro locale prints November as "noi": use the month list in `widgets.tsx`.
- Everything shown (patients, sessions, reviews) is sample data and is labelled on screen; products and prices are Decathlon pages read on 2026-12-04.
- `DESIGN.md` says which look each screen uses and where its code is; `docs/design-taste.md` holds Alex's picks and rejections as rules (read it before UI work and add a log line after each pick or rejection).
- Old boards, prototypes and plan docs (everything before the 2026-12-05 cleanup) are in `Documents\Bussines\projects\spgen-archive` (`reviews/`, `plan/`); git history has the deleted code (checkpoint 3a81b48).

### Screens
- `/app` is the patient app, a 1920 x 900 stage (`PW`, `PH` in `frame.tsx`) scaled by innerWidth/1920, so at Alex's 125% Windows scaling a 15 px label shows at 15 device px and the page fits his 716 px window. The open tab is the URL hash (`useView` in `frame.tsx`). Check captures at viewport 1528 x 716, deviceScaleFactor 1.25.
- Overview, Plan, Marketplace and Help are copies of Alex's pictures (`docs/refs/<tab>.webp`), in `_overview/today/` (`today.tsx`, `plan-week.tsx`, `market.tsx`, `help-chat.tsx`), switched in `overview.tsx` by `today` / `planCopy` / `marketCopy` / `helpCopy`. Each keeps its picture's own colours (local constants; Overview's are `T`/`SH` in `today/tokens.ts`). Checks live in `work/overview-copy/`, `work/marketplace-copy/`, `work/help-copy/` (`cap.mjs`, `interact.mjs`; install Playwright next to them, Edge channel). Critics misread font sizes at 1.25x: those sizes are set in CSS and render 1:1.
- Top bar (`today/top-bar.tsx`, every tab): Overview, Plan, Marketplace, Meet at centres 566 / 745 / 938 / 1135; Help apart on the right as a pill (x 1355); a hairline at x 1535, then the account.
- Plan: calendar cells are buttons that retarget the top-right card and its camera link. Marketplace: items in `ITEMS`, owned items (`OWNED_SAMPLE`) get "Ai deja"; product cutouts in `public/products/<key>.png` from `work/marketplace-copy/cutouts.py`. Help: the thread before "Azi" is sample; a video picked with "Video" is saved by `tabs/help-store.ts` (IndexedDB `lobby-help`) and never reaches the physio in this demo (it says so on screen).
- Meet still uses the old grey frame (`overview.tsx` with `tabs/meet.tsx`, `frame.tsx` pieces, `bubble.tsx`, `widgets.tsx`, `progress.tsx`) under the new top bar. It uses shadcn Calendar.
- Prevention is hidden "for now" (Alex, 2026-12-05): `tabs/prevention.tsx` (+ `tabs/plan-cards.tsx`) is kept; to bring it back, restore it in `VIEWS` (frame.tsx), `TABS` (top-bar) and `tabs/index.tsx`.
- `/terapeut` is the one-to-one copy of `docs/plan/inspo/goal-patient-dashboard.png` (`overview.tsx`, `who` not `"pacient"`): a 1536 x 921 stage fitted to the window width, every box with a `data-ref`. Don't restyle it. Copy tools in `work/goal/` (`measure.mjs`, `compare.py`, `interact.mjs`, `critic-brief.md`). The other therapist screens sit in the `(sidebar)` route group with the old shell.
- `/exercitiu/<slug>` and `/exercitiu/<slug>/camera` (live pose correction) and `/live` are still the older shell (`components/shell/patient-shell.tsx`, nav back to `/app`); the new screens link to them.
- Picked components in use: font Instrument Sans (`layout.tsx`, weights 400-700), NumberFlow on numbers.
- `next/link` with `href="#plan"` fires no `hashchange`: use `AppLink` from `frame.tsx` (plain `<a>` for hashes). In Playwright, `goto` to a URL that differs only by hash does not switch tabs either: load `about:blank` first.

### Body and pose
- Patient body = the Blender turntable (`today/body.tsx`, frames in `public/renders/body-turn/`, data in `today/turntable-data.ts`): rendered by `blender/overview-turntable/turntable_hd.py` (reads the .blend, never saves it), turned into frames and the data file by `work/layout-refs/turntable_frames.py` (uv with pillow + numpy). One body per screen. The detailed body is built by `blender/body-hd/build.py` (headless, `--factory-startup`; inputs and the .blend live in scratch, not the repo); Blender's glTF importer can't read our meshopt GLB, decode it first with `work/layout-refs/strip-meshopt.mjs`.
- 3D model `public/models/anatomy-male.glb` (meshopt, used by `/terapeut` and Prevention): the group `skin` holds a mesh also named `skin` (loader renames it `skin_1`), so take the mesh from the group's children, never `nodes.skin`. 3D markers are plain DOM buttons moved from `useFrame` projections (`muscle-figure-scene.tsx`), not drei `Html`. Canvases inside a CSS-scaled stage need `resize={{ offsetSize: true }}`.
- Bone close-ups per zone (`public/renders/<zone>-bones.png`) come from `/dev/render-knee`: `work/goal/render-bones.mjs` then `crop_bones.py`.
- Pose: MediaPipe tasks-vision 1.3.0 (wasm from jsDelivr, `pose_landmarker_lite` from storage.googleapis.com). `/dev/pose-check` renders the 3D body and runs the real model on it (all 13 points found): use it after any change to `src/lib/pose`. `work/check-rules.ts` (`npx -y tsx work/check-rules.ts`) checks every exercise rule against the synthetic motions. Camera tests: Edge flags `--use-fake-ui-for-media-stream` together with `--use-fake-device-for-media-stream` (the first alone opens the real webcam).

## Keeping this file current
At the end of every task, add project-specific lessons here (commands, gotchas, decisions); correct or delete anything that turned out wrong. Keep it short: when a version is replaced, replace its notes instead of adding beside them.
