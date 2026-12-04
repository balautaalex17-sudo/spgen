"use client";

import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import { CUES } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";
import { MISTAKES } from "../../analize/_components/shared";
import type { FrameSource, TileView } from "./types";

/** One patient in the live grid: a light skeleton on a dark tile, outlined in the accent while they go wrong. */
export function LiveTile({ v, src, onOpen, compact = false, selected = false }: { v: TileView; src: FrameSource; onOpen: () => void; compact?: boolean; selected?: boolean }) {
  const wrong = v.trouble && !v.silent && v.rule;
  const state = v.silent ? "deconectat" : wrong ? MISTAKES[v.rule!].name.toLowerCase() : "lucrează corect";
  return (
    <button
      type="button"
      onClick={onOpen}
      data-peer={v.id}
      data-trouble={wrong ? "true" : undefined}
      data-silent={v.silent ? "true" : undefined}
      aria-pressed={compact ? selected : undefined}
      aria-label={`${v.name}, ${v.exerciseName}, ${state}. Deschide în prim-plan`}
      className={cn(
        "group relative flex min-h-0 min-w-0 flex-col overflow-hidden bg-ink text-left text-white outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring",
        compact ? "rounded-2xl" : "rounded-3xl",
        wrong ? "ring-2 ring-brand ring-inset" : selected ? "ring-2 ring-white/80 ring-inset" : "hover:ring-1 hover:ring-white/25 hover:ring-inset",
      )}
    >
      <div className={cn("flex items-start justify-between gap-2", compact ? "px-2.5 pt-2" : "px-3.5 pt-3")}>
        <div className="min-w-0">
          <div className={cn("truncate font-bold", compact ? "text-[12px]" : "text-[13.5px]")}>{v.name}</div>
          {!compact && <div className="truncate text-[12px] font-medium">{v.exerciseName}</div>}
        </div>
        <div className="shrink-0 text-right">
          <div className={cn("font-bold leading-none tnum", compact ? "text-[13px]" : "text-[22px]")}>{v.reps}</div>
          {!compact && <div className="mt-0.5 text-[11px] font-medium">{v.holds ? "mențineri" : "repetări"}</div>}
        </div>
      </div>
      <div className={cn("relative min-h-0 flex-1", v.silent && "opacity-30")}>
        <SkeletonCanvas tone="light" getFrame={src.getFrame} getRed={src.getRed} aspect={v.aspect} floor={!compact} weight={compact ? 0.9 : 1} label={`Scheletul lui ${v.name}`} />
      </div>
      {!v.simulated && !compact && (
        <span className="absolute top-[52px] left-3.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-ink">pacient real</span>
      )}
      {v.silent ? (
        <span className={cn("absolute left-1/2 -translate-x-1/2 rounded-full border border-white/40 bg-ink px-2.5 py-1 font-semibold", compact ? "bottom-2 text-[11px]" : "bottom-3 text-[12.5px]")}>
          deconectat
        </span>
      ) : wrong ? (
        <span className={cn("absolute rounded-full bg-brand font-semibold text-white", compact ? "inset-x-2 bottom-2 truncate px-2 py-0.5 text-center text-[11px]" : "inset-x-3 bottom-3 truncate px-3 py-1.5 text-[12.5px]")}>
          {CUES[v.rule!]}
        </span>
      ) : null}
    </button>
  );
}

/** An empty seat: the room has 8 places. */
export function EmptySeat({ code }: { code: string }) {
  return (
    <div className="grid min-h-0 place-items-center rounded-3xl border border-dashed border-ink/20 p-4 text-center">
      <div>
        <div className="text-[13px] font-semibold text-ink">Loc liber</div>
        <div className="mt-0.5 text-[12px] text-ink-2">
          Pacienții intră cu codul <span className="font-semibold text-ink tnum">{code}</span>
        </div>
      </div>
    </div>
  );
}
