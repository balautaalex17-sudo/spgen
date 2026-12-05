// Runs ExerciseSupervisor (the meeting's scorer) on check.mjs's synthetic squats, to see which events it emits.
// Run from the repo root: npx -y tsx work/meeting-check/probe.ts
import { ExerciseSupervisor } from "../../src/lib/meeting/supervise";

const P = { nose: 0, lShoulder: 11, rShoulder: 12, lHip: 23, rHip: 24, lKnee: 25, rKnee: 26, lAnkle: 27, rAnkle: 28 };
const blank = () => Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 1 }));
function squatPose(flex: number, kneeIn: number, L = 0.45) {
  const w = blank();
  const a = (flex / 2) * (Math.PI / 180);
  w[P.lHip] = { x: 0.1, y: 0, z: 0, visibility: 1 };
  w[P.rHip] = { x: -0.1, y: 0, z: 0, visibility: 1 };
  const shift = kneeIn * Math.min(1, flex / 65);
  w[P.lKnee] = { x: 0.1 - shift, y: L * Math.cos(a), z: -L * Math.sin(a), visibility: 1 };
  w[P.lAnkle] = { x: 0.1, y: 2 * L * Math.cos(a), z: 0, visibility: 1 };
  w[P.rKnee] = { x: -0.1, y: 0.35, z: -0.25, visibility: 1 };
  w[P.rAnkle] = { x: -0.1, y: 0.45, z: 0.1, visibility: 1 };
  w[P.lShoulder] = { x: 0.18, y: -0.5, z: 0, visibility: 1 };
  w[P.rShoulder] = { x: -0.18, y: -0.5, z: 0, visibility: 1 };
  w[P.nose] = { x: 0, y: -0.7, z: -0.05, visibility: 1 };
  const img = w.map((p) => ({ x: 0.5 + p.x * 0.5, y: 0.4 + p.y * 0.5, z: p.z, visibility: 1 }));
  return { img, world: w };
}
const kneeIn = Number(process.argv[2] ?? 0.4);
const sup = new ExerciseSupervisor("squat");
let t = 0;
const step = (flex: number, k: number) => {
  const { img, world } = squatPose(flex, k);
  const f = sup.update(img, world, t, 1);
  t += 1 / 30;
  if (f.done) console.log("rep", JSON.stringify(f.done));
  return f;
};
for (let i = 0; i < 45; i++) step(0, 0);
for (let rep = 0; rep < 2; rep++) {
  let worst: string[] = [];
  for (let i = 0; i <= 30; i++) { const f = step((65 * i) / 30, kneeIn); if (f.faults.length) worst = f.faults as string[]; }
  for (let i = 30; i >= 0; i--) step((65 * i) / 30, kneeIn);
  for (let i = 0; i < 20; i++) step(0, 0);
  console.log("frame faults seen going down:", worst);
}

// Same frames straight into HalfSquatAnalyzer (no facing fix, no smoothing), as scripts/motion.test.mjs does.
import { HalfSquatAnalyzer } from "../../src/lib/motion";
for (const standing of [45, 0]) {
  const an = new HalfSquatAnalyzer(1);
  let tt = 0;
  const feed = (flex: number, k: number) => {
    const { img, world } = squatPose(flex, k);
    const r = an.update(img as never, world as never, tt);
    tt += 1 / 30;
    if (r.event) console.log(`direct (standing ${standing}):`, JSON.stringify(("faults" in r.event.result && r.event.result.faults) || r.event.result));
  };
  for (let i = 0; i < standing; i++) feed(0, 0);
  for (let i = 0; i <= 30; i++) feed(5 + (60 * i) / 30, kneeIn);
  for (let i = 30; i >= 0; i--) feed(5 + (60 * i) / 30, kneeIn);
  for (let i = 0; i < 5; i++) feed(5, kneeIn);
  console.log("worstDrift", JSON.stringify((an as unknown as { stats: unknown }).stats));
}
