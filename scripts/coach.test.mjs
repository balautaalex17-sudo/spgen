// The Coach mannequin must pass the app's own rules: its clips, exported as
// MediaPipe landmarks by blender/mannequin.py, go through the same analysers
// the camera feed uses. Run: node --test scripts/coach.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HalfSquatAnalyzer, ShoulderTapAnalyzer, SQUAT_LIMITS, TAP_LIMITS } from "../src/lib/motion.ts";

const data = JSON.parse(readFileSync(new URL("../public/models/coach-landmarks.json", import.meta.url), "utf8"));
const pts = (arr) => arr.map(([x, y, z]) => ({ x, y, z, visibility: 1 }));

test("coach squat: one clean rep on the right leg, no fault on any frame", () => {
  const clip = data.clips.single_leg_half_squat;
  const a = new HalfSquatAnalyzer(16 / 9);
  const events = [];
  const faults = new Set();
  let deepest = 0;
  let worst = { kneeIn: -Infinity, pelvisDrop: -Infinity, trunkLean: 0 };
  clip.frames.forEach((f, i) => {
    const { frame, event } = a.update(pts(f.image), pts(f.world), i / data.fps);
    assert.equal(frame.inView, true);
    assert.equal(frame.stance, clip.stance, `stance lost at frame ${i}`);
    for (const x of frame.faults) faults.add(x);
    deepest = Math.max(deepest, frame.kneeFlexion);
    worst = {
      kneeIn: Math.max(worst.kneeIn, frame.kneeIn),
      pelvisDrop: Math.max(worst.pelvisDrop, frame.pelvisDrop),
      trunkLean: Math.max(worst.trunkLean, frame.trunkLean),
    };
    if (event) events.push(event);
  });
  assert.deepEqual([...faults], []);
  assert.equal(events.length, 1);
  assert.equal(events[0].side, "right");
  assert.equal(events[0].result.kind, "rep");
  assert.equal(events[0].result.clean, true);
  assert.ok(deepest >= SQUAT_LIMITS.targetFlexion && deepest <= SQUAT_LIMITS.maxFlexion, `deepest ${deepest}`);
  assert.ok(worst.kneeIn < SQUAT_LIMITS.kneeIn, `knee in ${worst.kneeIn}`);
  assert.ok(worst.pelvisDrop < SQUAT_LIMITS.pelvisDrop, `pelvis drop ${worst.pelvisDrop}`);
  assert.ok(worst.trunkLean < SQUAT_LIMITS.trunkLean, `trunk lean ${worst.trunkLean}`);
});

test("coach shoulder taps: right then left, both clean, plank held, hips steady", () => {
  const clip = data.clips.plank_shoulder_taps;
  const a = new ShoulderTapAnalyzer();
  const events = [];
  const faults = new Set();
  let maxTilt = 0;
  let minLine = 180;
  clip.frames.forEach((f, i) => {
    const { frame, event } = a.update(pts(f.world), i / data.fps);
    assert.equal(frame.inPlank, true, `not in plank at frame ${i}`);
    for (const x of frame.faults) faults.add(x);
    maxTilt = Math.max(maxTilt, Math.abs(frame.hipTilt));
    minLine = Math.min(minLine, frame.bodyLine);
    if (event) events.push(event);
  });
  assert.deepEqual([...faults], []);
  assert.deepEqual(events.map((e) => [e.hand, e.clean]), [["right", true], ["left", true]]);
  assert.ok(maxTilt < TAP_LIMITS.hipRock, `hip tilt ${maxTilt}`);
  assert.ok(minLine >= TAP_LIMITS.bodyLine, `body line ${minLine}`);
});
