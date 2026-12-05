// The catalog exercises scored live with MediaPipe Pose (the /demo model) on the exercise screen.
// Their "Începe" buttons open MotionSession instead of the older camera screen.
import type { TrackedKind } from "./motion-trackers";

export const TRACKED_EXERCISES: Record<string, TrackedKind> = {
  "genuflexiune-pe-un-picior": "squat",
  "atingeri-de-umar-in-plank": "taps",
  "echilibru-pe-un-picior": "balance",
  "pod-fesier": "bridge",
  "extensie-genunchi-cu-banda": "tke",
};

export const trackedExercise = (slug: string): TrackedKind | null => TRACKED_EXERCISES[slug] ?? null;
