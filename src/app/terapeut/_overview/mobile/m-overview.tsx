"use client";

// Overview on a phone: the desktop's three columns (patient + knee, body + today's plan, the picked exercise)
// stacked in the order a patient uses them: today's plan and the body first, the picked exercise with its start
// button, then the knee and the therapist. Same sample data as today/today.tsx.
import NumberFlow from "@number-flow/react";
import { MessageCircle, Phone, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { AppLink } from "../frame";
import type { buildOverview } from "../model";
import { useTurn } from "../today/body";
import { BEND, PAIN, PLAN, WEEK, painWord } from "../today/today";
import { SH, T } from "../today/tokens";
import { MBody } from "./m-body";
import { GRID_BG, MCard, MHead, MTitle, PRIMARY, PRIMARY_STYLE, ROUND, ROUND_STYLE } from "./ui";

type Model = ReturnType<typeof buildOverview>;
const ALL_MASKS = [...new Set(PLAN.flatMap((p) => p.masks))];
const FIRST = 2;

export function MOverview({ m }: { m: Model }) {
  const [sel, setSel] = useState(FIRST);
  const { frame, set, turnTo } = useTurn(PLAN[FIRST].frame);
  const p = PLAN[sel];
  const pick = (i: number) => {
    setSel(i);
    turnTo(PLAN[i].frame);
  };
  const monday = WEEK[0].v - PAIN;

  return (
    <div data-ref="m-overview">
      <MTitle first={`Azi ai ${PLAN.length} exerciții,`} second="cam 20 de minute." sub={<>date demonstrative · <span style={{ color: "#3d4246" }}>planul de la {THERAPIST.name}</span></>} />

      {/* The body with the picked exercise's muscles, on the Overview's posture grid. */}
      <div className="relative flex justify-center pb-3">
        <div aria-hidden className="pointer-events-none absolute inset-x-[-16px] inset-y-0" style={{ ...GRID_BG, maskImage: "radial-gradient(ellipse 60% 70% at 50% 45%, #000 0%, rgb(0 0 0 / 0.5) 50%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 50% 45%, #000 0%, rgb(0 0 0 / 0.5) 50%, transparent 100%)" }} />
        <MBody frame={frame} set={set} show={p.masks} all={ALL_MASKS} label={`Corpul tău: ${p.ex.name} lucrează ${p.works.toLowerCase()}`} height={320} />
      </div>

      {/* Today's plan */}
      <div role="radiogroup" aria-label="Exercițiul de azi" className="flex flex-col gap-3">
        {PLAN.map((it, i) => {
          const on = i === sel;
          return (
            <button
              key={it.slug}
              type="button"
              role="radio"
              aria-checked={on}
              data-ref={`m-plan-${i}`}
              onClick={() => pick(i)}
              className="flex min-h-[84px] w-full items-center gap-4 rounded-[20px] px-4 py-3 text-left transition-[box-shadow,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
              style={{ background: on ? T.yellowWash : T.card, boxShadow: on ? SH.selected : SH.card }}
            >
              <span className="grid size-[40px] shrink-0 place-items-center rounded-full text-[16px] font-semibold tnum" style={{ background: on ? T.yellow : T.well, boxShadow: on ? SH.control : SH.well, color: T.ink }}>
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[17px] leading-[22px] font-semibold" style={{ color: T.ink }}>
                  {it.ex.name}
                </span>
                <span className="mt-0.5 block text-[14px] leading-[19px]" style={{ color: T.mute }}>
                  {it.ex.dose}
                </span>
                <span className="block text-[14px] leading-[19px]" style={{ color: "#3a3c40" }}>
                  {it.works}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* The picked exercise */}
      <MCard label={p.ex.name} className="mt-6 p-5">
        <p className="text-[13px]" style={{ color: T.mute }}>
          Ce lucrează, colorat pe corp
        </p>
        <h2 className="mt-1 text-[24px] leading-[28px] font-medium tracking-[-0.015em]" style={{ color: T.ink }}>
          {p.works}
        </h2>
        <MHead className="mt-5">Cum se face</MHead>
        <ol className="mt-3 flex flex-col gap-2.5">
          {p.ex.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-[21px]" style={{ color: T.ink }}>
              <span className="grid size-[26px] shrink-0 place-items-center rounded-full text-[13px] font-semibold tnum" style={{ background: T.well, boxShadow: SH.well }}>
                {i + 1}
              </span>
              <span className="pt-[2px]">{s}</span>
            </li>
          ))}
        </ol>
        <MHead className="mt-5">Ce urmărește camera</MHead>
        <dl className="mt-2">
          {p.ex.targets.map((t, i) => (
            <div key={t.label} className="flex min-h-[40px] items-center gap-3 text-[15px]" style={{ borderTop: i ? `1px solid ${T.hair}` : undefined }}>
              <dt className="w-[45%] shrink-0" style={{ color: T.ink }}>
                {t.label}
              </dt>
              <dd className="font-semibold" style={{ color: T.ink }}>
                {t.value}
              </dd>
            </div>
          ))}
        </dl>
        <Link href={`/exercitiu/${p.ex.slug}/camera`} data-ref="m-start" className={`${PRIMARY} mt-5`} style={PRIMARY_STYLE}>
          <Play className="size-[18px]" fill={T.ink} strokeWidth={0} aria-hidden />
          Începe: {p.ex.name}
        </Link>
        <p className="mt-2.5 text-center text-[13px]" style={{ color: "#3a3c40" }}>
          {p.ex.dose}. Camera îți urmărește mișcarea.
        </p>
      </MCard>

      {/* The knee */}
      <MCard label="Genunchiul drept" className="mt-4 p-5">
        <h2 className="flex items-center gap-2 text-[17px] font-bold" style={{ color: T.ink }}>
          <span className="size-[8px] rounded-full" style={{ background: T.ink }} aria-hidden />
          Genunchiul drept
        </h2>
        <p className="mt-0.5 text-[13px]" style={{ color: T.mute }}>
          După genuflexiuni - azi, 18:40
        </p>
        <div className="mt-3 flex items-baseline justify-between">
          <span className="flex items-baseline gap-1 tnum" style={{ color: T.ink }}>
            <span className="text-[28px] leading-[32px] font-semibold">
              <NumberFlow value={PAIN} />
            </span>
            <span className="text-[15px]" style={{ color: T.mute }}>
              /10
            </span>
          </span>
          <span className="text-[14px]" style={{ color: "#3d4246" }}>
            {painWord(PAIN)}
          </span>
        </div>
        <div role="img" aria-label={`Durere ${PAIN} din 10`} className="mt-3 flex h-[20px] items-center gap-[5px]">
          {Array.from({ length: 10 }, (_, i) =>
            i + 1 === PAIN ? (
              <span key={i} className="h-[20px] w-[24px] shrink-0 rounded-full" style={{ background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}, ${SH.control}` }} />
            ) : (
              <span key={i} className="h-[7px] flex-1 rounded-full" style={{ background: T.track, boxShadow: SH.well }} />
            ),
          )}
        </div>

        <MHead className="mt-6" right={monday > 0 ? `${monday} mai puțin decât luni` : monday < 0 ? `${-monday} mai mult decât luni` : "la fel ca luni"}>
          Ultimele 7 zile
        </MHead>
        <div role="img" aria-label={`Durerea pe zile: ${WEEK.map((w) => `${w.d} ${w.v}`).join(", ")}`} className="mt-3 flex justify-between px-1">
          {WEEK.map((w, i) => {
            const today = i === WEEK.length - 1;
            return (
              <div key={w.d} className="flex w-[34px] flex-col items-center">
                <span className="flex h-[58px] items-end">
                  <span className="block rounded-full" style={{ width: today ? 14 : 10, height: 10 + w.v * 6 + (today ? 3 : 0), background: today ? T.yellow : T.dark, boxShadow: today ? `inset 0 0 0 2px ${T.ink}, ${SH.control}` : "0 2px 4px -1px rgb(20 24 28 / 0.25)" }} />
                </span>
                <span className={today ? "mt-2 text-[13px] font-semibold" : "mt-2 text-[13px]"} style={{ color: today ? T.ink : T.mute }}>
                  {w.d}
                </span>
              </div>
            );
          })}
        </div>

        <MHead className="mt-6" right={<><b className="text-[15px] font-semibold" style={{ color: T.ink }}>{BEND.now}°</b> din {BEND.goal}°, ținta</>}>
          Îndoire
        </MHead>
        <div role="img" aria-label={`Genunchiul se îndoaie ${BEND.now} de grade din ${BEND.goal}`} className="relative mt-3 h-[16px]">
          <span className="absolute top-[5px] h-[6px] w-full rounded-full" style={{ background: T.track, boxShadow: SH.well }} />
          <span className="absolute top-[5px] h-[6px] rounded-full" style={{ width: `${(BEND.now / BEND.goal) * 100}%`, background: T.dark }} />
          <span className="absolute top-0 size-[16px] -translate-x-1/2 rounded-full" style={{ left: `${(BEND.now / BEND.goal) * 100}%`, background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}, ${SH.control}` }} />
        </div>
      </MCard>

      {/* The patient and the therapist */}
      <MCard label="Pacient" className="mt-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] leading-[24px] font-bold tracking-[-0.02em]" style={{ color: T.ink }}>
              {m.firstName} {m.lastName}
            </h2>
            <p className="mt-0.5 text-[14px]" style={{ color: T.mute }}>
              {m.shortDiagnosis}
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2.5">
          <span className="flex h-[38px] items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold tnum" style={{ boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }} title="Sesiuni făcute din cele planificate, ultimele 14 zile">
            <NumberFlow value={m.patient.adherence} format={{ style: "percent", maximumFractionDigits: 0 }} locales="ro-RO" />
            <span className="font-normal" style={{ color: T.mute }}>
              făcute
            </span>
          </span>
          <span className="flex h-[38px] items-center gap-1.5 rounded-full px-4 text-[15px] font-semibold tnum" style={{ boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}>
            săpt. {m.patient.week ?? 1}
            <span className="font-normal" style={{ color: T.mute }}>
              din 12
            </span>
          </span>
        </div>
        <div className="mt-4 flex items-center gap-3 border-t pt-4" style={{ borderColor: T.hair }}>
          <span className="flex-1">
            <span className="block text-[13px]" style={{ color: T.mute }}>
              Kinetoterapeutul tău
            </span>
            <span className="block text-[16px] font-semibold" style={{ color: T.ink }}>
              {THERAPIST.name}
            </span>
          </span>
          <a href="tel:" aria-label={`Sună-o pe ${THERAPIST.name}`} className={ROUND} style={{ background: T.dark, color: "#fff", boxShadow: SH.dark }}>
            <Phone className="size-[17px]" strokeWidth={1.7} />
          </a>
          <AppLink href="#help" aria-label="Scrie-i kinetoterapeutului" className={ROUND} style={ROUND_STYLE}>
            <MessageCircle className="size-[17px]" strokeWidth={1.7} />
          </AppLink>
        </div>
      </MCard>
    </div>
  );
}
