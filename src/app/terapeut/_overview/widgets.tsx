"use client";

// Library components on the patient app (Alex's picks from board 201-235, 2026-12-05):
// shadcn charts (207 area, 210 radial), Tremor Tracker ported (221). The Kibo day strip (214) was removed at his ask.
import { addDays } from "date-fns";
import { Area, AreaChart, PolarAngleAxis, RadialBar, RadialBarChart, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { C } from "./frame";

/** The sample history's first day; `days[i]` is this date plus i. */
const FIRST_DAY = new Date(2026, 10, 21);
export const dayDate = (i: number) => addDays(FIRST_DAY, i);
// date-fns' ro locale shortens noiembrie to "noi"; use the usual short forms.
const MON = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "nov", "dec"];
export const fmtDay = (d: Date) => `${d.getDate()} ${MON[d.getMonth()]}`;

type Day = { day: string; ok: number; bad: number };

const repsConfig = {
  ok: { label: "Corecte", color: "#0f1414" },
  bad: { label: "Cu greșeli", color: C.lime },
} satisfies ChartConfig;

/** 207: reps per day, correct reps in ink with the ones with mistakes stacked in lime. */
export function RepsArea({ days, width = 153, height = 66 }: { days: Day[]; width?: number; height?: number }) {
  // The tooltip names counts, so the chart draws each day's real counts, not the smoothed trend.
  const data = days.map((d, i) => ({ day: fmtDay(dayDate(i)), ok: d.ok, bad: d.bad }));
  return (
    <ChartContainer config={repsConfig} className="aspect-auto" style={{ width, height }} initialDimension={{ width, height }}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <XAxis dataKey="day" hide />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
        <Area dataKey="ok" type="natural" stackId="r" fill="var(--color-ok)" fillOpacity={1} stroke="none" isAnimationActive={false} />
        <Area dataKey="bad" type="natural" stackId="r" fill="var(--color-bad)" fillOpacity={1} stroke="none" isAnimationActive={false} />
      </AreaChart>
    </ChartContainer>
  );
}

const ringConfig = { v: { label: "Zile", color: "#0f1414" } } satisfies ChartConfig;

/** 210: days the band was used out of the last four weeks, as a radial bar with the count in the middle. */
export function BandRadial({ used, total, size = 128 }: { used: number; total: number; size?: number }) {
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <ChartContainer config={ringConfig} className="aspect-square" style={{ width: size, height: size }} initialDimension={{ width: size, height: size }}>
        <RadialBarChart data={[{ v: used, fill: "var(--color-v)" }]} startAngle={90} endAngle={-270} innerRadius={size * 0.36} outerRadius={size * 0.5}>
          <PolarAngleAxis type="number" domain={[0, total]} tick={false} axisLine={false} />
          <RadialBar dataKey="v" background={{ fill: "#e3e3de" }} cornerRadius={size} isAnimationActive={false} />
        </RadialBarChart>
      </ChartContainer>
      <div className="pointer-events-none absolute inset-0 grid place-content-center text-center leading-none">
        <span className="text-[27px] leading-[28px] font-semibold tnum">{used}</span>
        <span className="mt-0.5 text-[13px]" style={{ color: C.mute }}>
          din {total} zile
        </span>
      </div>
    </div>
  );
}

/** 221 (Tremor Tracker, ported): one bar per rep of the set, dark where the camera saw a mistake. */
export function RepTracker({
  reps,
  words,
  width,
  legend = true,
  barH = 44,
  okFill = "#dcddd8",
  okShadow,
  numbersInside = false,
}: {
  reps: { n: number; ok: boolean }[];
  words: Map<number, string>;
  width: number;
  legend?: boolean;
  /** Bar height; the patient Overview uses 56 so the reps end on the panel's bottom inset. */
  barH?: number;
  /** Fill and shadow of a correct rep (the patient app draws it as a sunken track). */
  okFill?: string;
  okShadow?: string;
  /** Rep numbers inside the bars instead of a row under them (one row less). */
  numbersInside?: boolean;
}) {
  const bad = reps.filter((r) => !r.ok);
  return (
    <div style={{ width }}>
      <div className="flex gap-1.5" style={{ height: barH }}>
        {reps.map((r) => (
          <Tooltip key={r.n}>
            {/* Base UI trigger renders the button itself. */}
            <TooltipTrigger
              aria-label={r.ok ? `Repetarea ${r.n}: corectă` : `Repetarea ${r.n}: ${words.get(r.n)}`}
              className={cn("flex-1 transition-opacity hover:opacity-80", numbersInside ? "rounded-[14px] text-[13px] tnum" : "rounded-[10px]")}
              style={{ background: r.ok ? okFill : C.dark, boxShadow: r.ok ? okShadow : undefined, ...(numbersInside && { color: r.ok ? C.mute : "#fff", fontWeight: r.ok ? 400 : 600 }) }}
            >
              {numbersInside ? r.n : null}
            </TooltipTrigger>
            <TooltipContent>{r.ok ? `Rep. ${r.n}: corectă` : `Rep. ${r.n}: ${words.get(r.n)}`}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      {!legend && !numbersInside && (
        <div className="mt-2.5 flex gap-1.5 text-[13px] tnum" style={{ color: C.mute }} aria-hidden>
          {reps.map((r) => (
            <span key={r.n} className="flex-1 text-center" style={r.ok ? undefined : { color: C.ink, fontWeight: 600 }}>
              {r.n}
            </span>
          ))}
        </div>
      )}
      {legend && <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
        {bad.map((r) => (
          <span key={r.n}>
            <span className="font-semibold tnum">Rep. {r.n}</span> <span style={{ color: C.body }}>{words.get(r.n)}</span>
          </span>
        ))}
      </div>}
    </div>
  );
}
