// Three more exercises scored from MediaPipe Pose (the same model and smoothing as /demo):
// single-leg balance (camera in front), glute bridge and terminal knee extension with a band
// (camera at the side). Rules only, no DOM, so Node runs them (scripts/motion-extra.test.mjs).
// Thresholds were tuned on the synthetic motions in src/lib/recording/synth.ts, good and
// with each planned mistake. They are starting values, not checked on real people yet.
import { P, angle3, dist3, jointsVisible, mid, type Pt, type Side } from "./motion.ts"; // explicit extension for Node

export type ExtraFault = "foot-down" | "sway" | "balance-lean" | "hips-low" | "short-hold" | "knee-bent" | "trunk-forward";

const deg = (r: number) => (r * 180) / Math.PI;
const SIDES: Side[] = ["left", "right"];
const J = (s: Side) =>
  s === "left"
    ? { sh: P.lShoulder, hip: P.lHip, knee: P.lKnee, ank: P.lAnkle }
    : { sh: P.rShoulder, hip: P.rHip, knee: P.rKnee, ank: P.rAnkle };
const legLen = (w: Pt[], s: Side) => dist3(w[J(s).hip], w[J(s).knee]) + dist3(w[J(s).knee], w[J(s).ank]);
/** Knee bend in degrees: 0 = straight. */
const kneeFlex = (w: Pt[], s: Side) => 180 - angle3(w[J(s).hip], w[J(s).knee], w[J(s).ank]);
/** Trunk away from vertical (world y is down), split into sideways (x) and forward/back (z). */
function trunkTilt(w: Pt[]) {
  const sm = mid(w[P.lShoulder], w[P.rShoulder]);
  const hm = mid(w[P.lHip], w[P.rHip]);
  const up = hm.y - sm.y || 1e-6;
  return {
    /** Front view: sideways is the image's x. */
    side: Math.abs(deg(Math.atan2(sm.x - hm.x, up))),
    /** Any direction: in a side view a forward lean shows on the image's x, since world axes follow the camera. */
    any: Math.abs(deg(Math.atan2(Math.hypot(sm.x - hm.x, sm.z - hm.z), up))),
  };
}
/** The side the camera sees better (side views): more visible shoulder, hip and knee. */
function nearSide(img: Pt[]): Side {
  const v = (s: Side) => [J(s).sh, J(s).hip, J(s).knee].reduce((n, i) => n + (img[i]?.visibility ?? 1), 0);
  return v("left") >= v("right") ? "left" : "right";
}

// ---------------------------------------------------------------------------
// Single-leg balance: stand on one leg for `target` seconds, camera in front.

export const BALANCE_LIMITS = {
  /** The free ankle counts as lifted above this share of leg length, and as down again below `down`. */
  lift: 0.12,
  down: 0.06,
  /** Hips may wander this far left/right over the last 2 s (cm). Catalog target: under 2 cm; camera noise adds some. */
  sway: 4,
  /** Trunk leaning sideways (degrees). */
  lean: 10,
  /** Shorter lifts are ignored (a step, a wobble). */
  minHold: 1.5,
  /** The foot must stay down this long to end a hold. */
  release: 0.3,
};

export type BalanceFrame = {
  inView: boolean;
  stance: Side | null;
  lifted: boolean;
  holdSeconds: number;
  sway: number | null;
  lean: number | null;
  faults: ExtraFault[];
};
export type HoldEvent = { side: Side; seconds: number; faults: ExtraFault[] };

export class BalanceAnalyzer {
  aspect = 1;
  target: number;
  constructor(target = 30) {
    this.target = target;
  }
  private stance: Side | null = null;
  private start = 0;
  private downSince: number | null = null;
  private done = false;
  private seen = new Set<ExtraFault>();
  private hipX: { t: number; x: number }[] = [];

  reset() {
    this.stance = null;
    this.downSince = null;
    this.done = false;
    this.seen.clear();
    this.hipX = [];
  }

  update(img: Pt[], w: Pt[], t: number): { frame: BalanceFrame; event: HoldEvent | null } {
    const joints = [P.lShoulder, P.rShoulder, P.lHip, P.rHip, P.lKnee, P.rKnee, P.lAnkle, P.rAnkle];
    if (!jointsVisible(img, joints)) {
      return { frame: { inView: false, stance: this.stance, lifted: false, holdSeconds: 0, sway: null, lean: null, faults: [] }, event: null };
    }
    // Standing leg = the lower ankle (world y grows downward).
    const lower: Side = w[P.lAnkle].y >= w[P.rAnkle].y ? "left" : "right";
    const leg = (legLen(w, "left") + legLen(w, "right")) / 2 || 0.85;
    const gap = Math.abs(w[P.lAnkle].y - w[P.rAnkle].y) / leg;
    const lean = trunkTilt(w).side;

    // Sway: the hips' left/right travel in the image over 2 s, turned into cm with the leg as a ruler.
    const hm = mid(img[P.lHip], img[P.rHip]);
    this.hipX.push({ t, x: hm.x * this.aspect });
    while (this.hipX.length && this.hipX[0].t < t - 2) this.hipX.shift();
    const s0 = this.stance ?? lower;
    const imgLeg =
      Math.hypot((img[J(s0).hip].x - img[J(s0).knee].x) * this.aspect, img[J(s0).hip].y - img[J(s0).knee].y) +
      Math.hypot((img[J(s0).knee].x - img[J(s0).ank].x) * this.aspect, img[J(s0).knee].y - img[J(s0).ank].y);
    const xs = this.hipX.map((p) => p.x);
    const sway = this.hipX.length > 5 && imgLeg > 0 ? ((Math.max(...xs) - Math.min(...xs)) / imgLeg) * legLen(w, s0) * 100 : null;

    let event: HoldEvent | null = null;
    const faults: ExtraFault[] = [];
    if (this.stance === null) {
      if (gap > BALANCE_LIMITS.lift) {
        this.stance = lower;
        this.start = t;
        this.done = false;
        this.downSince = null;
        this.seen.clear();
      }
    } else {
      const held = t - this.start;
      if (gap < BALANCE_LIMITS.down) {
        this.downSince ??= t;
        if (t - this.downSince >= BALANCE_LIMITS.release) {
          const total = this.downSince - this.start;
          if (!this.done && total >= BALANCE_LIMITS.minHold) {
            event = { side: this.stance, seconds: total, faults: ["foot-down", ...this.seen] };
          }
          this.stance = null;
        }
      } else {
        this.downSince = null;
        if (lean > BALANCE_LIMITS.lean) faults.push("balance-lean");
        if (sway !== null && sway > BALANCE_LIMITS.sway && held > 1) faults.push("sway");
        for (const f of faults) this.seen.add(f);
        if (!this.done && held >= this.target) {
          this.done = true;
          event = { side: this.stance, seconds: held, faults: [...this.seen] };
        }
      }
    }
    const lifted = this.stance !== null && this.downSince === null;
    return {
      frame: { inView: true, stance: this.stance, lifted, holdSeconds: this.stance ? t - this.start : 0, sway, lean, faults },
      event,
    };
  }
}

// ---------------------------------------------------------------------------
// Glute bridge: on the back, knees bent, lift the hips into a line, hold 2 s. Camera at the side.

// Synthetic bridge: the angle goes from 128° (hips on the mat) to 170° (shoulders, hips and knees in a
// line); the "hips too low" version stops at 149°.
export const BRIDGE_LIMITS = {
  /** Shoulder-hip-knee angle: an attempt starts above `start` and ends back below `end`. */
  start: 138,
  end: 134,
  /** A rep needs this much; under `full` it counts but the hips were too low. MediaPipe reads the posed
   * BodyParts3D body 7-10° under the true angle (a 170° bridge as 160°, 149° as 143.5°): /dev/motion-calibrate. */
  min: 140,
  full: 155,
  /** Seconds held still near the top (the dose says 2 s; a little slack for the camera). */
  hold: 1.5,
  /** "At the top" = within this many degrees of the rep's highest angle. */
  near: 6,
};

export type BridgeFrame = { inView: boolean; side: Side; angle: number | null; top: boolean; holdSeconds: number; faults: ExtraFault[] };
export type RepEvent = { side: Side; faults: ExtraFault[]; peak: number } | { side: Side; shallow: true; peak: number };

export class BridgeAnalyzer {
  private inRep = false;
  private peak = 0;
  private topSince: number | null = null;
  private held = 0;
  private hist: { t: number; a: number }[] = [];

  reset() {
    this.inRep = false;
    this.peak = 0;
    this.topSince = null;
    this.held = 0;
    this.hist = [];
  }

  update(img: Pt[], w: Pt[], t: number): { frame: BridgeFrame; event: RepEvent | null } {
    const side = nearSide(img);
    const j = J(side);
    const off: BridgeFrame = { inView: false, side, angle: null, top: false, holdSeconds: 0, faults: [] };
    if (!jointsVisible(img, [j.sh, j.hip, j.knee])) return { frame: off, event: null };
    // Lying down: shoulder to hip runs more sideways than up.
    const dy = Math.abs(w[j.sh].y - w[j.hip].y);
    const dh = Math.hypot(w[j.sh].x - w[j.hip].x, w[j.sh].z - w[j.hip].z);
    if (dy > dh * 1.2) return { frame: off, event: null };
    const angle = angle3(w[j.sh], w[j.hip], w[j.knee]);

    let event: RepEvent | null = null;
    if (!this.inRep && angle > BRIDGE_LIMITS.start) {
      this.inRep = true;
      this.peak = angle;
      this.held = 0;
      this.topSince = null;
      this.hist = [];
    }
    if (this.inRep) {
      this.peak = Math.max(this.peak, angle);
      this.hist.push({ t, a: angle });
      // Shown live: time since the hips came up near the highest point so far.
      if (angle >= BRIDGE_LIMITS.min && angle >= this.peak - BRIDGE_LIMITS.near) this.topSince ??= t;
      else this.topSince = null;
      if (angle < BRIDGE_LIMITS.end) {
        this.inRep = false;
        // Held: the longest stretch within `near` degrees of the rep's top, decided once the rep is over.
        let run = 0;
        let from: number | null = null;
        for (const h of this.hist) {
          if (h.a >= this.peak - BRIDGE_LIMITS.near) {
            from ??= h.t;
            run = Math.max(run, h.t - from);
          } else from = null;
        }
        this.held = run;
        if (this.peak < BRIDGE_LIMITS.min) event = { side, shallow: true, peak: this.peak };
        else {
          const faults: ExtraFault[] = [];
          if (this.peak < BRIDGE_LIMITS.full) faults.push("hips-low");
          if (this.held < BRIDGE_LIMITS.hold) faults.push("short-hold");
          event = { side, faults, peak: this.peak };
        }
      }
    }
    return {
      frame: { inView: true, side, angle, top: this.topSince !== null, holdSeconds: this.topSince !== null ? t - this.topSince : 0, faults: [] },
      event,
    };
  }
}

// ---------------------------------------------------------------------------
// Terminal knee extension: band behind the knee, from about 30° bent to fully straight. Camera at the side.

// MediaPipe never reads a straight knee as 0°: on the standing body render (public/renders/body-turn)
// it read 9° and 15° side-on, 22° at 45° and 26° from the front; on the posed body doing the exercise
// (/dev/motion-calibrate) a straight knee read 15.5-16.7° side-on. So "straight" is under 19°, and a rep
// starts only from a clear bend: the knee must come `drop` degrees down from where it was bent.
export const TKE_LIMITS = {
  /** Bent above `bent`; an attempt starts `drop` degrees below the bend and ends back above `bent`. */
  bent: 27,
  drop: 4,
  /** Straight enough: the bend must get under this. */
  straight: 19,
  /** Trunk leaning forward or back (degrees). */
  lean: 12,
};

export type TkeFrame = { inView: boolean; side: Side | null; flex: number | null; lean: number | null; faults: ExtraFault[] };

export class TkeAnalyzer {
  private st: Record<Side, { armed: boolean; inRep: boolean; min: number; top: number; faults: Set<ExtraFault> }> = {
    left: { armed: false, inRep: false, min: 180, top: 0, faults: new Set() },
    right: { armed: false, inRep: false, min: 180, top: 0, faults: new Set() },
  };
  /** The leg seen bending last: the one with the band. */
  private side: Side | null = null;

  reset() {
    for (const s of SIDES) this.st[s] = { armed: false, inRep: false, min: 180, top: 0, faults: new Set() };
    this.side = null;
  }

  update(img: Pt[], w: Pt[]): { frame: TkeFrame; event: RepEvent | null } {
    // From the side the far leg is often hidden: a leg is used only when its hip, knee and ankle are seen.
    const legSeen = (s: Side) => jointsVisible(img, [J(s).hip, J(s).knee, J(s).ank]);
    const seen = SIDES.filter(legSeen);
    if (!seen.length) return { frame: { inView: false, side: this.side, flex: null, lean: null, faults: [] }, event: null };
    const lean = trunkTilt(w).any;
    const faults: ExtraFault[] = lean > TKE_LIMITS.lean ? ["trunk-forward"] : [];
    let event: RepEvent | null = null;
    for (const s of seen) {
      const flex = kneeFlex(w, s);
      const st = this.st[s];
      // Only a knee that was clearly bent can start a rep, so the straight standing leg never counts.
      if (!st.inRep) st.top = Math.max(st.top, flex);
      if (flex > TKE_LIMITS.bent) {
        st.armed = true;
        this.side = s;
        if (st.inRep) {
          st.inRep = false;
          event = st.min > TKE_LIMITS.straight ? { side: s, faults: ["knee-bent", ...st.faults], peak: st.min } : { side: s, faults: [...st.faults], peak: st.min };
        }
      } else if (st.armed && !st.inRep && flex < st.top - TKE_LIMITS.drop) {
        st.inRep = true;
        st.top = 0;
        st.min = flex;
        st.faults.clear();
      }
      if (st.inRep) {
        st.min = Math.min(st.min, flex);
        for (const f of faults) st.faults.add(f);
      }
    }
    const side = this.side;
    // Before a knee has bent, show the one nearer the camera.
    const shown = side && seen.includes(side) ? side : seen.includes(nearSide(img)) ? nearSide(img) : seen[0];
    return { frame: { inView: true, side, flex: kneeFlex(w, shown), lean, faults }, event };
  }
}
