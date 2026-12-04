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
- Mannequins: `blender/mannequin.py` builds both from code (run through the Blender MCP with `exec`, or `blender --background --python blender/mannequin.py -- --all`). "You" (`public/models/mannequin-you.glb`, no clips) is for replaying the patient's recording; "Coach" (`mannequin-coach.glb`, mint ghost) plays `single_leg_half_squat` and `plank_shoulder_taps`. Same 18-bone rig, joints where MediaPipe puts its points. Edit the script, not the .blend: it rebuilds everything. Clips are posed by forward kinematics from the rig's bone lengths (planted feet and hands drift 0 mm) and also written to `coach-landmarks.json`; `node --test scripts/coach.test.mjs` runs them through the app's analysers, so the coach must pass its own rules. Spine is one rigid bone (no rounded back).
- Replay viewer (`src/app/demo/ReplayViewer.tsx`, scene in `replay-stage.ts`, loaded with `next/dynamic` so three.js stays out of the first load): `RepRecorder` (`src/lib/replay.ts`) keeps each finished squat attempt (too-shallow ones too) or tap with about 0.7 s around it. `src/lib/retarget.ts` poses both rigs from landmarks with the same code (bones aimed point to point, the rig's own lengths, lowest contact on the floor), the coach time-matched at three key moments and planted on the same foot. The sample rep (`sample-reps.json`) is made in Blender and must stay labelled as a sample. Tests: `node --test scripts/replay.test.mjs`. MediaPipe world axes follow the camera, so `orientation()` turns a rep to the coach's heading (and levels the plank); `faceCamera()` undoes frames read as facing away (it does that to a faceless figure).
- End-to-end test without a person: `blender/render_test_video.py` renders the mannequin squatting headless; encode to mp4 and set it on the file input. Seen 2026-12-05: MediaPipe tracks it, but the front camera reads its 65° knee bend as about 28°, so every rep is "not deep enough". Unchecked on real people; check before trusting the 55° rep threshold.

## Keeping this file current
At the end of every task, add project-specific lessons here (commands, gotchas, decisions); correct or delete anything that turned out wrong. Keep it short.
