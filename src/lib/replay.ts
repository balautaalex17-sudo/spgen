// Recording reps for the replay viewer, and lining a recorded rep up in time
// with the coach clip. No DOM and no three.js, so it runs in Node tests
// (scripts/replay.test.mjs).
import {
  HalfSquatAnalyzer,
  P,
  ShoulderTapAnalyzer,
  angle3,
  dist3,
  type Fault,
  type Pt,
  type Side,
  type SquatEvent,
  type SquatFrame,
  type TapEvent,
  type TapFrame,
} from "./motion.ts"; // explicit extension so Node can run it in tests

export type Exercise = "squat" | "taps";
export type Metric = "kneeFlexion" | "travel" | "kneeDrift" | "pelvisDrop" | "trunkLean" | "hipTilt" | "bodyLine";

export type RecFrame = {
  /** Seconds from the first frame of the rep. */
  t: number;
  /** MediaPipe world landmarks (33 points, metres around the hips, y down). */
  world: Pt[];
  faults: Fault[];
  values: Partial<Record<Metric, number | null>>;
  /** Squat: MediaPipe read this frame as facing away; world is already turned back to face the camera. */
  turned?: boolean;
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
  private facing = new FacingFix();
  private legs = new StanceFix();

  reset() {
    this.buffer = [];
    this.start = null;
    this.peak = null;
    this.pending = null;
    this.facing.reset();
    this.legs.reset();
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
    const facing = this.facing.update(world);
    this.add({
      t,
      world: facing,
      faults: f.faults,
      values: {
        kneeFlexion: f.kneeFlexion,
        travel: f.travel,
        kneeDrift: f.kneeDrift,
        pelvisDrop: f.pelvisDrop,
        trunkLean: f.trunkLean,
      },
      ...(this.facing.away ? { turned: true } : {}),
    });
    let done: RecordedRep | null = null;
    const stance = analyzer.stance;
    this.legs.update(stance, world);
    const inRep = !!stance && analyzer.counters[stance].inRep;
    if (out.event) {
      const side = this.legs.real(out.event.side); // the leg the person stood on
      const { result } = out.event;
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

/** A whole clip as one rep-shaped object, for looping it (no analysis). */
export function clipRep(frames: ClipFrame[], exercise: Exercise, fps: number): RecordedRep {
  const end = (frames.length - 1) / fps;
  return {
    id: 0,
    exercise,
    side: "right",
    clean: true,
    faults: [],
    frames: frames.map((f, i) => ({ t: i / fps, world: toPts(f.world), faults: [], values: {} })),
    marks: [0, end / 2, end],
    origin: 0,
  };
}

/** Fingertip to the opposite shoulder, in shoulder widths (small = touching). */
export function reach(world: Pt[], hand: Side): number {
  const tip = world[hand === "left" ? P.lIndex : P.rIndex];
  const other = world[hand === "left" ? P.rShoulder : P.lShoulder];
  return dist3(tip, other) / (dist3(world[P.lShoulder], world[P.rShoulder]) || 1e-6);
}

/** Elbow angle in degrees (180 = straight arm). */
export function elbow(world: Pt[], hand: Side): number {
  return hand === "left"
    ? angle3(world[P.lShoulder], world[P.lElbow], world[P.lWrist])
    : angle3(world[P.rShoulder], world[P.rElbow], world[P.rWrist]);
}

/**
 * An arm at least this straight is pushing on the floor. MediaPipe read the
 * rendered mannequin's straight arms as 153-177 and its tapping arm as 88-98
 * (at 145 the plank swayed twice as much). Arms that read lower: the live view
 * falls back to frames with no tap seen.
 */
const STRAIGHT = 150;

/** Both arms straight: both hands are on the floor, so the plank can be levelled from them. */
export function armsStraight(world: Pt[]): boolean {
  return elbow(world, "left") >= STRAIGHT && elbow(world, "right") >= STRAIGHT;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Share of a tap done (0 = hand on the floor, 1 = on the shoulder), on the coach's scale. */
const tapProgress = (r: number, rest: number, touch: number) => clamp01((rest - r) / (rest - touch || 1e-6));

/** Elbow angle counted as a resting arm when measuring a tap by the elbow bend. */
const ELBOW_REST = 160;

/** Below this share a hand counts as still on the floor (hands rest at different widths). */
const TAP_DEADZONE = 0.15;

/**
 * Picks the coach frame for a live moment: in the squat the frame with the
 * same knee bend on the way down, in the taps the frame at the same point of
 * the hand's way up to the shoulder. Built from the coach reps.
 */
export class CoachMatcher {
  private squat: { rep: RecordedRep; flex: number[] };
  private taps: Partial<
    Record<Side, { rep: RecordedRep; progress: number[]; rest: number; touch: number; bend: number }>
  > = {};

  constructor(squatReps: RecordedRep[], tapReps: RecordedRep[]) {
    const sq = squatReps[0];
    const peak = frameAt(sq, sq.marks[1]);
    this.squat = { rep: sq, flex: sq.frames.slice(0, peak + 1).map((f) => f.values.kneeFlexion ?? 0) };
    for (const rep of tapReps) {
      const touchIdx = frameAt(rep, rep.marks[0]);
      const r = rep.frames.slice(0, touchIdx + 1).map((f) => reach(f.world, rep.side));
      const rest = r[0];
      const touch = Math.min(...r);
      const bend = elbow(rep.frames[touchIdx].world, rep.side);
      this.taps[rep.side] = { rep, rest, touch, bend, progress: r.map((x) => tapProgress(x, rest, touch)) };
    }
  }

  private static nearest(values: number[], target: number): number {
    let best = 0;
    values.forEach((v, i) => {
      if (Math.abs(v - target) < Math.abs(values[best] - target)) best = i;
    });
    return best;
  }

  /** Coach squat frame at the user's knee bend (standing when it is unknown). */
  squatFrame(flexion: number | null): { rep: RecordedRep; index: number } {
    const { rep, flex } = this.squat;
    return { rep, index: flexion == null ? 0 : CoachMatcher.nearest(flex, flexion) };
  }

  /**
   * Coach tap frame for the hand that is furthest on its way to the other
   * shoulder. Two cues, the larger wins: the fingertip's reach, and the elbow
   * bend, which still reads when the far hand is half hidden and its fingertip
   * is placed badly.
   */
  tapFrame(world: Pt[]): { rep: RecordedRep; index: number; side: Side; progress: number } {
    let side: Side = "right";
    let progress = -1;
    for (const s of ["right", "left"] as const) {
      const c = this.taps[s];
      if (!c) continue;
      const byReach = tapProgress(reach(world, s), c.rest, c.touch);
      const byElbow = clamp01((ELBOW_REST - elbow(world, s)) / (ELBOW_REST - c.bend || 1e-6));
      const p = Math.max(byReach, byElbow);
      if (p > progress) {
        progress = p;
        side = s;
      }
    }
    const c = this.taps[side] ?? Object.values(this.taps)[0];
    if (!c) throw new Error("No coach tap reps.");
    const p = Math.max(0, (progress - TAP_DEADZONE) / (1 - TAP_DEADZONE));
    return { rep: c.rep, index: p === 0 ? 0 : CoachMatcher.nearest(c.progress, p), side: c.rep.side, progress: p };
  }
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
  return facesAway(world) ? turnToCamera(world) : world;
}

/** MediaPipe read a squat facing the camera as facing away (its left and right labels are swapped). */
export function facesAway(world: Pt[]): boolean {
  return world[P.lHip].x < world[P.rHip].x;
}

/** Image landmarks with left and right labels swapped back (positions unchanged). */
export const relabel = (img: Pt[]): Pt[] => MIRROR.map((i) => img[i]);

const turnToCamera = (world: Pt[]) => MIRROR.map((i) => ({ ...world[i], z: -world[i].z }));

/**
 * Hips closer than this across the image (metres) mean MediaPipe sees them
 * lined up with the view: which way the body faces is then a guess. Facing the
 * camera they are about 0.17 apart; read as facing away, 0.05 to 0.11; single
 * noisy frames reach 0.06 (measured on the rendered test video).
 */
const SURE_FACING = 0.08;

/**
 * faceCamera for a stream of squat frames. While MediaPipe turns its reading
 * from facing away to facing the camera, the hips pass through lined up with
 * the view and the left/right sign is noise for a few frames: the last clear
 * reading holds through them.
 */
export class FacingFix {
  /** The latest frame was read as facing away (and was turned back). */
  away = false;
  /** The latest frame's hips were clearly apart: its hip line can aim the body. */
  sure = false;
  private seen = false;

  update(world: Pt[]): Pt[] {
    const dx = world[P.lHip].x - world[P.rHip].x;
    this.sure = Math.abs(dx) >= SURE_FACING;
    if (this.sure || !this.seen) this.away = dx < 0;
    this.seen = true;
    return this.away ? turnToCamera(world) : world;
  }

  reset() {
    this.away = this.sure = this.seen = false;
  }
}

export const otherSide = (s: Side): Side => (s === "left" ? "right" : "left");

/**
 * The leg the person really stands on. HalfSquatAnalyzer names the leg by
 * MediaPipe's labels and keeps that name until it picks again, so the name is
 * in the labels of the frame where it picked: if MediaPipe had them swapped
 * then (body read as facing away), the person stands on the other leg. Checking
 * the current frame instead names the wrong leg whenever the reading turns
 * while the analyzer keeps its pick. The pick frame's own hip order decides,
 * not FacingFix's held reading: on the test video the analyzer often picks
 * just as the labels swap, before FacingFix is sure of it.
 */
export class StanceFix {
  private picked: Side | null = null;
  private swapped = false;

  /** Feed the analyzer's leg and MediaPipe's world landmarks (as read) every squat frame. */
  update(stance: Side | null, world: Pt[]): Side | null {
    if (stance !== this.picked) [this.picked, this.swapped] = [stance, facesAway(world)];
    return stance && this.real(stance);
  }

  /** The person's leg for a leg the analyzer named. */
  real(side: Side): Side {
    return this.swapped ? otherSide(side) : side;
  }

  reset() {
    this.picked = null;
    this.swapped = false;
  }
}

/** Short fault names for rep lists. */
export const FAULT_SHORT: Record<Fault, string> = {
  "knee-drift": "knee moved sideways",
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
