"use client";

// The patient's progress and health on their Overview (Alex, 2026-12-05: "more of an overview of the patient,
// more cool info about his progress and health"; he picked knee bend over weeks, pain after sessions and
// recovery milestones). All values are sample data and say so on screen: nothing here is measured yet.
import { Area, AreaChart, ReferenceLine, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Bubble, ELEV, LAYER } from "./bubble";
import { C, box } from "./frame";

/** Sample history, one value per week of the plan so far (week 6 of 12). */
export const PROGRESS = {
  week: 6,
  weeks: 12,
  /** Knee bend the camera measured at the deepest rep, in degrees. */
  bend: [95, 102, 108, 111, 115, 118],
  bendGoal: 130,
  /** The patient's own 0-10 rating after the day's exercises, weekly average. */
  pain: [6, 5, 5, 4, 3, 3],
  milestones: [
    { week: 3, text: "mers fără cârje", done: true },
    { week: 8, text: "scări fără sprijin", done: false },
  ],
};

const bendConfig = { v: { label: "Îndoire", color: C.ink } } satisfies ChartConfig;
const painConfig = { v: { label: "Durere", color: C.ink } } satisfies ChartConfig;

type CardBox = { x: number; y: number; w: number; h: number };

/** Small weekly area chart; the last point (this week) is a lime dot. */
function WeekChart({ values, config, domain, unit, goal, width, height }: { values: number[]; config: ChartConfig; domain: [number, number]; unit: string; goal?: number; width: number; height: number }) {
  const data = values.map((v, i) => ({ w: `săpt. ${i + 1}`, v }));
  const last = data.length - 1;
  return (
    <ChartContainer config={config} className="aspect-auto" style={{ width, height }} initialDimension={{ width, height }}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <XAxis dataKey="w" hide />
        <YAxis domain={domain} hide />
        {goal !== undefined && <ReferenceLine y={goal} stroke={C.mute} strokeDasharray="4 4" strokeWidth={1} />}
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" formatter={(v) => `${v}${unit}`} hideIndicator />} />
        <Area
          dataKey="v"
          type="monotone"
          fill="var(--color-v)"
          fillOpacity={0.08}
          stroke="var(--color-v)"
          strokeWidth={2}
          isAnimationActive={false}
          dot={(p: { cx?: number; cy?: number; index?: number }) =>
            p.index === last ? <circle key="now" cx={p.cx} cy={p.cy} r={6} fill={C.lime} stroke={C.ink} strokeWidth={2} /> : <g key={p.index} />
          }
        />
      </AreaChart>
    </ChartContainer>
  );
}

function ProgressCard({ at, title, value, word, takeaway, chart }: { at: CardBox; title: string; value: string; word: string; takeaway: string; chart: React.ReactNode }) {
  const chartW = at.w - 24 - 240;
  return (
    <article className="rounded-[26px]" style={{ ...box(at.x, at.y, at.w, at.h), background: LAYER.inner, boxShadow: ELEV.inner }}>
      <h4 className="absolute text-[17px] leading-[23px] font-semibold" style={{ left: 24, top: 22 }}>
        {title}
      </h4>
      <p className="absolute flex items-baseline gap-2 whitespace-nowrap" style={{ left: 24, top: 62 }}>
        <span className="text-[30px] leading-[33px] font-semibold tnum">{value}</span>
        <span className="text-[13px]" style={{ color: C.mute }}>
          {word}
        </span>
      </p>
      <p className="absolute w-[196px] text-[15px] leading-[21px]" style={{ left: 24, bottom: 22, color: C.body }}>
        {takeaway}
      </p>
      <div className="absolute" style={{ left: 240, top: 22 }}>
        {chart}
        <div className="flex justify-between px-2 text-[13px] tnum" style={{ width: chartW, color: C.mute }}>
          <span>săpt. 1</span>
          <span>săpt. {PROGRESS.week}</span>
        </div>
      </div>
    </article>
  );
}

/** Knee bend and pain, side by side, in the panel (L2 white cards). */
export function ProgressRow({ x, y, w, h, gap }: { x: number; y: number; w: number; h: number; gap: number }) {
  const cw = (w - gap) / 2;
  const chartW = cw - 24 - 240;
  const chartH = h - 22 - 22 - 26;
  const b = PROGRESS.bend;
  const p = PROGRESS.pain;
  return (
    <>
      <ProgressCard
        at={{ x, y, w: cw, h }}
        title="Cât îndoi genunchiul"
        value={`${b[b.length - 1]}°`}
        word={`acum, ținta e ${PROGRESS.bendGoal}°`}
        takeaway={`Cu ${b[b.length - 1] - b[0]}° mai mult decât în prima săptămână.`}
        chart={<WeekChart values={b} config={bendConfig} domain={[85, 135]} unit="°" goal={PROGRESS.bendGoal} width={chartW} height={chartH} />}
      />
      <ProgressCard
        at={{ x: x + cw + gap, y, w: cw, h }}
        title="Durerea după exerciții"
        value={`${p[p.length - 1]} din 10`}
        word="notată de tine"
        takeaway={`Jumătate față de prima săptămână (${p[0]} din 10).`}
        chart={<WeekChart values={p} config={painConfig} domain={[0, 10]} unit=" din 10" width={chartW} height={chartH} />}
      />
    </>
  );
}

/** Left column card: the 12-week plan as a strip (done dark, this week lime) and the last and next milestone. */
export function RecoveryCard({ at }: { at: [number, number, number, number] }) {
  const [, , w] = at;
  const inner = w - 44;
  return (
    <Bubble data-ref="recovery-card" aria-label="Recuperare" at={at}>
      <div className="absolute flex items-baseline justify-between" style={{ left: 22, top: 20, width: inner }}>
        <span className="text-[17px] font-semibold">Recuperare</span>
        <span className="text-[13px]" style={{ color: C.mute }}>
          date demonstrative
        </span>
      </div>
      <div className="absolute flex gap-1" style={{ left: 22, top: 62, width: inner }} aria-label={`Săptămâna ${PROGRESS.week} din ${PROGRESS.weeks}`} role="img">
        {Array.from({ length: PROGRESS.weeks }, (_, i) => {
          const n = i + 1;
          const bg = n < PROGRESS.week ? C.dark : n === PROGRESS.week ? C.lime : LAYER.sunken;
          return <span key={n} className="h-2 flex-1 rounded-full" style={{ background: bg, boxShadow: n > PROGRESS.week ? ELEV.sunken : undefined }} />;
        })}
      </div>
      <div className="absolute flex justify-between text-[13px] tnum" style={{ left: 22, top: 78, width: inner, color: C.mute }}>
        <span>săpt. 1</span>
        <span>
          acum săpt. {PROGRESS.week} din {PROGRESS.weeks}
        </span>
      </div>
      <ul className="absolute flex flex-col gap-3" style={{ left: 22, top: 124, width: inner }}>
        {PROGRESS.milestones.map((ms) => (
          <li key={ms.text} className="flex items-baseline justify-between gap-3 text-[15px] leading-[21px]">
            <span className={ms.done ? undefined : "font-semibold"} style={ms.done ? { color: C.body } : undefined}>
              {ms.done ? "Făcut: " : "Urmează: "}
              {ms.text}
            </span>
            <span className="shrink-0 text-[13px] tnum" style={{ color: C.mute }}>
              săpt. {ms.week}
            </span>
          </li>
        ))}
      </ul>
    </Bubble>
  );
}
