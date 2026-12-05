"use client";

// The patient Overview as Alex's picture (2026-12-05, docs/refs/overview.webp): the
// patient and the knee on the left, the body in the middle with today's exercise in colour, today's plan,
// and the picked exercise's card on the right. 1920 x 900 patient-stage px. All values are sample data.
import NumberFlow from "@number-flow/react";
import { Lock, MessageCircle, Phone, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { exercitii } from "@/lib/data/catalog";
import type { PlanExercise } from "@/lib/data/exercise-plan";
import { UPGRADE_PATH } from "@/lib/plan-access";
import { THERAPIST } from "@/lib/data/sample";
import { exerciseBySlug } from "@/lib/data/catalog";
import { AppLink, box } from "../frame";
import type { buildOverview } from "../model";
import { BODY, TurnBody, bestFrame, useTurn } from "./body";
import { SwapButton, SwapPanel } from "./swap-panel";
import { BAR_H } from "./top-bar";

/** Tabs under the 68 px bar draw their picture's layout at this size (Plan uses it too). */
export const ZOOM = 0.94;
export const AREA = { w: Math.round(1920 / ZOOM), h: Math.round((900 - BAR_H) / ZOOM) };
/** Centre of the floor under the body's feet, in area px. */
const FLOOR = { x: BODY.x + BODY.w / 2, y: BODY.y + 692 };
/** The camera frame drawn around the body, in area px. */
const VIEW = { x0: BODY.x + 18, y0: BODY.y + 10, x1: BODY.x + BODY.w - 18, y1: BODY.y + 724 };
import { SH, T } from "./tokens";
import { ZONE_MASKS, useZonePlan, withFrame, type ZoneItem } from "./zone-plan";

type Model = ReturnType<typeof buildOverview>;

export const PLAN = [
  // Front view: the thigh is the main muscle (bestFrame picks the back, where the glute just wins).
  { slug: "genuflexiune-pe-un-picior", masks: ["quadriceps_r", "gluteal_r"], works: "Coapsa din față și fesierii", frame: 1 },
  { slug: "echilibru-pe-un-picior", masks: ["calf_r", "gluteal_r"], works: "Gamba și fesierii", frame: -1 },
  // The picture's three-quarter back view.
  { slug: "pod-fesier", masks: ["gluteal_r", "hamstrings_r"], works: "Fesierii și coapsa din spate", frame: 9 },
  { slug: "extensie-genunchi-cu-banda", masks: ["quadriceps_r"], works: "Coapsa din față", frame: -1 },
].map((p) => ({ ...p, ex: exerciseBySlug(p.slug)!, frame: p.frame >= 0 ? p.frame : bestFrame(p.masks) }));
export const ALL_MASKS = [...new Set(PLAN.flatMap((p) => p.masks))];

/** Pain after the day's exercises (sample), Monday to today. */
export const WEEK = [
  { d: "L", v: 5 },
  { d: "Ma", v: 5 },
  { d: "Mi", v: 4 },
  { d: "J", v: 4 },
  { d: "V", v: 3 },
  { d: "S", v: 4 },
  { d: "Azi", v: 3 },
];
export const PAIN = 3;
export const BEND = { now: 118, goal: 130 };

export function painWord(v: number) {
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

/** Every mask the body may colour: the sample plan's and every injured zone's. */
const BODY_MASKS = [...new Set([...ALL_MASKS, ...ZONE_MASKS])];
/** Shown blurred behind the lock when the exercise has no camera analysis of its own. */
const SAMPLE_TARGETS = [
  { label: "Postura", value: "în cadru, din față" },
  { label: "Amplitudinea", value: "cât de mult te miști" },
  { label: "Repetările", value: "numărate de cameră" },
];

/** One row of today's list: number, name, dose, what it works (open rows and the blurred Pro ones). */
function RowBody({ it, n, on }: { it: ZoneItem; n: number; on: boolean }) {
  return (
    <>
      <span className="ml-[27px] grid size-[48px] shrink-0 place-items-center rounded-full text-[18px] font-semibold tnum" style={{ background: on ? T.yellow : T.well, boxShadow: on ? SH.control : SH.well, color: T.ink }}>
        {n}
      </span>
      <span className="ml-[25px] min-w-0">
        <span className="block truncate pr-4 text-[21px] leading-[26px] font-semibold" style={{ color: T.ink }}>
          {it.name}
        </span>
        <span className="mt-[3px] block text-[17px] leading-[22px]" style={{ color: T.mute }}>
          {it.dose}
        </span>
        <span className="mt-[5px] block truncate pr-4 text-[17px] leading-[22px]" style={{ color: "#3a3c40" }}>
          {it.works}
        </span>
      </span>
    </>
  );
}

export function TodayOverview({ m }: { m: Model }) {
  // The patient's list (the diagnosis from /ce-te-doare, else the injured zone) and plan: Basic opens 4 exercises and
  // shows the rest blurred, Pro opens all 8 (zone-plan.ts). "Înlocuiește" swaps a row in this tab only.
  const zp = useZonePlan();
  const listKey = `${zp.zone}|${zp.diagnosisKey ?? ""}|${zp.pro ? "pro" : "basic"}`;
  const [sel, setSel] = useState(0);
  const [swaps, setSwaps] = useState<Record<number, ZoneItem>>({});
  const [swapping, setSwapping] = useState(false);
  const swapBtn = useRef<HTMLButtonElement>(null);
  const [shownList, setShownList] = useState(listKey);
  if (shownList !== listKey) {
    setShownList(listKey);
    setSel(0);
    setSwaps({});
    setSwapping(false);
  }
  const list = zp.items.map((it, i) => swaps[i] ?? it);
  const { frame, set, turnTo } = useTurn(list[0].frame);
  useEffect(() => turnTo(zp.items[0].frame), [listKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const p = list[Math.min(sel, list.length - 1)];
  const locked = !zp.pro;
  const pick = (i: number) => {
    setSel(i);
    setSwapping(false);
    turnTo(list[i].frame);
  };
  const closeSwap = useCallback(() => {
    setSwapping(false);
    requestAnimationFrame(() => swapBtn.current?.focus());
  }, []);
  const swapTo = (ex: PlanExercise) => {
    const next = withFrame(ex);
    setSwaps((cur) => ({ ...cur, [sel]: next }));
    turnTo(next.frame);
    closeSwap();
  };
  const monday = WEEK[0].v - PAIN;

  return (
    // Everything under the top bar is drawn 10% smaller (Alex, 2026-12-05: "too big and not enough spacing"):
    // a 2133 x 924 area scaled by 0.9, with the room that frees spent on margins and gaps.
    <div data-ref="today" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      {/* ---- Page background: a posture grid that fades out from the body, and the turntable's floor rings ---- */}
      <div
        aria-hidden
        data-ref="bg-grid"
        className="pointer-events-none absolute"
        style={{
          left: 0,
          top: 0,
          width: AREA.w,
          height: AREA.h,
          // A posture grid, as on a physio room's wall: fine lines every 24, stronger every 96, centred on the body.
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          backgroundPosition: `${(FLOOR.x % 96) - 0.5}px 0, ${(FLOOR.x % 96) - 0.5}px 0, ${(FLOOR.x % 24) - 0.5}px 0, ${(FLOOR.x % 24) - 0.5}px 0`,
          maskImage: "radial-gradient(ellipse 900px 620px at 599px 400px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 900px 620px at 599px 400px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />
      {/* Turntable floor under the feet: a soft shadow, a slowly turning dashed ring and a ripple every few
          seconds. Circles drawn round, then flattened with scaleY, so the turn and the ripple are plain transforms. */}
      <div aria-hidden data-ref="bg-floor" className="pointer-events-none absolute" style={{ left: FLOOR.x - 220, top: FLOOR.y - 60, width: 440, height: 120 }}>
        <div className="absolute inset-x-[100px] top-[44px] h-[32px] rounded-[50%]" style={{ background: "radial-gradient(closest-side, rgb(21 25 28 / 0.16), transparent)" }} />
        <div className="absolute top-1/2 left-1/2 size-[410px]" style={{ transform: "translate(-50%, -50%) scaleY(0.137)" }}>
          <svg viewBox="0 0 410 410" fill="none" className="lb-floor-turn size-full">
            <circle cx="205" cy="205" r="204" stroke="#15191c" strokeOpacity="0.1" strokeWidth="9" strokeDasharray="2 22" strokeLinecap="round" />
          </svg>
        </div>
        <div className="absolute top-1/2 left-1/2 size-[300px]" style={{ transform: "translate(-50%, -50%) scaleY(0.133)" }}>
          <div className="lb-floor-ripple size-full rounded-full" style={{ boxShadow: "inset 0 0 0 9px rgb(21 25 28 / 0.14)" }} />
        </div>
        <div className="absolute top-1/2 left-1/2 size-[300px]" style={{ transform: "translate(-50%, -50%) scaleY(0.133)" }}>
          <div className="size-full rounded-full" style={{ boxShadow: "inset 0 0 0 10px rgb(21 25 28 / 0.12)" }} />
        </div>
      </div>
      {/* The camera's frame around the body: corners, a line saying so, and a scan line gliding up and down (idea 1202). */}
      <div aria-hidden data-ref="bg-frame" className="pointer-events-none absolute" style={{ left: VIEW.x0, top: VIEW.y0, width: VIEW.x1 - VIEW.x0, height: VIEW.y1 - VIEW.y0 }}>
        <svg className="absolute -inset-[2px] overflow-visible" width={VIEW.x1 - VIEW.x0 + 4} height={VIEW.y1 - VIEW.y0 + 4} fill="none">
          {[
            [2, 2, 1, 1],
            [VIEW.x1 - VIEW.x0 + 2, 2, -1, 1],
            [2, VIEW.y1 - VIEW.y0 + 2, 1, -1],
            [VIEW.x1 - VIEW.x0 + 2, VIEW.y1 - VIEW.y0 + 2, -1, -1],
          ].map(([x, y, dx, dy], i) => (
            <path key={i} d={`M${x} ${y + dy * 44} V${y} H${x + dx * 44}`} stroke="rgb(21 25 28 / 0.45)" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
        <p className="absolute left-1 -top-[30px] text-[14px] whitespace-nowrap" style={{ color: "rgb(21 25 28 / 0.6)" }}>
          Camera te urmărește în cadru
        </p>
        <div className="absolute inset-x-3 inset-y-0 overflow-hidden">
          <div className="lb-sweep absolute inset-x-0 top-0 h-[2px]" style={{ background: "linear-gradient(90deg, transparent, rgb(21 25 28 / 0.35), transparent)" }} />
        </div>
      </div>
      <style>{`
        @keyframes lb-turn { to { transform: rotate(360deg); } }
        @keyframes lb-ripple { 0% { transform: scale(0.55); opacity: 0; } 15% { opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }
        @keyframes lb-sweep { from { transform: translateY(0); } to { transform: translateY(${VIEW.y1 - VIEW.y0 - 2}px); } }
        .lb-floor-turn { animation: lb-turn 40s linear infinite; }
        .lb-floor-ripple { animation: lb-ripple 3.6s cubic-bezier(0.23, 1, 0.32, 1) infinite; }
        .lb-sweep { animation: lb-sweep 4s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate; }
        @media (prefers-reduced-motion: reduce) {
          .lb-floor-turn, .lb-floor-ripple, .lb-sweep { animation: none; }
          .lb-floor-ripple, .lb-sweep { opacity: 0; }
        }
      `}</style>

      {/* ---- Left: the patient ---- */}
      <Card refName="name-card" label="Pacient" at={[44, 60, 334, 199]}>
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

      <Card refName="knee-card" label="Genunchiul drept" at={[44, 283, 334, 444]}>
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

      <Card refName="contact" label="Kinetoterapeutul tău" at={[44, 751, 334, 70]}>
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
      <TurnBody frame={frame} set={set} show={p.masks} all={BODY_MASKS} label={`Corpul tău: ${p.name} lucrează ${p.works.toLowerCase()}`} />

      {/* ---- Today's plan ---- */}
      <div data-ref="lead" className="absolute" style={{ left: 831, top: 76 }}>
        <h2 className="text-[41px] leading-[45px] font-semibold tracking-[-0.025em] whitespace-nowrap" style={{ color: T.ink }}>
          Azi ai {list.length} exerciții,
          <br />
          <span className="text-[41px] font-medium" style={{ color: T.soft }}>
            cam {list.length * 5} de minute.
          </span>
        </h2>
        <p className="mt-[12px] text-[17px]" style={{ color: T.mute }} data-ref="zone-line">
          {zp.zoneName}
          {"  ·  "}
          <span style={{ color: "#3d4246" }}>planul {zp.pro ? "Pro" : "Basic"}</span>
        </p>
      </div>

      {/* Pro: every row at full size, scrolling. Basic (Alex, 2026-12-06: "blurează chestiile cu pro"): 4 shorter open
          rows, then the Pro ones blurred, the first peeking at the bottom under its unlock pill. */}
      <div data-ref="plan" className="absolute overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={box(808, 236, 552, 582)}>
        <div role="radiogroup" aria-label="Exercițiul de azi" className="flex flex-col" style={{ gap: zp.pro ? 30 : 16, padding: 12, paddingBottom: zp.locked.length ? 0 : 12 }}>
        {list.map((it, i) => {
          const on = i === sel;
          return (
            <button
              key={it.key}
              type="button"
              role="radio"
              aria-checked={on}
              data-ref={`plan-${i}`}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                const s = { ArrowDown: 1, ArrowUp: -1 }[e.key];
                if (s === undefined) return;
                e.preventDefault();
                const n = (i + s + list.length) % list.length;
                pick(n);
                (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
              }}
              tabIndex={on ? 0 : -1}
              className="flex w-full shrink-0 items-center rounded-[24px] text-left transition-[box-shadow,transform,background-color] duration-200 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
              style={{ height: zp.pro ? 117 : 108, background: on ? T.yellowWash : T.card, boxShadow: on ? SH.selected : SH.card }}
            >
              <RowBody it={it} n={i + 1} on={on} />
            </button>
          );
        })}
        </div>
        {zp.locked.length > 0 && (
          <section data-ref="pro-rows" aria-label={`${exercitii(zp.hidden)} incluse în Pro`} className="relative" style={{ padding: "16px 12px 12px" }}>
            <div aria-hidden inert className="flex flex-col" style={{ gap: 16, filter: "blur(5px)", opacity: 0.85 }}>
              {zp.locked.map((it, j) => (
                <div key={it.key} className="flex w-full shrink-0 items-center rounded-[24px]" style={{ height: 108, background: T.card, boxShadow: SH.card }}>
                  <RowBody it={it} n={list.length + j + 1} on={false} />
                </div>
              ))}
            </div>
            {/* Right of the peeking row, so its blurred number and name stay in sight. */}
            <Link
              href={UPGRADE_PATH}
              data-ref="show-more"
              aria-label={`Deblochează încă ${exercitii(zp.hidden)} cu Pro`}
              className="absolute flex h-[54px] items-center gap-3 rounded-full pr-[10px] pl-[22px] text-[19px] font-semibold whitespace-nowrap transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
              style={{ top: 26, right: 32, background: T.card, boxShadow: `${SH.card}, inset 0 0 0 1.5px ${T.ink}`, color: T.ink }}
            >
              <Lock className="size-[18px]" strokeWidth={2} aria-hidden />
              Încă {exercitii(zp.hidden)}
              <span className="rounded-full px-3 py-1 text-[15px] font-semibold" style={{ background: T.yellow }}>
                Pro
              </span>
            </Link>
          </section>
        )}
      </div>

      {/* ---- Right: the picked exercise ---- */}
      <Card refName="detail" label={swapping ? "Alege alt exercițiu" : p.name} at={[1396, 96, 603, 707]}>
        {swapping ? (
          <SwapPanel current={p} index={sel} own={[...zp.items, ...zp.locked]} zone={zp.zone} planned={list} pro={zp.pro} onPick={swapTo} onClose={closeSwap} />
        ) : (
        <>
        <SwapButton onClick={() => setSwapping(true)} buttonRef={swapBtn} />
        <p className="absolute text-[15px]" style={{ left: 45, top: 44, color: T.mute }}>
          Ce lucrează, colorat pe corp
        </p>
        <h2 className="absolute truncate text-[37.5px] leading-[42px] font-medium tracking-[-0.015em] whitespace-nowrap" style={{ left: 44, top: 72, width: 520, color: T.ink }}>
          {p.works}
        </h2>
        <h3 className="absolute text-[20px] font-bold" style={{ left: 45, top: 150, color: T.ink }}>
          Cum se face
        </h3>
        <ol className="absolute flex flex-col gap-[10px]" style={{ left: 42, top: 187, width: 516 }}>
          {p.steps.map((s, i) => (
            <li key={i} className="flex gap-[16px] text-[18px] leading-[22px]" style={{ color: T.ink }}>
              <span className="grid size-[32px] shrink-0 place-items-center rounded-full text-[15px] font-semibold tnum" style={{ background: T.well, boxShadow: SH.well }}>
                {i + 1}
              </span>
              <span className="pt-[5px]">{s}</span>
            </li>
          ))}
        </ol>
        {/* Motion tracking: open on Pro; on Basic blurred behind a lock that leads to the upgrade page. */}
        <div data-ref="camera" className="absolute inset-x-0" style={{ top: 380, height: 327 }}>
          <div className="absolute inset-0" aria-hidden={locked || undefined} inert={locked} style={locked ? { filter: "blur(7px)", opacity: 0.75 } : undefined}>
            <h3 className="absolute text-[20px] font-semibold" style={{ left: 45, top: 15, color: T.ink }}>
              Ce urmărește camera
            </h3>
            {p.targets || locked ? (
              <dl className="absolute" style={{ left: 45, top: 54, width: 510 }}>
                {(p.targets ?? SAMPLE_TARGETS).map((t, i) => (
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
            ) : (
              <p className="absolute text-[18px] leading-[26px]" style={{ left: 45, top: 58, width: 510, color: "#3a3c40" }}>
                Pentru acest exercițiu camera nu are încă o analiză proprie: fă-l după pașii de mai sus. Analiza vine într-o versiune următoare.
              </p>
            )}
            {p.slug ? (
              <Link
                href={`/exercitiu/${p.slug}/camera`}
                data-ref="start"
                className="absolute flex items-center justify-center gap-[22px] rounded-full text-[24px] font-semibold transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
                style={{ left: 42, top: 197, width: 524, height: 61, background: T.yellow, boxShadow: SH.cta, color: T.ink }}
              >
                <Play className="size-[22px]" fill={T.ink} strokeWidth={0} aria-hidden />
                <span className="max-w-[420px] truncate">Începe: {p.name}</span>
              </Link>
            ) : (
              <span className="absolute flex items-center justify-center rounded-full text-[20px] font-semibold" style={{ left: 42, top: 197, width: 524, height: 61, background: T.well, boxShadow: SH.well, color: T.mute }}>
                Fără cameră, deocamdată
              </span>
            )}
            <p className="absolute w-full text-center text-[16px]" style={{ left: 0, top: 271, color: "#3a3c40" }}>
              {p.dose}.{p.slug ? " Camera îți urmărește mișcarea." : ""}
            </p>
          </div>
          {locked && (
            <div data-ref="camera-lock" className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="grid size-[56px] place-items-center rounded-full" style={{ background: T.dark, boxShadow: SH.dark }}>
                <Lock className="size-[24px] text-white" strokeWidth={2} aria-hidden />
              </span>
              <p className="mt-[14px] text-[22px] font-semibold" style={{ color: T.ink }}>
                Motion tracking e inclus în Pro
              </p>
              <p className="mt-[4px] text-[16px]" style={{ color: "#3a3c40" }}>
                Camera îți urmărește mișcarea și te corectează.
              </p>
              <Link
                href={UPGRADE_PATH}
                data-ref="unlock"
                className="mt-[18px] flex h-[56px] items-center justify-center rounded-full px-[34px] text-[21px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
                style={{ background: T.yellow, boxShadow: SH.cta, color: T.ink }}
              >
                Fă upgrade pentru a debloca
              </Link>
            </div>
          )}
        </div>
        </>
        )}
      </Card>
    </div>
  );
}
