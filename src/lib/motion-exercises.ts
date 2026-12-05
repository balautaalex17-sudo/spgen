// The catalog exercises that the /demo motion tracking scores (Pose Landmarker + the analyzers
// in motion.ts). Their "Începe" buttons open MotionSession instead of the older camera screen.
import type { SupervisedExercise } from "./meeting/supervise";

export const TRACKED_EXERCISES: Record<string, SupervisedExercise> = {
  "genuflexiune-pe-un-picior": "squat",
  "atingeri-de-umar-in-plank": "taps",
};

export const trackedExercise = (slug: string): SupervisedExercise | null => TRACKED_EXERCISES[slug] ?? null;
