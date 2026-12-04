@AGENTS.md

# spgen

Next.js 16 (App Router, `src/`, TypeScript, Tailwind 4, ESLint). Repo: github.com/balautaalex17-sudo/spgen, branch `main`.

- Run npm scripts from PowerShell (`npm run dev`, `npm run build`, `npm run lint`), not the Bash tool.
- Read the version-matched Next.js docs in `node_modules/next/dist/docs/` before writing Next.js code.

## Motion tracking demo (`/demo`)
- MediaPipe `@mediapipe/tasks-vision` 1.3.0, Holistic Landmarker (33 body + 21 per hand; one person only) or Pose Landmarker ("Body only"). Wasm and models load from jsDelivr and Google storage, so the demo needs internet.
- Logic lives in `src/lib/motion.ts` (no DOM): angles, One Euro smoothing, two-threshold rep counter, single-leg half squat and plank shoulder taps. Tests: `node --test scripts/motion.test.mjs`. Thresholds in `SQUAT_LIMITS` / `TAP_LIMITS` are starting values, not validated.
- Skeleton style copies Kemtai (#E0F030 glowing dots, thin lines, dotted spine). The spine dots are interpolated between shoulders and hips, never tracked: never count them or claim "113 points".
- Browser checks: Playwright with `--use-fake-device-for-media-stream --use-file-for-fake-video-capture=<file>.y4m` (a JPEG renamed .mjpeg is rejected as "device not found"), or set a video on `data-testid="file-input"`. `window.__motionDemo` exposes frames and point counts.

## Keeping this file current
At the end of every task, add project-specific lessons here (commands, gotchas, decisions); correct or delete anything that turned out wrong. Keep it short.
