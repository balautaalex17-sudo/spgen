import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { andList, nr, type RepStats } from "./numbers";

function Stat({ label, value, sub, children, className }: { label: string; value: React.ReactNode; sub: string; children?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0 px-5 py-4 sm:px-6", className)}>
      <div className="text-[12.5px] font-semibold text-ink-2">{label}</div>
      <div className="mt-1 text-[28px] leading-none font-bold tracking-[-0.03em] text-ink tnum">{value}</div>
      {children}
      <p className="mt-2 text-[12.5px] leading-snug text-ink-2">{sub}</p>
    </div>
  );
}

/** KINETIC's row of three numbers, each with one plain sentence. */
export function StatsRow({ s }: { s: RepStats }) {
  return (
    <section aria-label="Ultimele două săptămâni" className="rounded-3xl border border-hair bg-white">
      <div className="grid divide-y divide-hair lg:grid-cols-[1fr_1fr_1fr_auto] lg:divide-x lg:divide-y-0">
        <Stat
          label="Repetări corecte săptămâna asta"
          value={`${s.share}%`}
          sub={`${s.lastOk} din ${nr(s.lastTotal, "o repetare", "repetări")} din ultimele 7 zile, față de ${s.prevShare}% în săptămâna dinainte.`}
        />
        <Stat
          label="Zile cu exerciții"
          value={
            <>
              {s.activeDays}
              <span className="ml-1.5 text-[15px] font-semibold tracking-normal text-ink-2">din {s.totalDays}</span>
            </>
          }
          sub={s.skipped.length ? `Ai sărit ${nr(s.skipped.length, "o zi", "zile")}: ${andList(s.skipped)}.` : "N-ai sărit nicio zi."}
        >
          <div className="mt-2.5 flex gap-1" aria-hidden>
            {s.days.map((d) => (
              <span key={d.day} className={cn("h-1.5 flex-1 rounded-full", d.ok + d.bad > 0 ? "bg-ink" : "bg-sunken")} />
            ))}
          </div>
        </Stat>
        <Stat
          label="Repetări cu greșeli pe săptămână"
          value={
            <>
              <span className="text-ink-2">{s.prevBad}</span>
              <span className="mx-1.5 text-[20px] text-ink-2" aria-hidden>
                →
              </span>
              <span className="sr-only"> apoi </span>
              {s.lastBad}
            </>
          }
          sub={
            s.badDrop > 0
              ? `Cu ${s.badDrop} mai puține în ultimele 7 zile${s.lastTotal > s.prevTotal ? `, deși ai făcut mai multe repetări: ${s.lastTotal} față de ${s.prevTotal}` : ""}.`
              : s.badDrop < 0
                ? `Cu ${-s.badDrop} mai multe în ultimele 7 zile. Lucrează mai încet și ascultă indicațiile vocale.`
                : "La fel ca în săptămâna dinainte."
          }
        />
        <div className="flex items-center px-5 py-4 sm:px-6">
          <Link
            href="/program"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-[13.5px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-ink/85 lg:w-auto"
          >
            Exercițiile de azi
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
