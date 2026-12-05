// Demonstrative motion: a simple 3D body (metres, x = the person's left, y up, z forward)
// posed per exercise and projected into the same 13-point image space the camera produces.
// It stands in for a therapist's recording until real ones exist, and the screens label it so.
import type { MotionKey, RuleKey, View } from "@/lib/data/catalog";
import type { Frame } from "@/lib/pose/format";

type V3 = [number, number, number];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rad = (d: number) => (d * Math.PI) / 180;

// Body proportions for a 1.75 m adult.
const B = { hipHalf: 0.095, shoulderHalf: 0.19, thigh: 0.44, shin: 0.43, trunk: 0.5, upperArm: 0.29, forearm: 0.26, ankleY: 0.08 };

/** Two-link solve: the middle joint between a and b, bending toward `hint`. */
function ik(a: V3, b: V3, l1: number, l2: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = len(ab);
  const u = unit(ab);
  d = Math.min(d, l1 + l2 - 1e-4);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const r = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  let p = sub(hint, mul(u, dot(hint, u)));
  if (len(p) < 1e-6) p = [0, 0, 1];
  return add(add(a, mul(u, along)), mul(unit(p), r));
}

type Body = {
  pelvis: V3;
  /** Unit vector across the pelvis toward the person's left. */
  pelvisAxis?: V3;
  /** Explicit shoulder midpoint; otherwise pelvis + trunk × trunk length. */
  shoulderMid?: V3;
  trunk?: V3;
  ankles: { L: V3; R: V3 };
  kneeHint: { L: V3; R: V3 };
  wrists?: { L: V3; R: V3 };
  elbows?: { L?: V3; R?: V3 };
  elbowHint?: { L: V3; R: V3 };
};

/** 13 points in 3D, in our format order. */
function pose(b: Body): V3[] {
  const latP = b.pelvisAxis ?? [1, 0, 0];
  const hipL = add(b.pelvis, mul(latP, B.hipHalf));
  const hipR = sub(b.pelvis, mul(latP, B.hipHalf));
  const sm = b.shoulderMid ?? add(b.pelvis, mul(unit(b.trunk ?? [0, 1, 0]), B.trunk));
  const trunk = unit(sub(sm, b.pelvis));
  const latS = unit(sub([1, 0, 0], mul(trunk, dot([1, 0, 0], trunk))));
  const fwd = cross(latS, trunk);
  const shL = add(sm, mul(latS, B.shoulderHalf));
  const shR = sub(sm, mul(latS, B.shoulderHalf));
  const nose = add(add(sm, mul(trunk, 0.19)), mul(fwd, 0.08));
  const wrists = b.wrists ?? {
    L: add(shL, [0.05, -0.53, 0.03]),
    R: add(shR, [-0.05, -0.53, 0.03]),
  };
  const eh = b.elbowHint ?? { L: [0.3, 0, -1], R: [-0.3, 0, -1] };
  const elL = b.elbows?.L ?? ik(shL, wrists.L, B.upperArm, B.forearm, eh.L);
  const elR = b.elbows?.R ?? ik(shR, wrists.R, B.upperArm, B.forearm, eh.R);
  const knL = ik(hipL, b.ankles.L, B.thigh, B.shin, b.kneeHint.L);
  const knR = ik(hipR, b.ankles.R, B.thigh, B.shin, b.kneeHint.R);
  return [nose, shL, shR, elL, elR, wrists.L, wrists.R, hipL, hipR, knL, knR, b.ankles.L, b.ankles.R];
}

/** Smooth 0 → 1 → 0 over one repetition. */
const wave = (u: number) => (1 - Math.cos(2 * Math.PI * u)) / 2;
const frac = (x: number) => x - Math.floor(x);

export type Flaws = Partial<Record<RuleKey, number>>;
export type SynthOpts = {
  /** 0..1 strength of each mistake. */
  flaws?: Flaws;
  /** Seconds per repetition. */
  repSeconds?: number;
  /** Random jitter in image units, like a camera's. */
  noise?: number;
  seed?: number;
  /** Hold exercises: both feet down, between holds. */
  rest?: boolean;
};

type Camera = { view: View; aspect: number; k: number; floor: number; cx?: number };

/** Framing per motion. Lying exercises use a landscape frame. */
export const MOTION_CAMERA: Record<MotionKey, Camera> = {
  singleLegSquat: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  singleLegBalance: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  discBalance: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  lateralWalk: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  goalpost: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  handUpBack: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  bandExternalRotation: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  tke: { view: "lateral", aspect: 4 / 3, k: 0.48, floor: 0.94 },
  heelRaise: { view: "lateral", aspect: 4 / 3, k: 0.46, floor: 0.94 },
  gluteBridge: { view: "lateral", aspect: 4 / 3, k: 0.6, floor: 0.82, cx: 0.0 },
  shoulderTaps: { view: "lateral", aspect: 4 / 3, k: 0.55, floor: 0.86, cx: 0.0 },
  foamRoll: { view: "lateral", aspect: 4 / 3, k: 0.58, floor: 0.84, cx: 0.0 },
  lateralRaise: { view: "fata", aspect: 3 / 4, k: 0.44, floor: 0.93 },
  pendulum: { view: "lateral", aspect: 4 / 3, k: 0.5, floor: 0.92, cx: 0.2 },
  bandRow: { view: "lateral", aspect: 4 / 3, k: 0.46, floor: 0.94, cx: 0.15 },
  frontRaise: { view: "lateral", aspect: 4 / 3, k: 0.44, floor: 0.95, cx: 0.05 },
  catCow: { view: "lateral", aspect: 4 / 3, k: 0.62, floor: 0.8, cx: -0.17 },
  birdDog: { view: "lateral", aspect: 4 / 3, k: 0.55, floor: 0.8, cx: -0.16 },
  deadBug: { view: "lateral", aspect: 4 / 3, k: 0.55, floor: 0.8, cx: -0.2 },
  kneeToChest: { view: "lateral", aspect: 4 / 3, k: 0.6, floor: 0.82, cx: -0.18 },
  hipHinge: { view: "lateral", aspect: 4 / 3, k: 0.46, floor: 0.94, cx: 0.08 },
  childPose: { view: "lateral", aspect: 4 / 3, k: 0.62, floor: 0.8, cx: -0.17 },
  calfStretch: { view: "lateral", aspect: 4 / 3, k: 0.46, floor: 0.94, cx: 0.05 },
  stepUp: { view: "lateral", aspect: 4 / 3, k: 0.42, floor: 0.95, cx: 0.17 },
  lunge: { view: "lateral", aspect: 4 / 3, k: 0.46, floor: 0.94, cx: 0.3 },
  squat: { view: "fata", aspect: 3 / 4, k: 0.46, floor: 0.93 },
  hops: { view: "fata", aspect: 3 / 4, k: 0.44, floor: 0.92 },
};

function project(points: V3[], cam: Camera): Frame {
  const { aspect, k, floor } = cam;
  const cx = cam.cx ?? 0;
  return points.map(([X, Y, Z]) =>
    cam.view === "fata"
      ? { x: 0.5 + (X * k) / aspect, y: floor - Y * k, z: (-Z * k) / aspect, v: 1 }
      : { x: 0.5 + ((Z - cx) * k) / aspect, y: floor - Y * k, z: (X * k) / aspect, v: X > 0.02 ? 0.85 : 1 },
  );
}

// Deterministic noise so the same recording looks the same on every screen.
function noiseAt(seed: number, t: number, i: number, axis: number) {
  const s = Math.sin(seed * 12.9898 + t * 78.233 * (1 + axis) + i * 37.719) * 43758.5453;
  return (s - Math.floor(s)) * 2 - 1;
}

function standing(opts: { pelvis: V3; ankles: { L: V3; R: V3 }; kneeHint?: { L: V3; R: V3 }; trunk?: V3; pelvisAxis?: V3; wrists?: Body["wrists"]; elbows?: Body["elbows"]; elbowHint?: Body["elbowHint"] }) {
  return pose({
    pelvis: opts.pelvis,
    pelvisAxis: opts.pelvisAxis,
    trunk: opts.trunk,
    ankles: opts.ankles,
    kneeHint: opts.kneeHint ?? { L: [0, 0, 1], R: [0, 0, 1] },
    wrists: opts.wrists,
    elbows: opts.elbows,
    elbowHint: opts.elbowHint,
  });
}

/** Height of the hip above the ankle for a knee bend of `flex` degrees, shin and thigh sharing the lean. */
function hipHeight(flex: number) {
  const half = rad(flex / 2);
  return B.shin * Math.cos(half) + B.thigh * Math.cos(half);
}

type Gen = (t: number, f: Flaws, rep: number, rest: boolean) => V3[];

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** Eased 0 → 1 as x goes 0 → 1. */
const smooth = (x: number) => {
  const c = clamp01(x);
  return c * c * (3 - 2 * c);
};
/** Longest hip-to-ankle reach, just short of a locked knee. */
const LEG = B.thigh + B.shin - 0.001;
const ARM = B.upperArm + B.forearm;
/** A straight arm from the shoulder along `dir`: [elbow, wrist]. */
function straightArm(sh: V3, dir: V3): [V3, V3] {
  const u = unit(dir);
  return [add(sh, mul(u, B.upperArm)), add(sh, mul(u, ARM - 0.002))];
}
/** Distance hip–ankle for a knee bent `flex` degrees. */
const legSpan = (flex: number) => Math.min(LEG, Math.sqrt(B.thigh ** 2 + B.shin ** 2 + 2 * B.thigh * B.shin * Math.cos(rad(flex))));
/** Highest the hip can sit above `ankle` (horizontal offset from it known) with the knee bent `flex`. */
function hipAbove(ankle: V3, hipX: number, hipZ: number, flex = 0) {
  const d = legSpan(flex);
  return ankle[1] + Math.sqrt(Math.max(0, d * d - (hipX - ankle[0]) ** 2 - (hipZ - ankle[2]) ** 2));
}
/** Pull a free foot toward the hip when the leg can't reach it (the heel lifts, the foot leaves the floor). */
function reach(hip: V3, ankle: V3): V3 {
  const v = sub(ankle, hip);
  return len(v) > LEG ? add(hip, mul(unit(v), LEG)) : ankle;
}
const STAND_Y = B.ankleY + hipHeight(3);
const FEET = { L: [0.11, B.ankleY, 0] as V3, R: [-0.11, B.ankleY, 0] as V3 };

// On hands and knees: hands under the shoulders, knees under the hips, shins flat on the mat.
const QUAD = {
  sm: [0, 0.585, 0.245] as V3,
  pelvis: [0, 0.5, -0.245] as V3,
  wrists: { L: [0.19, 0.035, 0.265] as V3, R: [-0.19, 0.035, 0.265] as V3 },
  knees: { L: [0.095, 0.06, -0.245] as V3, R: [-0.095, 0.06, -0.245] as V3 },
  ankles: { L: [0.1, 0.06, -0.675] as V3, R: [-0.1, 0.06, -0.675] as V3 },
};
const QUAD_ARM_HINT = { L: [0.3, 0, -1] as V3, R: [-0.3, 0, -1] as V3 };

const GENERATORS: Record<MotionKey, Gen> = {
  // Stand on the right (operated) leg, left foot lifted forward, sit back to about 60°.
  singleLegSquat(t, f, rep) {
    const u = frac(t / rep);
    const s = wave(u);
    const flex = 62 * s * (1 - 0.5 * (f.depth ?? 0));
    const ankleR: V3 = [-0.1, B.ankleY, 0];
    const drop = rad(1 + 9 * (f.pelvis ?? 0) * s);
    const axis: V3 = [Math.cos(drop), -Math.sin(drop), 0];
    const hipR: V3 = [ankleR[0] + 0.005, B.ankleY + hipHeight(flex), 0.0];
    const pelvis = add(hipR, mul(axis, B.hipHalf));
    const lean = rad(0.35 * flex);
    const side = rad(-15 * (f.trunk ?? 0) * s);
    const trunk = unit([Math.sin(side), Math.cos(lean), Math.sin(lean)]);
    const hipL = add(pelvis, mul(axis, B.hipHalf));
    const ankleL = add(hipL, [0.01, -0.62, 0.3]);
    const medial = 0.05 + 0.42 * (f.valgus ?? 0) * Math.min(1, s * 1.4);
    const p = standing({ pelvis, pelvisAxis: axis, trunk, ankles: { L: ankleL, R: ankleR }, kneeHint: { L: [0, -0.2, 1], R: [medial, 0, 1] } });
    // Hands on the hips.
    p[5] = add(p[7], [0.07, 0.06, 0.03]);
    p[6] = add(p[8], [-0.07, 0.06, 0.03]);
    p[3] = add(p[1], [0.16, -0.17, -0.1]);
    p[4] = add(p[2], [-0.16, -0.17, -0.1]);
    return p;
  },

  // Stand on the right leg for the whole hold; the left foot taps down if `footDown`.
  singleLegBalance(t, f, _rep, rest) {
    const sway = 0.012 * Math.sin(t * 2.1) + 0.006 * Math.sin(t * 5.3 + 1);
    const touchCycle = frac(t / 12);
    const touching = rest || ((f.footDown ?? 0) > 0.5 && touchCycle > 0.82);
    const ankleR: V3 = [-0.1, B.ankleY, 0];
    const pelvis: V3 = [ankleR[0] + B.hipHalf + sway, B.ankleY + hipHeight(6), 0];
    const ankleL: V3 = touching ? [0.1, B.ankleY, 0.02] : [0.06, B.ankleY + 0.24, -0.12];
    const side = rad(2 * Math.sin(t * 1.7) + 14 * (f.trunk ?? 0));
    return standing({
      pelvis,
      trunk: unit([Math.sin(side), 1, 0.02]),
      ankles: { L: ankleL, R: ankleR },
      kneeHint: { L: [0, 0, 1], R: [0, 0, 1] },
      wrists: { L: add(pelvis, [0.17, 0.06, 0.03]), R: add(pelvis, [-0.17, 0.06, 0.03]) },
      elbowHint: { L: [1, 0, -0.4], R: [-1, 0, -0.4] },
    });
  },

  discBalance(t, f, _rep, rest) {
    const sway = 0.02 * Math.sin(t * 2.6) + 0.01 * Math.sin(t * 6.1 + 2);
    const ankleR: V3 = [-0.1, B.ankleY + 0.06, 0];
    const pelvis: V3 = [ankleR[0] + B.hipHalf + sway, ankleR[1] + hipHeight(10), 0];
    const touching = rest || ((f.footDown ?? 0) > 0.5 && frac(t / 10) > 0.8);
    const ankleL: V3 = touching ? [0.12, B.ankleY, 0.03] : [0.06, B.ankleY + 0.26, -0.1];
    return standing({
      pelvis,
      trunk: unit([Math.sin(rad(3 * Math.sin(t * 2.2) + 14 * (f.trunk ?? 0))), 1, 0.03]),
      ankles: { L: ankleL, R: ankleR },
      wrists: { L: add(pelvis, [0.3, 0.2, 0.05]), R: add(pelvis, [-0.3, 0.2, 0.05]) },
      elbowHint: { L: [1, -0.5, 0], R: [-1, -0.5, 0] },
    });
  },

  // Feet in a mini band, small steps out and back, knees bent about 40°.
  lateralWalk(t, f, rep) {
    const u = frac(t / rep);
    const sep = 0.25 + 0.17 * wave(u);
    const center = 0.06 * Math.sin((2 * Math.PI * t) / (rep * 4));
    const ankleL: V3 = [center + sep / 2, B.ankleY, 0];
    const ankleR: V3 = [center - sep / 2, B.ankleY, 0];
    const pelvis: V3 = [center, B.ankleY + hipHeight(40) - 0.01, -0.02];
    const m = 0.7 * (f.valgus ?? 0);
    return standing({
      pelvis,
      trunk: unit([0, 1, 0.25]),
      ankles: { L: ankleL, R: ankleR },
      kneeHint: { L: [0.08 - m, 0, 1], R: [-0.08 + m, 0, 1] },
      wrists: { L: add(pelvis, [0.12, 0.12, 0.28]), R: add(pelvis, [-0.12, 0.12, 0.28]) },
      elbowHint: { L: [1, -1, 0], R: [-1, -1, 0] },
    });
  },

  // Both arms out at shoulder height, elbows at 90°, forearms rotate from forward to up.
  goalpost(t, f, rep) {
    const s = wave(frac(t / rep));
    const r = rad(90 * s);
    const pelvis: V3 = [0, B.ankleY + hipHeight(3), 0];
    const base = standing({ pelvis, ankles: { L: [0.11, B.ankleY, 0], R: [-0.11, B.ankleY, 0] } });
    const abd = rad(90 - 22 * (f.elbowDrop ?? 0));
    const [shL, shR] = [base[1], base[2]];
    const elL = add(shL, [B.upperArm * Math.sin(abd), -B.upperArm * Math.cos(abd), 0]);
    const elR = add(shR, [-B.upperArm * Math.sin(abd), -B.upperArm * Math.cos(abd), 0]);
    const fore: V3 = [0, B.forearm * Math.sin(r), B.forearm * Math.cos(r)];
    base[3] = elL;
    base[4] = elR;
    base[5] = add(elL, fore);
    base[6] = add(elR, fore);
    return base;
  },

  // Right hand slides up the back from the waist toward the shoulder blade.
  handUpBack(t, f, rep) {
    const s = wave(frac(t / rep));
    const pelvis: V3 = [0, B.ankleY + hipHeight(3), 0];
    const side = rad(12 * (f.trunk ?? 0) * s);
    const base = standing({ pelvis, trunk: unit([Math.sin(side), 1, 0]), ankles: { L: [0.11, B.ankleY, 0], R: [-0.11, B.ankleY, 0] } });
    const wristR: V3 = [-0.03, pelvis[1] + 0.04 + 0.3 * s, -0.13];
    base[6] = wristR;
    base[4] = ik(base[2], wristR, B.upperArm, B.forearm, [-1, -0.3, -0.6]);
    return base;
  },

  // Band behind the right knee: from 30° bent to fully straight.
  tke(t, f, rep) {
    const s = wave(frac(t / rep));
    const flexMin = 0 + 12 * (f.kneeBent ?? 0);
    const flex = 30 - (30 - flexMin) * s;
    const ankleR: V3 = [-0.1, B.ankleY, 0];
    const hipZ = -0.02;
    const pelvis: V3 = [0, B.ankleY + hipHeight(flex), hipZ];
    const lean = rad(4 + 16 * (f.trunk ?? 0));
    return standing({
      pelvis,
      trunk: unit([0, Math.cos(lean), Math.sin(lean)]),
      ankles: { L: [0.1, B.ankleY, -0.22], R: ankleR },
      kneeHint: { L: [0, 0, 1], R: [0, 0, 1] },
    });
  },

  // Both heels lift; hands rest on a chair back in front.
  heelRaise(t, f, rep) {
    const s = wave(frac(t / rep));
    const lift = 0.065 * s;
    const pelvis: V3 = [0, B.ankleY + lift + hipHeight(2), 0];
    const lean = rad(3 + 18 * (f.trunk ?? 0));
    return standing({
      pelvis,
      trunk: unit([0, Math.cos(lean), Math.sin(lean)]),
      ankles: { L: [0.1, B.ankleY + lift, 0.02], R: [-0.1, B.ankleY + lift, 0] },
      wrists: { L: [0.18, 0.98, 0.38], R: [-0.18, 0.98, 0.38] },
      elbowHint: { L: [0.4, -1, 0], R: [-0.4, -1, 0] },
    });
  },

  // On the back, knees bent, hips lift until shoulders, hips and knees line up.
  gluteBridge(t, f, rep) {
    const s = wave(frac(t / rep));
    const liftMax = 0.26 * (1 - 0.6 * (f.hipsLow ?? 0));
    const sm: V3 = [0, 0.1, -0.62];
    const pelvis: V3 = [0, 0.11 + liftMax * s, -0.08 + 0.05 * s];
    const ankles = { L: [0.11, B.ankleY, 0.4] as V3, R: [-0.11, B.ankleY, 0.4] as V3 };
    const p = pose({
      pelvis,
      shoulderMid: sm,
      ankles,
      kneeHint: { L: [0, 1, 0.2], R: [0, 1, 0.2] },
      wrists: { L: [0.24, 0.05, -0.1], R: [-0.24, 0.05, -0.1] },
      elbowHint: { L: [0.3, 1, 0], R: [-0.3, 1, 0] },
    });
    return p;
  },

  // High plank on the hands; each half-cycle one hand taps the opposite shoulder.
  shoulderTaps(t, f, rep) {
    const half = t / rep;
    const k = Math.floor(half);
    const u = frac(half);
    const tapSide = k % 2 === 0 ? "R" : "L";
    const s = Math.sin(Math.PI * Math.min(1, u * 1.25)) * (u < 0.8 ? 1 : 0);
    const sm: V3 = [0, 0.53, 0.55];
    const anklesMid: V3 = [0, 0.07, -0.95];
    const onLine = lerp3(anklesMid, sm, 0.62);
    const sag = 0.02 + 0.13 * (f.hipsLow ?? 0);
    const rock = rad((2 + 16 * (f.hipRock ?? 0)) * s) * (tapSide === "R" ? 1 : -1);
    const pelvis: V3 = [0, onLine[1] - sag, onLine[2]];
    const axis: V3 = [Math.cos(rock), Math.sin(rock), 0];
    const handL: V3 = [0.17, 0.04, 0.56];
    const handR: V3 = [-0.17, 0.04, 0.56];
    const shL = add(sm, [B.shoulderHalf, 0, 0]);
    const shR = add(sm, [-B.shoulderHalf, 0, 0]);
    const wrists = {
      L: tapSide === "L" ? lerp3(handL, add(shR, [0.02, 0.02, -0.06]), s) : handL,
      R: tapSide === "R" ? lerp3(handR, add(shL, [-0.02, 0.02, -0.06]), s) : handR,
    };
    return pose({
      pelvis,
      pelvisAxis: axis,
      shoulderMid: sm,
      ankles: { L: [0.13, 0.07, -0.95], R: [-0.13, 0.07, -0.95] },
      kneeHint: { L: [0, -1, 0], R: [0, -1, 0] },
      wrists,
      elbowHint: { L: [0.5, -0.3, -1], R: [-0.5, -0.3, -1] },
    });
  },

  // Face down on the forearms, front of the thigh on the roller, rolling hip to knee.
  foamRoll(t, _f, rep) {
    const s = wave(frac(t / rep));
    const shift = -0.16 * s;
    const sm: V3 = [0, 0.34, 0.6 + shift];
    const pelvis: V3 = [0, 0.24, 0.02 + shift];
    return pose({
      pelvis,
      shoulderMid: sm,
      ankles: { L: [0.12, 0.1, -0.86 + shift], R: [-0.12, 0.12, -0.86 + shift] },
      kneeHint: { L: [0, -1, 0], R: [0, -1, 0] },
      wrists: { L: [0.12, 0.04, 0.9 + shift], R: [-0.12, 0.04, 0.9 + shift] },
      elbows: { L: [0.16, 0.04, 0.64 + shift], R: [-0.16, 0.04, 0.64 + shift] },
    });
  },

  // Right elbow tucked at the waist, forearm swings outward against the band.
  bandExternalRotation(t, f, rep) {
    const s = wave(frac(t / rep));
    const r = rad(60 * s);
    const pelvis: V3 = [0, B.ankleY + hipHeight(3), 0];
    const side = rad(14 * (f.trunk ?? 0) * s);
    const base = standing({ pelvis, trunk: unit([Math.sin(side), 1, 0]), ankles: { L: [0.11, B.ankleY, 0], R: [-0.11, B.ankleY, 0] } });
    const elR = add(base[2], [0.01, -B.upperArm, 0.02]);
    base[4] = elR;
    base[6] = add(elR, [-B.forearm * Math.sin(r), 0, B.forearm * Math.cos(r)]);
    return base;
  },

  // Both arms straight, raised sideways from the thighs to shoulder height.
  lateralRaise(t, _f, rep) {
    const s = wave(frac(t / rep));
    const a = rad(8 + 82 * s);
    const p = standing({ pelvis: [0, STAND_Y, 0], ankles: FEET });
    const [elL, wrL] = straightArm(p[1], [Math.sin(a), -Math.cos(a), 0.04]);
    const [elR, wrR] = straightArm(p[2], [-Math.sin(a), -Math.cos(a), 0.04]);
    p[3] = elL;
    p[4] = elR;
    p[5] = wrL;
    p[6] = wrR;
    return p;
  },

  // Bent forward about 70°, left hand on a chair back; the right arm hangs and draws small circles.
  pendulum(t, _f, rep) {
    const w = (2 * Math.PI * t) / rep;
    const ankles = { L: [0.1, B.ankleY, 0.1] as V3, R: [-0.1, B.ankleY, -0.18] as V3 };
    const pelvis: V3 = [0.008 * Math.sin(w), 0.91, -0.12];
    const lean = rad(70);
    const p = standing({
      pelvis,
      trunk: [0, Math.cos(lean), Math.sin(lean)],
      ankles,
      kneeHint: { L: [0, 0, 1], R: [0, 0, 1] },
      wrists: { L: [0.2, 0.86, 0.6], R: [-0.2, 0.5, 0.4] },
      elbowHint: { L: [1, 0.2, -0.3], R: [-0.3, 0, -1] },
    });
    const [elR, wrR] = straightArm(p[2], [0.17 * Math.cos(w), -1, 0.17 * Math.sin(w)]);
    p[4] = elR;
    p[6] = wrR;
    return p;
  },

  // Band anchored in front at chest height: straight arms pull the elbows back past the trunk.
  bandRow(t, f, rep) {
    const s = wave(frac(t / rep));
    const lean = rad(-20 * (f.trunk ?? 0) * s);
    const p = standing({ pelvis: [0, STAND_Y, -0.02], trunk: [0, Math.cos(lean), Math.sin(lean)], ankles: FEET });
    const start: V3 = [0.03, -0.06, 0.545];
    const end: V3 = [0.04, -0.24, 0.1];
    const relL = lerp3(start, end, s);
    const wrL = add(p[1], relL);
    const wrR = add(p[2], [-relL[0], relL[1], relL[2]]);
    p[5] = wrL;
    p[6] = wrR;
    p[3] = ik(p[1], wrL, B.upperArm, B.forearm, [0.2, -0.4, -1]);
    p[4] = ik(p[2], wrR, B.upperArm, B.forearm, [-0.2, -0.4, -1]);
    return p;
  },

  // Straight arms raised forward from the thighs to about 150°, overhead.
  frontRaise(t, f, rep) {
    const s = wave(frac(t / rep));
    const a = rad(5 + 145 * s);
    const lean = rad(-20 * (f.trunk ?? 0) * s);
    const p = standing({ pelvis: [0, STAND_Y, 0], trunk: [0, Math.cos(lean), Math.sin(lean)], ankles: FEET });
    const [elL, wrL] = straightArm(p[1], [0.03, -Math.cos(a), Math.sin(a)]);
    const [elR, wrR] = straightArm(p[2], [-0.03, -Math.cos(a), Math.sin(a)]);
    p[3] = elL;
    p[4] = elR;
    p[5] = wrL;
    p[6] = wrR;
    return p;
  },

  // On hands and knees: the back rounds up with the head tucked (cat), then sags with the head up (cow).
  catCow(t, _f, rep) {
    const c = Math.sin(2 * Math.PI * frac(t / rep));
    const cat = Math.max(0, c);
    const cow = Math.max(0, -c);
    const sm = add(QUAD.sm, [0, -0.005 * cat - 0.025 * cow, 0.01 * cat]);
    const pelvis = add(QUAD.pelvis, [0, -0.01 * cow, 0]);
    const p = pose({
      pelvis,
      shoulderMid: sm,
      ankles: QUAD.ankles,
      kneeHint: { L: [0, -1, 1], R: [0, -1, 1] },
      wrists: QUAD.wrists,
      elbowHint: QUAD_ARM_HINT,
    });
    p[0] = add(sm, [0, -0.044 - 0.1 * cat + 0.12 * cow, 0.2 - 0.06 * cat - 0.03 * cow]);
    return p;
  },

  // On hands and knees: one arm reaches forward and the opposite leg back, then the other pair.
  birdDog(t, f, rep) {
    const k = Math.floor(t / rep);
    const e = smooth(Math.min(1, wave(frac(t / rep)) * 1.35));
    const arm = k % 2 === 0 ? "R" : "L";
    const leg = arm === "R" ? "L" : "R";
    const r = rad((1.5 + 14 * (f.hipRock ?? 0)) * e) * (leg === "L" ? 1 : -1);
    const axis: V3 = [Math.cos(r), Math.sin(r), 0];
    const hip = leg === "L" ? add(QUAD.pelvis, mul(axis, B.hipHalf)) : sub(QUAD.pelvis, mul(axis, B.hipHalf));
    const phi = rad(85 * e);
    const knee = add(hip, mul([0, -Math.cos(phi), -Math.sin(phi)], B.thigh));
    const ankle = add(knee, [0, 0, -B.shin]);
    const ankles = { ...QUAD.ankles, [leg]: ankle };
    const kneeHint = { L: [0, -1, 1] as V3, R: [0, -1, 1] as V3, [leg]: sub(knee, hip) };
    const p = pose({ pelvis: QUAD.pelvis, pelvisAxis: axis, shoulderMid: QUAD.sm, ankles, kneeHint, wrists: QUAD.wrists, elbowHint: QUAD_ARM_HINT });
    const th = rad(90 * e);
    const [el, wr] = straightArm(arm === "L" ? p[1] : p[2], [0, -Math.cos(th), Math.sin(th)]);
    p[arm === "L" ? 3 : 4] = el;
    p[arm === "L" ? 5 : 6] = wr;
    return p;
  },

  // On the back, arms to the ceiling, hips and knees at 90°: one arm goes overhead while the opposite leg straightens.
  deadBug(t, _f, rep) {
    const k = Math.floor(t / rep);
    const e = smooth(Math.min(1, wave(frac(t / rep)) * 1.25));
    const arm = k % 2 === 0 ? "R" : "L";
    const pelvis: V3 = [0, 0.11, -0.1];
    const sm: V3 = [0, 0.1, -0.6];
    const legOf = (s: "L" | "R", m: number) => {
      const hip = add(pelvis, [s === "L" ? B.hipHalf : -B.hipHalf, 0, 0]);
      const a = rad(78 * m);
      const b = rad(90 - 8 * m);
      const knee = add(hip, mul([0, Math.cos(a), Math.sin(a)], B.thigh));
      return { knee, ankle: add(knee, mul([0, Math.cos(b), Math.sin(b)], B.shin)), hint: sub(knee, hip) };
    };
    const L = legOf("L", arm === "R" ? e : 0);
    const R = legOf("R", arm === "L" ? e : 0);
    const p = pose({ pelvis, shoulderMid: sm, ankles: { L: L.ankle, R: R.ankle }, kneeHint: { L: L.hint, R: R.hint } });
    for (const s of ["L", "R"] as const) {
      const th = rad(s === arm ? 75 * e : 0);
      const [el, wr] = straightArm(s === "L" ? p[1] : p[2], [0, Math.cos(th), -Math.sin(th)]);
      p[s === "L" ? 3 : 4] = el;
      p[s === "L" ? 5 : 6] = wr;
    }
    return p;
  },

  // On the back, knees bent: both hands pull one knee to the chest, hold, then the other.
  kneeToChest(t, _f, rep) {
    const k = Math.floor(t / rep);
    const e = smooth(Math.min(1, wave(frac(t / rep)) * 1.6));
    const side = k % 2 === 0 ? "R" : "L";
    const pelvis: V3 = [0, 0.11, -0.08];
    const sm: V3 = [0, 0.1, -0.58];
    const legOf = (s: "L" | "R", m: number) => {
      const hip = add(pelvis, [s === "L" ? B.hipHalf : -B.hipHalf, 0, 0]);
      const g = rad(50 + 75 * m);
      const d = rad(-60 + 50 * m);
      const knee = add(hip, mul([0, Math.sin(g), Math.cos(g)], B.thigh));
      const shin: V3 = [0, Math.sin(d), Math.cos(d)];
      return { knee, shin, ankle: add(knee, mul(shin, B.shin)), hint: sub(knee, hip) };
    };
    const L = legOf("L", side === "L" ? e : 0);
    const R = legOf("R", side === "R" ? e : 0);
    const p = pose({ pelvis, shoulderMid: sm, ankles: { L: L.ankle, R: R.ankle }, kneeHint: { L: L.hint, R: R.hint } });
    const lifted = side === "L" ? L : R;
    const grab = add(add(lifted.knee, mul(lifted.shin, 0.08)), [0, 0.04, 0]);
    for (const s of ["L", "R"] as const) {
      const sh = s === "L" ? p[1] : p[2];
      const restW: V3 = [s === "L" ? 0.24 : -0.24, 0.05, -0.1];
      const target = lerp3(restW, add(grab, [s === "L" ? 0.05 : -0.05, 0, 0]), smooth(e));
      const v = sub(target, sh);
      const wr = add(sh, mul(unit(v), Math.min(len(v), ARM - 0.005)));
      p[s === "L" ? 5 : 6] = wr;
      p[s === "L" ? 3 : 4] = ik(sh, wr, B.upperArm, B.forearm, [s === "L" ? 1 : -1, 0.3, 0]);
    }
    return p;
  },

  // Hips push back and the trunk tips forward about 50° with a flat back, knees softly bent, hands on the hips.
  hipHinge(t, _f, rep) {
    const s = wave(frac(t / rep));
    const z = -0.14 * s;
    const y = hipAbove(FEET.L, B.hipHalf, z, 3 + 17 * s);
    const lean = rad(50 * s);
    const p = standing({ pelvis: [0, y, z], trunk: [0, Math.cos(lean), Math.sin(lean)], ankles: FEET });
    p[5] = add(p[7], [0.06, 0.05, 0.05]);
    p[6] = add(p[8], [-0.06, 0.05, 0.05]);
    p[3] = ik(p[1], p[5], B.upperArm, B.forearm, [1, 0.2, -0.6]);
    p[4] = ik(p[2], p[6], B.upperArm, B.forearm, [-1, 0.2, -0.6]);
    return p;
  },

  // From hands and knees the hips sit back onto the heels, arms long on the mat, forehead down; held.
  childPose(t, _f, _rep, rest) {
    const e = rest ? 0 : smooth(t / 0.6);
    const phi = rad(69 * e);
    const knees = QUAD.knees;
    const thigh: V3 = [0, Math.cos(phi), -Math.sin(phi)];
    const pelvis = add([0, knees.L[1], knees.L[2]], mul(thigh, B.thigh));
    const tr = rad(9.8 + (-3 - 9.8) * e);
    const sm = add(pelvis, mul([0, Math.sin(tr), Math.cos(tr)], B.trunk));
    const slide = 0.08 * e;
    return pose({
      pelvis,
      shoulderMid: sm,
      ankles: QUAD.ankles,
      kneeHint: { L: mul(thigh, -1), R: mul(thigh, -1) },
      wrists: { L: add(QUAD.wrists.L, [0, 0, slide]), R: add(QUAD.wrists.R, [0, 0, slide]) },
      elbowHint: QUAD_ARM_HINT,
    });
  },

  // Facing a wall, hands on it; right leg back, straight, heel down; the front knee bends to lean in. Held.
  calfStretch(t, f, _rep, rest) {
    const e = rest ? 0 : smooth(t / 0.6);
    const ankles = { L: [0.1, B.ankleY, 0.175] as V3, R: [-0.1, B.ankleY, -0.375] as V3 };
    const z = -0.1 + 0.14 * e;
    const y = Math.min(hipAbove(ankles.R, -B.hipHalf, z, 25 * (f.kneeBent ?? 0) * e), hipAbove(ankles.L, B.hipHalf, z));
    const lean = rad(4 + 18 * e);
    return standing({
      pelvis: [0, y, z],
      trunk: [0, Math.cos(lean), Math.sin(lean)],
      ankles,
      wrists: { L: [0.2, 1.48, 0.47], R: [-0.2, 1.48, 0.47] },
      elbowHint: { L: [0.5, -1, 0], R: [-0.5, -1, 0] },
    });
  },

  // Right foot up onto a 20 cm step, push up, bring the left foot up, then step down left, right.
  stepUp(t, _f, rep) {
    const u = frac(t / rep);
    const seg = (a: number, b: number) => smooth((u - a) / (b - a));
    const lead = seg(0.04, 0.24) - seg(0.8, 0.97);
    const rise = seg(0.24, 0.5) - seg(0.6, 0.8);
    const trail = seg(0.38, 0.56) - seg(0.62, 0.8);
    const foot = (x: number, m: number): V3 => [x, B.ankleY + 0.2 * m + 0.12 * Math.sin(Math.PI * m), 0.35 * m];
    const ankleR = foot(-0.1, lead);
    let ankleL = foot(0.1, trail);
    const z = 0.35 * rise;
    const y = Math.min(STAND_Y + 0.2 * rise, hipAbove(ankleR, -B.hipHalf, z));
    const pelvis: V3 = [0, y, z];
    ankleL = reach(add(pelvis, [B.hipHalf, 0, 0]), ankleL);
    const lean = rad(3 + 12 * Math.sin(Math.PI * rise));
    return standing({ pelvis, trunk: [0, Math.cos(lean), Math.sin(lean)], ankles: { L: ankleL, R: ankleR } });
  },

  // Long step forward, both knees bend to about 90°, push back to standing; legs alternate.
  lunge(t, f, rep) {
    const k = Math.floor(t / rep);
    const u = frac(t / rep);
    const front = k % 2 === 0 ? "R" : "L";
    const step = u < 0.5 ? smooth(u / 0.22) : 1 - smooth((u - 0.78) / 0.22);
    const d = u > 0.22 && u < 0.78 ? wave((u - 0.22) / 0.56) : 0;
    const fx = front === "R" ? -0.1 : 0.1;
    const fa: V3 = [fx, B.ankleY + 0.07 * Math.sin(Math.PI * step), 0.62 * step];
    const ba: V3 = [-fx, B.ankleY + 0.09 * d, -0.03 * d];
    const z = 0.3 * step;
    const drop = 0.37 * (1 - 0.5 * (f.depth ?? 0));
    const hx = front === "R" ? -B.hipHalf : B.hipHalf;
    const y = Math.min(STAND_Y - drop * d, hipAbove(fa, hx, z), hipAbove(ba, -hx, z));
    const lean = rad(3 * d + 26 * (f.trunk ?? 0) * d);
    const fh: V3 = [0, 0, 1];
    const bh: V3 = [0, -1, 0.6];
    return standing({
      pelvis: [0, y, z],
      trunk: [0, Math.cos(lean), Math.sin(lean)],
      ankles: front === "R" ? { L: ba, R: fa } : { L: fa, R: ba },
      kneeHint: front === "R" ? { L: bh, R: fh } : { L: fh, R: bh },
    });
  },

  // Feet shoulder-width, hips back and down to about 90° at the knees, arms rising forward for balance.
  squat(t, f, rep) {
    const s = wave(frac(t / rep));
    const flex = 4 + 86 * s * (1 - 0.45 * (f.depth ?? 0));
    const shinA = rad(0.3 * flex);
    const thighA = rad(0.7 * flex);
    const ankles = { L: [0.12, B.ankleY, 0] as V3, R: [-0.12, B.ankleY, 0] as V3 };
    const y = B.ankleY + (B.shin * Math.cos(shinA) + B.thigh * Math.cos(thighA)) * 0.999;
    const z = B.shin * Math.sin(shinA) - B.thigh * Math.sin(thighA);
    const m = 0.65 * (f.valgus ?? 0) * Math.min(1, s * 1.4);
    const lean = rad(0.45 * flex);
    const p = standing({
      pelvis: [0, y, z],
      trunk: [0, Math.cos(lean), Math.sin(lean)],
      ankles,
      kneeHint: { L: [0.06 - m, 0, 1], R: [-0.06 + m, 0, 1] },
    });
    const th = rad(10 + 80 * s);
    const [elL, wrL] = straightArm(p[1], [0.04, -Math.cos(th), Math.sin(th)]);
    const [elR, wrR] = straightArm(p[2], [-0.04, -Math.cos(th), Math.sin(th)]);
    p[3] = elL;
    p[4] = elR;
    p[5] = wrL;
    p[6] = wrR;
    return p;
  },

  // Small two-foot hops: dip, push off the toes, about 7 cm of flight, land on soft knees.
  hops(t, _f, rep) {
    const u = frac(t / rep);
    const fly = u > 0.3 && u < 0.7 ? 0.07 * (1 - ((u - 0.5) / 0.2) ** 2) : 0;
    const dip = u < 0.3 ? Math.sin((Math.PI * u) / 0.3) : u > 0.7 ? Math.sin((Math.PI * (u - 0.7)) / 0.3) : 0;
    const toes = 0.025 * Math.sin(Math.PI * clamp01((u - 0.15) / 0.7));
    const ay = B.ankleY + fly + toes;
    const flex = 3 + 20 * dip;
    const p = standing({
      pelvis: [0, ay + hipHeight(flex), -0.02 * dip],
      trunk: [0, 1, 0.08 + 0.1 * dip],
      ankles: { L: [0.11, ay, 0], R: [-0.11, ay, 0] },
    });
    p[5] = add(p[1], [0.06, -0.47, 0.16]);
    p[6] = add(p[2], [-0.06, -0.47, 0.16]);
    p[3] = ik(p[1], p[5], B.upperArm, B.forearm, [0.3, 0, -1]);
    p[4] = ik(p[2], p[6], B.upperArm, B.forearm, [-0.3, 0, -1]);
    return p;
  },
};

/** One frame of the demonstrative motion at time t (seconds). */
export function synthFrame(motion: MotionKey, t: number, opts: SynthOpts = {}): Frame {
  const cam = MOTION_CAMERA[motion];
  const pts = GENERATORS[motion](t, opts.flaws ?? {}, opts.repSeconds ?? 3, opts.rest ?? false);
  const f = project(pts, cam);
  const n = opts.noise ?? 0;
  if (n > 0) {
    const seed = opts.seed ?? 1;
    const tq = Math.round(t * 10) / 10;
    for (let i = 0; i < f.length; i++) {
      f[i].x += noiseAt(seed, tq, i, 0) * n;
      f[i].y += noiseAt(seed, tq, i, 1) * n;
    }
  }
  return f;
}

export const motionCamera = (m: MotionKey) => MOTION_CAMERA[m];

/** The 13 posed 3D points (metres, x = the person's left, y up, z forward) before projection, for tests. */
export function synthPoints(motion: MotionKey, t: number, opts: SynthOpts = {}): V3[] {
  return GENERATORS[motion](t, opts.flaws ?? {}, opts.repSeconds ?? 3, opts.rest ?? false);
}
