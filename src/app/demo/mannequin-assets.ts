// The Blender mannequins (public/models, built by blender/mannequin.py) and
// their landmark clips, loaded once and shared by the live view and the replay.
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { clipRep, recordClip, type ClipFrame, type Exercise, type RecordedRep } from "@/lib/replay";

type ClipName = "single_leg_half_squat" | "plank_shoulder_taps";
type ClipFile = { fps: number; clips: Record<ClipName, { frames: ClipFrame[] }> };

export type Assets = {
  you: GLTF;
  coach: GLTF;
  /** Coach clips cut into reps (one squat on the right leg; a right tap and a left tap). */
  coachReps: Record<Exercise, RecordedRep[]>;
  /** Whole coach clips, for looping when nobody is tracked. */
  coachLoops: Record<Exercise, RecordedRep>;
  /** Faulty sample reps made in Blender (not recordings). */
  samples: Record<Exercise, RecordedRep[]>;
};

const CLIP: Record<Exercise, ClipName> = { squat: "single_leg_half_squat", taps: "plank_shoulder_taps" };
const EXERCISES = ["squat", "taps"] as const;

async function json(url: string): Promise<ClipFile> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} returned ${r.status}`);
  return (await r.json()) as ClipFile;
}

async function load(): Promise<Assets> {
  const loader = new GLTFLoader();
  const [you, coach, coachFile, sampleFile] = await Promise.all([
    loader.loadAsync("/models/mannequin-you.glb"),
    loader.loadAsync("/models/mannequin-coach.glb"),
    json("/models/coach-landmarks.json"),
    json("/models/sample-reps.json"),
  ]);
  const reps = (file: ClipFile, sample: boolean) => {
    const out = {} as Record<Exercise, RecordedRep[]>;
    EXERCISES.forEach((ex, e) => {
      out[ex] = recordClip(file.clips[CLIP[ex]].frames, ex, file.fps).map((r, i) =>
        sample ? { ...r, id: -(e * 10 + i + 1), sample: true } : r,
      );
    });
    return out;
  };
  const coachLoops = {} as Record<Exercise, RecordedRep>;
  for (const ex of EXERCISES) coachLoops[ex] = clipRep(coachFile.clips[CLIP[ex]].frames, ex, coachFile.fps);
  return { you, coach, coachReps: reps(coachFile, false), coachLoops, samples: reps(sampleFile, true) };
}

let cached: Promise<Assets> | null = null;

/** Loads once per page; a failed load is retried on the next call. */
export function loadAssets(): Promise<Assets> {
  cached ??= load().catch((e) => {
    cached = null;
    throw e;
  });
  return cached;
}
