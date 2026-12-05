// What the app checks in each exercise, from 13 points alone. The same code runs on the phone's
// camera, on the demonstrative recordings and on the therapist's live grid.
import type { MotionKey, RuleKey } from "@/lib/data/catalog";
import { J, type Frame, type Side } from "./format";

type P = [number, number, number];
/** Points in "image heights": x scaled by the aspect so angles are true. */
const pt = (f: Frame, i: number, aspect: number): P => [f[i].x * aspect, f[i].y, f[i].z * aspect];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: P) => Math.hypot(a[0], a[1], a[2]);
const len2 = (a: P) => Math.hypot(a[0], a[1]);
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const deg = (r: number) => (r * 180) / Math.PI;

/** Angle at b between a and c, in degrees, 3D. */
export function angle3(a: P, b: P, c: P) {
  const u = sub(a, b);
  const v = sub(c, b);
  const d = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / ((len(u) || 1) * (len(v) || 1));
  return deg(Math.acos(Math.max(-1, Math.min(1, d))));
}
/** Same, in the image plane only. */
export function angle2(a: P, b: P, c: P) {
  return angle3([a[0], a[1], 0], [b[0], b[1], 0], [c[0], c[1], 0]);
}
/** Signed distance of p from the line a→b in the image plane (positive to the left of a→b). */
function lineOffset(p: P, a: P, b: P) {
  const ab = sub(b, a);
  const ap = sub(p, a);
  return (ab[0] * ap[1] - ab[1] * ap[0]) / (len2(ab) || 1);
}

export type Check = { rule: RuleKey; bad: boolean; joints: number[]; value: number };
export type Analysis = {
  /** The number that rises into the movement and falls back; reps are counted on it. */
  signal: number;
  checks: Check[];
  /** Readouts for the screen, already rounded. */
  metrics: { label: string; value: string }[];
  /** For hold exercises: is the position held right now. */
  holding?: boolean;
};

export type Ctx = { stance?: Side; baseAnkleY?: number; baseHipY?: number; swayX: number[]; near?: Side };

export type Analyzer = {
  kind: "reps" | "hold" | "time";
  signalLabel: string;
  unit: string;
  hi: number;
  lo: number;
  /** Where the signal should reach at the bottom or top of a good rep. */
  target?: number;
  analyze(f: Frame, aspect: number, ctx: Ctx): Analysis;
  /** Mistakes only decided once a rep is over (e.g. not deep enough). */
  judgeRep?(peak: number): RuleKey[];
};

const sideOf = (s: Side) =>
  s === "L"
    ? { sh: J.lShoulder, el: J.lElbow, wr: J.lWrist, hip: J.lHip, knee: J.lKnee, ank: J.lAnkle }
    : { sh: J.rShoulder, el: J.rElbow, wr: J.rWrist, hip: J.rHip, knee: J.rKnee, ank: J.rAnkle };

/** Standing on one leg: the foot that is lower in the image. Sticky so a short wobble doesn't flip it. */
function stanceSide(f: Frame, ctx: Ctx): Side {
  const d = f[J.lAnkle].y - f[J.rAnkle].y;
  if (Math.abs(d) > 0.03) ctx.stance = d > 0 ? "L" : "R";
  return ctx.stance ?? "R";
}
/** In a side view, the side nearer the camera (smaller depth). */
function nearSide(f: Frame, ctx: Ctx): Side {
  const l = f[J.lHip].z + f[J.lKnee].z + f[J.lShoulder].z;
  const r = f[J.rHip].z + f[J.rKnee].z + f[J.rShoulder].z;
  if (Math.abs(l - r) > 0.01) ctx.near = l < r ? "L" : "R";
  return ctx.near ?? "R";
}

function lateralTrunk(f: Frame, a: number): Check {
  const sm = mid(pt(f, J.lShoulder, a), pt(f, J.rShoulder, a));
  const hm = mid(pt(f, J.lHip, a), pt(f, J.rHip, a));
  const v = sub(sm, hm);
  const lean = Math.abs(deg(Math.atan2(v[0], -v[1])));
  return { rule: "trunk", bad: lean > 11, joints: [J.lShoulder, J.rShoulder], value: lean };
}
function forwardTrunk(f: Frame, a: number, s: Side): Check {
  const x = sideOf(s);
  const v = sub(pt(f, x.sh, a), pt(f, x.hip, a));
  const lean = Math.abs(deg(Math.atan2(v[0], -v[1])));
  return { rule: "trunk", bad: lean > 13, joints: [x.sh], value: lean };
}
const legLength = (f: Frame, a: number, s: Side) => {
  const x = sideOf(s);
  return len(sub(pt(f, x.hip, a), pt(f, x.knee, a))) + len(sub(pt(f, x.knee, a), pt(f, x.ank, a)));
};

const r0 = (n: number) => `${Math.round(n)}`;

const singleLegSquat: Analyzer = {
  kind: "reps",
  signalLabel: "Genunchi",
  unit: "°",
  hi: 20,
  lo: 10,
  target: 60,
  analyze(f, a, ctx) {
    const s = stanceSide(f, ctx);
    const x = sideOf(s);
    const o = sideOf(s === "L" ? "R" : "L");
    const hip = pt(f, x.hip, a);
    const knee = pt(f, x.knee, a);
    const ank = pt(f, x.ank, a);
    const flex = 180 - angle3(hip, knee, ank);
    // Knee falling in: offset of the knee from the hip→ankle line, toward the other hip.
    const off = lineOffset(knee, hip, ank);
    const towardOther = Math.sign(lineOffset(pt(f, o.hip, a), hip, ank)) || 1;
    const medial = (off * towardOther) / (legLength(f, a, s) || 1);
    const valgus: Check = { rule: "valgus", bad: flex > 15 && medial > 0.065, joints: [x.knee], value: medial };
    // Pelvis: the free side should not drop.
    const hipO = pt(f, o.hip, a);
    const drop = deg(Math.atan2(hipO[1] - hip[1], Math.abs(hipO[0] - hip[0]) || 1e-3));
    const pelvis: Check = { rule: "pelvis", bad: drop > 5, joints: [o.hip, x.hip], value: drop };
    return {
      signal: flex,
      checks: [valgus, pelvis, lateralTrunk(f, a)],
      metrics: [
        { label: "Genunchi", value: `${r0(flex)}°` },
        { label: "Genunchiul spre interior", value: `${r0(Math.max(0, medial) * 100)}%` },
        { label: "Bazin", value: `${r0(Math.max(0, drop))}°` },
      ],
    };
  },
  judgeRep: (peak) => (peak < 45 ? ["depth"] : []),
};

function balance(): Analyzer {
  return {
    kind: "hold",
    signalLabel: "Menținere",
    unit: "s",
    hi: 0.5,
    lo: 0.5,
    analyze(f, a, ctx) {
      const lifted = Math.abs(f[J.lAnkle].y - f[J.rAnkle].y) > 0.035;
      const hm = mid(pt(f, J.lHip, a), pt(f, J.rHip, a));
      ctx.swayX.push(hm[0]);
      if (ctx.swayX.length > 30) ctx.swayX.shift();
      const leg = legLength(f, a, stanceSide(f, ctx)) || 0.4;
      const range = ctx.swayX.length > 5 ? Math.max(...ctx.swayX) - Math.min(...ctx.swayX) : 0;
      const swayCm = (range / leg) * 87; // leg ≈ 87 cm
      return {
        signal: lifted ? 1 : 0,
        holding: lifted,
        checks: [lateralTrunk(f, a)],
        metrics: [{ label: "Oscilație", value: `${swayCm.toFixed(1).replace(".", ",")} cm` }],
      };
    },
  };
}

const gluteBridge: Analyzer = {
  kind: "reps",
  signalLabel: "Șold",
  unit: "°",
  hi: 25,
  lo: 12,
  target: 50,
  analyze(f, a, ctx) {
    const x = sideOf(nearSide(f, ctx));
    const ang = angle2(pt(f, x.sh, a), pt(f, x.hip, a), pt(f, x.knee, a));
    return {
      signal: ang - 120,
      checks: [],
      metrics: [{ label: "Umăr, șold, genunchi", value: `${r0(ang)}°` }],
    };
  },
  judgeRep: (peak) => (peak < 42 ? ["hipsLow"] : []),
};

const shoulderTaps: Analyzer = {
  kind: "reps",
  signalLabel: "Atingeri",
  unit: "",
  hi: 0.15,
  lo: 0.06,
  analyze(f, a) {
    const sm = mid(pt(f, J.lShoulder, a), pt(f, J.rShoulder, a));
    const am = mid(pt(f, J.lAnkle, a), pt(f, J.rAnkle, a));
    const hl = pt(f, J.lHip, a);
    const hr = pt(f, J.rHip, a);
    const hm = mid(hl, hr);
    const body = len2(sub(sm, am)) || 1;
    // Positive when the hips sit below the shoulder→ankle line.
    const sagRaw = lineOffset(hm, am, sm);
    const sag = (sm[0] > am[0] ? sagRaw : -sagRaw) / body;
    const hipsLow: Check = { rule: "hipsLow", bad: sag > 0.05, joints: [J.lHip, J.rHip], value: sag };
    const rock = Math.abs(hl[1] - hr[1]) / body;
    const hipRock: Check = { rule: "hipRock", bad: rock > 0.018, joints: [J.lHip, J.rHip], value: rock };
    const wl = f[J.lWrist].y;
    const wr = f[J.rWrist].y;
    const lift = (Math.max(wl, wr) - Math.min(wl, wr)) / body;
    return {
      signal: lift,
      checks: [hipsLow, hipRock],
      metrics: [
        { label: "Șoldurile față de linie", value: `${r0(sag * 100)}%` },
        { label: "Legănare", value: `${(rock * 100).toFixed(1).replace(".", ",")}%` },
      ],
    };
  },
};

const goalpost: Analyzer = {
  kind: "reps",
  signalLabel: "Rotație",
  unit: "°",
  hi: 45,
  lo: 20,
  target: 90,
  analyze(f, a) {
    const elev = (el: number, wr: number) => {
      const v = sub(pt(f, wr, a), pt(f, el, a));
      return deg(Math.asin(Math.max(-1, Math.min(1, -v[1] / (len(v) || 1)))));
    };
    const rot = (elev(J.lElbow, J.lWrist) + elev(J.rElbow, J.rWrist)) / 2;
    const torso = len2(sub(mid(pt(f, J.lShoulder, a), pt(f, J.rShoulder, a)), mid(pt(f, J.lHip, a), pt(f, J.rHip, a)))) || 1;
    const dropL = (f[J.lElbow].y - f[J.lShoulder].y) / torso;
    const dropR = (f[J.rElbow].y - f[J.rShoulder].y) / torso;
    const drop = Math.max(dropL, dropR);
    return {
      signal: rot,
      checks: [{ rule: "elbowDrop", bad: drop > 0.14, joints: dropL > dropR ? [J.lElbow] : [J.rElbow], value: drop }],
      metrics: [
        { label: "Rotație", value: `${r0(Math.max(0, rot))}°` },
        { label: "Cotul sub umăr", value: `${r0(Math.max(0, drop) * 100)}%` },
      ],
    };
  },
};

const handUpBack: Analyzer = {
  kind: "reps",
  signalLabel: "Înălțime",
  unit: "%",
  hi: 25,
  lo: 10,
  analyze(f, a) {
    const hipY = (f[J.lHip].y + f[J.rHip].y) / 2;
    const shY = (f[J.lShoulder].y + f[J.rShoulder].y) / 2;
    const h = ((hipY - f[J.rWrist].y) / (hipY - shY || 1)) * 100;
    return { signal: h, checks: [lateralTrunk(f, a)], metrics: [{ label: "Mâna urcă", value: `${r0(Math.max(0, h))}%` }] };
  },
};

const tke: Analyzer = {
  kind: "reps",
  signalLabel: "Extensie",
  unit: "°",
  hi: 22,
  lo: 10,
  analyze(f, a, ctx) {
    const s = nearSide(f, ctx);
    const x = sideOf(s);
    const flex = 180 - angle2(pt(f, x.hip, a), pt(f, x.knee, a), pt(f, x.ank, a));
    return {
      signal: 35 - flex,
      checks: [forwardTrunk(f, a, s)],
      metrics: [{ label: "Genunchi îndoit", value: `${r0(Math.max(0, flex))}°` }],
    };
  },
  judgeRep: (peak) => (peak < 30 ? ["kneeBent"] : []),
};

const lateralWalk: Analyzer = {
  kind: "reps",
  signalLabel: "Pași",
  unit: "",
  hi: 0.38,
  lo: 0.31,
  analyze(f, a) {
    const leg = (legLength(f, a, "L") + legLength(f, a, "R")) / 2 || 1;
    const ankSep = Math.abs(f[J.lAnkle].x - f[J.rAnkle].x) * a;
    // Each knee's offset from its own hip→ankle line, toward the middle of the body.
    const medialOf = (s: Side) => {
      const x = sideOf(s);
      const o = sideOf(s === "L" ? "R" : "L");
      const hip = pt(f, x.hip, a);
      const ank = pt(f, x.ank, a);
      const toward = Math.sign(lineOffset(pt(f, o.hip, a), hip, ank)) || 1;
      return (lineOffset(pt(f, x.knee, a), hip, ank) * toward) / leg;
    };
    const mL = medialOf("L");
    const mR = medialOf("R");
    const worst = Math.max(mL, mR);
    return {
      signal: ankSep / leg,
      checks: [{ rule: "valgus", bad: worst > 0.065, joints: mL > 0.065 && mR > 0.065 ? [J.lKnee, J.rKnee] : mL > mR ? [J.lKnee] : [J.rKnee], value: worst }, lateralTrunk(f, a)],
      metrics: [{ label: "Genunchii spre interior", value: `${r0(Math.max(0, worst) * 100)}%` }],
    };
  },
};

const bandExternalRotation: Analyzer = {
  kind: "reps",
  signalLabel: "Rotație",
  unit: "°",
  hi: 25,
  lo: 10,
  target: 45,
  analyze(f, a) {
    const v = sub(pt(f, J.rWrist, a), pt(f, J.rElbow, a));
    const rot = deg(Math.atan2(-v[0], -v[2]));
    return { signal: rot, checks: [lateralTrunk(f, a)], metrics: [{ label: "Rotație", value: `${r0(Math.max(0, rot))}°` }] };
  },
};

const heelRaise: Analyzer = {
  kind: "reps",
  signalLabel: "Ridicare",
  unit: "%",
  hi: 3.5,
  lo: 1.5,
  analyze(f, a, ctx) {
    const s = nearSide(f, ctx);
    const x = sideOf(s);
    const y = f[x.ank].y;
    ctx.baseAnkleY = Math.max(ctx.baseAnkleY ?? y, y);
    const leg = legLength(f, a, s) || 1;
    const lift = ((ctx.baseAnkleY - y) / leg) * 100;
    return { signal: lift, checks: [forwardTrunk(f, a, s)], metrics: [{ label: "Călcâiele sus", value: `${(lift * 0.87).toFixed(1).replace(".", ",")} cm` }] };
  },
};

const foamRoll: Analyzer = {
  kind: "time",
  signalLabel: "Timp",
  unit: "s",
  hi: 1,
  lo: 0,
  analyze() {
    return { signal: 0, checks: [], metrics: [] };
  },
};

/** Arm raised from hanging, in degrees: angle at the shoulder between the hip and the wrist. */
const armRaise = (f: Frame, a: number, s: Side) => {
  const x = sideOf(s);
  return angle2(pt(f, x.hip, a), pt(f, x.sh, a), pt(f, x.wr, a));
};
/** Angle at the hip between the shoulder and the knee (180 = straight line). */
const hipAngle = (f: Frame, a: number, s: Side) => {
  const x = sideOf(s);
  return angle2(pt(f, x.sh, a), pt(f, x.hip, a), pt(f, x.knee, a));
};
const kneeFlex = (f: Frame, a: number, s: Side) => {
  const x = sideOf(s);
  return 180 - angle2(pt(f, x.hip, a), pt(f, x.knee, a), pt(f, x.ank, a));
};
const torsoLen = (f: Frame, a: number) =>
  len2(sub(mid(pt(f, J.lShoulder, a), pt(f, J.rShoulder, a)), mid(pt(f, J.lHip, a), pt(f, J.rHip, a)))) || 1;

const lateralRaise: Analyzer = {
  kind: "reps",
  signalLabel: "Brațele",
  unit: "°",
  hi: 45,
  lo: 25,
  target: 90,
  analyze(f, a) {
    const abd = (s: Side) => {
      const x = sideOf(s);
      const sh = pt(f, x.sh, a);
      return angle2([sh[0], sh[1] + 1, 0], sh, pt(f, x.wr, a));
    };
    const v = (abd("L") + abd("R")) / 2;
    return { signal: v, checks: [], metrics: [{ label: "Brațele", value: `${r0(v)}°` }] };
  },
};

const pendulum: Analyzer = {
  kind: "time",
  signalLabel: "Timp",
  unit: "s",
  hi: 1,
  lo: 0,
  analyze(f, a, ctx) {
    const lean = forwardTrunk(f, a, nearSide(f, ctx)).value;
    return { signal: 0, checks: [], metrics: [{ label: "Trunchi aplecat", value: `${r0(lean)}°` }] };
  },
};

const bandRow: Analyzer = {
  kind: "reps",
  signalLabel: "Cot",
  unit: "°",
  hi: 70,
  lo: 45,
  target: 110,
  analyze(f, a, ctx) {
    const s = nearSide(f, ctx);
    const x = sideOf(s);
    const flex = 180 - angle2(pt(f, x.sh, a), pt(f, x.el, a), pt(f, x.wr, a));
    return { signal: flex, checks: [forwardTrunk(f, a, s)], metrics: [{ label: "Cotul îndoit", value: `${r0(flex)}°` }] };
  },
};

const frontRaise: Analyzer = {
  kind: "reps",
  signalLabel: "Brațul",
  unit: "°",
  hi: 60,
  lo: 30,
  target: 150,
  analyze(f, a, ctx) {
    const s = nearSide(f, ctx);
    const v = armRaise(f, a, s);
    return { signal: v, checks: [forwardTrunk(f, a, s)], metrics: [{ label: "Brațul", value: `${r0(v)}°` }] };
  },
};

const catCow: Analyzer = {
  kind: "reps",
  signalLabel: "Capul",
  unit: "",
  hi: 0.06,
  lo: -0.03,
  analyze(f, a) {
    const sm = mid(pt(f, J.lShoulder, a), pt(f, J.rShoulder, a));
    // Head above the shoulders (cow) is positive, tucked under them (cat) negative.
    const head = (sm[1] - pt(f, J.nose, a)[1]) / torsoLen(f, a);
    return { signal: head, checks: [], metrics: [{ label: "Capul față de umeri", value: `${r0(head * 100)}%` }] };
  },
};

const birdDog: Analyzer = {
  kind: "reps",
  signalLabel: "Piciorul",
  unit: "°",
  hi: 45,
  lo: 25,
  target: 80,
  analyze(f, a) {
    const ext = Math.max(hipAngle(f, a, "L"), hipAngle(f, a, "R")) - 90;
    const rock = Math.abs(f[J.lHip].y - f[J.rHip].y) / torsoLen(f, a);
    return {
      signal: ext,
      checks: [{ rule: "hipRock", bad: rock > 0.04, joints: [J.lHip, J.rHip], value: rock }],
      metrics: [
        { label: "Piciorul întins", value: `${r0(Math.max(0, ext))}°` },
        { label: "Înclinarea bazinului", value: `${r0(rock * 100)}%` },
      ],
    };
  },
};

const deadBug: Analyzer = {
  kind: "reps",
  signalLabel: "Piciorul",
  unit: "°",
  hi: 35,
  lo: 15,
  target: 75,
  analyze(f, a) {
    const ext = Math.max(hipAngle(f, a, "L"), hipAngle(f, a, "R")) - 90;
    return { signal: ext, checks: [], metrics: [{ label: "Piciorul întins", value: `${r0(Math.max(0, ext))}°` }] };
  },
};

const kneeToChest: Analyzer = {
  kind: "reps",
  signalLabel: "Șold",
  unit: "°",
  hi: 90,
  lo: 70,
  target: 120,
  analyze(f, a) {
    const flex = 180 - Math.min(hipAngle(f, a, "L"), hipAngle(f, a, "R"));
    return { signal: flex, checks: [], metrics: [{ label: "Genunchiul spre piept", value: `${r0(flex)}°` }] };
  },
};

const hipHinge: Analyzer = {
  kind: "reps",
  signalLabel: "Trunchi",
  unit: "°",
  hi: 25,
  lo: 12,
  target: 50,
  analyze(f, a, ctx) {
    const lean = forwardTrunk(f, a, nearSide(f, ctx)).value;
    return { signal: lean, checks: [], metrics: [{ label: "Trunchi aplecat", value: `${r0(lean)}°` }] };
  },
};

const childPose: Analyzer = {
  kind: "hold",
  signalLabel: "Menținere",
  unit: "s",
  hi: 0.5,
  lo: 0.5,
  analyze(f, a, ctx) {
    const s = nearSide(f, ctx);
    const x = sideOf(s);
    const ratio = len2(sub(pt(f, x.hip, a), pt(f, x.ank, a))) / (legLength(f, a, s) || 1);
    const sitting = ratio < 0.45;
    const back = Math.max(0, Math.min(100, ((0.7 - ratio) / 0.55) * 100));
    return { signal: sitting ? 1 : 0, holding: sitting, checks: [], metrics: [{ label: "Șoldurile spre călcâie", value: `${r0(back)}%` }] };
  },
};

const calfStretch: Analyzer = {
  kind: "hold",
  signalLabel: "Menținere",
  unit: "s",
  hi: 0.5,
  lo: 0.5,
  analyze(f, a) {
    // The back leg is the one whose ankle is farther from the hands on the wall.
    const handX = (f[J.lWrist].x + f[J.rWrist].x) / 2;
    const back: Side = Math.abs(f[J.lAnkle].x - handX) > Math.abs(f[J.rAnkle].x - handX) ? "L" : "R";
    const front: Side = back === "L" ? "R" : "L";
    const backFlex = kneeFlex(f, a, back);
    const frontFlex = kneeFlex(f, a, front);
    const leaning = frontFlex > 25;
    return {
      signal: leaning ? 1 : 0,
      holding: leaning,
      checks: [{ rule: "kneeBent", bad: backFlex > 12, joints: [sideOf(back).knee], value: backFlex }],
      metrics: [
        { label: "Genunchiul din față", value: `${r0(frontFlex)}°` },
        { label: "Genunchiul din spate", value: `${r0(Math.max(0, backFlex))}°` },
      ],
    };
  },
};

const stepUp: Analyzer = {
  kind: "reps",
  signalLabel: "Urcare",
  unit: "%",
  hi: 10,
  lo: 4,
  target: 22,
  analyze(f, a, ctx) {
    const y = (f[J.lHip].y + f[J.rHip].y) / 2;
    ctx.baseHipY = Math.max(ctx.baseHipY ?? y, y);
    const leg = (legLength(f, a, "L") + legLength(f, a, "R")) / 2 || 1;
    const rise = ((ctx.baseHipY - y) / leg) * 100;
    return { signal: rise, checks: [], metrics: [{ label: "Șoldurile urcă", value: `${r0(Math.max(0, rise) * 0.87)} cm` }] };
  },
};

const lunge: Analyzer = {
  kind: "reps",
  signalLabel: "Genunchi",
  unit: "°",
  hi: 40,
  lo: 20,
  target: 90,
  analyze(f, a, ctx) {
    // Both knees bend in a lunge; the less bent one tells how low the person went (a swinging leg alone doesn't count).
    const flex = Math.min(kneeFlex(f, a, "L"), kneeFlex(f, a, "R"));
    return { signal: flex, checks: [forwardTrunk(f, a, nearSide(f, ctx))], metrics: [{ label: "Genunchii", value: `${r0(flex)}°` }] };
  },
  judgeRep: (peak) => (peak < 70 ? ["depth"] : []),
};

const squat: Analyzer = {
  kind: "reps",
  signalLabel: "Genunchi",
  unit: "°",
  hi: 30,
  lo: 15,
  target: 90,
  analyze(f, a) {
    const flexOf = (s: Side) => {
      const x = sideOf(s);
      return 180 - angle3(pt(f, x.hip, a), pt(f, x.knee, a), pt(f, x.ank, a));
    };
    const flex = (flexOf("L") + flexOf("R")) / 2;
    const medialOf = (s: Side) => {
      const x = sideOf(s);
      const o = sideOf(s === "L" ? "R" : "L");
      const hip = pt(f, x.hip, a);
      const ank = pt(f, x.ank, a);
      const toward = Math.sign(lineOffset(pt(f, o.hip, a), hip, ank)) || 1;
      return (lineOffset(pt(f, x.knee, a), hip, ank) * toward) / (legLength(f, a, s) || 1);
    };
    const mL = medialOf("L");
    const mR = medialOf("R");
    const worst = Math.max(mL, mR);
    return {
      signal: flex,
      checks: [{ rule: "valgus", bad: flex > 15 && worst > 0.065, joints: mL > 0.065 && mR > 0.065 ? [J.lKnee, J.rKnee] : mL > mR ? [J.lKnee] : [J.rKnee], value: worst }],
      metrics: [
        { label: "Genunchi", value: `${r0(flex)}°` },
        { label: "Genunchii spre interior", value: `${r0(Math.max(0, worst) * 100)}%` },
      ],
    };
  },
  judgeRep: (peak) => (peak < 70 ? ["depth"] : []),
};

const hops: Analyzer = {
  kind: "reps",
  signalLabel: "Săritură",
  unit: "%",
  hi: 4,
  lo: 1.5,
  target: 8,
  analyze(f, a, ctx) {
    const y = (f[J.lAnkle].y + f[J.rAnkle].y) / 2;
    ctx.baseAnkleY = Math.max(ctx.baseAnkleY ?? y, y);
    const leg = (legLength(f, a, "L") + legLength(f, a, "R")) / 2 || 1;
    const lift = ((ctx.baseAnkleY - y) / leg) * 100;
    return { signal: lift, checks: [], metrics: [{ label: "Înălțime", value: `${(lift * 0.87).toFixed(1).replace(".", ",")} cm` }] };
  },
};

export const ANALYZERS: Record<MotionKey, Analyzer> = {
  singleLegSquat,
  singleLegBalance: balance(),
  discBalance: balance(),
  gluteBridge,
  shoulderTaps,
  goalpost,
  handUpBack,
  tke,
  lateralWalk,
  bandExternalRotation,
  heelRaise,
  foamRoll,
  lateralRaise,
  pendulum,
  bandRow,
  frontRaise,
  catCow,
  birdDog,
  deadBug,
  kneeToChest,
  hipHinge,
  childPose,
  calfStretch,
  stepUp,
  lunge,
  squat,
  hops,
};

export const newCtx = (): Ctx => ({ swayX: [] });
