"use client";

import { Camera, ChevronLeft, Lock, Pause, Play, Volume2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { SectionTitle } from "@/components/shell/bits";
import { CUES, SOURCES, equipmentByKey, exerciseBySlug } from "@/lib/data/catalog";
import { productByKey } from "@/lib/data/products";
import { cn } from "@/lib/utils";
import { MOTION_CAMERA } from "@/lib/recording/synth";
import { useIsPro } from "@/lib/use-plan";
import { speak } from "@/lib/voice";
import { RULE_SHORT, placementLine } from "./copy";
import { trackedExercise } from "@/lib/motion-exercises";
import { TrackingWindow } from "./tracking-window";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const card = "rounded-3xl border border-hair bg-white";

/**
 * Screen 4, "Vezi cum se face": the demonstrative figure on a calm stage, with what to aim for beside it.
 * Phone order: title and stage, dose with the camera button, steps, checks, phone and source.
 * On a laptop the two column wrappers become real columns (they are `contents` on phones).
 */
export function ExerciseDemo({ slug }: { slug: string }) {
  const ex = exerciseBySlug(slug)!;
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<1 | 0.5>(1);
  const [mistake, setMistake] = useState(false);
  const [redNow, setRedNow] = useState(false);
  const isPro = useIsPro();
  const [tracking, setTracking] = useState(false);
  const rule = ex.rules[0];
  const cue = rule ? CUES[rule] : null;
  const showCue = mistake && Boolean(cue);
  const equipment = equipmentByKey(ex.equipment);
  const product = equipment.product ? productByKey(equipment.product) : undefined;
  const source = SOURCES[ex.source];
  /** Lying and side-view exercises are framed wide; their stage is shorter on a phone. */
  const landscape = MOTION_CAMERA[ex.motion].aspect > 1;

  return (
    <div className="pt-2 pb-4 lg:pt-5">
      <Link
        href="/app"
        className="-ml-1 inline-flex h-10 items-center gap-1 rounded-full pr-3 pl-1 text-[13px] font-semibold text-ink-2 transition-colors hover:text-ink"
      >
        <ChevronLeft className="size-4" aria-hidden />
        Programul tău
      </Link>

      <div className="mt-1 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-6">
        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
          <section className="order-1 min-w-0" aria-label="Demonstrație">
            <h1 className="text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink lg:text-[34px]">{ex.name}</h1>
            <p className="mt-1.5 text-[14px] leading-snug text-ink-2">{ex.short}.</p>

            <div className="relative mt-4">
              <div className={cn("relative overflow-hidden rounded-3xl bg-sunken lg:h-[540px]", landscape ? "h-[380px]" : "h-[480px]")}>
                <div
                  className={cn(
                    "absolute inset-0 px-3 pt-11 pb-16 transition-[padding] duration-300 lg:px-8 lg:pt-12 lg:pb-[76px]",
                    showCue && "lg:pr-[280px]",
                  )}
                >
                  <MotionFigure
                    exercise={ex.slug}
                    flaws={mistake && rule ? { [rule]: 1 } : undefined}
                    showErrors={mistake}
                    speed={speed}
                    paused={paused}
                    weight={1.3}
                    onFrame={(_f, info) => {
                      const on = info.red.length > 0;
                      setRedNow((prev) => (prev === on ? prev : on));
                    }}
                  />
                </div>

                <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-ink-2">mișcare demonstrativă</span>

                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 lg:inset-x-4 lg:bottom-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPaused((p) => !p)}
                      className="grid size-11 place-items-center rounded-full bg-ink text-white transition-transform active:scale-[0.96]"
                      aria-label={paused ? "Pornește animația" : "Oprește animația"}
                    >
                      {paused ? <Play className="size-[18px] fill-current" aria-hidden /> : <Pause className="size-[18px] fill-current" aria-hidden />}
                    </button>
                    <div className="flex h-11 items-center rounded-full border border-hair bg-white p-1" role="group" aria-label="Viteză">
                      {([0.5, 1] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSpeed(s)}
                          aria-pressed={speed === s}
                          className={cn(
                            "h-full min-w-11 rounded-full px-2.5 text-[13px] font-bold tnum transition-colors",
                            speed === s ? "bg-sunken text-ink" : "text-ink-2 hover:text-ink",
                          )}
                        >
                          {s === 0.5 ? "0,5x" : "1x"}
                        </button>
                      ))}
                    </div>
                  </div>
                  {rule && (
                    <button
                      type="button"
                      onClick={() => setMistake((m) => !m)}
                      aria-pressed={mistake}
                      className={cn(
                        "flex h-11 items-center gap-2 rounded-full border px-4 text-[13px] font-bold transition-colors",
                        mistake ? "border-ink bg-ink text-white" : "border-hair bg-white text-ink hover:bg-page",
                      )}
                    >
                      <span aria-hidden className={cn("relative h-4 w-7 rounded-full transition-colors", mistake ? "bg-brand" : "bg-hair")}>
                        <span className={cn("absolute top-0.5 size-3 rounded-full bg-white transition-[left]", mistake ? "left-3.5" : "left-0.5")} />
                      </span>
                      Arată greșeala
                    </button>
                  )}
                </div>
              </div>

              {showCue && rule && cue && (
                <div
                  className="mt-3 rounded-2xl border border-hair bg-white p-4 lg:absolute lg:top-1/2 lg:right-5 lg:mt-0 lg:w-[250px] lg:-translate-y-[calc(50%+20px)]"
                  aria-live="polite"
                >
                  <p className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
                    <span aria-hidden className={cn("size-2 shrink-0 rounded-full transition-colors duration-150", redNow ? "bg-brand" : "bg-hair")} />
                    Greșeala tipică: {RULE_SHORT[rule]}
                  </p>
                  <p className="mt-2 text-[12.5px] text-ink-2">Atunci aplicația îți spune:</p>
                  <div className="mt-1 flex items-end justify-between gap-3">
                    <p className="text-[19px] leading-tight font-bold tracking-[-0.015em] text-ink lg:text-[21px]">„{cue}”</p>
                    <button
                      type="button"
                      onClick={() => speak(cue)}
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-sunken text-ink transition-colors hover:bg-hair"
                      aria-label="Ascultă indicația"
                    >
                      <Volume2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className={cn(card, "order-3 p-5")}>
            <SectionTitle count={ex.steps.length}>Pașii</SectionTitle>
            <ol className="mt-3 space-y-2.5">
              {ex.steps.map((s, i) => (
                <li key={s} className="flex gap-3 text-[14px] leading-snug text-ink">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-sunken text-[12px] font-bold tnum">{i + 1}</span>
                  <span className="pt-0.5">{s}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
          <section className={cn(card, "order-2 p-5")} aria-label="Doza și ținta">
            <p className="text-[12.5px] font-semibold text-ink-2">Doza</p>
            <p className="mt-0.5 text-[22px] font-bold tracking-[-0.02em] text-ink tnum">{ex.dose}</p>
            <div className="mt-4 flex divide-x divide-hair rounded-2xl bg-page py-3">
              {ex.targets.map((t) => (
                <div key={t.label} className="min-w-0 flex-1 px-3.5">
                  <p className="text-[12.5px] font-semibold text-ink-2">{t.label}</p>
                  <p className="mt-0.5 text-[19px] leading-tight font-bold tracking-[-0.02em] text-ink tnum">{t.value}</p>
                </div>
              ))}
            </div>
            {/* `next dev` shows it signed out too, as ProOnly lets the camera screen through there. */}
            {(isPro || process.env.NODE_ENV === "development") && trackedExercise(ex.slug) ? (
              <>
                <Link
                  href={`/exercitiu/${ex.slug}/camera`}
                  data-testid="incepe-exercitiul"
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold text-white transition-colors hover:bg-brand-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Camera className="size-[18px]" aria-hidden />
                  Începe exercițiul
                </Link>
                <p className="mt-2.5 text-center text-[12.5px] text-ink-2">Camera îți numără repetările și îți arată greșelile pe loc. Imaginea rămâne pe dispozitiv.</p>
              </>
            ) : isPro ? (
              <>
                <button
                  type="button"
                  onClick={() => setTracking(true)}
                  data-testid="incepe-exercitiul"
                  className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold text-white transition-colors hover:bg-brand-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <Camera className="size-[18px]" aria-hidden />
                  Începe exercițiul
                </button>
                <p className="mt-2.5 text-center text-[12.5px] text-ink-2">Se deschide o fereastră mică în care camera îți verifică mișcarea. Imaginea rămâne pe dispozitiv.</p>
              </>
            ) : (
              <div className="mt-4 rounded-2xl bg-page p-3.5" data-testid="camera-blocata">
                <p className="text-[13.5px] leading-snug text-ink">Urmărește animația și fă exercițiul în ritmul ei.</p>
                <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink-2">
                  <Lock className="size-3.5 shrink-0" aria-hidden />
                  Verificarea cu camera e inclusă în Pro.
                  <Link href="/alege-plan" className="font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink">
                    Vezi Pro
                  </Link>
                </p>
              </div>
            )}
          </section>

          <section className={cn(card, "order-4 p-5")}>
            <SectionTitle count={ex.measures.length}>Ce verifică aplicația</SectionTitle>
            <ul className="mt-2 divide-y divide-hair">
              {ex.measures.map((m) => (
                <li key={m} className="py-2 text-[14px] text-ink">
                  {cap(m)}
                </li>
              ))}
            </ul>
          </section>

          <section className={cn(card, "order-5 divide-y divide-hair px-5")}>
            <div className="py-4">
              <p className="text-[12.5px] font-semibold text-ink-2">Unde pui telefonul</p>
              <p className="mt-1 text-[14px] text-ink">{placementLine(ex.view)}.</p>
            </div>
            <div className="py-4">
              <p className="text-[12.5px] font-semibold text-ink-2">Echipament</p>
              {ex.equipment === "nimic" ? (
                <p className="mt-1 text-[14px] text-ink">Nu ai nevoie de nimic.</p>
              ) : (
                <p className="mt-1 text-[14px] text-ink">
                  Ai nevoie de {equipment.short}.
                  {product && (
                    <>
                      {" "}
                      <Link href="/app#marketplace" className="font-semibold underline decoration-hair underline-offset-4 hover:decoration-ink">
                        {product.name}, {product.priceLei} lei
                      </Link>
                    </>
                  )}
                </p>
              )}
            </div>
            <div className="py-4">
              <p className="text-[12.5px] font-semibold text-ink-2">Sursa</p>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block text-[14px] font-semibold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink"
              >
                {source.title}
              </a>
              <p className="mt-0.5 text-[12.5px] text-ink-2">{source.publisher}</p>
            </div>
          </section>
        </div>
      </div>
      {tracking && isPro && <TrackingWindow ex={ex} onClose={() => setTracking(false)} />}
    </div>
  );
}
