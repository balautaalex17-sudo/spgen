"use client";

// Library charts for the Movra prototypes, recoloured to Lobby (ink, greys, lime = now). Alex: "use 407 412,
// 466 415 and any other components from react libraries ... dont create components from scratch".
//   412 Bklit projection line (MIT, src/components/charts): weeks 1-6 drawn, dotted on to the week-12 goal.
//   415 visx threshold (MIT, @visx/threshold): operated knee against the healthy one, the gap filled.
//   shadcn chart (recharts) bars for pain per day or week.
import { AxisBottom, AxisLeft } from "@visx/axis";
import { curveMonotoneX } from "@visx/curve";
import { GridRows } from "@visx/grid";
import { Group } from "@visx/group";
import { scaleLinear } from "@visx/scale";
import { LinePath } from "@visx/shape";
import { Threshold } from "@visx/threshold";
import type { CSSProperties } from "react";
import { useId } from "react";
import { Bar, BarChart, Cell, XAxis } from "recharts";
import { Grid } from "@/components/charts/grid";
import { Line } from "@/components/charts/line";
import { LineChart } from "@/components/charts/line-chart";
import { LineSeriesTerminalMarker } from "@/components/charts/line-series-terminal-marker";
import { ProjectionLine } from "@/components/charts/projection-line";
import { buildProjectionPath } from "@/components/charts/projection-utils";
import { XAxis as BkXAxis } from "@/components/charts/x-axis";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { C } from "../frame";

/** Bklit's colour variables, set on each chart's wrapper so the shared theme stays untouched. */
const BK_VARS = {
  "--chart-1": C.ink,
  "--chart-2": "#8f9391",
  "--chart-3": "#8f9391",
  "--chart-4": "#8f9391",
  "--chart-5": C.ink,
  "--chart-background": "transparent",
  "--chart-foreground": C.ink,
  "--chart-foreground-muted": C.mute,
  "--chart-line-primary": C.ink,
  "--chart-line-secondary": "#8f9391",
  "--chart-crosshair": C.ink,
  "--chart-grid": "#dcdcd5",
  "--chart-label": C.mute,
  "--chart-marker-background": "#fff",
  "--chart-marker-border": "#dcdcd5",
  "--chart-marker-foreground": C.ink,
  "--chart-indicator-color": C.ink,
  "--chart-indicator-secondary-color": "#dcdcd5",
} as CSSProperties;

/** Week n of the plan as a date (sample: surgery week starts 26 Oct 2026). */
export const weekDate = (n: number) => new Date(2026, 9, 26 + (n - 1) * 7);

/**
 * 412: a weekly series drawn for weeks 1-6, then Bklit's projection line on to `goal` at week 12.
 * `unit` follows every number (° or %).
 */
export function ProjectionChart({ values, goal, unit, width, height, label, compact = false }: { values: number[]; goal: number; unit: string; width: number; height: number; label: string; compact?: boolean }) {
  const data = values.map((v, i) => ({ date: weekDate(i + 1), value: v }));
  const path = buildProjectionPath({ sourceData: data, seriesKey: "value", mode: "target", pathDensity: "endpoints", horizonPoints: 12 - values.length, endValue: goal });
  // y from a round number under the first week to a little over the goal, so the climb reads.
  const lo = Math.floor((Math.min(...values) - 8) / 10) * 10;
  const hi = goal + (goal - lo) * 0.12;
  return (
    <div data-ref="projection-chart" role="img" aria-label={label} style={{ width, height, ...BK_VARS }}>
      <LineChart
        data={data}
        aspectRatio=""
        xDomain={[weekDate(1), weekDate(12)]}
        yDomainOverrides={{ left: [lo, hi] }}
        margin={compact ? { top: 14, right: 40, bottom: 26, left: 6 } : { top: 18, right: 46, bottom: 30, left: 12 }}
        className="size-full"
      >
        <Grid horizontal numTicksRows={4} />
        <Line dataKey="value" strokeWidth={2.5} stroke={C.ink} />
        <LineSeriesTerminalMarker dataKey="value" fill={C.lime} stroke={C.ink} radius={6} strokeWidth={2} />
        <ProjectionLine data={path} stroke="#8f9391" strokeDasharray="2,6" strokeWidth={2.5} curveKind="bezier" target={goal} showGuides showEndMarker showEndLabel endMarkerFill="#fff" formatEndLabel={(v) => `${Math.round(v)}${unit}`} />
        <BkXAxis labels={values.map((_, i) => `S${i + 1}`)} hoverEffect="none" numTicks={compact ? 3 : 6} formatTailDate={(d) => `S${Math.round((d.getTime() - weekDate(1).getTime()) / 6048e5) + 1}`} />
      </LineChart>
    </div>
  );
}

const gapAxis = { stroke: "#dcdcd5", tickStroke: "transparent" };
const gapTick = { fill: C.mute, fontSize: 13, fontFamily: "inherit" };

/**
 * 415: operated knee (ink) against the healthy knee (grey, dashed); visx Threshold fills the gap between
 * them. `week` draws a marker with both values on that week.
 */
export function KneeGapChart({ operated, healthy, week, width, height }: { operated: number[]; healthy: number; week: number; width: number; height: number }) {
  const id = useId().replace(/:/g, "");
  const m = { top: 20, right: 150, bottom: 34, left: 44 };
  const xMax = width - m.left - m.right;
  const yMax = height - m.top - m.bottom;
  const data = operated.map((v, i) => ({ w: i + 1, op: v, ok: healthy }));
  const x = scaleLinear<number>({ domain: [1, operated.length], range: [0, xMax] });
  const y = scaleLinear<number>({ domain: [80, 145], range: [yMax, 0], nice: true });
  const cur = data[week - 1];
  return (
    <svg data-ref="gap-chart" width={width} height={height} role="img" aria-label={`Genunchiul operat se îndoaie ${cur.op} de grade, cel sănătos ${healthy}; diferența e ${healthy - cur.op} de grade în săptămâna ${week}`}>
      <Group left={m.left} top={m.top}>
        <GridRows scale={y} width={xMax} numTicks={4} stroke="#dcdcd5" />
        <AxisLeft scale={y} numTicks={4} tickFormat={(v) => `${v}°`} hideAxisLine hideTicks tickLabelProps={() => ({ ...gapTick, textAnchor: "end", dx: -6, dy: 4 })} />
        <AxisBottom top={yMax} scale={x} numTicks={operated.length} tickFormat={(v) => `S${v}`} {...gapAxis} tickLabelProps={() => ({ ...gapTick, textAnchor: "middle" })} />
        <Threshold<(typeof data)[number]>
          id={`gap-${id}`}
          data={data}
          x={(d) => x(d.w)}
          y0={(d) => y(d.op)}
          y1={(d) => y(d.ok)}
          clipAboveTo={0}
          clipBelowTo={yMax}
          curve={curveMonotoneX}
          belowAreaProps={{ fill: C.ink, fillOpacity: 0.08 }}
          aboveAreaProps={{ fill: C.ink, fillOpacity: 0.08 }}
        />
        <LinePath data={data} x={(d) => x(d.w)} y={(d) => y(d.ok)} stroke="#8f9391" strokeWidth={2} strokeDasharray="4,5" />
        <LinePath data={data} x={(d) => x(d.w)} y={(d) => y(d.op)} stroke={C.ink} strokeWidth={2.5} curve={curveMonotoneX} />
        <g style={{ transform: `translateX(${x(week)}px)`, transition: "transform 350ms cubic-bezier(0.23, 1, 0.32, 1)" }}>
          <line y1={y(healthy)} y2={y(cur.op)} stroke={C.ink} strokeWidth={1.5} />
          <circle cy={y(healthy)} r={5} fill="#fff" stroke="#8f9391" strokeWidth={2} />
          <circle cy={y(cur.op)} r={7} fill={C.lime} stroke={C.ink} strokeWidth={2} style={{ transition: "cy 350ms" }} />
          <text x={12} y={(y(healthy) + y(cur.op)) / 2 + 5} fontSize={15} fontWeight={600} fill={C.ink}>
            {healthy - cur.op}° diferență
          </text>
        </g>
        <text x={xMax + 14} y={y(healthy) + 5} fontSize={13} fill={C.mute}>
          sănătos, {healthy}°
        </text>
        <text x={xMax + 14} y={y(operated[operated.length - 1]) + 5} fontSize={13} fontWeight={600} fill={C.ink}>
          operat, {operated[operated.length - 1]}°
        </text>
      </Group>
    </svg>
  );
}

const barsConfig = { v: { label: "Durere", color: C.dark } } satisfies ChartConfig;

/** shadcn chart: pain out of 10 per day or week; `now` is lime, later ones are empty. */
export function PainBars({ items, now = items.length - 1, width, height, label }: { items: { d: string; v: number }[]; now?: number; width: number; height: number; label: string }) {
  const data = items.map((it, i) => ({ ...it, v: i > now ? 0.4 : it.v }));
  return (
    <div role="img" aria-label={`${label}: ${items.map((d) => `${d.d} ${d.v}`).join(", ")} din 10`}>
      <ChartContainer config={barsConfig} className="aspect-auto" style={{ width, height }} initialDimension={{ width, height }}>
        <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }} barCategoryGap="28%">
          <XAxis dataKey="d" tickLine={false} axisLine={false} tick={{ fill: C.mute, fontSize: 13 }} interval={0} />
          <Bar dataKey="v" radius={999} isAnimationActive={false}>
            {data.map((d, i) => (
              <Cell key={d.d} fill={i === now ? C.lime : i > now ? "#e4e4de" : C.dark} stroke={i === now ? C.ink : undefined} strokeWidth={i === now ? 2 : 0} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </div>
  );
}
