// Motion analysis for the demo: angles, smoothing, rep counting and the two
// star exercises. No DOM and no MediaPipe imports, so it runs in Node tests
// with synthetic skeletons (scripts/motion.test.mjs).
//
// Coordinates follow MediaPipe: image landmarks are normalised to [0, 1]
// (x right, y down); world landmarks are metres around the hip centre
// (x right, y down, z towards/away from the camera).

/** visibility: in view and not hidden; presence: in view (MediaPipe probabilities, 0 to 1). */
export type Pt = { x: number; y: number; z: number; visibility?: number; presence?: number };
export type Side = "left" | "right";

// MediaPipe pose landmark ids (developers.google.com/edge/mediapipe pose_landmarker).
export const P = {
  nose: 0,
  lShoulder: 11,
  rShoulder: 12,
  lElbow: 13,
  rElbow: 14,
  lWrist: 15,
  rWrist: 16,
  lIndex: 19,
  rIndex: 20,
  lHip: 23,
  rHip: 24,
  lKnee: 25,
  rKnee: 26,
  lAnkle: 27,
  rAnkle: 28,
  lHeel: 29,
  rHeel: 30,
  lFoot: 31,
  rFoot: 32,
} as const;

const DEG = 180 / Math.PI;

export function mid(a: Pt, b: Pt): Pt {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 };
}

export function lerp(a: Pt, b: Pt, t: number): Pt {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
}

export function dist3(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

/** Angle at b (degrees) between b->a and b->c, in 3D. 180 = straight. */
export function angle3(a: Pt, b: Pt, c: Pt): number {
  const ux = a.x - b.x, uy = a.y - b.y, uz = a.z - b.z;
  const vx = c.x - b.x, vy = c.y - b.y, vz = c.z - b.z;
  const n = Math.hypot(ux, uy, uz) * Math.hypot(vx, vy, vz);
  if (n === 0) return 180;
  const cos = Math.min(1, Math.max(-1, (ux * vx + uy * vy + uz * vz) / n));
  return Math.acos(cos) * DEG;
}

/** Same as angle3 but in the image plane only (z ignored). */
export function angle2(a: Pt, b: Pt, c: Pt): number {
  return angle3({ ...a, z: 0 }, { ...b, z: 0 }, { ...c, z: 0 });
}

/** Image landmarks with x scaled by the aspect ratio, so angles in the image are true angles. */
export function toSquare(img: Pt[], aspect: number): Pt[] {
  return img.map((p) => ({ ...p, x: p.x * aspect }));
}

/**
 * Points drawn along the spine for the overlay. MediaPipe tracks no spine
 * points: these are placed evenly between the shoulder and hip midpoints and
 * must never be counted as tracked points.
 */
export function spineChain(pose: Pt[], segments = 4): Pt[] {
  const top = mid(pose[P.lShoulder], pose[P.rShoulder]);
  const bottom = mid(pose[P.lHip], pose[P.rHip]);
  const neck = lerp(top, pose[P.nose], 0.3);
  const chain = [neck];
  for (let i = 0; i <= segments; i++) chain.push(lerp(top, bottom, i / segments));
  return chain;
}

// ---------------------------------------------------------------------------
// Smoothing: One Euro filter (Casiez et al. 2012), one per coordinate.

function smoothingAlpha(cutoff: number, dt: number): number {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

export class OneEuro {
  minCutoff: number;
  beta: number;
  dCutoff: number;
  x: number | null = null;
  dx = 0;
  t: number | null = null;

  constructor(minCutoff = 1.5, beta = 4, dCutoff = 1) {
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
  }

  filter(value: number, tSec: number): number {
    if (this.x === null || this.t === null) {
      this.x = value;
      this.t = tSec;
      return value;
    }
    const dt = Math.max(1e-3, tSec - this.t);
    this.t = tSec;
    const aD = smoothingAlpha(this.dCutoff, dt);
    this.dx = aD * ((value - this.x) / dt) + (1 - aD) * this.dx;
    const a = smoothingAlpha(this.minCutoff + this.beta * Math.abs(this.dx), dt);
    this.x = a * value + (1 - a) * this.x;
    return this.x;
  }
}

/** Smooths whole landmark lists; one filter set per named stream. */
export class LandmarkSmoother {
  streams = new Map<string, OneEuro[]>();

  smooth(key: string, pts: Pt[], tSec: number): Pt[] {
    let filters = this.streams.get(key);
    if (!filters || filters.length !== pts.length * 3) {
      filters = Array.from({ length: pts.length * 3 }, () => new OneEuro());
      this.streams.set(key, filters);
    }
    const f = filters;
    return pts.map((p, i) => ({
      x: f[i * 3].filter(p.x, tSec),
      y: f[i * 3 + 1].filter(p.y, tSec),
      z: f[i * 3 + 2].filter(p.z, tSec),
      visibility: p.visibility,
      presence: p.presence,
    }));
  }

  drop(key: string) {
    this.streams.delete(key);
  }

  reset() {
    this.streams.clear();
  }
}

// ---------------------------------------------------------------------------
// Rep counting with two thresholds (hysteresis), for a value that drops during
// the movement, such as a joint angle where 180 = straight.

export type RepResult =
  | { kind: "rep"; clean: boolean; faults: Fault[]; peak: number }
  | { kind: "shallow"; peak: number };

export class RepCounter {
  /** A rep counts only if the value got down to this. */
  target: number;
  /** The rep ends when the value comes back above this. */
  top: number;
  /** Going below this starts an attempt. Must be below `top`. */
  start: number;
  inRep = false;
  peak = Infinity;
  faults = new Set<Fault>();
  reps = 0;
  clean = 0;

  constructor(target: number, top: number, start: number) {
    this.target = target;
    this.top = top;
    this.start = start;
  }

  update(value: number, faults: Fault[]): RepResult | null {
    if (!this.inRep) {
      if (value < this.start) {
        this.inRep = true;
        this.peak = value;
        this.faults.clear();
      } else {
        return null;
      }
    }
    this.peak = Math.min(this.peak, value);
    for (const f of faults) this.faults.add(f);
    if (value < this.top) return null;

    this.inRep = false;
    if (this.peak > this.target) return { kind: "shallow", peak: this.peak };
    this.reps++;
    const clean = this.faults.size === 0;
    if (clean) this.clean++;
    return { kind: "rep", clean, faults: [...this.faults], peak: this.peak };
  }

  /** Abandon an attempt in progress (for example when the patient changes leg). */
  cancel() {
    this.inRep = false;
    this.peak = Infinity;
    this.faults.clear();
  }
}

// ---------------------------------------------------------------------------
// Faults and the text the app shows for them.

export type Fault =
  | "knee-drift"
  | "knee-in"
  | "pelvis-drop"
  | "trunk-lean"
  | "too-deep"
  | "hips-rock"
  | "hips-sag"
  | "hips-high";

export const FAULT_TEXT: Record<Fault, string> = {
  "knee-drift": "Knee is moving sideways. Keep it over the foot.",
  "knee-in": "Knee is falling inward. Push it out over the toes.",
  "pelvis-drop": "Hip is dropping on the lifted side. Keep the hips level.",
  "trunk-lean": "Trunk is leaning. Stay tall.",
  "too-deep": "Too deep for a half squat. Stop around 60 degrees.",
  "hips-rock": "Hips are rocking. Keep them still while you tap.",
  "hips-sag": "Hips are sagging. Squeeze glutes and core.",
  "hips-high": "Hips are too high. Bring the body into one line.",
};

// Starting values from common rehab practice, not validated. A therapist
// should set them per patient; they live here so the UI can show them.
export const SQUAT_LIMITS = {
  /**
   * Depth for a rep: the hip must come this far towards the standing ankle, as
   * a share of that leg's length (thigh + shin, measured on the person's own
   * skeleton), so taller people travel more centimetres. 0.14 of an 85 cm leg
   * is about 12 cm, a knee bend near 60 degrees.
   */
  travel: 0.14,
  /** Standing knee may move left or right of where it was when standing by at most this (metres). */
  kneeDrift: 0.05,
  /** Hip tilt: the lifted side's hip lower than the standing side's (degrees). */
  pelvisDrop: 15,
  /** Trunk away from vertical. */
  trunkLean: 15,
  /** Lifted ankle must be this much higher, as a share of leg length. */
  footLift: 0.12,
  /** Both feet down for this long (seconds) before the standing leg is released. */
  releaseAfter: 0.5,
};

/** Joints must be at least this visible to be used; below it MediaPipe is guessing. */
export const MIN_VISIBILITY = 0.5;
const SQUAT_JOINTS = [P.lHip, P.rHip, P.lKnee, P.rKnee, P.lAnkle, P.rAnkle];
const TAP_JOINTS = [P.lShoulder, P.rShoulder, P.lHip, P.rHip];

/** Every joint is visible and present enough (a missing score counts as 1, as in the synthetic tests). */
export function jointsVisible(pts: Pt[], ids: number[], min = MIN_VISIBILITY): boolean {
  return ids.every((i) => {
    const p = pts[i];
    return !!p && Math.min(p.visibility ?? 1, p.presence ?? 1) >= min;
  });
}

/** Standing frames kept per leg for its calibrated length. */
const LEG_SAMPLES = 30;
/** Standing frames needed before the calibrated length replaces the per-frame one. */
const LEG_MIN_SAMPLES = 5;

const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export const TAP_LIMITS = {
  /** Fingertip within this share of shoulder width from the other shoulder = touch. */
  touch: 0.6,
  /** Back beyond this share = hand released. */
  release: 0.95,
  /** Pelvis roll away from the steady plank (degrees). */
  hipRock: 8,
  /** Shoulder-hip-ankle angle below this = body not straight. */
  bodyLine: 160,
  /** Body line within this many degrees of horizontal = in plank. */
  plankTilt: 40,
};

// ---------------------------------------------------------------------------
// Star 1: single-leg half squat, camera in front.

export type SideStats = {
  reps: number;
  clean: number;
  deepest: number; // most hip travel (cm) reached in a counted rep
  worstDrift: number; // largest sideways knee movement (cm) seen during reps
};

export type SquatFrame = {
  /** False when hips, knees or ankles are out of view: nothing is measured. */
  inView: boolean;
  stance: Side | null;
  kneeFlexion: number | null;
  /** Standing leg length, thigh + shin (cm). */
  legLength: number | null;
  /** How far the hip has come towards the standing ankle (cm), and as a share of leg length. */
  travel: number | null;
  travelShare: number | null;
  /** Standing knee left (-) or right (+) of where it was when standing (cm), measured against its ankle. */
  kneeDrift: number | null;
  pelvisDrop: number | null;
  trunkLean: number | null;
  faults: Fault[];
};

export type SquatEvent = { side: Side; result: RepResult };

function emptyStats(): SideStats {
  return { reps: 0, clean: 0, deepest: 0, worstDrift: 0 };
}

const LEG: Record<Side, { hip: number; knee: number; ankle: number }> = {
  left: { hip: P.lHip, knee: P.lKnee, ankle: P.lAnkle },
  right: { hip: P.rHip, knee: P.rKnee, ankle: P.rAnkle },
};

const NO_SQUAT = {
  stance: null,
  kneeFlexion: null,
  legLength: null,
  travel: null,
  travelShare: null,
  kneeDrift: null,
  pelvisDrop: null,
  trunkLean: null,
  faults: [],
};

/** Knee position left/right of its ankle (metres), along the hip line flattened to the floor. */
function kneeSideways(world: Pt[], leg: { knee: number; ankle: number }): number {
  const l = world[P.lHip], r = world[P.rHip];
  const ax = l.x - r.x, az = l.z - r.z;
  const n = Math.hypot(ax, az) || 1e-6;
  const k = world[leg.knee], a = world[leg.ankle];
  return ((k.x - a.x) * ax + (k.z - a.z) * az) / n;
}

/**
 * Single-leg (pistol) squat. Only the standing leg is scored: the hip must
 * travel a share of the leg's length towards the ankle, and the knee may move
 * only a little left or right. The lifted leg only tells which leg stands; it
 * is never measured. Knee angle is kept for the 3D views, not for scoring.
 */
export class HalfSquatAnalyzer {
  aspect: number;
  stance: Side | null = null;
  counters: Record<Side, RepCounter>;
  stats: Record<Side, SideStats> = { left: emptyStats(), right: emptyStats() };
  /** Knee sideways position while standing tall (metres), the reference for drift. */
  kneeBase: number | null = null;
  repDrift = 0;
  repTravel = 0;
  downSince: number | null = null;
  clock = 0;
  /**
   * Leg length (thigh + shin, metres) measured while standing tall, per leg.
   * MediaPipe's depth is not metric, so a thigh coming towards a front camera
   * reads shorter at the bottom of the squat; dividing by that per-frame length
   * moved the depth share with the movement itself. The median of recent
   * standing frames is used instead, once there are enough of them.
   */
  legSamples: Record<Side, number[]> = { left: [], right: [] };

  constructor(aspect = 16 / 9) {
    this.aspect = aspect;
    // The counter watches how much of the leg is left between hip and ankle (% of its length).
    const top = 98; // standing tall again
    const start = 96; // a real descent has begun
    const target = 100 * (1 - SQUAT_LIMITS.travel);
    this.counters = {
      left: new RepCounter(target, top, start),
      right: new RepCounter(target, top, start),
    };
  }

  /**
   * How much higher one ankle is than the other in the image, as a share of
   * leg length. > 0: the right ankle is higher, so the left leg stands.
   */
  footLift(img: Pt[]): number {
    const la = img[P.lAnkle], ra = img[P.rAnkle];
    const legLen =
      (Math.hypot((img[P.lHip].x - la.x) * this.aspect, img[P.lHip].y - la.y) +
        Math.hypot((img[P.rHip].x - ra.x) * this.aspect, img[P.rHip].y - ra.y)) /
      2;
    return (la.y - ra.y) / (legLen || 1e-6);
  }

  setStance(side: Side | null) {
    if (this.stance && side !== this.stance) this.counters[this.stance].cancel();
    this.stance = side;
    this.kneeBase = null;
    this.repDrift = 0;
    this.repTravel = 0;
    this.downSince = null;
  }

  /**
   * The standing leg is latched: once chosen it stays until the other foot is
   * clearly the lower one, or both feet have been down for a moment outside a
   * rep. At the bottom of a squat the lifted foot drops in the image too, so a
   * per-frame decision would lose reps.
   */
  updateStance(img: Pt[], t: number) {
    const lift = this.footLift(img);
    const margin = SQUAT_LIMITS.footLift;
    const lower: Side | null = lift > margin ? "left" : lift < -margin ? "right" : null;
    if (this.stance === null) {
      if (lower) this.setStance(lower);
    } else if (lower && lower !== this.stance) {
      this.setStance(lower);
    } else if (!lower && Math.abs(lift) < margin / 2 && !this.counters[this.stance].inRep) {
      if (this.downSince === null) this.downSince = t;
      if (t - this.downSince >= SQUAT_LIMITS.releaseAfter) this.setStance(null);
    } else {
      this.downSince = null;
    }
  }

  update(img: Pt[], world: Pt[], tSec?: number): { frame: SquatFrame; event: SquatEvent | null } {
    const t = tSec ?? (this.clock += 1 / 30);
    if (!jointsVisible(img, SQUAT_JOINTS)) {
      return { frame: { inView: false, ...NO_SQUAT }, event: null };
    }
    const sq = toSquare(img, this.aspect);
    this.updateStance(img, t);
    const stance = this.stance;
    if (!stance) return { frame: { inView: true, ...NO_SQUAT }, event: null };

    const free: Side = stance === "left" ? "right" : "left";
    const leg = LEG[stance];

    // Knee bend from the 3D world skeleton (for the 3D views; not scored).
    const kneeAngle = angle3(world[leg.hip], world[leg.knee], world[leg.ankle]);
    const kneeFlexion = 180 - kneeAngle;

    // Depth: how far the hip has come towards the standing ankle, against this leg's own length.
    const frameLen = dist3(world[leg.hip], world[leg.knee]) + dist3(world[leg.knee], world[leg.ankle]);
    const reach = dist3(world[leg.hip], world[leg.ankle]);
    const samples = this.legSamples[stance];
    if (!this.counters[stance].inRep && (100 * reach) / (frameLen || 1e-6) >= this.counters[stance].top) {
      samples.push(frameLen);
      if (samples.length > LEG_SAMPLES) samples.shift();
    }
    const legLen = samples.length >= LEG_MIN_SAMPLES ? median(samples) : frameLen;
    const left = (100 * reach) / (legLen || 1e-6); // % of the leg still between hip and ankle
    const travelShare = Math.min(1, Math.max(0, 1 - reach / (legLen || 1e-6)));
    const travel = travelShare * legLen * 100;

    // Knee left/right against its ankle, compared with where it sat while standing tall.
    const counter = this.counters[stance];
    const side = kneeSideways(world, leg);
    if (!counter.inRep && left >= counter.start) {
      this.kneeBase = this.kneeBase === null ? side : this.kneeBase + (side - this.kneeBase) * 0.2;
    } else if (this.kneeBase === null) {
      this.kneeBase = side;
    }
    const kneeDrift = (side - this.kneeBase) * 100;

    // Pelvis drop: the lifted side's hip lower than the standing side's (y grows downwards).
    const sHip = sq[LEG[stance].hip], fHip = sq[LEG[free].hip];
    const pelvisDrop = Math.atan2(fHip.y - sHip.y, Math.abs(fHip.x - sHip.x) || 1e-6) * DEG;

    // Trunk lean: hip midpoint to shoulder midpoint, away from vertical.
    const ms = mid(sq[P.lShoulder], sq[P.rShoulder]);
    const mh = mid(sq[P.lHip], sq[P.rHip]);
    const trunkLean = Math.atan2(Math.abs(ms.x - mh.x), mh.y - ms.y) * DEG;

    const faults: Fault[] = [];
    const moving = left < counter.start;
    if (moving && Math.abs(kneeDrift) > SQUAT_LIMITS.kneeDrift * 100) faults.push("knee-drift");
    if (moving && pelvisDrop > SQUAT_LIMITS.pelvisDrop) faults.push("pelvis-drop");
    if (moving && trunkLean > SQUAT_LIMITS.trunkLean) faults.push("trunk-lean");

    if (counter.inRep || moving) {
      this.repDrift = Math.max(this.repDrift, Math.abs(kneeDrift));
      this.repTravel = Math.max(this.repTravel, travel);
    }
    const result = counter.update(left, faults);

    let event: SquatEvent | null = null;
    if (result) {
      event = { side: stance, result };
      if (result.kind === "rep") {
        const s = this.stats[stance];
        s.reps = counter.reps;
        s.clean = counter.clean;
        s.deepest = Math.max(s.deepest, this.repTravel);
        s.worstDrift = Math.max(s.worstDrift, this.repDrift);
      }
      this.repDrift = 0;
      this.repTravel = 0;
    }

    return {
      frame: {
        inView: true,
        stance,
        kneeFlexion,
        legLength: legLen * 100,
        travel,
        travelShare,
        kneeDrift,
        pelvisDrop,
        trunkLean,
        faults,
      },
      event,
    };
  }

  reset() {
    this.stance = null;
    this.kneeBase = null;
    this.repDrift = 0;
    this.repTravel = 0;
    this.downSince = null;
    this.legSamples = { left: [], right: [] };
    for (const side of ["left", "right"] as const) {
      const c = this.counters[side];
      c.cancel();
      c.reps = 0;
      c.clean = 0;
      this.stats[side] = emptyStats();
    }
  }
}

// ---------------------------------------------------------------------------
// Star 2: plank shoulder taps, camera low at about 45 degrees from the head end.
// Uses the 3D world skeleton, because hip rocking is a rotation the camera
// partly sees as depth.

export type TapFrame = {
  /** False when shoulders or hips are out of view: nothing is measured. */
  inView: boolean;
  inPlank: boolean;
  bodyLine: number;
  hipTilt: number; // pelvis roll away from the steady plank, signed degrees
  touching: Side | null; // hand currently on the opposite shoulder
  holdSeconds: number;
  faults: Fault[];
};

export type TapEvent = { hand: Side; clean: boolean; faults: Fault[] };

export class ShoulderTapAnalyzer {
  baseline: number | null = null;
  touching: Side | null = null;
  tapFaults = new Set<Fault>();
  taps: Record<Side, { total: number; clean: number }> = {
    left: { total: 0, clean: 0 },
    right: { total: 0, clean: 0 },
  };
  holdSeconds = 0;
  lastT: number | null = null;

  /** Pelvis roll in degrees: how much the left hip sits above or below the right. */
  static pelvisRoll(world: Pt[]): number {
    const l = world[P.lHip], r = world[P.rHip];
    return Math.atan2(r.y - l.y, Math.hypot(l.x - r.x, l.z - r.z) || 1e-6) * DEG;
  }

  update(world: Pt[], tSec: number): { frame: TapFrame; event: TapEvent | null } {
    if (!jointsVisible(world, TAP_JOINTS)) {
      this.lastT = tSec;
      return {
        frame: {
          inView: false,
          inPlank: false,
          bodyLine: 0,
          hipTilt: 0,
          touching: this.touching,
          holdSeconds: this.holdSeconds,
          faults: [],
        },
        event: null,
      };
    }
    const sh = mid(world[P.lShoulder], world[P.rShoulder]);
    const hp = mid(world[P.lHip], world[P.rHip]);
    const an = mid(world[P.lAnkle], world[P.rAnkle]);

    const bodyLine = angle3(sh, hp, an);
    const len = dist3(sh, an) || 1e-6;
    const tilt = Math.asin(Math.min(1, Math.abs(an.y - sh.y) / len)) * DEG; // 0 = horizontal
    const inPlank = tilt < TAP_LIMITS.plankTilt;

    const dt = this.lastT === null ? 0 : Math.min(0.25, Math.max(0, tSec - this.lastT));
    this.lastT = tSec;
    if (inPlank) this.holdSeconds += dt;

    // Which hand is on the opposite shoulder, measured from the index fingertip.
    const sw = dist3(world[P.lShoulder], world[P.rShoulder]) || 1e-6;
    const dl = dist3(world[P.lIndex], world[P.rShoulder]) / sw;
    const dr = dist3(world[P.rIndex], world[P.lShoulder]) / sw;

    const roll = ShoulderTapAnalyzer.pelvisRoll(world);
    const handsDown = dl > TAP_LIMITS.release && dr > TAP_LIMITS.release;
    // The steady-plank roll is learned only while both hands are on the floor.
    if (inPlank && handsDown && this.touching === null) {
      this.baseline = this.baseline === null ? roll : this.baseline * 0.9 + roll * 0.1;
    }
    const hipTilt = this.baseline === null ? 0 : roll - this.baseline;

    const faults: Fault[] = [];
    if (inPlank) {
      if (Math.abs(hipTilt) > TAP_LIMITS.hipRock) faults.push("hips-rock");
      if (bodyLine < TAP_LIMITS.bodyLine) {
        // Hip below the shoulder-ankle line (y grows downwards) = sagging.
        const t = ((hp.x - sh.x) * (an.x - sh.x) + (hp.z - sh.z) * (an.z - sh.z)) /
          (((an.x - sh.x) ** 2 + (an.z - sh.z) ** 2) || 1e-6);
        const lineY = sh.y + t * (an.y - sh.y);
        faults.push(hp.y > lineY ? "hips-sag" : "hips-high");
      }
    }

    let event: TapEvent | null = null;
    if (this.touching === null) {
      if (inPlank && dl < TAP_LIMITS.touch) this.touching = "left";
      else if (inPlank && dr < TAP_LIMITS.touch) this.touching = "right";
      if (this.touching) this.tapFaults = new Set(faults);
    } else {
      for (const f of faults) this.tapFaults.add(f);
      const d = this.touching === "left" ? dl : dr;
      if (d > TAP_LIMITS.release) {
        const hand = this.touching;
        const clean = this.tapFaults.size === 0;
        this.taps[hand].total++;
        if (clean) this.taps[hand].clean++;
        event = { hand, clean, faults: [...this.tapFaults] };
        this.touching = null;
        this.tapFaults.clear();
      }
    }

    return {
      frame: { inView: true, inPlank, bodyLine, hipTilt, touching: this.touching, holdSeconds: this.holdSeconds, faults },
      event,
    };
  }

  reset() {
    this.baseline = null;
    this.touching = null;
    this.tapFaults.clear();
    this.taps = { left: { total: 0, clean: 0 }, right: { total: 0, clean: 0 } };
    this.holdSeconds = 0;
    this.lastT = null;
  }
}
