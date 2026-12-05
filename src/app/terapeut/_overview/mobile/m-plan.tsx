"use client";

// Plan on a phone: the desktop's week grid (3 kinds x 7 days) turned into a day strip with the picked day's sessions
// under it, then the session card with its start button, the 12-week road, this week's counts and Irina's note.
// Same sample data as today/plan-week.tsx.
import NumberFlow from "@number-flow/react";
import { Bed, Check, Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { AppLink } from "../frame";
import type { buildOverview } from "../model";
import { PROGRESS } from "../progress";
import { Bell, DAYS, DAYS_DONE, FIRST, REST, ROWS, THIS_WEEK, TODAY, WEEK, Y, type Kind } from "../today/plan-week";
import { SH, T } from "../today/tokens";
import { MCard, MHead, MTitle, PRIMARY } from "./ui";

type Model = ReturnType<typeof buildOverview>;
const BAND = "#fef8d3";
const DISC = { background: "#fff", boxShadow: "inset 0 0 0 1px #e7e7e7" };

export function MPlan({ m }: { m: Model }) {
  const [day, setDay] = useState(TODAY);
  const kindsOf = (d: number) => ROWS.filter((r) => WEEK[r.kind][d]);
  const [kind, setKind] = useState<Kind>("forta");
  const dayKinds = kindsOf(day);
  const selKind = dayKinds.some((r) => r.kind === kind) ? kind : (dayKinds[0]?.kind ?? null);
  const row = ROWS.find((r) => r.kind === selKind) ?? null;
  const state = selKind ? WEEK[selKind][day] : null;
  const isNext = state === "next";
  const todayKinds = kindsOf(TODAY);
  const week = m.patient.week ?? PROGRESS.week;
  const doneCount = THIS_WEEK.reduce((a, r) => a + r.done, 0);
  const ofCount = THIS_WEEK.reduce((a, r) => a + r.of, 0);

  const head = !row ? "" : isNext ? "Următorul, azi la 18:00" : state === "done" ? `Făcut ${DAYS[day].date}` : day === TODAY ? "Azi, după forță" : `Planificat ${DAYS[day].date}`;
  const title = !row ? "" : isNext ? todayKinds.map((r, i) => (i ? r.name.toLowerCase() : r.name)).join(" și ") : row.name;

  const R = 34;
  const circ = 2 * Math.PI * R;

  return (
    <div data-ref="m-plan">
      <MTitle first="Planul săptămânii" sub={`Săptămâna ${week} din ${PROGRESS.weeks} · 30 noiembrie – 6 decembrie · de la ${THERAPIST.name} · date demonstrative`} />

      {/* The week as a strip of days; today is dark, the picked day yellow. */}
      <MCard label="Calendarul săptămânii" className="p-3">
        <div role="tablist" aria-label="Ziua" className="grid grid-cols-7 gap-1">
          {DAYS.map((d, i) => {
            const on = i === day;
            const now = i === TODAY;
            const n = kindsOf(i).length;
            const allDone = n > 0 && kindsOf(i).every((r) => WEEK[r.kind][i] === "done");
            return (
              <button
                key={d.d}
                type="button"
                role="tab"
                aria-selected={on}
                aria-label={`${d.date}${i === REST ? ", pauză" : `, ${n} ${n === 1 ? "sesiune" : "sesiuni"}`}`}
                onClick={() => setDay(i)}
                className="flex flex-col items-center rounded-[14px] py-2 transition-colors focus-visible:outline-2 focus-visible:outline-[#15191c]"
                style={{ background: on ? BAND : undefined }}
              >
                <span className={now ? "text-[13px] font-semibold" : "text-[13px]"} style={{ color: now ? T.ink : T.mute }}>
                  {d.d}
                </span>
                <span className="mt-1 grid size-[32px] place-items-center rounded-full text-[16px] font-semibold tnum" style={now ? { background: T.dark, color: "#fff", boxShadow: SH.dark } : { color: T.ink }}>
                  {d.n}
                </span>
                <span className="mt-1.5 flex h-[8px] items-center gap-[3px]" aria-hidden>
                  {i === REST ? (
                    <span className="h-[2px] w-[10px] rounded-full" style={{ background: T.mute }} />
                  ) : allDone ? (
                    <Check className="size-[12px]" strokeWidth={3} color={T.ink} />
                  ) : (
                    Array.from({ length: n }, (_, k) => <span key={k} className="size-[5px] rounded-full" style={{ background: T.ink }} />)
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {/* The picked day's sessions */}
        <div className="mt-3 flex flex-col gap-2">
          {day === REST ? (
            <div className="flex items-center gap-3 rounded-[16px] px-4 py-4" style={{ boxShadow: `inset 0 0 0 1px ${T.hair}` }}>
              <Bed className="size-[22px]" strokeWidth={1.5} color={T.mute} aria-hidden />
              <span className="text-[15px]" style={{ color: T.mute }}>
                Pauză. Odihna face parte din plan.
              </span>
            </div>
          ) : (
            dayKinds.map((r) => {
              const st = WEEK[r.kind][day]!;
              const next = st === "next";
              const on = r.kind === selKind;
              return (
                <button
                  key={r.kind}
                  type="button"
                  aria-pressed={on}
                  data-ref={`m-cell-${r.kind}`}
                  onClick={() => setKind(r.kind)}
                  className="flex min-h-[60px] items-center gap-3 rounded-[16px] px-3 text-left transition-shadow focus-visible:outline-2 focus-visible:outline-[#15191c]"
                  style={{ background: next ? T.dark : "#f7f7f9", color: next ? "#fff" : T.ink, boxShadow: on && !next ? `inset 0 0 0 2px ${T.ink}` : undefined }}
                >
                  <span className="grid size-[36px] shrink-0 place-items-center rounded-full" style={{ ...DISC, color: T.ink }}>
                    {r.icon}
                  </span>
                  <span className="flex-1">
                    <span className="block text-[16px] font-semibold">{r.name}</span>
                    <span className="block text-[13px]" style={{ color: next ? "#eceded" : T.mute }}>
                      {r.sub} · {r.minutes} min
                    </span>
                  </span>
                  {st === "done" ? (
                    <span className="flex items-center gap-1 text-[13px]" style={{ color: T.mute }}>
                      <Check className="size-[16px]" strokeWidth={2.4} color={T.ink} aria-hidden />
                      făcut
                    </span>
                  ) : next ? (
                    <span className="grid size-[30px] place-items-center rounded-full" style={{ background: Y }}>
                      <Play className="ml-[2px] size-[13px]" fill={T.ink} strokeWidth={0} aria-hidden />
                    </span>
                  ) : (
                    <span className="text-[13px]" style={{ color: T.mute }}>
                      planificat
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </MCard>

      {/* The picked session */}
      {row && (
        <MCard label="Sesiunea aleasă" className="mt-4 p-5">
          <p className="text-[13px]" style={{ color: T.mute }}>
            {head}
          </p>
          <h2 className="mt-1 text-[24px] leading-[28px] font-bold tracking-[-0.015em]" style={{ color: T.ink }}>
            {title}
          </h2>
          <p className="mt-2 flex items-center gap-2.5 text-[15px]" style={{ color: T.mute }}>
            <span className="grid size-[28px] place-items-center rounded-full" style={{ ...DISC, color: T.ink }}>
              {isNext ? <Bell size={15} /> : row.icon}
            </span>
            {isNext ? "4 exerciții · 20 de minute" : `${row.sub} · ${row.minutes} min`}
          </p>
          <Link href={`/exercitiu/${FIRST[row.kind]}/camera`} data-ref="m-plan-start" className={`${PRIMARY} mt-4`} style={{ background: Y, color: T.ink, boxShadow: SH.cta }}>
            <Play className="size-[17px]" fill={T.ink} strokeWidth={0} aria-hidden />
            {state === "done" ? "Repetă" : "Începe"}
          </Link>
        </MCard>
      )}

      {/* The road: weeks of the plan and days done, side by side */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <MCard label="Recuperarea" className="flex flex-col items-center p-4">
          <MHead className="self-start">Recuperarea</MHead>
          <div className="relative mt-3 size-[84px]">
            <svg width={84} height={84} role="img" aria-label={`Săptămâna ${week} din ${PROGRESS.weeks}`}>
              <circle cx={42} cy={42} r={R} fill="none" stroke={T.well} strokeWidth={9} />
              <circle cx={42} cy={42} r={R} fill="none" stroke={Y} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${(circ * week) / PROGRESS.weeks} ${circ}`} transform="rotate(-90 42 42)" />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-[28px] font-bold tnum" style={{ color: T.ink }}>
              <NumberFlow value={week} />
            </span>
          </div>
          <p className="mt-2 text-center text-[13px]" style={{ color: T.mute }}>
            din {PROGRESS.weeks} săptămâni
          </p>
        </MCard>
        <MCard label="Zile făcute" className="flex flex-col p-4">
          <MHead>Zile făcute</MHead>
          <span className="mt-3 text-[32px] leading-[36px] font-bold tracking-[-0.02em] tnum" style={{ color: T.ink }}>
            <NumberFlow value={Math.round(m.patient.adherence * 100)} />%
          </span>
          <span className="text-[13px]" style={{ color: T.mute }}>
            din zilele planificate
          </span>
          <div role="img" aria-label={`Zile făcute pe săptămâni: ${DAYS_DONE.map((v, i) => `S${i + 1} ${v}%`).join(", ")}`} className="mt-auto flex items-end justify-between pt-3">
            {DAYS_DONE.map((v, i) => {
              const now = i + 1 === week;
              return (
                <span key={i} className="flex flex-col items-center gap-1">
                  <span className="block w-[10px] rounded-full" style={{ height: 8 + (v - 50) * 0.6, background: now ? Y : T.dark }} />
                  <span className={now ? "text-[11px] font-semibold" : "text-[11px]"} style={{ color: T.ink }}>
                    S{i + 1}
                  </span>
                </span>
              );
            })}
          </div>
        </MCard>
      </div>

      {/* This week */}
      <MCard label="Săptămâna asta" className="mt-4 p-5">
        <MHead right={`${doneCount} din ${ofCount} făcute`}>Săptămâna asta</MHead>
        <ul className="mt-3 flex flex-col">
          {THIS_WEEK.map((r, i) => (
            <li key={r.name} className="flex min-h-[44px] items-center gap-3 text-[15px]" style={{ color: T.ink, borderTop: i ? `1px solid ${T.hair}` : undefined }}>
              <span className="grid w-[22px] shrink-0 place-items-center">{r.mark}</span>
              <span className="min-w-0 flex-1">{r.name}</span>
              {r.need ? (
                <AppLink href="#marketplace" className="text-[13px] underline-offset-2 hover:underline" style={{ color: T.mute }}>
                  {r.need}
                </AppLink>
              ) : (
                <span className="flex items-center gap-2.5">
                  <span className="text-[13px] tnum" style={{ color: T.mute }}>
                    {r.done} din {r.of}
                  </span>
                  <span role="img" aria-label={`${r.done} din ${r.of}`} className="h-[6px] w-[56px] rounded-full" style={{ background: T.track, boxShadow: SH.well }}>
                    <span className="block h-full rounded-full" style={{ width: `${(r.done / r.of) * 100}%`, background: T.dark }} />
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </MCard>

      {/* Irina's note */}
      <MCard label="Nota kinetoterapeutei" className="mt-4 p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-[42px] place-items-center rounded-full text-[15px] font-bold" style={{ background: "#fef4b3", color: T.ink }}>
            {THERAPIST.initials}
          </span>
          <span>
            <span className="block text-[16px] font-bold" style={{ color: T.ink }}>
              {THERAPIST.name}
            </span>
            <span className="block text-[13px]" style={{ color: T.mute }}>
              Kinetoterapeută ta
            </span>
          </span>
        </div>
        <p className="mt-3 text-[15px] leading-[22px]" style={{ color: "#3a3c40" }}>
          <span aria-hidden className="mr-1 text-[22px] leading-none font-bold" style={{ color: "#f6e64a" }}>
            “
          </span>
          Bine la echilibru. Dacă azi doare sub 3, săptămâna viitoare creștem la 3 × 10.
        </p>
      </MCard>
    </div>
  );
}
