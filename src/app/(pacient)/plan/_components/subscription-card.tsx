"use client";

import { Ring, SectionTitle } from "@/components/shell/bits";
import { PLAN } from "@/lib/data/sample";
import { remainingLine, usePatient } from "@/lib/store";
import { nr, planIncludes, planLeft } from "./numbers";

function usedLine(live: number, reviews: number) {
  if (live === 0 && reviews === 0) return "Luna asta n-ai folosit încă nimic din abonament.";
  const parts = [live ? nr(live, "o oră live", "ore live") : null, reviews ? nr(reviews, "o analiză", "analize") : null].filter(Boolean);
  return `Ai folosit luna asta ${parts.join(" și ")}.`;
}

function Left({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <Ring value={value} max={max} size={68} stroke={7} label={`${label} rămase: ${value} din ${max}`}>
        <span className="text-[22px] font-bold tracking-[-0.03em] text-ink tnum">{value}</span>
      </Ring>
      <div className="text-[13px] leading-snug whitespace-nowrap text-ink-2">
        <div className="font-semibold text-ink">{label}</div>
        rămase din {max}
      </div>
    </div>
  );
}

/** What is left this month, as two rings. No price on this screen. */
export function SubscriptionCard() {
  const s = usePatient();
  const left = planLeft(s);
  return (
    <section aria-labelledby="abonament-titlu" className="flex h-full flex-col rounded-3xl border border-hair bg-white p-5 sm:p-6">
      <SectionTitle>
        <span id="abonament-titlu">Abonamentul</span>
      </SectionTitle>
      <p className="mt-3 text-[21px] leading-[1.2] font-bold tracking-[-0.02em] text-balance text-ink">{remainingLine(s)}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Left value={left.live} max={PLAN.liveHours} label="Ore live" />
        <Left value={left.reviews} max={PLAN.reviews} label="Analize" />
      </div>
      <div className="mt-5 space-y-1 border-t border-hair pt-4 text-[13px] leading-snug lg:mt-auto">
        <p className="text-ink">{usedLine(s.usedLive, s.usedReviews)}</p>
        <p className="text-ink-2">{planIncludes()}</p>
      </div>
    </section>
  );
}
