// Seven demonstrative patients for the live hour, so the therapist grid has people in it without
// eight phones. They send exactly what a real phone sends (hello, then 2 packed frames 5 times a second).
import { exerciseBySlug } from "@/lib/data/catalog";
import { PATIENTS } from "@/lib/data/sample";
import { packFrames } from "@/lib/pose/format";
import { MOTION_CAMERA, synthFrame } from "@/lib/recording/synth";
import type { Msg } from "./room";

export function startSimulator(emit: (m: Msg) => void, opts: { count?: number } = {}) {
  const people = PATIENTS.filter((p) => p.live).slice(0, opts.count ?? 7);
  const t0 = performance.now();
  let seq = 0;
  const offline = new Set<string>();

  const hello = (p: (typeof people)[number]) => {
    const ex = exerciseBySlug(p.exercise)!;
    emit({ t: "hello", id: `sim-${p.id}`, name: p.name, exercise: p.exercise, aspect: MOTION_CAMERA[ex.motion].aspect });
  };
  people.forEach(hello);

  const timer = setInterval(() => {
    const t = (performance.now() - t0) / 1000;
    seq++;
    for (const [i, p] of people.entries()) {
      const ex = exerciseBySlug(p.exercise)!;
      const live = p.live!;
      const [a, b] = live.dropAt ?? [Infinity, Infinity];
      const loop = t % 60;
      if (loop > a && loop < b) {
        offline.add(p.id);
        continue;
      }
      if (offline.delete(p.id) || seq % 25 === i) hello(p);
      // Each person starts at a different point of their own rhythm.
      const tp = t + i * 0.7;
      const hold = ex.hold ? 30 : 0;
      const local = hold ? tp % (hold + 3) : tp;
      const rest = hold ? local > hold : false;
      const frames = [tp - 0.1, tp].map((tt) =>
        synthFrame(ex.motion, hold ? (rest ? 0 : tt % (hold + 3)) : tt, {
          flaws: live.flaws(t),
          repSeconds: ex.repSeconds * (1 + (i % 3) * 0.08),
          noise: 0.003,
          seed: live.seed,
          rest,
        }),
      );
      emit({ t: "pose", id: `sim-${p.id}`, seq, d: packFrames(frames) });
    }
  }, 200);

  return () => clearInterval(timer);
}
