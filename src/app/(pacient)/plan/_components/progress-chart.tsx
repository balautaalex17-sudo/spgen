"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { SectionTitle } from "@/components/shell/bits";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { chartTakeaway, type RepStats } from "./numbers";

const config = {
  ok: { label: "Corecte", color: "var(--ink)" },
  bad: { label: "Cu greșeli", color: "var(--brand)" },
} satisfies ChartConfig;

function Legend() {
  return (
    <div className="flex items-center gap-3 text-[12px] font-semibold text-ink-2">
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-ink" aria-hidden />
        Corecte
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-brand" aria-hidden />
        Cu greșeli
      </span>
    </div>
  );
}

/** Reps per day over the last 14 days: good ones in ink, the ones with a mistake in the accent. */
export function ProgressChart({ s }: { s: RepStats }) {
  return (
    <section aria-labelledby="progres-titlu" className="flex h-full flex-col rounded-3xl border border-hair bg-white p-5 sm:p-6">
      <SectionTitle count="14 zile" action={<Legend />}>
        <span id="progres-titlu">Progresul</span>
      </SectionTitle>
      <p className="mt-1.5 text-[13.5px] leading-snug text-pretty text-ink">{chartTakeaway(s)}</p>
      <ChartContainer config={config} className="mt-4 aspect-auto min-h-[210px] w-full flex-1" initialDimension={{ width: 640, height: 210 }}>
        <BarChart data={s.days} margin={{ top: 4, right: 0, bottom: 0, left: -18 }} barCategoryGap="22%" accessibilityLayer>
          <CartesianGrid vertical={false} stroke="var(--hair)" strokeDasharray="0" />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            interval={0}
            tickFormatter={(v: string) => v.split(" ")[0]}
            tick={{ fill: "var(--ink-2)", fontSize: 11.5 }}
          />
          <YAxis tickLine={false} axisLine={false} width={44} tickCount={4} tick={{ fill: "var(--ink-2)", fontSize: 11.5 }} />
          <ChartTooltip cursor={{ fill: "var(--sunken)", radius: 8 }} content={<ChartTooltipContent className="rounded-xl" />} />
          <Bar dataKey="ok" stackId="r" fill="var(--color-ok)" maxBarSize={20} />
          <Bar dataKey="bad" stackId="r" fill="var(--color-bad)" radius={[5, 5, 0, 0]} maxBarSize={20} />
        </BarChart>
      </ChartContainer>
      <p className="mt-2 text-[12px] text-ink-2">Zilele fără bară sunt zile de pauză.</p>
    </section>
  );
}
