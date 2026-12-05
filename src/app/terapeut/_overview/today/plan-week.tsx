"use client";

// The patient Plan tab as Alex's picture (2026-12-05, docs/refs/plan.webp): the week
// as a calendar (one row per kind of exercise, today's column in yellow), the whole 12-week road on the left,
// the next session and this week's counts on the right. The picture is 1536 x 864, the same scale as the stage
// at 900/864, but narrower: the side columns keep its sizes and the calendar takes the extra width.
// Everything here is sample data (labelled in the subtitle).
import NumberFlow from "@number-flow/react";
import { Bed, Check, Info, Play, Scale } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { AppLink, box } from "../frame";
import type { buildOverview } from "../model";
import { PROGRESS } from "../progress";
import { SH, T } from "./tokens";
import { BAR_H } from "./top-bar";
import { AREA, ZOOM } from "./today";

type Model = ReturnType<typeof buildOverview>;

/** Light grey of the calendar's cells, sampled from the picture. */
const CELL = "#f7f7f9";
const BAND = "#fef8d3";
/** Secondary text on this screen: the picture's is a step darker than T.mute. */
const MUTE = "#45474b";
const Dot = () => <span className="mx-[4px]">·</span>;
/** The picture's accent is a warmer, fuller yellow than the Overview's; used only on this screen. */
export const Y = "#ffe904";
/** Cool card shadow measured from the picture (blue-grey base). */
const CARD_SH = "0 1px 3px rgb(30 40 50 / 0.03), 0 4px 10px -3px rgb(30 40 50 / 0.05), 0 10px 20px -10px rgb(30 40 50 / 0.09)";
/** Icon disc: white with a hairline ring, as in the picture. */
const DISC = { background: "#fff", boxShadow: "inset 0 0 0 1px #e7e7e7" };

/** A runner, for the Mobilitate row (lucide has none). */
export function Runner({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="15.5" cy="4" r="2" fill="currentColor" stroke="none" />
      <path d="M7 9.5l3.5-2.5h4l-2 5 3.5 3-1 5" />
      <path d="M12.5 12l-3 3.5H5" />
      <path d="M14.5 7l2.5 3.5h3.5" />
    </svg>
  );
}
/** A dumbbell lying flat, like the picture's (lucide's is tilted). */
export function Bell({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 12h8" />
      <rect x="5" y="7" width="3" height="10" rx="1" />
      <rect x="16" y="7" width="3" height="10" rx="1" />
      <path d="M2.5 10v4M21.5 10v4" />
    </svg>
  );
}
/** Small marks for the week list, drawn like the picture's (stairs, band, dashed square, roller). */
export function Mark({ kind }: { kind: "stairs" | "band" | "dash" | "roll" }) {
  const p = { viewBox: "0 0 24 24", width: 22, height: 22, fill: "none", stroke: "currentColor", strokeWidth: 2.1, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (kind === "stairs") return <svg {...p}><path d="M4 20h4v-5h4v-5h4V5h4" /></svg>;
  if (kind === "band") return <svg {...p}><ellipse cx="12" cy="12" rx="9" ry="5.5" /></svg>;
  if (kind === "dash") return <svg {...p}><rect x="4" y="4" width="16" height="16" rx="2.5" strokeDasharray="3 3" /></svg>;
  return <svg {...p}><path d="M20 12a8 8 0 1 1-2.34-5.66" /><path d="M20 4v4h-4" /></svg>;
}

export type Kind = "forta" | "echilibru" | "mobilitate";
export type State = "done" | "planned" | "next";
export const ROWS: { kind: Kind; name: string; sub: string; minutes: number; icon: React.ReactNode; top: number; h: number }[] = [
  { kind: "forta", name: "Forță", sub: "3 exerciții", minutes: 15, icon: <Bell />, top: 131, h: 128 },
  { kind: "echilibru", name: "Echilibru", sub: "2 exerciții", minutes: 5, icon: <Scale className="size-[23px]" strokeWidth={2.25} color="#000" aria-hidden />, top: 290, h: 128 },
  { kind: "mobilitate", name: "Mobilitate", sub: "pași cu bandă", minutes: 8, icon: <Runner />, top: 449, h: 118 },
];
export const DAYS = [
  { d: "Lu", n: 30, date: "luni, 30 noiembrie" },
  { d: "Ma", n: 1, date: "marți, 1 decembrie" },
  { d: "Mi", n: 2, date: "miercuri, 2 decembrie" },
  { d: "Jo", n: 3, date: "joi, 3 decembrie" },
  { d: "Vi", n: 4, date: "vineri, 4 decembrie" },
  { d: "Sâ", n: 5, date: "azi" },
  { d: "Du", n: 6, date: "duminică, 6 decembrie" },
];
export const TODAY = 5;
export const REST = 2;
/** Sessions per row and day (sample). Wednesday is the rest day. */
export const WEEK: Record<Kind, (State | null)[]> = {
  forta: ["done", null, null, "done", null, "next", null],
  echilibru: ["done", "done", null, "done", "done", "planned", "planned"],
  mobilitate: [null, "done", null, "done", null, null, "planned"],
};
/** First exercise of each kind, for the camera link. */
export const FIRST: Record<Kind, string> = { forta: "genuflexiune-pe-un-picior", echilibru: "echilibru-pe-un-picior", mobilitate: "pasi-laterali-cu-banda" };

export const THIS_WEEK: { name: string; done: number; of: number; mark: React.ReactNode; need?: string }[] = [
  { name: "Genuflexiune pe un picior", done: 2, of: 4, mark: <Bell /> },
  { name: "Echilibru pe un picior", done: 4, of: 6, mark: <Scale className="size-[23px]" strokeWidth={2.25} color="#000" aria-hidden /> },
  { name: "Pod fesier", done: 2, of: 4, mark: <Mark kind="stairs" /> },
  { name: "Extensie cu bandă", done: 2, of: 4, mark: <Mark kind="band" /> },
  { name: "Pași laterali cu bandă", done: 2, of: 2, mark: <Mark kind="dash" /> },
  { name: "Rulare pe coapsă", done: 0, of: 0, mark: <Mark kind="roll" />, need: "Îți trebuie rolă" },
];

/** Share of planned days done, per week of the plan so far (sample; week 6 is still running). */
export const DAYS_DONE = [57, 66, 62, 72, 69, 86];

/** Calendar geometry inside its card (stage px). */
const CAL = { x: 392, y: 239, w: 1130, h: 626 };
/** The right column, moved out to keep 44 at the page edge and 48 between columns at the Overview's size. */
const RX = 1570;
const LABEL_W = 148;
const COL = (CAL.w - LABEL_W - 19) / 7;
const colX = (i: number) => LABEL_W + i * COL;

function Card({ at, children, label, refName, className }: { at: [number, number, number, number]; children: React.ReactNode; label?: string; refName: string; className?: string }) {
  return (
    <section data-ref={refName} aria-label={label} className={className} style={{ ...box(...at), background: T.card, borderRadius: 28, boxShadow: CARD_SH }}>
      {children}
    </section>
  );
}

/** Smooth path through points (Catmull-Rom to cubic Bezier). */
function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export function PlanWeek({ m }: { m: Model }) {
  const [sel, setSel] = useState<{ kind: Kind; day: number }>({ kind: "forta", day: TODAY });
  const row = ROWS.find((r) => r.kind === sel.kind)!;
  const state = WEEK[sel.kind][sel.day];
  const isNext = state === "next";
  const todayKinds = ROWS.filter((r) => WEEK[r.kind][TODAY]);
  const doneCount = THIS_WEEK.reduce((a, r) => a + r.done, 0);
  const ofCount = THIS_WEEK.reduce((a, r) => a + r.of, 0);
  const week = m.patient.week ?? PROGRESS.week;

  // Next-card text for the picked cell.
  const head = isNext ? "Următorul, azi la 18:00" : state === "done" ? `Făcut ${DAYS[sel.day].date}` : sel.day === TODAY ? "Azi, după forță" : `Planificat ${DAYS[sel.day].date}`;
  // Today's session runs every kind planned today, one after another.
  const title = isNext ? todayKinds.map((r, i) => (i ? r.name.toLowerCase() : r.name)).join(" și ") : row.name;
  const detail = isNext ? (<>4 exerciții<Dot />20 de minute</>) : (<>{row.sub}<Dot />{row.minutes} min</>);

  // Recovery ring: half the plan done.
  const R = 79;
  const circ = 2 * Math.PI * R;
  // 12 week bars, height grows with the plan.
  const bars = [17, 23, 29, 35, 40, 46, 50, 54, 58, 61, 64, 67];

  // Days-done area chart, 25..273 x 115..177 in the card.
  const cw = 248;
  const ch = 62;
  const pts: [number, number][] = DAYS_DONE.map((v, i) => [25 + (i * cw) / (DAYS_DONE.length - 1), 122 + ch - Math.max(0, Math.min(1, (v - 56) / 34)) * ch]);
  const line = smooth(pts);
  const area = `${line} L${pts[pts.length - 1][0]},${122 + ch} L${pts[0][0]},${122 + ch} Z`;
  const last = pts[pts.length - 1];

  return (
    // Same size and margins as the Overview: the picture's layout (stage px, drawn for the old 87 px bar) scaled by
    // ZOOM under the 68 px bar and moved up 55 so its heading sits where the Overview's cards start.
    <div data-ref="plan-area" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      {/* The Overview's line grid, fading out from the calendar. */}
      <div
        aria-hidden
        data-ref="bg-grid"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          maskImage: "radial-gradient(ellipse 1100px 640px at 957px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 1100px 640px at 957px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />
      <div className="absolute inset-0" style={{ transform: "translateY(-55px)" }}>
      {/* ---- Heading ---- */}
      {/* Same title as the Overview's and Marketplace's: 41/45 semibold, subtitle 17 at 12 under. 44 down the area (99 - 55),
          level with the Marketplace title (Alex: "title higher", then "putin mai jos"). */}
      <div data-ref="plan-lead" className="absolute" style={{ left: 44, top: 99 }}>
        <h1 className="text-[41px] leading-[45px] font-semibold tracking-[-0.025em] whitespace-nowrap" style={{ color: T.ink }}>
          Planul săptămânii
        </h1>
        <p className="mt-[12px] text-[17px] tracking-[0.005em] whitespace-nowrap" style={{ color: MUTE }}>
          Săptămâna {week} din {PROGRESS.weeks}<Dot />30 noiembrie – 6 decembrie<Dot />de la {THERAPIST.name}<Dot />date demonstrative
        </p>
      </div>

      {/* ---- Left: the road ---- */}
      <Card refName="recovery" label="Recuperarea" at={[44, 239, 300, 340]}>
        <h2 className="absolute text-[20px] font-bold" style={{ left: 25, top: 18, color: T.ink }}>
          Recuperarea
        </h2>
        <span className="absolute" style={{ left: 258, top: 21, color: T.ink }} title="Bara crește cu fiecare săptămână de plan. Galben: săptămâna de acum.">
          <Info className="size-[21px]" strokeWidth={1.6} aria-label="Despre recuperare" />
        </span>
        <svg className="absolute" style={{ left: 150 - 90, top: 151 - 90 }} width={180} height={180} role="img" aria-label={`Săptămâna ${week} din ${PROGRESS.weeks}`}>
          <circle cx={90} cy={90} r={R} fill="none" stroke={T.well} strokeWidth={15} />
          <circle cx={90} cy={90} r={R} fill="none" stroke={Y} strokeWidth={15} strokeLinecap="round" strokeDasharray={`${(circ * week) / PROGRESS.weeks} ${circ}`} transform="rotate(-90 90 90)" />
        </svg>
        <div className="absolute flex flex-col items-center tnum" style={{ left: 90, top: 99, width: 120, color: T.ink }}>
          <span className="text-[54px] leading-[56px] font-bold">
            <NumberFlow value={week} />
          </span>
          <span className="mt-[2px] text-center text-[16px] leading-[20px]" style={{ color: T.mute }}>
            din {PROGRESS.weeks}
            <br />
            săptămâni
          </span>
        </div>
        <div className="absolute flex items-end justify-between" style={{ left: 28, top: 245, width: 257, height: 69 }} aria-hidden>
          {bars.map((h, i) => {
            const n = i + 1;
            const now = n === week;
            return <span key={i} className="block w-[15px] rounded-full" style={{ height: h, background: n < week ? T.dark : now ? Y : T.well, boxShadow: n > week ? SH.well : undefined }} />;
          })}
        </div>
      </Card>

      <Card refName="days-done" label="Zile făcute" at={[44, 603, 300, 262]}>
        <h2 className="absolute text-[20px] font-bold" style={{ left: 25, top: 16, color: T.ink }}>
          Zile făcute
        </h2>
        <div className="absolute flex items-baseline gap-[10px] whitespace-nowrap" style={{ left: 24, top: 56, color: T.ink }}>
          <span className="text-[49px] leading-[54px] font-bold tracking-[-0.02em] tnum">
            <NumberFlow value={Math.round(m.patient.adherence * 100)} />%
          </span>
          <span className="text-[18px]" style={{ color: "#3d4246" }}>
            din zilele planificate
          </span>
        </div>
        <svg className="absolute" style={{ left: 0, top: 0 }} width={300} height={200} role="img" aria-label={`Zile făcute pe săptămâni: ${DAYS_DONE.map((v, i) => `S${i + 1} ${v}%`).join(", ")}`}>
          <defs>
            <linearGradient id="dd-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f9ed74" stopOpacity={0.95} />
              <stop offset="1" stopColor="#fff38a" stopOpacity={0.12} />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#dd-fill)" />
          <path d={line} fill="none" stroke="#f4e82d" strokeWidth={3} strokeLinecap="round" />
          <circle cx={last[0]} cy={last[1]} r={5} fill="#fff" stroke="#f4e82d" strokeWidth={2.5} />
        </svg>
        {DAYS_DONE.map((_, i) => {
          const now = i + 1 === week;
          const cx = [35, 81, 127, 173, 219, 266][i];
          return (
            <div key={i} className="absolute flex flex-col items-center" style={{ left: cx - 20, top: 195, width: 40 }}>
              <span className="grid size-[25px] place-items-center rounded-full" style={{ background: now ? Y : T.dark }}>
                {!now && <Check className="size-[15px]" strokeWidth={2.6} color="#fff" aria-hidden />}
              </span>
              <span className={now ? "mt-[5px] text-[15px] font-semibold" : "mt-[5px] text-[15px]"} style={{ color: T.ink }}>
                S{i + 1}
              </span>
            </div>
          );
        })}
      </Card>

      {/* ---- Centre: the week ---- */}
      <section data-ref="calendar" aria-label="Calendarul săptămânii" style={{ ...box(CAL.x, CAL.y, CAL.w, CAL.h), background: T.card, borderRadius: 28, boxShadow: CARD_SH }}>
        {/* Today's column */}
        <div aria-hidden className="absolute rounded-[18px]" style={{ left: colX(TODAY) + 1, top: 22, width: COL - 2, height: 559, background: BAND }} />
        {DAYS.map((d, i) => {
          const now = i === TODAY;
          return (
            <div key={d.d} className="absolute flex flex-col items-center" style={{ left: colX(i), top: 33, width: COL }}>
              <span className={now ? "text-[17px] font-semibold" : "text-[17px]"} style={{ color: now ? T.ink : T.mute }}>
                {d.d}
              </span>
              <span className="mt-[9px] grid size-[36px] place-items-center rounded-full text-[20px] font-semibold tnum" style={now ? { background: T.dark, color: "#fff", boxShadow: SH.dark } : { color: T.ink }}>
                {d.n}
              </span>
            </div>
          );
        })}

        {ROWS.map((r) => (
          <div key={r.kind}>
            <div className="absolute" style={{ left: 23, top: r.top + 14, color: T.ink }}>
              <span className="grid size-[40px] place-items-center rounded-full" style={DISC}>
                {r.icon}
              </span>
              <div className="mt-[16px] text-[20px] leading-[24px] font-bold">{r.name}</div>
              <div className="text-[16px]" style={{ color: MUTE }}>
                {r.sub}
              </div>
            </div>
            {DAYS.map((d, i) => {
              const st = WEEK[r.kind][i];
              const at = box(colX(i) + 4, r.top, COL - 8, r.h);
              const on = sel.kind === r.kind && sel.day === i;
              if (i === REST && r.kind === "forta")
                return (
                  <div key={i} data-ref="rest" className="absolute flex flex-col items-center rounded-[16px] pt-[22px]" style={{ ...at, background: T.card, boxShadow: `inset 0 0 0 1px ${T.hair}, ${SH.control}` }}>
                    <span className="text-[16px]" style={{ color: T.mute }}>
                      Pauză
                    </span>
                    <Bed className="mt-[10px] size-[24px]" strokeWidth={1.5} color={T.mute} aria-hidden />
                  </div>
                );
              if (!st) return i === TODAY ? null : <div key={i} aria-hidden className="absolute rounded-[16px]" style={{ ...at, background: CELL }} />;
              const next = st === "next";
              return (
                <button
                  key={i}
                  type="button"
                  data-ref={`cell-${r.kind}-${i}`}
                  aria-pressed={on}
                  aria-label={`${r.name}, ${d.date}, ${r.minutes} minute, ${st === "done" ? "făcut" : next ? "următorul" : "planificat"}`}
                  onClick={() => setSel({ kind: r.kind, day: i })}
                  className="absolute rounded-[16px] text-left transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
                  style={{
                    ...at,
                    background: next ? T.dark : i === TODAY ? "rgb(255 255 255 / 0.55)" : CELL,
                    color: next ? "#fff" : i === TODAY ? "#4f4f51" : T.ink,
                    boxShadow: next ? "0 2px 4px rgb(20 24 28 / 0.08)" : on ? `inset 0 0 0 2px ${T.ink}` : undefined,
                  }}
                >
                  <span className="absolute text-[16px] font-semibold" style={{ left: 12, top: 13 }}>
                    {r.name}
                  </span>
                  <span className="absolute text-[16px]" style={{ left: 12, top: 38, color: next ? "#eceded" : MUTE }}>
                    {r.minutes} min
                  </span>
                  {st === "done" && <Check className="absolute size-[20px]" style={{ left: 14, bottom: 14 }} strokeWidth={2.2} aria-hidden />}
                  {next && (
                    <span className="absolute grid size-[32px] place-items-center rounded-full" style={{ left: "50%", bottom: 18, transform: "translateX(-50%)", background: Y }}>
                      <Play className="ml-[2px] size-[14px]" fill={T.ink} strokeWidth={0} color={T.ink} aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </section>

      {/* ---- Right: next, this week, Irina ---- */}
      <Card refName="next" label="Următoarea sesiune" at={[RX, 131, 429, 210]}>
        <p className="absolute text-[15px]" style={{ left: 29, top: 16, color: T.mute }}>
          {head}
        </p>
        <h2 className="absolute text-[31px] leading-[38px] font-bold tracking-[-0.015em] whitespace-nowrap" style={{ left: 28, top: 39, color: T.ink }}>
          {title}
        </h2>
        <p className="absolute flex items-center gap-[12px] text-[17px]" style={{ left: 28, top: 82, color: T.mute }}>
          <span className="grid size-[32px] place-items-center rounded-full" style={{ ...DISC, color: T.ink }}>
            {isNext ? <Bell size={17} /> : row.icon}
          </span>
          <span>{detail}</span>
        </p>
        <Link
          href={`/exercitiu/${FIRST[sel.kind]}/camera`}
          data-ref="start"
          className="absolute flex items-center justify-center gap-[16px] rounded-full text-[24px] font-semibold transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
          style={{ left: 25, top: 127, width: 378, height: 61, background: Y, color: T.ink }}
        >
          <Play className="size-[19px]" fill={T.ink} strokeWidth={0} aria-hidden />
          {state === "done" ? "Repetă" : "Începe"}
        </Link>
      </Card>

      <Card refName="this-week" label="Săptămâna asta" at={[RX, 365, 429, 305]}>
        <h2 className="absolute text-[20px] font-bold" style={{ left: 29, top: 14, color: T.ink }}>
          Săptămâna asta
        </h2>
        <span className="absolute text-[17px] tnum" style={{ right: 22, top: 17, color: T.mute }}>
          {doneCount} din {ofCount} făcute
        </span>
        {THIS_WEEK.map((r, i) => {
          const cy = [74, 113, 152, 191, 230, 268][i];
          return (
            <div key={r.name} className="absolute flex items-center" style={{ left: 27, top: cy - 12, width: 388, height: 24, color: T.ink }}>
              <span className="grid w-[22px] place-items-center">{r.mark}</span>
              <span className="ml-[22px] text-[15px]">{r.name}</span>
              {r.need ? (
                <AppLink href="#marketplace" className="ml-auto text-[15px] hover:underline" style={{ color: T.mute }}>
                  {r.need}
                </AppLink>
              ) : (
                <>
                  <span className="absolute text-[15px] tnum" style={{ left: 236 }}>
                    {r.done} din {r.of}
                  </span>
                  <span role="img" aria-label={`${r.done} din ${r.of}`} className="absolute h-[6px] rounded-full" style={{ left: 293, width: 94, background: T.track, boxShadow: SH.well }}>
                    <span className="block h-full rounded-full" style={{ width: `${(r.done / r.of) * 100}%`, background: T.dark }} />
                  </span>
                </>
              )}
            </div>
          );
        })}
      </Card>

      <Card refName="note" label="Nota kinetoterapeutei" at={[RX, 694, 429, 171]}>
        <span className="absolute grid size-[46px] place-items-center rounded-full text-[17px] font-bold" style={{ left: 24, top: 24, background: "#fef4b3", color: T.ink }}>
          {THERAPIST.initials}
        </span>
        <span className="absolute text-[19px] font-bold" style={{ left: 89, top: 24, color: T.ink }}>
          {THERAPIST.name}
        </span>
        <span className="absolute text-[16px]" style={{ left: 89, top: 48, color: T.mute }}>
          Kinetoterapeută ta
        </span>
        <span aria-hidden className="absolute text-[40px] leading-[40px] font-bold" style={{ left: 25, top: 96, color: "#f6e64a" }}>“</span>
        <p className="absolute text-[15.5px] leading-[24px]" style={{ left: 60, top: 97, width: 356, color: "#3a3c40" }}>
          Bine la echilibru. Dacă azi doare sub 3, săptămâna viitoare creștem la 3 × 10.
        </p>
      </Card>
      </div>
    </div>
  );
}
