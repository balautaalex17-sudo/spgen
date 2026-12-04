// The review player's clock, kept outside React: the canvases read the frame on every paint and
// the controls read a copy about 10 times a second.
import { exerciseBySlug } from "@/lib/data/catalog";
import { createCoach } from "@/lib/pose/coach";
import { lerpFrame, type Frame } from "@/lib/pose/format";
import type { Recording } from "@/lib/recording/recording";
import { synthFrame } from "@/lib/recording/synth";

export type PlaybackState = { t: number; playing: boolean; speed: number };

/** Run the same rules as the camera over every frame: red joints and the first readout per frame. */
function analyse(rec: Recording) {
  const ex = exerciseBySlug(rec.exercise);
  if (!ex) return { red: [] as number[][], metric: [] as ({ label: string; value: string } | null)[] };
  const coach = createCoach(ex.motion, { holdTarget: ex.hold });
  const red: number[][] = [];
  const metric: ({ label: string; value: string } | null)[] = [];
  rec.frames.forEach((f, i) => {
    const s = coach.step(f, rec.aspect, i, i / rec.fps);
    red.push(s.redJoints);
    metric.push(s.analysis.metrics[0] ?? null);
  });
  return { red, metric };
}

/**
 * The clean target motion at the same moment of a demonstrative recording. It mirrors the timing
 * of synthRecording: one second standing before the first rep, one after the last; holds repeat
 * every hold + 3 seconds.
 */
function targetOf(rec: Recording): ((t: number) => Frame) | null {
  const ex = exerciseBySlug(rec.exercise);
  if (!ex || rec.origin !== "demonstrativ") return null;
  const seconds = rec.frames.length / rec.fps;
  const rep = ex.repSeconds;
  if (ex.hold) {
    const cycle = ex.hold + 3;
    const reps = Math.round((seconds - 1) / cycle);
    return (t) => {
      const n = Math.floor(t / cycle);
      const active = n < reps && t % cycle < ex.hold!;
      return synthFrame(ex.motion, t % cycle, { repSeconds: rep, rest: !active });
    };
  }
  const lead = 1;
  const reps = Math.round((seconds - lead - 1) / rep);
  return (t) => {
    const n = Math.floor((t - lead) / rep);
    const active = t >= lead && n < reps;
    return synthFrame(ex.motion, active ? t - lead : 0, { repSeconds: rep, rest: !active });
  };
}

export function createPlayback(rec: Recording) {
  const fps = rec.fps;
  const n = rec.frames.length;
  const end = Math.max(0, (n - 1) / fps);
  const { red, metric } = analyse(rec);
  const target = targetOf(rec);
  let t = 0;
  let playing = false;
  let speed = 1;
  let last = 0;
  const clamp = (x: number) => Math.max(0, Math.min(end, x));
  const index = () => Math.min(n - 1, Math.round(t * fps));

  return {
    fps,
    end,
    hasTarget: target !== null,
    state: (): PlaybackState => ({ t, playing, speed }),
    /** Move the clock to the paint time `now` (performance.now()). */
    advance(now: number) {
      if (playing && last) {
        t = clamp(t + ((now - last) / 1000) * speed);
        if (t >= end) playing = false;
      }
      last = now;
    },
    seek(x: number) {
      t = clamp(x);
    },
    toggle() {
      if (!playing && t >= end) t = 0;
      playing = !playing;
      last = 0;
    },
    pause() {
      playing = false;
    },
    setSpeed(s: number) {
      speed = s;
    },
    frame(): Frame | null {
      if (!n) return null;
      const x = t * fps;
      const i = Math.min(n - 1, Math.floor(x));
      const j = Math.min(n - 1, i + 1);
      return lerpFrame(rec.frames[i], rec.frames[j], x - i);
    },
    red: () => red[index()] ?? [],
    target: () => (target ? target(t) : null),
    metricAt: (i: number) => metric[Math.max(0, Math.min(n - 1, i))] ?? null,
  };
}

export type Playback = ReturnType<typeof createPlayback>;
