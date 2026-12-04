"use client";

import { ChevronRight, Lock } from "lucide-react";
import Link from "next/link";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import type { Exercise } from "@/lib/data/catalog";

/** An exercise you can do now: a live demonstrative figure, the dose and what the camera checks. */
export function ExerciseCard({ e }: { e: Exercise }) {
  return (
    <Link
      href={`/exercitiu/${e.slug}`}
      data-testid={`acum-${e.slug}`}
      className="group flex gap-3.5 rounded-3xl border border-hair bg-white p-3 pr-3.5 transition-[border-color,box-shadow] duration-150 animate-in fade-in-0 slide-in-from-bottom-1 hover:border-ink/25 hover:shadow-[0_10px_24px_-18px_rgba(26,24,20,0.4)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring motion-reduce:animate-none"
    >
      <div className="size-[92px] shrink-0 overflow-hidden rounded-2xl bg-sunken p-1.5">
        <MotionFigure exercise={e.slug} weight={1.15} />
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-[14.5px] leading-snug font-bold tracking-[-0.01em] text-ink">{e.name}</h3>
          {e.star && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11.5px] font-bold text-brand-ink">recomandat</span>}
        </div>
        <p className="mt-0.5 text-[13px] font-semibold text-ink tnum">{e.dose}</p>
        <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-ink-2">Camera verifică {e.measures.join(", ")}.</p>
      </div>
      <ChevronRight className="size-4 shrink-0 self-center text-ink-2 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

/** An exercise that needs equipment you do not have yet: still figure, secondary text, a lock. */
export function LockedRow({ e }: { e: Exercise }) {
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-2xl border border-dashed border-hair bg-page p-1.5 pr-3.5" data-testid={`blocat-${e.slug}`}>
      <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-sunken p-1">
        <MotionFigure exercise={e.slug} paused tone="muted" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] leading-snug font-semibold text-ink-2">{e.name}</div>
        <div className="text-[12.5px] text-ink-2 tnum">{e.dose}</div>
      </div>
      <Lock className="size-4 shrink-0 text-ink-2" aria-hidden />
      <span className="sr-only">Blocat</span>
    </li>
  );
}
