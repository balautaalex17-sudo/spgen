"use client";

import { useEffect, useRef } from "react";
import { exerciseBySlug } from "@/lib/data/catalog";
import { createCoach } from "@/lib/pose/coach";
import type { Frame } from "@/lib/pose/format";
import { MOTION_CAMERA, synthFrame, type Flaws } from "@/lib/recording/synth";
import { SkeletonCanvas, type SkeletonTone } from "./skeleton-canvas";

/**
 * The exercise's demonstrative stick figure, playing on a loop. With `flaws` it shows a mistake
 * and, when `showErrors` is on, the same rules as the camera turn the joint red.
 */
export function MotionFigure({
  exercise,
  flaws,
  showErrors = false,
  tone = "ink",
  speed = 1,
  paused = false,
  className,
  weight,
  floor = true,
  onFrame,
}: {
  exercise: string;
  flaws?: Flaws;
  showErrors?: boolean;
  tone?: SkeletonTone;
  speed?: number;
  paused?: boolean;
  className?: string;
  weight?: number;
  floor?: boolean;
  /** Called about 10 times a second with the frame and the coach's verdict. */
  onFrame?: (f: Frame, info: { red: number[]; reps: number; metrics: { label: string; value: string }[] }) => void;
}) {
  const ex = exerciseBySlug(exercise);
  const cam = ex ? MOTION_CAMERA[ex.motion] : MOTION_CAMERA.singleLegSquat;
  const state = useRef({ t: 0, last: 0, red: [] as number[], tick: 0, frameIndex: 0 });
  const coach = useRef(ex ? createCoach(ex.motion, { holdTarget: ex.hold }) : null);
  const live = useRef({ flaws, speed, paused, showErrors, onFrame });
  useEffect(() => {
    live.current = { flaws, speed, paused, showErrors, onFrame };
  });
  useEffect(() => {
    coach.current = ex ? createCoach(ex.motion, { holdTarget: ex.hold }) : null;
    state.current = { t: 0, last: 0, red: [], tick: 0, frameIndex: 0 };
  }, [ex]);

  if (!ex) return null;

  const getFrame = (now: number) => {
    const s = state.current;
    const l = live.current;
    const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 0;
    s.last = now;
    if (!l.paused) s.t += dt * l.speed;
    const hold = ex.hold ?? 0;
    const cycle = hold ? Math.min(hold, 10) + 2 : 0;
    const local = hold ? s.t % cycle : s.t;
    const rest = hold ? local > cycle - 2 : false;
    const f = synthFrame(ex.motion, local, { flaws: l.flaws, repSeconds: ex.repSeconds, rest });
    // Run the rules at the recording rate (10 a second).
    if (coach.current && Math.floor(s.t * 10) !== s.tick) {
      s.tick = Math.floor(s.t * 10);
      const st = coach.current.step(f, cam.aspect, s.frameIndex++, s.t);
      s.red = l.showErrors ? st.redJoints : [];
      l.onFrame?.(f, { red: st.redJoints, reps: st.reps.length, metrics: st.analysis.metrics });
    }
    return f;
  };

  return (
    <SkeletonCanvas
      getFrame={getFrame}
      getRed={() => state.current.red}
      aspect={cam.aspect}
      tone={tone}
      weight={weight}
      floor={floor}
      className={className}
      label={`Animație: ${ex.name}`}
    />
  );
}
