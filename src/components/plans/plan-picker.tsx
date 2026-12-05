"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { PLAN_INFO, PLAN_KINDS, SESSION_PRICE_RON, priceLine, type PlanKind } from "@/lib/plans";
import { planApi } from "@/lib/profile-api";
import { setPlanState } from "@/lib/use-plan";
import { cn } from "@/lib/utils";

/** The two plans side by side. `current` marks the active one (when changing plans). */
export function PlanPicker({ current, onChosen }: { current?: PlanKind | null; onChosen: (plan: PlanKind) => void }) {
  const [busy, setBusy] = useState<PlanKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(plan: PlanKind) {
    if (plan === current) return onChosen(plan);
    setBusy(plan);
    setError(null);
    const r = await planApi.choose(plan);
    setBusy(null);
    if (!r.ok) return setError(r.error.message);
    setPlanState(r.data.subscription);
    onChosen(plan);
  }

  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        {PLAN_KINDS.map((kind) => {
          const info = PLAN_INFO[kind];
          const pro = kind === "pro";
          const isCurrent = current === kind;
          return (
            <section
              key={kind}
              aria-labelledby={`plan-${kind}`}
              data-testid={`plan-${kind}`}
              className={cn("flex flex-col rounded-3xl border bg-white p-5 sm:p-6", pro ? "border-ink shadow-[0_0_0_1px_var(--ink)]" : "border-hair")}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 id={`plan-${kind}`} className="text-[20px] font-extrabold tracking-[-0.02em] text-ink">
                  {info.name}
                </h2>
                {isCurrent ? (
                  <span className="rounded-full bg-sunken px-2.5 py-0.5 text-[12px] font-semibold text-ink-2">Planul tău</span>
                ) : pro ? (
                  <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[12px] font-semibold text-brand-ink">Pentru recuperare</span>
                ) : null}
              </div>
              <p className="mt-1 text-[14px] leading-snug text-ink-2">{info.tagline}</p>
              <p className="mt-4 text-[30px] leading-none font-extrabold tracking-[-0.03em] text-ink tnum">{priceLine(kind)}</p>
              {pro && <p className="mt-1.5 text-[13px] text-ink-2">+ {SESSION_PRICE_RON} lei pentru fiecare ședință live cu fizioterapeutul</p>}
              <ul className="mt-5 flex flex-col gap-2.5">
                {info.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-[14px] leading-snug text-ink">
                    <Check className={cn("mt-0.5 size-4 shrink-0", pro ? "text-brand" : "text-ink-2")} aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => choose(kind)}
                disabled={busy !== null}
                data-testid={`alege-${kind}`}
                className={cn(
                  "mt-6 inline-flex h-11 w-full items-center justify-center rounded-full text-[15px] font-bold transition-colors disabled:opacity-60 md:mt-auto",
                  pro ? "bg-brand text-white hover:bg-brand-ink" : "border border-hair bg-white text-ink hover:border-ink/30",
                  "md:translate-y-0",
                )}
              >
                {busy === kind ? "Un moment…" : isCurrent ? "Păstrez planul" : current ? `Trec la ${info.name}` : `Aleg ${info.name}`}
              </button>
            </section>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-brand-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-brand-ink">
          {error}
        </p>
      )}
      <p className="mt-4 text-center text-[12.5px] text-ink-2">Plata cu cardul nu e încă activă: deocamdată planul pornește fără să plătești nimic. Îl poți schimba sau anula oricând din profil.</p>
    </div>
  );
}
