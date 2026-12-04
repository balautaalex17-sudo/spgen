// Recording reps for the replay viewer, and lining a recorded rep up in time
// with the coach clip. No DOM and no three.js, so it runs in Node tests
// (scripts/replay.test.mjs).
import {
  HalfSquatAnalyzer,
  P,
  ShoulderTapAnalyzer,
  type Fault,
  type Pt,
  type Side,
  type SquatEvent,
  type SquatFrame,
  type TapEvent,
  type TapFrame,
} from "./motion.ts"; // explicit extension so Node can run it in tests

export type Exercise = "squat" | "taps";
export type Metric = "kneeFlexion" | "kneeIn" | "pelvisDrop" | "trunkLean" | "hipTilt" | "bodyLine";

export type RecFrame = {
  /** Seconds from the first frame of the rep. */
  t: number;
  /** MediaPipe world landmarks (33 points, metres around the hips, y down). */
  world: Pt[];
  faults: Fault[];
  values: Partial<Record<Metric, number | null>>;
};

export type RecordedRep = {
  id: number;
  exercise: Exercise;
  /** Standing leg for the squat, tapping hand for the taps. */
  side: Side;
  clean: boolean;
  faults: Fault[];
  /** A squat attempt that never bent far enough to count as a rep. */
  shallow?: boolean;
  frames: RecFrame[];
  /**
   * Three key moments, seconds from the first frame. Squat: the bend starts,
   * the deepest point, standing back up. Taps: the hand reaches the shoulder,
   * halfway, the hand is released.
   */
  marks: [number, number, number];
  /** Where frames[0] sits in the source, in seconds (used for the coach clip). */
  origin: number;
  sample?: boolean;
};

/** Seconds kept before the first and after the last key moment. */
const PRE: Record<Exercise, number> = { squat: 0.6, taps: 0.8 };
const POST: Record<Exercise, number> = { squat: 0.5, taps: 0.6 };
const KEEP = 15;

type Pending = {
  exercise: Exercise;
  side: Side;
  clean: boolean;
  faults: Fault[];
  shallow?: boolean;
  marks: [number, number, number];
  until: number;
};

export class RepRecorder {
  buffer: RecFrame[] = [];
  nextId = 1;
  private start: number | null = null;
  private peak: { t: number; v: number } | null = null;
  private pending: Pending | null = null;

  reset() {
    this.buffer = [];
    this.start = null;
    this.peak = null;
    this.pending = null;
  }

  private add(frame: RecFrame) {
    this.buffer.push(frame);
    const keepFrom = frame.t - KEEP;
    let drop = 0;
    while (drop < this.buffer.length && this.buffer[drop].t < keepFrom) drop++;
    if (drop) this.buffer.splice(0, drop);
  }

  private queue(p: Omit<Pending, "until">): RecordedRep | null {
    const done = this.pending ? this.finish(this.pending) : null;
    this.pending = { ...p, until: p.marks[2] + POST[p.exercise] };
    return done;
  }

  private finish(p: Pending): RecordedRep | null {
    this.pending = null;
    const from = p.marks[0] - PRE[p.exercise];
    const frames = this.buffer.filter((f) => f.t >= from - 1e-9 && f.t <= p.until + 1e-9);
    if (frames.length < 2) return null;
    const t0 = frames[0].t;
    return {
      id: this.nextId++,
      exercise: p.exercise,
      side: p.side,
      clean: p.clean,
      faults: p.faults,
      ...(p.shallow ? { shallow: true } : {}),
      frames: frames.map((f) => ({ ...f, t: f.t - t0 })),
      marks: p.marks.map((m) => m - t0) as [number, number, number],
      origin: t0,
    };
  }

  /** Emits a pending rep once its after-roll has been recorded. */
  private due(t: number): RecordedRep | null {
    return this.pending && t >= this.pending.until ? this.finish(this.pending) : null;
  }

  /** Finish a rep still waiting for its after-roll (end of a clip). */
  flush(): RecordedRep | null {
    return this.pending ? this.finish(this.pending) : null;
  }

  /** Feed one frame after HalfSquatAnalyzer.update. Returns a rep when one is complete. */
  pushSquat(
    t: number,
    world: Pt[],
    out: { frame: SquatFrame; event: SquatEvent | null },
    analyzer: HalfSquatAnalyzer,
  ): RecordedRep | null {
    const f = out.frame;
    this.add({
      t,
      world,
      faults: f.faults,
      values: { kneeFlexion: f.kneeFlexion, kneeIn: f.kneeIn, pelvisDrop: f.pelvisDrop, trunkLean: f.trunkLean },
    });
    let done: RecordedRep | null = null;
    const stance = analyzer.stance;
    const inRep = !!stance && analyzer.counters[stance].inRep;
    if (out.event) {
      const { side, result } = out.event;
      if (this.start !== null) {
        const start = this.start;
        const marks: [number, number, number] = [start, this.peak?.t ?? (start + t) / 2, t];
        // Attempts that stayed too shallow are kept too: the replay shows why they did not count.
        done =
          result.kind === "rep"
            ? this.queue({ exercise: "squat", side, clean: result.clean, faults: result.faults, marks })
            : this.queue({
                exercise: "squat",
                side,
                clean: false,
                shallow: true,
                faults: [...new Set(this.buffer.filter((b) => b.t >= start).flatMap((b) => b.faults))],
                marks,
              });
      }
      this.start = null;
      this.peak = null;
    } else if (!inRep) {
      this.start = null;
      this.peak = null;
    } else {
      if (this.start === null) this.start = t;
      if (f.kneeFlexion != null && (!this.peak || f.kneeFlexion > this.peak.v)) this.peak = { t, v: f.kneeFlexion };
    }
    return done ?? this.due(t);
  }

  /** Feed one frame after ShoulderTapAnalyzer.update. Returns a tap when one is complete. */
  pushTap(t: number, world: Pt[], out: { frame: TapFrame; event: TapEvent | null }): RecordedRep | null {
    const f = out.frame;
    this.add({ t, world, faults: f.faults, values: { hipTilt: f.hipTilt, bodyLine: f.bodyLine } });
    let done: RecordedRep | null = null;
    if (out.event) {
      if (this.start !== null) {
        const { hand, clean, faults } = out.event;
        done = this.queue({ exercise: "taps", side: hand, clean, faults, marks: [this.start, (this.start + t) / 2, t] });
      }
      this.start = null;
    } else if (f.touching) {
      if (this.start === null) this.start = t;
    } else {
      this.start = null;
    }
    return done ?? this.due(t);
  }
}

export type ClipFrame = { world: number[][]; image: number[][] };

const toPts = (arr: number[][]): Pt[] => arr.map(([x, y, z]) => ({ x, y, z, visibility: 1 }));

/** Runs a landmark clip (coach or sample) through fresh analysers and the recorder. */
export function recordClip(frames: ClipFrame[], exercise: Exercise, fps: number, aspect = 16 / 9): RecordedRep[] {
  const rec = new RepRecorder();
  const squat = new HalfSquatAnalyzer(aspect);
  const taps = new ShoulderTapAnalyzer();
  const reps: RecordedRep[] = [];
  frames.forEach((fr, i) => {
    const t = i / fps;
    const world = toPts(fr.world);
    const rep =
      exercise === "squat"
        ? rec.pushSquat(t, world, squat.update(toPts(fr.image), world, t), squat)
        : rec.pushTap(t, world, taps.update(world, t));
    if (rep) reps.push(rep);
  });
  const last = rec.flush();
  if (last) reps.push(last);
  return reps;
}

/**
 * Coach time (seconds from the coach rep's first frame) for a moment of the
 * user's rep. The three key moments line up exactly; between them time is
 * stretched linearly; outside them it runs 1:1. Clamped to the coach rep.
 */
export function coachTime(userT: number, user: RecordedRep, coach: RecordedRep): number {
  const u = user.marks;
  const c = coach.marks;
  let t: number;
  if (userT <= u[0]) t = c[0] - (u[0] - userT);
  else if (userT >= u[2]) t = c[2] + (userT - u[2]);
  else {
    const i = userT < u[1] ? 0 : 1;
    const k = (userT - u[i]) / (u[i + 1] - u[i] || 1e-6);
    t = c[i] + k * (c[i + 1] - c[i]);
  }
  const end = coach.frames[coach.frames.length - 1].t;
  return Math.min(end, Math.max(0, t));
}

/** Index of the frame shown at time t (the last frame at or before t). */
export function frameAt(rep: RecordedRep, t: number): number {
  const f = rep.frames;
  let lo = 0;
  let hi = f.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (f[mid].t <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Landmarks at time t, blended between the two recorded frames around it. */
export function worldAt(rep: RecordedRep, t: number): Pt[] {
  const f = rep.frames;
  const i = frameAt(rep, t);
  const a = f[i];
  const b = f[Math.min(i + 1, f.length - 1)];
  const span = b.t - a.t;
  const k = span > 1e-6 ? Math.min(1, Math.max(0, (t - a.t) / span)) : 0;
  if (k === 0) return a.world;
  return a.world.map((p, j) => {
    const q = b.world[j];
    return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k, z: p.z + (q.z - p.z) * k, visibility: p.visibility };
  });
}

/** MediaPipe pose index of the same point on the other side of the body. */
const MIRROR = [0, 4, 5, 6, 1, 2, 3, 8, 7, 10, 9, 12, 11, 14, 13, 16, 15, 18, 17, 20, 19, 22, 21, 24, 23, 26, 25, 28, 27, 30, 29, 32, 31];

/** The same movement done with the other side of the body (left and right swapped). */
export function mirrorWorld(world: Pt[]): Pt[] {
  return MIRROR.map((i) => ({ ...world[i], x: -world[i].x }));
}

/**
 * MediaPipe sometimes reads a body that faces the camera as facing away: left
 * and right labels swap and depth reverses (most often when the face is hard
 * to see). The squat is done facing the camera, so such frames, with the left
 * hip on the image left, are turned back to face it.
 */
export function faceCamera(world: Pt[]): Pt[] {
  if (world[P.lHip].x >= world[P.rHip].x) return world;
  return MIRROR.map((i) => ({ ...world[i], z: -world[i].z }));
}

/** Short fault names for rep lists. */
export const FAULT_SHORT: Record<Fault, string> = {
  "knee-in": "knee fell inward",
  "pelvis-drop": "hip dropped",
  "trunk-lean": "trunk leaned",
  "too-deep": "too deep",
  "hips-rock": "hips rocked",
  "hips-sag": "hips sagged",
  "hips-high": "hips too high",
};

/** Stretches of the rep that had a fault, as [start, end] seconds. */
export function faultSpans(rep: RecordedRep): [number, number][] {
  const spans: [number, number][] = [];
  let open: number | null = null;
  rep.frames.forEach((f, i) => {
    const bad = f.faults.length > 0;
    if (bad && open === null) open = f.t;
    if ((!bad || i === rep.frames.length - 1) && open !== null) {
      spans.push([open, bad ? f.t : rep.frames[i - 1].t]);
      open = null;
    }
  });
  return spans;
}
