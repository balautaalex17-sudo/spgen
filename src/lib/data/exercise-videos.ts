// Demonstration clips for the camera intro, embedded with YouTube's own player (never downloaded or
// re-hosted). Each one allowed embedding on 2026-12-05; start/end pick the clean demo part, which loops.
// Picked by Alex's ask: today's Overview exercises plus the plank shoulder taps.
export type ExerciseVideo = { id: string; start: number; end: number; channel: string; title: string };

export const EXERCISE_VIDEOS: Record<string, ExerciseVideo> = {
  "genuflexiune-pe-un-picior": { id: "0CodCXxgMk4", start: 19, end: 34, channel: "Hinge Health", title: "How to do a Single Leg Squat" },
  "echilibru-pe-un-picior": { id: "ZLxyh_PEstI", start: 0, end: 18, channel: "Rehab My Patient", title: "Balance exercise One leg stand" },
  "pod-fesier": { id: "PhTDzR0TpZs", start: 11, end: 25, channel: "Hinge Health", title: "How to Do a Glute Bridge Exercise" },
  "extensie-genunchi-cu-banda": { id: "guRzp6o0N6M", start: 0, end: 21, channel: "Athletic Edge Physical Therapy", title: "TKE Terminal Knee Extension" },
  "atingeri-de-umar-in-plank": { id: "0PrTUpElJ44", start: 4, end: 12, channel: "Joanna Soh", title: "How to do Plank With Shoulder Tap" },
};

export const exerciseVideo = (slug: string): ExerciseVideo | undefined => EXERCISE_VIDEOS[slug];
