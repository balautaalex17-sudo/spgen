@AGENTS.md

# spgen

Next.js 16 (App Router, `src/`, TypeScript, Tailwind 4, ESLint). Repo: github.com/balautaalex17-sudo/spgen, branch `main`.

- Run npm scripts from PowerShell (`npm run dev`, `npm run build`, `npm run lint`), not the Bash tool.
- Read the version-matched Next.js docs in `node_modules/next/dist/docs/` before writing Next.js code.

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
