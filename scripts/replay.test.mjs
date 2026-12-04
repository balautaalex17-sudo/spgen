// Tests for the replay viewer's logic: rep recording (src/lib/replay.ts) and
// posing the mannequin from landmarks (src/lib/retarget.ts).
// Run: node --test scripts/replay.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Vector3 } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { Quaternion } from "three";
import { recordClip, coachTime, frameAt, faultSpans, worldAt, mirrorWorld, faceCamera } from "../src/lib/replay.ts";
import { Rig, toThree, orientation } from "../src/lib/retarget.ts";
import { angle3 } from "../src/lib/motion.ts";

const json = (p) => JSON.parse(readFileSync(new URL(`../public/models/${p}`, import.meta.url), "utf8"));
const coach = json("coach-landmarks.json");
const sample = json("sample-reps.json");

test("recorder: coach squat gives one clean right-leg rep with ordered key moments", () => {
  const reps = recordClip(coach.clips.single_leg_half_squat.frames, "squat", coach.fps);
  assert.equal(reps.length, 1);
  const [r] = reps;
  assert.equal(r.side, "right");
  assert.equal(r.clean, true);
  assert.ok(r.marks[0] > 0.3 && r.marks[0] < r.marks[1] && r.marks[1] < r.marks[2], `marks ${r.marks}`);
  assert.ok(r.frames.at(-1).t > r.marks[2], "after-roll recorded");
  assert.deepEqual(faultSpans(r), []);
});

test("recorder: coach taps give a clean right tap then a clean left tap", () => {
  const reps = recordClip(coach.clips.plank_shoulder_taps.frames, "taps", coach.fps);
  assert.deepEqual(reps.map((r) => [r.side, r.clean]), [["right", true], ["left", true]]);
  for (const r of reps) assert.ok(r.marks[0] < r.marks[2]);
});

test("recorder: sample reps carry their faults", () => {
  const [sq] = recordClip(sample.clips.single_leg_half_squat.frames, "squat", sample.fps);
  assert.equal(sq.clean, false);
  for (const f of ["knee-in", "pelvis-drop", "trunk-lean"]) assert.ok(sq.faults.includes(f), f);
  assert.ok(faultSpans(sq).length > 0);
  const taps = recordClip(sample.clips.plank_shoulder_taps.frames, "taps", sample.fps);
  assert.equal(taps.length, 2);
  for (const t of taps) assert.ok(t.faults.includes("hips-rock"), JSON.stringify(t.faults));
});

test("coachTime lines up the key moments and never runs backwards", () => {
  const [c] = recordClip(coach.clips.single_leg_half_squat.frames, "squat", coach.fps);
  const user = { ...c, marks: [1.0, 1.4, 3.1], frames: [{ t: 0 }, { t: 4 }] };
  for (let i = 0; i < 3; i++) assert.ok(Math.abs(coachTime(user.marks[i], user, c) - c.marks[i]) < 1e-9);
  let prev = -1;
  for (let t = 0; t <= 4; t += 0.05) {
    const ct = coachTime(t, user, c);
    assert.ok(ct >= prev - 1e-9, `t=${t}`);
    prev = ct;
  }
  assert.equal(frameAt(c, 0), 0);
  assert.equal(frameAt(c, 1e9), c.frames.length - 1);
});

test("worldAt blends between frames and hits recorded frames exactly", () => {
  const [c] = recordClip(coach.clips.single_leg_half_squat.frames, "squat", coach.fps);
  const f = c.frames;
  assert.equal(worldAt(c, f[10].t), f[10].world);
  const half = worldAt(c, (f[10].t + f[11].t) / 2);
  assert.ok(Math.abs(half[26].x - (f[10].world[26].x + f[11].world[26].x) / 2) < 1e-12);
});

test("mirrorWorld turns the right-leg coach squat into a clean left-leg rep", () => {
  const frames = coach.clips.single_leg_half_squat.frames.map((fr) => {
    const pts = (a) => a.map(([x, y, z]) => ({ x, y, z }));
    const w = mirrorWorld(pts(fr.world));
    // Image points mirror around the frame centre.
    const im = mirrorWorld(pts(fr.image).map((p) => ({ ...p, x: p.x - 0.5 }))).map((p) => ({ ...p, x: p.x + 0.5 }));
    return { world: w.map((p) => [p.x, p.y, p.z]), image: im.map((p) => [p.x, p.y, p.z]) };
  });
  const reps = recordClip(frames, "squat", coach.fps);
  assert.deepEqual(reps.map((r) => [r.side, r.clean]), [["left", true]]);
});

test("faceCamera turns a frame MediaPipe read as facing away back to the camera", () => {
  const w = coach.clips.single_leg_half_squat.frames[40].world.map(([x, y, z]) => ({ x, y, z }));
  assert.equal(faceCamera(w), w, "a frame facing the camera is left alone");
  // Facing away: labels swapped, depth reversed, image positions the same.
  const away = mirrorWorld(w).map((p) => ({ x: -p.x, y: p.y, z: -p.z }));
  assert.ok(away[23].x < away[24].x);
  const back = faceCamera(away);
  back.forEach((p, i) => assert.ok(Math.hypot(p.x - w[i].x, p.y - w[i].y, p.z - w[i].z) < 1e-9, `point ${i}`));
});

test("orientation undoes a camera that was turned and tilted", () => {
  for (const [name, ex] of [["single_leg_half_squat", "squat"], ["plank_shoulder_taps", "taps"]]) {
    const like = coach.clips[name].frames[0].world.map(([x, y, z]) => ({ x, y, z }));
    // A camera 50° around and (for the plank) 12° down: rotate the landmarks the other way.
    const cam = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), 0.87);
    if (ex === "taps") cam.multiply(new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), 0.21));
    const seen = like.map((p) => {
      const v = toThree(p).applyQuaternion(cam);
      return { x: v.x, y: -v.y, z: -v.z };
    });
    const q = orientation(seen, like, ex);
    let worst = 0;
    seen.forEach((p, i) => (worst = Math.max(worst, toThree(p).applyQuaternion(q).distanceTo(toThree(like[i])))));
    assert.ok(worst < 0.01, `${ex}: ${(worst * 100).toFixed(1)} cm off after turning back`);
  }
});

async function loadRig(file) {
  const buf = readFileSync(new URL(`../public/models/${file}`, import.meta.url));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  const gltf = await new GLTFLoader().parseAsync(ab, "");
  return new Rig(gltf.scene);
}

// Rig joints that sit exactly on a MediaPipe landmark.
const JOINTS = {
  11: "upperarm_L", 12: "upperarm_R", 13: "forearm_L", 14: "forearm_R", 15: "hand_L", 16: "hand_R",
  23: "thigh_L", 24: "thigh_R", 25: "shin_L", 26: "shin_R", 27: "foot_L", 28: "foot_R",
};

function compare(rig, world) {
  rig.pose(world.map(([x, y, z]) => ({ x, y, z, visibility: 1 })));
  const hc = rig.hipCentre();
  const lm = world.map(([x, y, z]) => toThree({ x, y, z }));
  const lmHc = lm[23].clone().add(lm[24]).multiplyScalar(0.5);
  let worst = 0;
  for (const [id, bone] of Object.entries(JOINTS)) {
    const a = rig.joint(bone).sub(hc);
    const b = lm[id].clone().sub(lmHc);
    worst = Math.max(worst, a.distanceTo(b));
  }
  return worst;
}

test("retarget: the You rig posed from the coach's landmarks lands on the coach's joints", async () => {
  const rig = await loadRig("mannequin-you.glb");
  for (const [name, clip] of Object.entries(coach.clips)) {
    let worst = 0;
    clip.frames.forEach((f, i) => {
      if (i % 4 === 0) worst = Math.max(worst, compare(rig, f.world));
    });
    assert.ok(worst < 0.03, `${name}: worst joint error ${(worst * 100).toFixed(1)} cm`);
  }
});

test("retarget: knee bend survives posing, and the standing foot is set on the floor", async () => {
  const rig = await loadRig("mannequin-you.glb");
  const frames = sample.clips.single_leg_half_squat.frames;
  const bottom = frames[49].world;
  rig.pose(bottom.map(([x, y, z]) => ({ x, y, z, visibility: 1 })));
  const p = (n) => rig.joint(n);
  const rigKnee = 180 - angle3(p("thigh_R"), p("shin_R"), p("foot_R"));
  const lmPt = (i) => ({ x: bottom[i][0], y: bottom[i][1], z: bottom[i][2] });
  const lmKnee = 180 - angle3(lmPt(24), lmPt(26), lmPt(28));
  assert.ok(Math.abs(rigKnee - lmKnee) < 0.5, `rig ${rigKnee} vs landmarks ${lmKnee}`);
  // The rig's ankle sits 8 cm above the sole.
  assert.ok(Math.abs(p("foot_R").y - 0.08) < 0.01, `standing ankle at ${p("foot_R").y}`);
  const lowest = Math.min(...rig.contacts.map((c) => c.obj.getWorldPosition(new Vector3()).y - c.r));
  assert.ok(Math.abs(lowest) < 1e-6);
});
