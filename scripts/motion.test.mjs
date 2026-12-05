// Tests for src/lib/motion.ts with synthetic skeletons (no camera needed).
// Run: node --test scripts/motion.test.mjs   (Node 23.6+ strips the TS types)
import { test } from "node:test";
import assert from "node:assert/strict";
import { HalfSquatAnalyzer, ShoulderTapAnalyzer, RepCounter, P, angle3 } from "../src/lib/motion.ts";

const blank = () => Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));

// A person facing the camera, standing on one leg, knee bent by `flex` degrees.
// World: metres around the hips, x right in the image, y down. The person's
// left side appears on the image right (x > 0).
function squatPose({ flex, stance = "left", kneeIn = 0, pelvisDrop = 0, lean = 0, freeLift = null, legVis = 1, L = 0.45, freeSwing = 0 }) {
  const w = blank();
  const s = stance === "left" ? 1 : -1; // image side of the standing leg
  const a = (flex / 2) * (Math.PI / 180);
  const sHip = stance === "left" ? P.lHip : P.rHip;
  const fHip = stance === "left" ? P.rHip : P.lHip;
  w[sHip] = { x: 0.1 * s, y: 0, z: 0 };
  w[fHip] = { x: -0.1 * s, y: pelvisDrop, z: 0 };
  const leg = stance === "left" ? [P.lKnee, P.lAnkle] : [P.rKnee, P.rAnkle];
  const free = stance === "left" ? [P.rKnee, P.rAnkle] : [P.lKnee, P.lAnkle];
  // Standing leg: thigh forward, shank back, ankle under the hip. kneeIn moves
  // the knee towards the midline, growing with the bend as it does in real squats.
  const shift = kneeIn * Math.min(1, flex / 65);
  w[leg[0]] = { x: 0.1 * s - shift * s, y: L * Math.cos(a), z: -L * Math.sin(a) };
  w[leg[1]] = { x: 0.1 * s, y: 2 * L * Math.cos(a), z: 0 };
  // Lifted leg: foot clearly off the floor.
  // freeSwing moves the lifted knee sideways and forward (it must not be scored).
  w[free[0]] = { x: -0.1 * s - freeSwing * s, y: 0.35, z: -0.25 - freeSwing };
  // freeLift: height of the lifted ankle above the standing ankle, as a share of leg length.
  const standY = 2 * L * Math.cos(a);
  w[free[1]] = { x: -0.1 * s, y: freeLift === null ? 0.45 : standY - freeLift * 2 * L, z: 0.1 };
  w[P.lShoulder] = { x: 0.18 + lean, y: -0.5, z: 0 };
  w[P.rShoulder] = { x: -0.18 + lean, y: -0.5, z: 0 };
  w[P.nose] = { x: lean, y: -0.7, z: -0.05 };
  // Image: simple projection, aspect 1.
  const legs = [P.lKnee, P.rKnee, P.lAnkle, P.rAnkle];
  const img = w.map((p, i) => ({
    x: 0.5 + p.x * 0.5,
    y: 0.4 + p.y * 0.5,
    z: p.z,
    visibility: legs.includes(i) ? legVis : 1,
  }));
  return { img, world: w };
}

// Frames as objects ({ flex, ...overrides }) at 30 fps.
function runFrames(an, frames, base = {}) {
  const events = [];
  const out = [];
  frames.forEach((f, i) => {
    const { img, world } = squatPose({ ...base, ...f });
    const r = an.update(img, world, i / 30);
    out.push(r.frame);
    if (r.event) events.push(r.event);
  });
  return { events, frames: out };
}

function runSquat(an, flexes, opts = {}) {
  const events = [];
  for (const flex of flexes) {
    const { img, world } = squatPose({ flex, ...opts });
    const { event } = an.update(img, world);
    if (event) events.push(event);
  }
  return events;
}

const ramp = (from, to, steps) => Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps);

test("synthetic knee angle matches the requested bend", () => {
  const { world } = squatPose({ flex: 60 });
  assert.ok(Math.abs(180 - angle3(world[P.lHip], world[P.lKnee], world[P.lAnkle]) - 60) < 0.01);
});

test("clean half squat counts one clean rep on the standing leg", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)]);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].side, "left");
  assert.equal(ev[0].result.kind, "rep");
  assert.equal(ev[0].result.clean, true);
  assert.equal(an.stats.left.reps, 1);
  assert.equal(an.stats.right.reps, 0);
});

test("shallow squat is reported but not counted", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 40, 15), ...ramp(40, 5, 15)]);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].result.kind, "shallow");
  assert.equal(an.stats.left.reps, 0);
});

test("jitter around the thresholds counts once", () => {
  const an = new HalfSquatAnalyzer(1);
  const jitterBottom = [64, 61, 65, 60, 66, 62];
  const jitterTop = [21, 26, 20, 28, 19, 25];
  const ev = runSquat(an, [...ramp(5, 62, 10), ...jitterBottom, ...ramp(63, 22, 10), ...jitterTop, 5, 5]);
  const reps = ev.filter((e) => e.result.kind === "rep");
  assert.equal(reps.length, 1);
});

test("standing knee moving about 15 cm sideways makes the rep not clean", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)], { kneeIn: 0.22 });
  assert.equal(ev.length, 1);
  assert.equal(ev[0].result.clean, false);
  assert.ok(ev[0].result.faults.includes("knee-drift"));
  assert.ok(an.stats.left.worstDrift > 13);
});

test("knee moving about 15 cm the other way is flagged too", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)], { kneeIn: -0.22 });
  assert.ok(ev[0].result.faults.includes("knee-drift"));
});

test("knee moving 3 cm sideways stays clean", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)], { kneeIn: 0.03 });
  assert.equal(ev[0].result.clean, true);
  assert.ok(an.stats.left.worstDrift < 5);
});

test("knee moving about 8 cm sideways stays clean (limit 13 cm)", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)], { kneeIn: 0.12 });
  assert.equal(ev[0].result.clean, true);
});

test("the lifted leg is not scored", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runFrames(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)].map((flex, i) => ({ flex, freeSwing: 0.15 * Math.sin(i / 3) }))).events;
  assert.equal(ev.length, 1);
  assert.equal(ev[0].result.clean, true);
});

test("depth scales with leg length: the same bend is the same share, more cm on a longer leg", () => {
  const short = new HalfSquatAnalyzer(1);
  const long = new HalfSquatAnalyzer(1);
  const a = runFrames(short, [{ flex: 5 }, { flex: 65 }], { L: 0.4 }).frames.at(-1);
  const b = runFrames(long, [{ flex: 5 }, { flex: 65 }], { L: 0.5 }).frames.at(-1);
  assert.ok(Math.abs(a.travelShare - b.travelShare) < 1e-6);
  assert.ok(Math.abs(a.legLength - 80) < 0.01 && Math.abs(b.legLength - 100) < 0.01);
  assert.ok(b.travel > a.travel + 2, `${a.travel} vs ${b.travel}`);
});

test("hip tilt over 15° and trunk lean are flagged", () => {
  const an = new HalfSquatAnalyzer(1);
  const ev = runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)], { pelvisDrop: 0.07, lean: 0.2 });
  assert.ok(ev[0].result.faults.includes("pelvis-drop"));
  assert.ok(ev[0].result.faults.includes("trunk-lean"));
});

test("right leg reps go to the right side", () => {
  const an = new HalfSquatAnalyzer(1);
  runSquat(an, [...ramp(5, 65, 20), ...ramp(65, 5, 20)], { stance: "right" });
  assert.equal(an.stats.right.reps, 1);
  assert.equal(an.stats.left.reps, 0);
});

test("both feet down: no stance, nothing counted", () => {
  const an = new HalfSquatAnalyzer(1);
  const { img, world } = squatPose({ flex: 60 });
  img[P.rAnkle] = { ...img[P.lAnkle], x: img[P.rAnkle].x };
  const { frame } = an.update(img, world);
  assert.equal(frame.stance, null);
});

test("lifted foot dipping near the floor at the bottom keeps the rep", () => {
  const an = new HalfSquatAnalyzer(1);
  const down = ramp(5, 65, 20).map((flex) => ({ flex }));
  const bottom = [62, 64, 65, 64, 62].map((flex) => ({ flex, freeLift: 0.03 })); // under the margin
  const up = ramp(65, 5, 20).map((flex) => ({ flex }));
  const { events } = runFrames(an, [...down, ...bottom, ...up]);
  assert.equal(events.filter((e) => e.result.kind === "rep").length, 1);
});

test("foot lift jittering around the margin still counts one rep", () => {
  const an = new HalfSquatAnalyzer(1);
  const lifts = [0.13, 0.1, 0.14, 0.09, 0.15, 0.11];
  const flexes = [...ramp(5, 65, 20), ...ramp(65, 5, 20)];
  const { events } = runFrames(an, flexes.map((flex, i) => ({ flex, freeLift: lifts[i % lifts.length] })));
  assert.equal(events.filter((e) => e.result.kind === "rep").length, 1);
});

test("legs out of view: nothing is measured or counted", () => {
  const an = new HalfSquatAnalyzer(1);
  const flexes = [...ramp(5, 65, 20), ...ramp(65, 5, 20)];
  const { events, frames } = runFrames(an, flexes.map((flex) => ({ flex })), { legVis: 0.2 });
  assert.equal(events.length, 0);
  assert.ok(frames.every((f) => f.inView === false && f.stance === null));
});

test("both feet down releases the leg, then the other leg can stand", () => {
  const an = new HalfSquatAnalyzer(1);
  const rep = [...ramp(5, 65, 20), ...ramp(65, 5, 20)];
  const feetDown = Array.from({ length: 20 }, () => ({ flex: 5, freeLift: 0 })); // ~0.67 s
  const frames = [
    ...rep.map((flex) => ({ flex })),
    ...feetDown,
    ...rep.map((flex) => ({ flex, stance: "right" })),
  ];
  runFrames(an, frames);
  assert.equal(an.stats.left.reps, 1);
  assert.equal(an.stats.right.reps, 1);
});

test("a short both-feet-down blip does not release the leg", () => {
  const an = new HalfSquatAnalyzer(1);
  const frames = [
    ...ramp(5, 10, 5).map((flex) => ({ flex })),
    ...Array.from({ length: 5 }, () => ({ flex: 5, freeLift: 0 })), // ~0.17 s
  ];
  const { frames: out } = runFrames(an, frames);
  assert.equal(out.at(-1).stance, "left");
});

test("RepCounter: changing leg mid-rep cancels the attempt", () => {
  const c = new RepCounter(125, 165, 155);
  c.update(140, []);
  c.cancel();
  assert.equal(c.update(170, []), null);
  assert.equal(c.reps, 0);
});

// Plank seen in world coordinates: body along x, shoulders at x = -0.6,
// hips at 0, ankles at 0.9, all at y = 0 (y grows downwards); hands on the
// floor under the shoulders at y = 0.55.
function plankPose({ tapHand = null, tapT = 0, hipRoll = 0, sag = 0 }) {
  const w = blank();
  w[P.lShoulder] = { x: -0.6, y: 0, z: 0.18 };
  w[P.rShoulder] = { x: -0.6, y: 0, z: -0.18 };
  w[P.lHip] = { x: 0, y: sag - hipRoll, z: 0.12 };
  w[P.rHip] = { x: 0, y: sag + hipRoll, z: -0.12 };
  w[P.lAnkle] = { x: 0.9, y: 0.05, z: 0.1 };
  w[P.rAnkle] = { x: 0.9, y: 0.05, z: -0.1 };
  const floorL = { x: -0.6, y: 0.55, z: 0.18 };
  const floorR = { x: -0.6, y: 0.55, z: -0.18 };
  // A tapping hand travels from the floor to the opposite shoulder (t: 0 -> 1).
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
  w[P.lIndex] = tapHand === "left" ? lerp(floorL, w[P.rShoulder], tapT) : floorL;
  w[P.rIndex] = tapHand === "right" ? lerp(floorR, w[P.lShoulder], tapT) : floorR;
  return w;
}

function runTaps(an, frames) {
  const events = [];
  let t = 0;
  for (const f of frames) {
    t += 1 / 30;
    const { event } = an.update(plankPose(f), t);
    if (event) events.push(event);
  }
  return events;
}

const steady = (n) => Array.from({ length: n }, () => ({}));
const tap = (hand, extra = {}) => [
  ...ramp(0, 1, 8).map((t) => ({ tapHand: hand, tapT: t, ...extra })),
  ...ramp(1, 0, 8).map((t) => ({ tapHand: hand, tapT: t, ...extra })),
];

test("clean shoulder taps are counted per hand", () => {
  const an = new ShoulderTapAnalyzer();
  const ev = runTaps(an, [...steady(30), ...tap("left"), ...steady(5), ...tap("right"), ...steady(5)]);
  assert.equal(ev.length, 2);
  assert.deepEqual(ev.map((e) => [e.hand, e.clean]), [["left", true], ["right", true]]);
  assert.ok(an.holdSeconds > 1.5);
});

test("hip rocking during a tap makes it not clean", () => {
  const an = new ShoulderTapAnalyzer();
  const ev = runTaps(an, [...steady(30), ...tap("left", { hipRoll: 0.03 })]);
  assert.equal(ev.length, 1);
  assert.equal(ev[0].clean, false);
  assert.ok(ev[0].faults.includes("hips-rock"));
});

test("sagging hips are flagged", () => {
  const an = new ShoulderTapAnalyzer();
  const { frame } = an.update(plankPose({ sag: 0.15 }), 0.1);
  assert.ok(frame.faults.includes("hips-sag"));
});

test("standing up is not a plank and taps do not count", () => {
  const an = new ShoulderTapAnalyzer();
  const upright = (f) => {
    const w = plankPose(f);
    return w.map((p) => ({ x: p.y, y: p.x, z: p.z })); // swap: body now vertical
  };
  let t = 0, count = 0;
  for (const f of [...steady(10), ...tap("left")]) {
    t += 1 / 30;
    if (an.update(upright(f), t).event) count++;
  }
  assert.equal(count, 0);
});

test("plank with hips out of view: nothing is measured", () => {
  const an = new ShoulderTapAnalyzer();
  const w = plankPose({});
  w[P.lHip] = { ...w[P.lHip], visibility: 0.1 };
  const { frame, event } = an.update(w, 0.1);
  assert.equal(frame.inView, false);
  assert.equal(frame.inPlank, false);
  assert.equal(event, null);
});

test("a thigh read shorter at the bottom still counts: depth uses the leg length measured standing", () => {
  // A front camera reads the knee coming forward with too little depth (MediaPipe's
  // z is not metric). Squash the knee's depth to 40%: divided by that frame's own
  // shortened leg, a 65° bend looked like 3% travel and never counted.
  const an = new HalfSquatAnalyzer(1);
  const flexes = [...Array(10).fill(5), ...ramp(5, 65, 20), ...ramp(65, 5, 20)];
  const events = [];
  flexes.forEach((flex, i) => {
    const { img, world } = squatPose({ flex });
    for (const pts of [img, world]) pts[P.lKnee] = { ...pts[P.lKnee], z: pts[P.lKnee].z * 0.4 };
    const r = an.update(img, world, i / 30);
    if (r.event) events.push(r.event);
  });
  assert.equal(events.length, 1);
  assert.equal(events[0].result.kind, "rep");
  assert.ok(Math.abs(an.stats.left.deepest - 100 * 0.9 * (1 - Math.cos((32.5 * Math.PI) / 180))) < 1);
});

test("joints with low presence are out of view even when visibility is high", () => {
  const an = new HalfSquatAnalyzer(1);
  const { img, world } = squatPose({ flex: 30 });
  for (const i of [P.lKnee, P.rKnee]) img[i] = { ...img[i], visibility: 0.9, presence: 0.2 };
  assert.equal(an.update(img, world, 0).frame.inView, false);
});
