"use client";

import { SampleBadge } from "@/components/shell/bits";
import { usePatient } from "@/lib/store";
import { Hero } from "./hero";
import { LiveCalendar } from "./live-calendar";
import { leadLine, patientCase, repStats } from "./numbers";
import { PatientCard } from "./patient-card";
import { ProgressChart } from "./progress-chart";
import { SentList } from "./sent-list";
import { StatsRow } from "./stats-row";
import { SubscriptionCard } from "./subscription-card";

const stats = repStats();

/** "Abonamentul și progresul": KINETIC's structure (hero, three numbers, chart beside the patient card) plus the plan. */
export function PlanScreen() {
  const s = usePatient();
  const c = patientCase(s);
  return (
    <div className="pt-3 sm:pt-6">
      <header className="mb-4 sm:mb-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink sm:text-[32px]">Abonamentul și progresul</h1>
          <SampleBadge />
        </div>
        <p className="mt-1 max-w-3xl text-[14px] leading-snug text-pretty text-ink-2">{leadLine(stats)}</p>
      </header>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <div className="lg:col-span-3">
          <Hero name={s.name} c={c} />
        </div>
        <div className="lg:col-span-3">
          <StatsRow s={stats} />
        </div>
        <div className="lg:col-span-2">
          <ProgressChart s={stats} />
        </div>
        <PatientCard c={c} />
        <SubscriptionCard />
        <div className="lg:col-span-2">
          <LiveCalendar />
        </div>
        <div className="lg:col-span-3">
          <SentList />
        </div>
      </div>
    </div>
  );
}
