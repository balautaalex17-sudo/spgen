"use client";

import { Check, Minus, Plus, Video } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePlanTier } from "@/lib/plan-access";
import { PLAN_INFO, PLAN_PRICE_RON, SESSION_MINUTES, SESSION_PRICE_RON } from "@/lib/plans";
import { planApi } from "@/lib/profile-api";
import { DEMO } from "@/lib/demo";
import { setDemoTier, setPlanState } from "@/lib/use-plan";
import { cn } from "@/lib/utils";

const card = "flex flex-col rounded-3xl border bg-white p-6 sm:p-7";
const MAX_SESSIONS = 10;

/** The Pro plan (79 lei / lună) and extra sessions with a therapist (69 lei each). No payment is taken yet. */
export function Upgrade() {
  const router = useRouter();
  const tier = usePlanTier();
  const pro = tier === "pro";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<React.ReactNode>(null);
  const [count, setCount] = useState(1);

  async function upgrade() {
    // Demo build: no account to upgrade, so Pro is switched on here (as the demo switch does).
    if (DEMO) {
      setDemoTier("pro");
      return router.replace("/app");
    }
    setBusy(true);
    setError(null);
    const r = await planApi.choose("pro");
    setBusy(false);
    if (!r.ok) {
      if (r.error.code === "unauthorized")
        return setError(
          <>
            Intră în cont ca să faci upgrade.{" "}
            <Link href="/autentificare" className="underline underline-offset-4">
              Intră
            </Link>
          </>,
        );
      return setError(r.error.message);
    }
    setPlanState(r.data.subscription);
    router.replace("/app");
  }

  return (
    <>
      <div className="mb-6 text-center sm:mb-8">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink sm:text-[32px]">{pro ? "Ai planul Pro" : "Deblochează toată aplicația"}</h1>
        <p className="mx-auto mt-2 max-w-[58ch] text-[14.5px] leading-relaxed text-ink-2">
          {pro
            ? "Ai acces la tot: camera, toate exercițiile pentru zona ta, Plan, Help și Meet. Poți cumpăra oricând ședințe în plus cu un terapeut."
            : "Planul Basic îți arată primele 4 exerciții pentru zona ta. Cu Pro primești toate exercițiile, camera care îți corectează mișcarea și terapeutul."}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start">
        {/* ---- Pro ---- */}
        <section aria-labelledby="pro-titlu" data-testid="upgrade-pro-card" className={cn(card, "border-ink shadow-[0_18px_40px_-24px_rgba(21,25,28,0.45)]")}>
          <div className="flex items-center justify-between gap-3">
            <h2 id="pro-titlu" className="text-[26px] font-extrabold tracking-[-0.03em] text-ink">
              {PLAN_INFO.pro.name}
            </h2>
            <span className="rounded-full bg-brand px-3 py-1 text-[12.5px] font-bold text-ink">{pro ? "Planul tău" : "Recomandat"}</span>
          </div>
          <p className="mt-3 flex items-baseline gap-1.5 text-ink">
            <span className="text-[44px] leading-none font-extrabold tracking-[-0.04em] tnum">{PLAN_PRICE_RON.pro}</span>
            <span className="text-[16px] font-semibold">RON</span>
            <span className="text-[14px] text-ink-2">/ lună</span>
          </p>
          <p className="mt-2 text-[14px] text-ink-2">{PLAN_INFO.pro.tagline}</p>
          <h3 className="mt-5 text-[13px] font-semibold text-ink">Ce primești</h3>
          <ul className="mt-2 flex flex-col gap-2.5">
            {PLAN_INFO.pro.features.map((f) => (
              <li key={f} className="flex gap-2.5 text-[14.5px] leading-snug text-ink">
                <span className="mt-px grid size-5 shrink-0 place-items-center rounded-full bg-brand">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden />
                </span>
                {f}
              </li>
            ))}
          </ul>
          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-brand-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-ink">
              {error}
            </p>
          )}
          <button
            type="button"
            onClick={upgrade}
            disabled={busy || pro || tier === null}
            data-testid="upgrade-button"
            className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-brand text-[16px] font-bold text-ink shadow-[0_10px_24px_-12px_rgba(190,170,0,0.55)] transition-colors hover:bg-brand-ink disabled:opacity-60"
          >
            {pro ? "Ai deja Pro" : busy ? "Un moment…" : `Fă upgrade la Pro · ${PLAN_PRICE_RON.pro} RON`}
          </button>
          <p className="mt-2.5 text-center text-[12.5px] text-ink-2">Plata nu e activă încă: planul se activează fără să plătești. Îl poți anula din profil.</p>
        </section>

        {/* ---- Extra sessions ---- */}
        <section aria-labelledby="sedinte-titlu" data-testid="upgrade-sessions-card" className={cn(card, "border-hair")}>
          <span className="grid size-11 place-items-center rounded-2xl bg-sunken text-ink">
            <Video className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <h2 id="sedinte-titlu" className="mt-4 text-[20px] font-extrabold tracking-[-0.02em] text-ink">
            Ședințe în plus cu un terapeut
          </h2>
          <p className="mt-1 text-[14px] text-ink-2">
            Live, online, {SESSION_MINUTES} de minute. Pe lângă consultul gratuit din Pro.
          </p>
          <p className="mt-4 flex items-baseline gap-1.5 text-ink">
            <span className="text-[34px] leading-none font-extrabold tracking-[-0.04em] tnum">{SESSION_PRICE_RON}</span>
            <span className="text-[15px] font-semibold">RON</span>
            <span className="text-[14px] text-ink-2">/ ședință</span>
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-page px-3.5 py-3">
            <span className="text-[13.5px] font-semibold text-ink">Câte ședințe</span>
            <div className="flex items-center gap-2" role="group" aria-label="Numărul de ședințe">
              <button type="button" aria-label="Mai puține" disabled={count <= 1} onClick={() => setCount((c) => Math.max(1, c - 1))} className="grid size-9 place-items-center rounded-full border border-hair bg-white text-ink disabled:opacity-40">
                <Minus className="size-4" aria-hidden />
              </button>
              <output aria-live="polite" className="w-7 text-center text-[17px] font-bold text-ink tnum" data-testid="sessions-count">
                {count}
              </output>
              <button type="button" aria-label="Mai multe" disabled={count >= MAX_SESSIONS} onClick={() => setCount((c) => Math.min(MAX_SESSIONS, c + 1))} className="grid size-9 place-items-center rounded-full border border-hair bg-white text-ink disabled:opacity-40">
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <p className="mt-3 flex items-baseline justify-between text-[14px] text-ink-2">
            Total
            <span className="text-[20px] font-extrabold text-ink tnum" data-testid="sessions-total">
              {count * SESSION_PRICE_RON} RON
            </span>
          </p>

          {pro ? (
            <Link href="/programari" className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-bold text-white transition-colors hover:bg-ink/85" data-testid="sessions-button">
              Alege orele ({count})
            </Link>
          ) : (
            <button type="button" disabled className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-full bg-ink text-[15px] font-bold text-white opacity-40" data-testid="sessions-button">
              Disponibil cu Pro
            </button>
          )}
          <p className="mt-2.5 text-center text-[12.5px] text-ink-2">
            {pro ? "Alegi orele în Programări; plata nu e activă încă." : "Ședințele se programează din contul Pro: fă upgrade mai întâi."}
          </p>
        </section>
      </div>
    </>
  );
}
