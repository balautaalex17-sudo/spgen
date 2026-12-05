"use client";

import { MotionFigure } from "@/components/skeleton/motion-figure";
import { cn } from "@/lib/utils";

const TILES: { name: string; exercise: string; flaw?: Record<string, number> }[] = [
  { name: "Andrei", exercise: "genuflexiune-pe-un-picior", flaw: { valgus: 1 } },
  { name: "Elena", exercise: "rotatie-in-poarta" },
  { name: "Mihai", exercise: "atingeri-de-umar-in-plank" },
  { name: "Ioana", exercise: "echilibru-pe-un-picior" },
  { name: "Vlad", exercise: "pod-fesier" },
  { name: "Ana", exercise: "rotatie-externa-cu-banda" },
  { name: "Radu", exercise: "pasi-laterali-cu-banda" },
  { name: "Tu", exercise: "extensie-genunchi-cu-banda" },
];

/** Eight small skeleton tiles, the therapist's view of a live hour. */
export function LiveGrid({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-4 gap-2", className)}>
      {TILES.map((t, i) => (
        <div
          key={t.name}
          className={cn("relative aspect-[3/4] overflow-hidden rounded-2xl bg-white/[0.06] ring-1", t.flaw ? "ring-2 ring-brand" : "ring-white/10")}
        >
          <MotionFigure exercise={t.exercise} flaws={t.flaw} showErrors={Boolean(t.flaw)} tone="light" speed={0.9 + (i % 3) * 0.08} floor={false} />
          <span className={cn("absolute bottom-1.5 left-2 text-[11px] font-semibold", t.flaw ? "text-brand" : "text-white/80")}>{t.name}</span>
        </div>
      ))}
    </div>
  );
}
