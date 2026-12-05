// Exercise supervision in a meeting: what each patient's browser computes from its own
// camera, and the messages it sends to the trainers over LiveKit's data channel.
// No DOM here: the same steps as /demo's loop (facing fix, smoothing, analyzers),
// so a patient is scored exactly as in the test page.
import { HalfSquatAnalyzer, LandmarkSmoother, ShoulderTapAnalyzer, type Fault, type Pt, type Side } from "../motion";
import { FacingFix, relabel } from "../replay";

export type SupervisedExercise = "squat" | "taps";

export const EXERCISE_LABEL: Record<SupervisedExercise, string> = {
  squat: "Genuflexiune pe un picior",
  taps: "Atingeri de umăr din plank",
};

/** Where the patient puts the camera, shown to them when the trainer picks the exercise. */
export const EXERCISE_CAMERA: Record<SupervisedExercise, string> = {
  squat: "Camera în față, să se vadă tot corpul, cu picioarele.",
  taps: "Camera jos, la 45° dinspre cap, să se vadă umerii și șoldurile.",
};

/** What the trainer reads when a patient is flagged. */
export const FAULT_RO: Record<Fault, string> = {
  "knee-drift": "Genunchiul a ieșit în lateral",
  "knee-in": "Genunchiul a căzut spre interior",
  "pelvis-drop": "Șoldul a coborât pe partea ridicată",
  "trunk-lean": "Trunchiul s-a aplecat",
  "too-deep": "A coborât prea jos",
  "hips-rock": "Șoldurile s-au clătinat",
  "hips-sag": "Șoldurile au căzut",
  "hips-high": "Șoldurile sunt prea sus",
};

export const SIDE_RO: Record<Side, string> = { left: "stâng", right: "drept" };

// ---------------------------------------------------------------------------
// Messages (JSON on topic "supervise").

export const SUPERVISE_TOPIC = "supervise";

export type SuperviseMessage =
  /** Trainer → everyone: the exercise the room is doing (null = no supervision). */
  | { t: "ex"; exercise: SupervisedExercise | null; at: number }
  /** Patient → trainers, lossy, ~12 per second: the smoothed skeleton and what is wrong right now. */
  | {
      t: "pose";
      ex: SupervisedExercise;
      /** Camera width / height. */
      aspect: number;
      /** 33 points as [x, y, visibility], image-normalised, 3 decimals. */
      pts: [number, number, number][];
      faults: Fault[];
      stance: Side | null;
      inView: boolean;
    }
  /** Patient → trainers, reliable: a finished rep or tap that had a mistake. */
  | { t: "fault"; ex: SupervisedExercise; faults: Fault[]; side: Side; at: number }
  /** Patient → trainers, reliable: a clean rep or tap (counts only). */
  | { t: "clean"; ex: SupervisedExercise; side: Side }
  /** Trainer → everyone: the trainer finished correcting this patient. */
  | { t: "done"; identity: string };

const enc = new TextEncoder();
const dec = new TextDecoder();

export const encodeMessage = (m: SuperviseMessage) => enc.encode(JSON.stringify(m));

export function decodeMessage(payload: Uint8Array): SuperviseMessage | null {
  try {
    const m = JSON.parse(dec.decode(payload));
    return m && typeof m.t === "string" ? (m as SuperviseMessage) : null;
  } catch {
    return null;
  }
}

const r3 = (v: number) => Math.round(v * 1000) / 1000;
export const packPoints = (pts: Pt[]): [number, number, number][] =>
  pts.map((p) => [r3(p.x), r3(p.y), r3(p.visibility ?? 1)]);
export const unpackPoints = (pts: [number, number, number][]): Pt[] =>
  pts.map(([x, y, visibility]) => ({ x, y, z: 0, visibility }));

// ---------------------------------------------------------------------------
// One patient's analysis, frame by frame.

export type SupervisedFrame = {
  img: Pt[];
  faults: Fault[];
  stance: Side | null;
  inView: boolean;
  /** A finished rep (squat) or tap, with or without mistakes. */
  done: { side: Side; faults: Fault[] } | null;
};

export class ExerciseSupervisor {
  private squat = new HalfSquatAnalyzer();
  private taps = new ShoulderTapAnalyzer();
  private smoother = new LandmarkSmoother();
  private facing = new FacingFix();

  constructor(public exercise: SupervisedExercise) {}

  /** Starts over, for a new exercise or after the person left the view. */
  reset(exercise = this.exercise) {
    this.exercise = exercise;
    this.squat = new HalfSquatAnalyzer();
    this.taps = new ShoulderTapAnalyzer();
    this.smoother.reset();
    this.facing.reset();
  }

  /** Nobody seen: drop the filters so the next person does not blend into the last. */
  lost() {
    this.smoother.reset();
    this.facing.reset();
  }

  update(pose: Pt[], world: Pt[], tSec: number, aspect: number): SupervisedFrame {
    // MediaPipe sometimes reads a person facing the camera as facing away (labels swapped):
    // turn such frames back before smoothing and scoring, as /demo does.
    if (this.exercise === "squat") {
      world = this.facing.update(world);
      if (this.facing.away) pose = relabel(pose);
    }
    const img = this.smoother.smooth("img", pose, tSec);
    const wld = this.smoother.smooth("world", world, tSec);

    if (this.exercise === "squat") {
      this.squat.aspect = aspect;
      const out = this.squat.update(img, wld, tSec);
      const ev = out.event;
      // A too-shallow attempt is not a mistake to correct: the trainer only hears about faults.
      const done = ev && ev.result.kind === "rep" ? { side: ev.side, faults: ev.result.faults } : null;
      return { img, faults: out.frame.faults, stance: out.frame.stance, inView: out.frame.inView, done };
    }
    const out = this.taps.update(wld, tSec);
    const done = out.event ? { side: out.event.hand, faults: out.event.faults } : null;
    return { img, faults: out.frame.faults, stance: null, inView: out.frame.inView, done };
  }
}
