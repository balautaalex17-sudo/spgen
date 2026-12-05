"use client";

// The patient Overview as Alex's picture (2026-12-05, docs/reviews/overview-copy-2026-12-05/ref.webp): the
// patient and the knee on the left, the body in the middle with today's exercise in colour, today's plan,
// and the picked exercise's card on the right. 1920 x 900 patient-stage px. All values are sample data.
import NumberFlow from "@number-flow/react";
import { MessageCircle, Phone, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { exerciseBySlug } from "@/lib/data/catalog";
import { AppLink, box } from "../frame";
import type { buildOverview } from "../model";
import { TurnBody, bestFrame, useTurn } from "./body";
import { SH, T } from "./tokens";

type Model = ReturnType<typeof buildOverview>;

const PLAN = [
  // Front view: the thigh is the main muscle (bestFrame picks the back, where the glute just wins).
  { slug: "genuflexiune-pe-un-picior", masks: ["quadriceps_r", "gluteal_r"], works: "Coapsa din față și fesierii", frame: 1 },
  { slug: "echilibru-pe-un-picior", masks: ["calf_r", "gluteal_r"], works: "Gamba și fesierii", frame: -1 },
  // The picture's three-quarter back view.
  { slug: "pod-fesier", masks: ["gluteal_r", "hamstrings_r"], works: "Fesierii și coapsa din spate", frame: 9 },
  { slug: "extensie-genunchi-cu-banda", masks: ["quadriceps_r"], works: "Coapsa din față", frame: -1 },
].map((p) => ({ ...p, ex: exerciseBySlug(p.slug)!, frame: p.frame >= 0 ? p.frame : bestFrame(p.masks) }));
const ALL_MASKS = [...new Set(PLAN.flatMap((p) => p.masks))];
const FIRST = 2;

/** Pain after the day's exercises (sample), Monday to today. */
const WEEK = [
  { d: "L", v: 5 },
  { d: "Ma", v: 5 },
  { d: "Mi", v: 4 },
  { d: "J", v: 4 },
  { d: "V", v: 3 },
  { d: "S", v: 4 },
  { d: "Azi", v: 3 },
];
const PAIN = 3;
const BEND = { now: 118, goal: 130 };

function painWord(v: number) {
  if (v === 0) return "fără durere";
  if (v <= 3) return "durere ușoară";
  if (v <= 6) return "durere moderată";
  return "durere puternică";
}

/** White bubble with the deeper two-step shadow. */
function Card({ at, children, className, label, refName }: { at: [number, number, number, number]; children: React.ReactNode; className?: string; label?: string; refName: string }) {
  return (
    <section data-ref={refName} aria-label={label} className={className} style={{ ...box(...at), background: T.card, borderRadius: 28, boxShadow: SH.card }}>
      {children}
    </section>
  );
}

export function TodayOverview({ m }: { m: Model }) {
  const [sel, setSel] = useState(FIRST);
  const { frame, set, turnTo } = useTurn(PLAN[FIRST].frame);
  const p = PLAN[sel];
  const pick = (i: number) => {
    setSel(i);
    turnTo(PLAN[i].frame);
  };
  const monday = WEEK[0].v - PAIN;

  return (
    <>
      {/* ---- Left: the patient ---- */}
      <Card refName="name-card" label="Pacient" at={[44, 126, 333, 199]}>
        <h1 className="absolute text-[31px] leading-[33px] font-bold tracking-[-0.02em]" style={{ left: 29, top: 26, color: T.ink }}>
          {m.firstName}
          <br />
          {m.lastName}
        </h1>
        <p className="absolute text-[16px]" style={{ left: 29, top: 98, color: T.mute }}>
          {m.shortDiagnosis}
        </p>
        <div className="absolute flex gap-[13px]" style={{ left: 29, top: 136 }}>
          <span className="flex h-[42px] items-center gap-1.5 rounded-full px-[18px] text-[16px] font-semibold tnum" style={{ background: T.card, boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }} title="Sesiuni făcute din cele planificate, ultimele 14 zile">
            <NumberFlow value={m.patient.adherence} format={{ style: "percent", maximumFractionDigits: 0 }} locales="ro-RO" />
            <span className="font-normal" style={{ color: T.mute }}>
              făcute
            </span>
          </span>
          <span className="flex h-[42px] items-center gap-1.5 rounded-full px-[18px] text-[16px] font-semibold tnum" style={{ background: T.card, boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}>
            săpt. {m.patient.week ?? 1}
            <span className="font-normal" style={{ color: T.mute }}>
              din 12
            </span>
          </span>
        </div>
      </Card>

      <Card refName="knee-card" label="Genunchiul drept" at={[44, 343, 334, 444]}>
        <h2 className="absolute flex items-center gap-2.5 text-[20px] font-bold" style={{ left: 29, top: 20, color: T.ink }}>
          <span className="size-[10px] rounded-full" style={{ background: T.ink }} aria-hidden />
          Genunchiul drept
        </h2>
        <p className="absolute text-[15px]" style={{ left: 29, top: 53, color: T.mute }}>
          După genuflexiuni - azi, 18:40
        </p>
        <div className="absolute flex items-baseline gap-1.5 tnum" style={{ left: 29, top: 86, color: T.ink }}>
          <span className="text-[32px] leading-[36px] font-semibold">
            <NumberFlow value={PAIN} />
          </span>
          <span className="text-[16px]" style={{ color: T.mute }}>
            /10
          </span>
        </div>
        <span className="absolute text-[15px]" style={{ right: 28, top: 97, color: "#3d4246" }}>
          {painWord(PAIN)}
        </span>
        {/* Ten steps of pain, the knob on today's value. */}
        <div role="img" aria-label={`Durere ${PAIN} din 10`} className="absolute flex items-center gap-[6px]" style={{ left: 29, top: 145, width: 277, height: 22 }}>
          {Array.from({ length: 10 }, (_, i) =>
            i + 1 === PAIN ? (
              <span key={i} className="h-[22px] w-[27px] shrink-0 rounded-full" style={{ background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}, ${SH.control}` }} />
            ) : (
              <span key={i} className="h-[8px] flex-1 rounded-full" style={{ background: T.track, boxShadow: SH.well }} />
            ),
          )}
        </div>

        <h3 className="absolute text-[16px] font-semibold" style={{ left: 29, top: 196, color: T.ink }}>
          Ultimele 7 zile
        </h3>
        <span className="absolute text-[13px]" style={{ right: 28, top: 199, color: "#3d4246" }}>
          {monday > 0 ? `${monday} mai puțin decât luni` : monday < 0 ? `${-monday} mai mult decât luni` : "la fel ca luni"}
        </span>
        {/* Pain per day: taller = more pain. Today in yellow. */}
        <div role="img" aria-label={`Durerea pe zile: ${WEEK.map((w) => `${w.d} ${w.v}`).join(", ")}`} className="absolute" style={{ left: 29, top: 236, width: 277, height: 90 }}>
          {WEEK.map((w, i) => {
            const today = i === WEEK.length - 1;
            const h = 12 + w.v * 6 + (today ? 3 : 0);
            return (
              <div key={w.d} className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: 16 + i * 40.8, top: 0, width: 36 }}>
                <span className="flex h-[62px] items-end">
                  <span className="block rounded-full" style={{ width: today ? 16 : 11, height: h, background: today ? T.yellow : T.dark, boxShadow: today ? `inset 0 0 0 2px ${T.ink}, ${SH.control}` : "0 2px 4px -1px rgb(20 24 28 / 0.25)" }} />
                </span>
                <span className={today ? "mt-[10px] text-[13px] font-semibold" : "mt-[10px] text-[13px]"} style={{ color: today ? T.ink : T.mute }}>
                  {w.d}
                </span>
              </div>
            );
          })}
        </div>

        <h3 className="absolute text-[16px] font-semibold" style={{ left: 29, top: 369, color: T.ink }}>
          Îndoire
        </h3>
        <span className="absolute text-[14px] tnum" style={{ right: 28, top: 370, color: "#3d4246" }}>
          <b className="text-[16px] font-semibold" style={{ color: T.ink }}>
            {BEND.now}°
          </b>{" "}
          din {BEND.goal}°, ținta
        </span>
        <div role="img" aria-label={`Genunchiul se îndoaie ${BEND.now} de grade din ${BEND.goal}`} className="absolute" style={{ left: 29, top: 400, width: 277, height: 16 }}>
          <span className="absolute top-[5px] h-[6px] w-full rounded-full" style={{ background: T.track, boxShadow: SH.well }} />
          <span className="absolute top-[5px] h-[6px] rounded-full" style={{ width: `${(BEND.now / BEND.goal) * 100}%`, background: T.dark }} />
          <span className="absolute top-0 size-[17px] -translate-x-1/2 rounded-full" style={{ left: `${(BEND.now / BEND.goal) * 100}%`, background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}, ${SH.control}` }} />
        </div>
      </Card>

      <Card refName="contact" label="Kinetoterapeutul tău" at={[44, 805, 334, 70]}>
        <span className="absolute text-[18px]" style={{ left: 29, top: 22, color: T.ink }}>
          {THERAPIST.name}
        </span>
        <a href="tel:" aria-label={`Sună-o pe ${THERAPIST.name}`} className="absolute grid size-[42px] place-items-center rounded-full text-white transition-transform hover:-translate-y-px" style={{ left: 207, top: 14, background: T.dark, boxShadow: SH.dark }}>
          <Phone className="size-[18px]" strokeWidth={1.7} />
        </a>
        <AppLink href="#help" aria-label="Scrie-i kinetoterapeutului" className="absolute grid size-[42px] place-items-center rounded-full transition-transform hover:-translate-y-px" style={{ left: 266, top: 14, background: T.card, boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}>
          <MessageCircle className="size-[18px]" strokeWidth={1.7} />
        </AppLink>
      </Card>

      {/* ---- Middle: the body, today's exercise in colour ---- */}
      <TurnBody frame={frame} set={set} show={p.masks} all={ALL_MASKS} label={`Corpul tău: ${p.ex.name} lucrează ${p.works.toLowerCase()}`} />

      {/* ---- Today's plan ---- */}
      <div data-ref="lead" className="absolute" style={{ left: 721, top: 145 }}>
        <h2 className="text-[41px] leading-[45px] font-semibold tracking-[-0.025em] whitespace-nowrap" style={{ color: T.ink }}>
          Azi ai {PLAN.length} exerciții,
          <br />
          <span className="text-[41px] font-medium" style={{ color: T.soft }}>
            cam 20 de minute.
          </span>
        </h2>
        <p className="mt-[12px] text-[17px]" style={{ color: T.mute }}>
          date demonstrative{"  ·  "}<span style={{ color: "#3d4246" }}>planul de la {THERAPIST.name}</span>
        </p>
      </div>

      <div role="radiogroup" aria-label="Exercițiul de azi" data-ref="plan" className="absolute" style={box(710, 306, 528, 537)}>
        {PLAN.map((it, i) => {
          const on = i === sel;
          return (
            <button
              key={it.slug}
              type="button"
              role="radio"
              aria-checked={on}
              data-ref={`plan-${i}`}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const s = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                if (s === undefined) return;
                e.preventDefault();
                const n = (i + s + PLAN.length) % PLAN.length;
                pick(n);
                (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
              }}
              tabIndex={on ? 0 : -1}
              className="absolute left-0 flex w-full items-center rounded-[24px] text-left transition-[box-shadow,transform,background-color] duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
              style={{ top: [0, 139, 278, 419][i], height: 117, background: on ? T.yellowWash : T.card, boxShadow: on ? SH.selected : SH.card }}
            >
              <span className="ml-[27px] grid size-[48px] shrink-0 place-items-center rounded-full text-[18px] font-semibold tnum" style={{ background: on ? T.yellow : T.well, boxShadow: on ? SH.control : SH.well, color: T.ink }}>
                {i + 1}
              </span>
              <span className="ml-[25px] min-w-0">
                <span className="block text-[21px] leading-[26px] font-semibold" style={{ color: T.ink }}>
                  {it.ex.name}
                </span>
                <span className="mt-[3px] block text-[17px] leading-[22px]" style={{ color: T.mute }}>
                  {it.ex.dose}
                </span>
                <span className="mt-[5px] block text-[17px] leading-[22px]" style={{ color: "#3a3c40" }}>
                  {it.works}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* ---- Right: the picked exercise ---- */}
      <Card refName="detail" label={p.ex.name} at={[1283, 150, 603, 707]}>
        <p className="absolute text-[15px]" style={{ left: 45, top: 44, color: T.mute }}>
          Ce lucrează, colorat pe corp
        </p>
        <h2 className="absolute text-[37.5px] leading-[42px] font-medium tracking-[-0.015em] whitespace-nowrap" style={{ left: 44, top: 72, color: T.ink }}>
          {p.works}
        </h2>
        <h3 className="absolute text-[20px] font-bold" style={{ left: 45, top: 150, color: T.ink }}>
          Cum se face
        </h3>
        <ol className="absolute flex flex-col gap-[10px]" style={{ left: 42, top: 187, width: 516 }}>
          {p.ex.steps.map((s, i) => (
            <li key={i} className="flex gap-[16px] text-[18px] leading-[22px]" style={{ color: T.ink }}>
              <span className="grid size-[32px] shrink-0 place-items-center rounded-full text-[15px] font-semibold tnum" style={{ background: T.well, boxShadow: SH.well }}>
                {i + 1}
              </span>
              <span className="pt-[5px]">{s}</span>
            </li>
          ))}
        </ol>
        <h3 className="absolute text-[20px] font-semibold" style={{ left: 45, top: 395, color: T.ink }}>
          Ce urmărește camera
        </h3>
        <dl className="absolute" style={{ left: 45, top: 434, width: 510 }}>
          {p.ex.targets.map((t, i) => (
            <div key={t.label} className="flex h-[42px] items-center text-[18px]" style={{ borderTop: i ? `1px solid ${T.hair}` : undefined }}>
              <dt className="w-[180px] shrink-0 pl-[12px]" style={{ color: T.ink }}>
                {t.label}
              </dt>
              <dd className="font-semibold" style={{ color: T.ink }}>
                {t.value}
              </dd>
            </div>
          ))}
        </dl>
        <Link
          href={`/exercitiu/${p.ex.slug}/camera`}
          data-ref="start"
          className="absolute flex items-center justify-center gap-[22px] rounded-full text-[24px] font-semibold transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
          style={{ left: 42, top: 577, width: 524, height: 61, background: T.yellow, boxShadow: SH.cta, color: T.ink }}
        >
          <Play className="size-[22px]" fill={T.ink} strokeWidth={0} aria-hidden />
          Începe: {p.ex.name}
        </Link>
        <p className="absolute w-full text-center text-[16px]" style={{ left: 0, top: 651, color: "#3a3c40" }}>
          {p.ex.dose}. Camera îți urmărește mișcarea.
        </p>
      </Card>
    </>
  );
}
