"use client";

// The Overview's BodyParts3D body (the turntable renders in public/renders/body-turn) on the exercise screen:
// grey, the muscles the exercise works in their own colour, and the area of the current mistake in red.
// Only the right leg's regions have masks (the sample patient's operated knee).
/* eslint-disable @next/next/no-img-element -- turntable frames and masks are swapped and layered as plain images */
import { bestFrame } from "@/app/terapeut/_overview/today/body";
import { T } from "@/app/terapeut/_overview/today/tokens";
import type { AnyFault, TrackedKind } from "@/lib/motion-trackers";

const pad2 = (i: number) => String(i).padStart(2, "0");
const bodySrc = (i: number) => `/renders/body-turn/body-${pad2(i)}.webp`;
const maskSrc = (m: string, i: number) => `/renders/body-turn/mask-${m}-${pad2(i)}.webp`;
const GREY = "grayscale(1) brightness(1.3) contrast(0.92)";

/** Worked regions and the turntable frame that shows them, as on the Overview (today.tsx PLAN). */
const WORKS: Partial<Record<TrackedKind, { masks: string[]; frame: number }>> = {
  squat: { masks: ["quadriceps_r", "gluteal_r"], frame: 1 },
  balance: { masks: ["calf_r", "gluteal_r"], frame: bestFrame(["calf_r", "gluteal_r"]) },
  bridge: { masks: ["gluteal_r", "hamstrings_r"], frame: 9 },
  tke: { masks: ["quadriceps_r"], frame: bestFrame(["quadriceps_r"]) },
};

/** The region a mistake is about, where a mask exists. */
const FAULT_AT: Partial<Record<AnyFault, string>> = {
  "knee-drift": "knee",
  "knee-in": "knee",
  "too-deep": "knee",
  "knee-bent": "knee",
  "pelvis-drop": "gluteal_r",
  "hips-low": "gluteal_r",
  "short-hold": "gluteal_r",
  sway: "gluteal_r",
  "foot-down": "calf_r",
};

export function hasExerciseBody(kind: TrackedKind) {
  return Boolean(WORKS[kind]);
}

export function ExerciseBody({ kind, faults }: { kind: TrackedKind; faults: AnyFault[] }) {
  const w = WORKS[kind];
  if (!w) return null;
  const f = w.frame;
  const red = faults.map((x) => FAULT_AT[x]).find(Boolean) ?? null;
  return (
    <div className="flex flex-col items-center gap-2" data-testid="exercise-body">
      <div role="img" aria-label={red ? "Corpul tău: zona greșelii e marcată cu roșu" : "Corpul tău: mușchii lucrați sunt colorați"} className="relative aspect-[537/1269] h-[260px]" style={{ isolation: "isolate" }}>
        <img src={bodySrc(f)} alt="" draggable={false} className="absolute inset-0 size-full select-none" style={{ filter: GREY }} />
        {w.masks.map((m) => (
          <img
            key={m}
            src={bodySrc(f)}
            alt=""
            draggable={false}
            className="absolute inset-0 size-full select-none"
            style={{
              maskImage: `url(${maskSrc(m, f)})`,
              WebkitMaskImage: `url(${maskSrc(m, f)})`,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
              filter: "saturate(1.45) contrast(1.12) brightness(0.9)",
            }}
          />
        ))}
        <div
          aria-hidden
          className="absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: red ? 0.85 : 0,
            background: "#e5483d",
            maskImage: red ? `url(${maskSrc(red, f)})` : undefined,
            WebkitMaskImage: red ? `url(${maskSrc(red, f)})` : undefined,
            maskSize: "100% 100%",
            WebkitMaskSize: "100% 100%",
          }}
        />
      </div>
      <p className="text-center text-[13px]" style={{ color: T.mute }}>
        {red ? "Cu roșu: unde e greșeala" : "Colorat: ce lucrează"}
      </p>
    </div>
  );
}
