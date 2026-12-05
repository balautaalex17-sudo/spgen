# Camera intro with the 3D body doing the exercise (plan, 2026-12-05)

Alex: "I want a complete revamp of this with 3d blender animations of the human body model that does the exercises" (screenshot: the `CameraSession` intro on "Extensie de genunchi cu bandă").

## What exists
- Screen: `src/app/(pacient)/exercitiu/_components/camera-session.tsx`, phase `intro` (stick figure `MotionFigure`, title, placement line, privacy line, two buttons). Used by 25 exercises; the squat and plank taps open `motion-session.tsx`, which has its own intro.
- Body: the Overview's detailed anatomy body (BodyParts3D, `blender/body-hd/build.py`). It is hundreds of separate objects tagged by `group` (femur_r, quadriceps_r, ...), with no armature. The only posing so far is `spread_limbs`, which rotates limb groups about a joint with a smooth ramp across it. Its .blend (156 MB) sits in another session's scratchpad, so it can vanish.
- Motion: `src/lib/recording/synth.ts` builds 3D joints for all 27 motions before projecting them, which are the same motions the analyzers check. That gives 13 points: nose, shoulders, elbows, wrists, hips, knees and ankles. Missing: foot pitch (heelRaise, hops, calfStretch, stepUp), spine curve (catCow, childPose, birdDog), head turn and hand angle. These get extra keys per motion.

## Scale
- 27 motions. Total time of one rep each: about 97 s, plus short sway loops for the 30 s holds. At 30 fps that is about 3,000 frames, one camera angle per exercise.
- Props: elastic band x4, chair x2, mat x6, roller x1, balance cushion x1, plus a step (stepUp) and a wall (calfStretch).
- Render time is not measured yet. It gets timed on the first clip at the target size before any estimate is given.
- Disk: 17 GB free. Frames stay outside the repo, and only the encoded videos go in `public/`.

## Defaults
- Body: the Overview's anatomy body, same look. Fallback if deep bends tear the muscles: the plain mannequin from `blender/mannequin.py`, which is already rigged. Alex chooses.
- Rig: about 20 bones placed at the MediaPipe joints. Bones, hands and feet follow one bone each. Muscles that cross a joint blend across it, like `spread_limbs`, with Preserve Volume on.
- Delivery: one looping H.264 mp4 per exercise, rendered on the card colour (alpha video is unreliable in Safari), plus a poster still for reduced motion, keeping the "mișcare demonstrativă" label.
- Scope: the camera intro, for both `CameraSession` and `MotionSession`. The other stick figures (exercise page, live room, landing, physio screens) stay unless Alex asks.
- Blender: headless with `--factory-startup`, opening a durable copy of the .blend read-only. Never through the MCP, since his Blender may be open. Renders can resume: each frame is written to disk and skipped if it already exists.

## Gates
1. **Test, stopping for Alex.** Copy the .blend somewhere durable, rig it, then pose two exercises: `tke` (his screenshot) and the worst bend (squat at 90° or child's pose). Send them as frame strips, together with a board of real exercise-intro screens that use 3D bodies (App Store galleries, e.g. Muscle & Motion, Kemtai, Sword, Fitbod). He judges the body motion and picks a layout.
2. **Mocks, stopping for his pick.** Two or three mocks of the new intro built on that pick, using the real test clip.
3. **Build without asking.** Render all 27, encode, wire the picked screen into both intros, then run scripted checks at 1536 px / 1.25x and at phone width. Report once.
