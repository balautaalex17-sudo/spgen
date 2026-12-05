// Calibration and tests for src/lib/motion-extra.ts on the synthetic motions of
// src/lib/recording/synth.ts, turned into MediaPipe-shaped landmarks (33 image points + world metres).
// Run: node --test scripts/motion-extra.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { BalanceAnalyzer, BridgeAnalyzer, TkeAnalyzer } from "../src/lib/motion-extra.ts";
import { synthFrame, synthPoints, MOTION_CAMERA } from "../src/lib/recording/synth.ts";
import { LandmarkSmoother } from "../src/lib/motion.ts";

const MP = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
const FPS = 30;

/** One synthetic moment as MediaPipe would give it: image points and world points (y down, around the hips). */
function landmarks(motion, t, opts) {
  const cam = MOTION_CAMERA[motion];
  const pts = synthPoints(motion, t, opts);
  const img13 = synthFrame(motion, t, { ...opts, noise: 0 });
  const toWorld = ([X, Y, Z]) => (cam.view === "fata" ? { x: X, y: -Y, z: -Z } : { x: Z, y: -Y, z: X });
  const w13 = pts.map(toWorld);
  const hm = { x: (w13[7].x + w13[8].x) / 2, y: (w13[7].y + w13[8].y) / 2, z: (w13[7].z + w13[8].z) / 2 };
  const img = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, z: 0, visibility: 0 }));
  const wld = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }));
  MP.forEach((m, i) => {
    img[m] = { x: img13[i].x, y: img13[i].y, z: img13[i].z, visibility: img13[i].v };
    wld[m] = { x: w13[i].x - hm.x, y: w13[i].y - hm.y, z: w13[i].z - hm.z, visibility: img13[i].v };
  });
  return { img, wld, aspect: cam.aspect };
}

/** Deterministic jitter in -1..1. */
let seed = 1;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

/**
 * Runs an analyzer over `seconds`, with `time(t)` mapping real time to the synth clock (for holds).
 * `jitter` adds camera-like noise (metres in the world, 0.4 of that in the image) and smooths it
 * with the same One Euro filter the exercise screen uses.
 */
function run(an, motion, seconds, opts = {}, time = (t) => t, rest = () => false, jitter = 0) {
  const events = [];
  let last;
  const smoother = new LandmarkSmoother();
  seed = 7;
  for (let i = 0; i <= seconds * FPS; i++) {
    const t = i / FPS;
    let { img, wld, aspect } = landmarks(motion, time(t), { ...opts, rest: rest(t) });
    if (jitter) {
      wld = smoother.smooth("w", wld.map((p) => ({ ...p, x: p.x + rnd() * jitter, y: p.y + rnd() * jitter, z: p.z + rnd() * jitter })), t);
      img = smoother.smooth("i", img.map((p) => ({ ...p, x: p.x + rnd() * jitter * 0.4, y: p.y + rnd() * jitter * 0.4 })), t);
    }
    an.aspect = aspect;
    const out = an.update(img, wld, t);
    last = out.frame;
    if (out.event) events.push(out.event);
  }
  return { events, last };
}

// ---- Balance -------------------------------------------------------------

test("balance: a 30 s hold on the right leg is one clean hold", () => {
  const { events } = run(new BalanceAnalyzer(30), "singleLegBalance", 35, {}, (t) => t, (t) => t < 2);
  assert.equal(events.length, 1);
  assert.equal(events[0].side, "right");
  assert.deepEqual(events[0].faults, []);
  assert.ok(events[0].seconds >= 30 && events[0].seconds < 30.2);
});

test("balance: the foot touching down early ends the hold with foot-down", () => {
  const { events } = run(new BalanceAnalyzer(30), "singleLegBalance", 14, { flaws: { footDown: 1 } });
  assert.equal(events.length, 1);
  assert.ok(events[0].faults.includes("foot-down"));
  assert.ok(events[0].seconds > 9 && events[0].seconds < 10.5, `held ${events[0].seconds}`);
});

test("balance: leaning sideways is flagged", () => {
  const { events, last } = run(new BalanceAnalyzer(30), "singleLegBalance", 31, { flaws: { trunk: 1 } });
  assert.ok(last.faults.includes("balance-lean"));
  assert.ok(events[0].faults.includes("balance-lean"));
});

test("balance: the synthetic sway (about ±1.8 cm) stays under the limit", () => {
  const { last } = run(new BalanceAnalyzer(30), "singleLegBalance", 10);
  assert.ok(last.sway !== null && last.sway < 4, `sway ${last.sway}`);
  assert.ok(!last.faults.includes("sway"));
});

test("balance: both feet down never starts a hold", () => {
  const { events, last } = run(new BalanceAnalyzer(30), "singleLegBalance", 5, {}, (t) => t, () => true);
  assert.equal(events.length, 0);
  assert.equal(last.stance, null);
});

// ---- Glute bridge --------------------------------------------------------

const REP = 3.5;
/** Bridge reps that pause `pause` seconds at the top (the synth has no pause of its own). */
const withPause = (pause) => (t) => {
  const cycle = REP + pause;
  const n = Math.floor(t / cycle);
  const u = t - n * cycle;
  const local = u < REP / 2 ? u : u < REP / 2 + pause ? REP / 2 : u - pause;
  return n * REP + local;
};

test("bridge: full reps held 2 s are clean", () => {
  const { events } = run(new BridgeAnalyzer(), "gluteBridge", (REP + 2) * 3 + 0.5, { repSeconds: REP }, withPause(2));
  assert.equal(events.length, 3);
  for (const e of events) assert.deepEqual(e.faults, [], JSON.stringify(e));
});

test("bridge: no pause at the top is short-hold", () => {
  const { events } = run(new BridgeAnalyzer(), "gluteBridge", REP * 3 + 0.5, { repSeconds: REP });
  assert.equal(events.length, 3);
  for (const e of events) assert.ok(e.faults.includes("short-hold"));
});

test("bridge: hips not lifted high enough is hips-low or not counted", () => {
  const { events } = run(new BridgeAnalyzer(), "gluteBridge", (REP + 2) * 3 + 0.5, { repSeconds: REP, flaws: { hipsLow: 1 } }, withPause(2));
  assert.ok(events.length > 0, "the low bridge should still be seen");
  for (const e of events) assert.ok(e.shallow || e.faults.includes("hips-low"), JSON.stringify(e));
});

test("bridge: standing up is out of view, never a rep", () => {
  const { events, last } = run(new BridgeAnalyzer(), "tke", 6, { repSeconds: 3 });
  assert.equal(events.length, 0);
  assert.equal(last.inView, false);
});

// ---- Terminal knee extension --------------------------------------------

test("tke: straightening the right knee fully is a clean rep", () => {
  const { events } = run(new TkeAnalyzer(), "tke", 3 * 3 + 0.2, { repSeconds: 3 });
  assert.equal(events.length, 3);
  for (const e of events) {
    assert.equal(e.side, "right");
    assert.deepEqual(e.faults, []);
  }
});

// MediaPipe reads a straight knee as 9-15° from the side, so "short of straight" starts at 16°.
test("tke: stopping 24° short of straight (how the posed body read 18° short) is knee-bent", () => {
  const { events } = run(new TkeAnalyzer(), "tke", 3 * 3 + 0.2, { repSeconds: 3, flaws: { kneeBent: 2 } });
  assert.equal(events.length, 3);
  for (const e of events) assert.ok(e.faults.includes("knee-bent"));
});

test("tke: leaning the trunk forward is flagged", () => {
  const { events } = run(new TkeAnalyzer(), "tke", 3 * 3 + 0.2, { repSeconds: 3, flaws: { trunk: 1 } });
  assert.ok(events.length >= 2);
  for (const e of events) assert.ok(e.faults.includes("trunk-forward"));
});

// ---- With camera-like noise (±1 cm) -------------------------------------

test("noise: clean reps and holds stay clean and counted", () => {
  const bal = run(new BalanceAnalyzer(30), "singleLegBalance", 35, {}, (t) => t, (t) => t < 2, 0.01).events;
  assert.equal(bal.length, 1);
  assert.deepEqual(bal[0].faults, []);
  const br = run(new BridgeAnalyzer(), "gluteBridge", (REP + 2) * 3 + 0.5, { repSeconds: REP }, withPause(2), () => false, 0.01).events;
  assert.equal(br.length, 3);
  for (const e of br) assert.deepEqual(e.faults, [], JSON.stringify(e));
  const tk = run(new TkeAnalyzer(), "tke", 3 * 3 + 0.2, { repSeconds: 3 }, (t) => t, () => false, 0.01).events;
  assert.equal(tk.length, 3);
  for (const e of tk) assert.deepEqual(e.faults, [], JSON.stringify(e));
});

test("noise: the mistakes are still caught", () => {
  const br = run(new BridgeAnalyzer(), "gluteBridge", (REP + 2) * 3 + 0.5, { repSeconds: REP, flaws: { hipsLow: 1 } }, withPause(2), () => false, 0.01).events;
  assert.ok(br.length > 0 && br.every((e) => e.shallow || e.faults.includes("hips-low")));
  const tk = run(new TkeAnalyzer(), "tke", 3 * 3 + 0.2, { repSeconds: 3, flaws: { kneeBent: 2 } }, (t) => t, () => false, 0.01).events;
  assert.ok(tk.length >= 2 && tk.every((e) => e.faults.includes("knee-bent")), JSON.stringify(tk));
});

test("tke: standing still on straight legs counts nothing", () => {
  const { events } = run(new TkeAnalyzer(), "singleLegBalance", 5, {}, (t) => t, () => true);
  assert.equal(events.length, 0);
});
