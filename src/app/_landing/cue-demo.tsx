"use client";

import { useState } from "react";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { CUES, type RuleKey } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

/** The camera screen in miniature: the squat with the knee falling in on every other rep, corrected live. */
export function CueDemo({ className }: { className?: string }) {
  const [red, setRed] = useState(false);
  const [reps, setReps] = useState(0);
  const [flaw, setFlaw] = useState<Partial<Record<RuleKey, number>>>({});
  return (
    <div className={cn("relative overflow-hidden rounded-[30px] bg-[#141210]", className)}>
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-4 text-[12px] font-semibold text-white/80">
        <span>Genuflexiune pe un picior</span>
        <span className="tnum">{reps} / 8</span>
      </div>
      <div
        className={cn(
          "absolute inset-x-4 top-12 z-10 rounded-full px-4 py-2 text-center text-[14px] font-bold transition-all duration-200",
          red ? "translate-y-0 bg-brand text-white opacity-100" : "-translate-y-1 bg-white/10 text-white/0 opacity-0",
        )}
        aria-live="polite"
      >
        {red ? CUES.valgus : "."}
      </div>
      <div className="absolute inset-x-0 top-20 bottom-14">
        <MotionFigure
          exercise="genuflexiune-pe-un-picior"
          tone="camera"
          flaws={flaw}
          showErrors
          weight={1.15}
          onFrame={(_, info) => {
            setRed(info.red.length > 0);
            setReps(info.reps % 9);
            // Knee falls in on reps 2, 4, 6...
            const next = info.reps % 2 === 1 ? { valgus: 1 } : {};
            if ((next.valgus ?? 0) !== (flaw.valgus ?? 0)) setFlaw(next);
          }}
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between px-5 pb-4 text-[11.5px] text-white/75">
        <span>mișcare demonstrativă</span>
        <span>doar scheletul pleacă de pe telefon</span>
      </div>
    </div>
  );
}
