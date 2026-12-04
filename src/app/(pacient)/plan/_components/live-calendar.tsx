"use client";

import Link from "next/link";
import { useState } from "react";
import { ro } from "react-day-picker/locale";
import { toast } from "sonner";
import { SectionTitle } from "@/components/shell/bits";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { DEMO_ROOM, LIVE_SESSIONS, type LiveSession } from "@/lib/data/sample";
import { usePatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { MONTH, SESSION_DAYS, TODAY, dayKey, fromKey, longDay, nextSessionFrom, nr, planLeft, relativeDay, sessionsOn } from "./numbers";

const sessionKeys = new Set(SESSION_DAYS.map(dayKey));
const MAX_SEATS = Math.max(...LIVE_SESSIONS.map((l) => l.seats));

function DayButton(props: React.ComponentProps<typeof CalendarDayButton>) {
  const { day, modifiers, className, children, ...rest } = props;
  const has = sessionKeys.has(dayKey(day.date));
  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      data-date={dayKey(day.date)}
      className={cn(
        className,
        "rounded-full text-[13.5px] font-semibold text-ink hover:bg-sunken",
        "data-[selected-single=true]:bg-ink data-[selected-single=true]:text-white",
        modifiers.today && !modifiers.selected && "ring-1 ring-ink/25 ring-inset",
        !has && "font-medium text-ink-2",
      )}
      {...rest}
    >
      {children}
      {has && <i aria-hidden className={cn("absolute bottom-[5px] size-1 rounded-full", modifiers.selected ? "bg-white" : "bg-brand")} />}
    </CalendarDayButton>
  );
}

function Seats({ l }: { l: LiveSession }) {
  return (
    <span className="flex gap-[3px]" aria-hidden>
      {Array.from({ length: l.seats }, (_, i) => (
        <span key={i} className={cn("size-1.5 rounded-full", i < l.taken ? "bg-ink" : "bg-sunken ring-1 ring-hair ring-inset")} />
      ))}
    </span>
  );
}

function SessionRow({ l, reserved, onReserve, noHoursLeft }: { l: LiveSession; reserved: boolean; onReserve: () => void; noHoursLeft: boolean }) {
  const free = l.seats - l.taken;
  const past = l.date < dayKey(TODAY);
  const mine = l.code === DEMO_ROOM;
  const when = relativeDay(fromKey(l.date));
  const action = mine ? (
    <Link href="/live" className="inline-flex h-10 items-center justify-center rounded-full bg-ink px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-ink/85">
      Intră
    </Link>
  ) : free <= 0 ? (
    <span className="inline-flex h-10 items-center rounded-full bg-sunken px-4 text-[13px] font-semibold text-ink-2">Complet</span>
  ) : past ? (
    <span className="inline-flex h-10 items-center rounded-full bg-sunken px-4 text-[13px] font-semibold text-ink-2">S-a încheiat</span>
  ) : reserved ? (
    <span className="inline-flex h-10 items-center rounded-full bg-sunken px-4 text-[13px] font-semibold text-ink">Loc rezervat</span>
  ) : (
    <button
      type="button"
      onClick={onReserve}
      disabled={noHoursLeft}
      className="inline-flex h-10 items-center justify-center rounded-full border border-hair bg-white px-4 text-[13px] font-semibold whitespace-nowrap text-ink transition-colors hover:border-ink/30 hover:bg-sunken disabled:cursor-not-allowed disabled:text-ink-2"
    >
      {noHoursLeft ? "Fără ore rămase" : "Rezervă loc"}
    </button>
  );
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-hair px-4 py-3" data-session={l.code}>
      <div className="w-12 shrink-0 text-[17px] font-bold tracking-[-0.02em] text-ink tnum">{l.time}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[13.5px] leading-snug font-semibold text-ink">{l.title}</div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-2">
          <Seats l={l} />
          {mine ? `Ai loc rezervat${when ? `, ${when}` : ""}` : free <= 0 ? `Toate cele ${l.seats} locuri sunt ocupate` : nr(free, "un loc liber", "locuri libere")}
        </div>
      </div>
      <div className="shrink-0">{action}</div>
    </li>
  );
}

/** December's live hours on a month calendar; pick a day to see and book its sessions. */
export function LiveCalendar() {
  const s = usePatient();
  const [selected, setSelected] = useState<Date>(() => fromKey(nextSessionFrom(TODAY)?.date ?? dayKey(TODAY)));
  const [reserved, setReserved] = useState<string[]>([]);
  const list = sessionsOn(selected);
  const next = list.length ? null : nextSessionFrom(selected);
  const noHoursLeft = planLeft(s).live === 0;

  const reserve = (l: LiveSession) => {
    setReserved((r) => [...r, l.id]);
    toast.success("Ți-am rezervat un loc", { description: `${longDay(fromKey(l.date))}, la ${l.time}: ${l.title}.` });
  };

  return (
    <section aria-labelledby="live-titlu" className="flex h-full flex-col rounded-3xl border border-hair bg-white p-5 sm:p-6">
      <SectionTitle count={LIVE_SESSIONS.length}>
        <span id="live-titlu">Ore live în decembrie</span>
      </SectionTitle>
      <div className="mt-3 grid gap-5 md:grid-cols-[auto_1fr] md:gap-6">
        <Calendar
          mode="single"
          required
          selected={selected}
          onSelect={setSelected}
          month={MONTH}
          hideNavigation
          showOutsideDays={false}
          locale={ro}
          weekStartsOn={1}
          today={TODAY}
          labels={{
            labelDayButton: (date) => `${longDay(date)}${sessionKeys.has(dayKey(date)) ? ", oră live" : ""}`,
          }}
          components={{ DayButton }}
          className="w-full bg-transparent p-0 [--cell-size:--spacing(10)] md:w-auto"
          classNames={{
            root: "w-full md:w-auto",
            month_caption: "sr-only",
            month: "flex w-full flex-col gap-1",
            weekday: "flex-1 text-[12px] font-semibold text-ink-2 select-none",
            week: "mt-1 flex w-full",
            today: "",
          }}
        />

        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[15px] font-bold text-ink" aria-live="polite">
              {longDay(selected)}
            </h3>
            {relativeDay(selected) && <span className="text-[12.5px] font-semibold text-ink-2">{relativeDay(selected)}</span>}
          </div>
          {list.length ? (
            <ul className="mt-3 space-y-2">
              {list.map((l) => (
                <SessionRow key={l.id} l={l} reserved={reserved.includes(l.id)} onReserve={() => reserve(l)} noHoursLeft={noHoursLeft} />
              ))}
            </ul>
          ) : (
            <div className="mt-3 rounded-2xl bg-sunken px-4 py-3.5 text-[13px] leading-snug text-ink">
              Nicio oră live în această zi.
              {next ? (
                <>
                  {" "}
                  Următoarea e {longDay(fromKey(next.date)).toLowerCase()}, la {next.time}.{" "}
                  <button type="button" onClick={() => setSelected(fromKey(next.date))} className="font-semibold underline decoration-ink/30 underline-offset-2 hover:decoration-ink">
                    Arată ziua
                  </button>
                </>
              ) : (
                " Nu mai sunt ore live luna asta."
              )}
            </div>
          )}
          <p className="mt-4 text-[12.5px] leading-snug text-ink-2">
            Zilele cu punct au oră live, cu cel mult {MAX_SEATS} pacienți. Terapeutul vede scheletul mișcării tale, nu imaginea camerei.
          </p>
        </div>
      </div>
    </section>
  );
}
