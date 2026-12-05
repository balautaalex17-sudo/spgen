// A skeleton recording: what "Trimite terapeutului" sends. Only points, never camera images.
import { exerciseBySlug, type RuleKey, type View } from "@/lib/data/catalog";
import { createCoach, type RepMark } from "@/lib/pose/coach";
import { FPS, packFrames, unpackFrames, type Frame, BYTES_PER_FRAME } from "@/lib/pose/format";
import { MOTION_CAMERA, synthFrame, type Flaws } from "./synth";

export type Recording = {
  id: string;
  exercise: string;
  view: View;
  aspect: number;
  fps: number;
  frames: Frame[];
  reps: RepMark[];
  createdAt: string;
  /** "demonstrativ" = generated stand-in motion; "camera" = recorded on this phone. */
  origin: "demonstrativ" | "camera";
};

export const recordingSeconds = (r: Recording) => r.frames.length / r.fps;
export const recordingBytes = (r: Recording) => r.frames.length * BYTES_PER_FRAME;

/** Rerun the coach over a finished recording to mark every rep and its mistakes. */
export function markReps(exerciseSlug: string, frames: Frame[], aspect: number): RepMark[] {
  const ex = exerciseBySlug(exerciseSlug);
  if (!ex) return [];
  const coach = createCoach(ex.motion, { holdTarget: ex.hold });
  let reps: RepMark[] = [];
  frames.forEach((f, i) => {
    reps = coach.step(f, aspect, i, i / FPS).reps;
  });
  return reps;
}

/**
 * A demonstrative recording: the exercise's stand-in motion with the given mistakes switched on
 * for some reps. `flawsForRep(n)` returns the mistakes for rep n (0-based).
 */
export function synthRecording(opts: {
  id: string;
  exercise: string;
  reps: number;
  flawsForRep?: (n: number) => Flaws;
  seed?: number;
  createdAt?: string;
}): Recording {
  const ex = exerciseBySlug(opts.exercise)!;
  const cam = MOTION_CAMERA[ex.motion];
  const rep = ex.repSeconds;
  const lead = 1; // a second standing still before the first rep
  const cycle = ex.hold ? ex.hold + 3 : rep; // holds get 3 seconds of rest between them
  const seconds = ex.hold ? opts.reps * cycle + 1 : lead + opts.reps * rep + 1;
  const frames: Frame[] = [];
  for (let i = 0; i < Math.round(seconds * FPS); i++) {
    const t = i / FPS;
    const n = ex.hold ? Math.floor(t / cycle) : Math.floor((t - lead) / rep);
    const active = ex.hold ? n < opts.reps && t % cycle < ex.hold : t >= lead && n < opts.reps;
    const flaws = opts.flawsForRep?.(Math.max(0, n)) ?? {};
    const tm = ex.hold ? t % cycle : active ? t - lead : 0;
    frames.push(synthFrame(ex.motion, tm, { flaws, repSeconds: rep, noise: 0.0025, seed: opts.seed ?? 7, rest: !active }));
  }
  return {
    id: opts.id,
    exercise: ex.slug,
    view: cam.view,
    aspect: cam.aspect,
    fps: FPS,
    frames,
    reps: markReps(ex.slug, frames, cam.aspect),
    // A fixed date by default: demonstrative recordings are sample data, and a fixed value keeps
    // server prerendering stable (Cache Components rejects new Date() there).
    createdAt: opts.createdAt ?? "2026-12-04T08:00:00.000Z",
    origin: "demonstrativ",
  };
}

// ---- compact storage: frames as int16 values in base64 ----

export type StoredRecording = Omit<Recording, "frames"> & { data: string };

export function toStored(r: Recording): StoredRecording {
  const packed = Int16Array.from(packFrames(r.frames));
  const bytes = new Uint8Array(packed.buffer);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const { frames: _frames, ...rest } = r;
  void _frames;
  return { ...rest, data: btoa(bin) };
}

export function fromStored(s: StoredRecording): Recording {
  const bin = atob(s.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const vals = new Int16Array(bytes.buffer);
  const { data: _data, ...rest } = s;
  void _data;
  return { ...rest, frames: unpackFrames(vals) };
}

export const errorCount = (reps: RepMark[], rule?: RuleKey) =>
  reps.filter((r) => (rule ? r.errors.includes(rule) : !r.ok)).length;
