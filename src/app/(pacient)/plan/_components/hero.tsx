"use client";

import { useSyncExternalStore } from "react";
import { Anatomy, AnatomyCredit } from "@/components/three/anatomy";
import { cn } from "@/lib/utils";
import type { PatientCase } from "./numbers";

const WIDE = "(min-width: 640px)";

/** True from 640px up. The 3D callout needs that width; phones get a card inside the hero instead. */
function useWide() {
  return useSyncExternalStore(
    (l) => {
      const m = window.matchMedia(WIDE);
      m.addEventListener("change", l);
      return () => m.removeEventListener("change", l);
    },
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
}

/** KINETIC's hero: the 3D part that hurts, the patient in the top-left corner. */
export function Hero({ name, c }: { name: string; c: PatientCase }) {
  const wide = useWide();
  return (
    <section
      aria-label="Zona în recuperare"
      className={cn("relative flex flex-col overflow-hidden rounded-3xl border border-hair sm:block sm:h-[430px]", c.knee ? "bg-[#ece6de]" : "bg-white")}
    >
      <div className="relative z-10 px-4 pt-4 sm:pointer-events-none sm:absolute sm:top-5 sm:left-6 sm:p-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[19px] font-bold tracking-[-0.02em] text-ink">{name}</span>
          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10.5px] font-bold tracking-[0.06em] text-brand-ink uppercase">{c.chip}</span>
        </div>
        <p className="mt-0.5 text-[12.5px] leading-snug text-ink-2">{c.subtitle}</p>
      </div>

      <div className="relative h-[290px] sm:absolute sm:inset-0 sm:h-auto">
        {c.knee ? <Anatomy mode="genunchi" callout={wide ? (c.callout ?? undefined) : undefined} /> : <Anatomy mode="corp" selected={c.zone} />}
        {c.knee && c.callout && !wide && (
          <div className="absolute right-3 bottom-3 max-w-[200px] rounded-2xl border border-hair bg-white/95 px-3.5 py-2.5 shadow-[0_10px_30px_-12px_rgba(26,24,20,0.25)]">
            <div className="flex items-center gap-1.5 text-[13px] leading-snug font-bold text-ink">
              <span className="size-2 shrink-0 rounded-full bg-brand" aria-hidden />
              {c.callout.title}
            </div>
            <div className="mt-0.5 text-[12px] leading-snug text-ink-2">{c.callout.detail}</div>
          </div>
        )}
      </div>

      <AnatomyCredit className="px-4 pt-1 pb-3.5 sm:absolute sm:bottom-3 sm:left-6 sm:max-w-[560px] sm:p-0" />
    </section>
  );
}
