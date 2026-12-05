"use client";

// Meet ("ședințe live"): December's live sessions with the physio, booking a seat (local only),
// and the way in to the live room. The centre explains what a live session sends: the skeleton, not the image.
import { CalendarDays, Check, Lock, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ro } from "react-day-picker/locale";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { DEMO_ROOM, PLAN, THERAPIST, type LiveSession } from "@/lib/data/sample";
import { SESSION_PRICE_RON } from "@/lib/plans";
import { usePatient } from "@/lib/store";
import { useActivePlan } from "@/lib/use-plan";
import { AREA, C, Chips, ContactPill, HeadCard, MetaBoxes, PANEL_RIGHT, Panel, PillRow, SectionLabel, box } from "../frame";
import type { OverviewModel } from "../model";
import { MONTH_NAME, NEXT, SESSIONS, TODAY_ISO, WIRE, cap, ddmm, dmy, isPast, longDay, nr, setBooked, useBooked, weekday, zoneExercise, zoneName } from "./meet-live";

// Panel body (AREA.body, x 742-1888, y 340-865): the calendar column, then the session column.
const GAP = 24;
const BODY_Y = AREA.body.y;
const CARD_Y = BODY_Y + 26;
const BODY_BOTTOM = AREA.body.y + AREA.body.h;
const CAL = { x: AREA.body.x, w: 440 };
const DETAIL = { x: CAL.x + CAL.w + GAP, w: PANEL_RIGHT - (CAL.x + CAL.w + GAP) };
const INFO_W = 410;
const CARD_H = 220;
const SEAT_Y = CARD_Y + CARD_H + 26;
const HOURS_Y = SEAT_Y + 140;

const toKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromKey = (k: string) => {
  const [y, mo, d] = k.split("-").map(Number);
  return new Date(y, mo - 1, d);
};

/** A calendar day: session days carry a dot (lime with a ring when you have a seat); ended ones are greyed. */
function MeetDay(props: React.ComponentProps<typeof CalendarDayButton>) {
  const { day, modifiers, className, children, ...rest } = props;
  const on = modifiers.selected;
  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      data-date={toKey(day.date)}
      className={cn(
        className,
        "size-[54px]! min-w-0! flex-none rounded-full text-[15px] font-semibold hover:bg-white disabled:opacity-100",
        // Focus ring in ink rather than the theme's peach ring.
        "group-data-[focused=true]/day:border-[#272d2d]! group-data-[focused=true]/day:ring-[#272d2d]/20!",
        !modifiers.session && "font-normal text-[#8a8d8b]",
        modifiers.over && !on && "text-[#8a8d8b]",
        modifiers.faded && "opacity-35",
      )}
      {...rest}
      // Inline: the selected colour must beat the shadcn button's own selected background.
      style={on ? { ...rest.style, background: C.dark, color: "#fff" } : rest.style}
    >
      {children}
      {modifiers.session && (
        <i
          aria-hidden
          className="absolute bottom-[6px] size-[6px] rounded-full"
          style={{ background: modifiers.yours ? C.lime : modifiers.over ? C.recOld : on ? "#fff" : C.dark, boxShadow: modifiers.yours ? `0 0 0 1.5px ${on ? "#fff" : C.dark}` : undefined }}
        />
      )}
    </CalendarDayButton>
  );
}
const ZONE_KEYS = [...new Set(SESSIONS.map((l) => l.zone))];

export function MeetTab({ m }: { m: OverviewModel }) {
  const s = usePatient();
  const plan = useActivePlan();
  const [zone, setZone] = useState<string>("toate");
  const [selId, setSelId] = useState<string>(NEXT?.id ?? SESSIONS[0].id);
  // Seats booked in this demo: in memory until a reload, never sent anywhere.
  const booked = useBooked();

  // Every session keeps its slot; the zone filter fades the others, so the grid never has holes.
  const matches = (l: LiveSession) => zone === "toate" || l.zone === zone;
  const list = SESSIONS.filter(matches);
  const sel: LiveSession = list.find((l) => l.id === selId) ?? list.find((l) => !isPast(l)) ?? list[0] ?? SESSIONS[0];

  const mine = (l: LiveSession) => l.code === DEMO_ROOM;
  const isBooked = (l: LiveSession) => booked.includes(l.id);
  const taken = (l: LiveSession) => l.taken + (isBooked(l) ? 1 : 0);
  const free = (l: LiveSession) => Math.max(0, l.seats - taken(l));

  // Hours: the plan's monthly hours, the ones used (from the store), then the seats held.
  const hoursLeft = Math.max(0, PLAN.liveHours - s.usedLive);
  const held = SESSIONS.filter((l) => !isPast(l) && (mine(l) || isBooked(l)));
  const canBook = held.length < hoursLeft;
  const hours = Array.from({ length: PLAN.liveHours }, (_, i) => {
    if (i < s.usedLive) return { kind: "used" as const, text: "folosită" };
    const h = held[i - s.usedLive];
    return h ? { kind: "held" as const, text: ddmm(h.date) } : { kind: "free" as const, text: "liberă" };
  });

  const slug = zoneExercise(sel.zone, { zone: m.program.zone, slug: m.exercise.slug });
  const past = isPast(sel);

  const pickZone = (z: string) => setZone(z);

  return (
    <>
      {/* ---- Centre: what a live session sends ---- */}
      <section
        data-meet="centre"
        aria-label="Ce trimiți într-o ședință live"
        className="flex flex-col overflow-hidden rounded-[34px] text-white"
        style={{ ...box(AREA.centre.x, AREA.centre.y, AREA.centre.w, AREA.centre.h), background: C.dark, padding: "28px 28px 30px" }}
      >
        <div className="text-[14px]" style={{ color: "rgba(255,255,255,0.7)" }}>
          În ședința live
        </div>
        <p className="mt-2 text-[27px] leading-[33px] font-light tracking-[-0.01em]">{THERAPIST.name} vede scheletul tău, nu imaginea camerei.</p>
        <div data-meet="figure" className="relative mt-3 min-h-0 flex-1" aria-hidden>
          <div className="absolute inset-0">
            <MotionFigure exercise={slug} tone="light" weight={1.3} />
          </div>
          <span className="absolute top-1 right-0 text-[13px]" style={{ color: "rgba(255,255,255,0.6)" }}>
            mișcare demonstrativă
          </span>
        </div>
        <div className="mt-4 text-[17px] font-medium tnum">
          {WIRE.points} puncte, de {WIRE.fps} ori pe secundă
        </div>
        <p className="mt-1.5 text-[15px] leading-[22px]" style={{ color: "rgba(255,255,255,0.75)" }}>
          Telefonul găsește punctele și trimite doar pozițiile lor. Imaginea camerei rămâne pe telefon.
        </p>
        <div className="mt-5 border-t border-white/10 pt-5">
          <div data-meet="times" className="text-[46px] leading-[48px] font-light tracking-[-0.02em] tnum">
            {nr(WIRE.times, "o dată", "ori")}
          </div>
          <div className="mt-1.5 text-[17px] font-medium">mai puține date decât un apel video</div>
          <p className="mt-2 text-[14px] leading-[20px] tnum" style={{ color: "rgba(255,255,255,0.7)" }}>
            Cam {WIRE.skeleton} pentru schelet, față de {WIRE.video} la un apel video 720p.
          </p>
        </div>
      </section>

      {/* ---- Right: the panel ---- */}
      <PillRow
        items={[
          { key: "toate", label: "Toate", on: zone === "toate", onClick: () => pickZone("toate") },
          ...ZONE_KEYS.map((z) => ({ key: z, label: zoneName(z), on: zone === z, onClick: () => pickZone(z) })),
        ]}
        add={plan === "pro" ? { href: "/programari", label: `Programează o ședință live cu fizioterapeutul, ${SESSION_PRICE_RON} lei` } : undefined}
      />
      <Panel label="Meet" />
      {NEXT ? (
        <HeadCard
          line={`${dmy(NEXT.date)} · cod ${NEXT.code}`}
          title="Următoarea:"
          sub={`${cap(weekday(NEXT.date))}, ${NEXT.time}`}
          badge={
            mine(NEXT)
              ? { icon: <Video className="size-5" strokeWidth={1.5} />, label: `Intră în ședința din ${ddmm(NEXT.date)}`, href: "/live" }
              : {
                  icon: <CalendarDays className="size-5" strokeWidth={1.5} />,
                  label: "Arată următoarea ședință",
                  onClick: () => {
                    setZone("toate");
                    setSelId(NEXT?.id ?? selId);
                  },
                }
          }
        />
      ) : (
        <HeadCard line={MONTH_NAME} title="Nicio ședință" sub="nouă luna asta" badge={{ icon: <CalendarDays className="size-5" strokeWidth={1.5} />, label: "Scrie-i kinetoterapeutului", href: "#help" }} />
      )}
      <ContactPill initials={THERAPIST.initials} line1="Ține ședințele" line2={THERAPIST.name} msgHref="#help" msgLabel="Scrie-i kinetoterapeutului" />
      <MetaBoxes
        a={
          <span>
            {PLAN.liveHours} ore live
            <br />
            pe lună
          </span>
        }
      />
      <Chips
        items={[
          { label: "Ore rămase", value: hoursLeft, on: true },
          { label: "Ședințe", value: list.length, on: false },
          // Beside the head card, so it counts the next session's seats.
          { label: "Locuri libere", value: NEXT ? free(NEXT) : 0, on: false },
        ]}
      />

      {/* 226 (shadcn Calendar): the month with a dot on each session day; picking a day opens its session on the right. */}
      <SectionLabel x={CAL.x} y={BODY_Y}>
        Ședințe în {MONTH_NAME}
      </SectionLabel>
      <div data-meet="calendar" className="flex flex-col justify-between rounded-[30px] px-5 pt-4 pb-5" style={{ ...box(CAL.x, CARD_Y, CAL.w, BODY_BOTTOM - CARD_Y), background: C.issue }}>
        <Calendar
          mode="single"
          required
          selected={fromKey(sel.date)}
          onSelect={(d) => {
            const l = SESSIONS.find((x) => x.date === toKey(d) && matches(x)) ?? SESSIONS.find((x) => x.date === toKey(d));
            if (!l) return;
            if (!matches(l)) setZone("toate");
            setSelId(l.id);
          }}
          month={fromKey(SESSIONS[0].date)}
          today={fromKey(TODAY_ISO)}
          hideNavigation
          showOutsideDays={false}
          locale={ro}
          weekStartsOn={1}
          disabled={(d) => !SESSIONS.some((x) => x.date === toKey(d))}
          modifiers={{
            session: (d) => SESSIONS.some((x) => x.date === toKey(d)),
            over: (d) => SESSIONS.some((x) => x.date === toKey(d) && isPast(x)),
            yours: (d) => SESSIONS.some((x) => x.date === toKey(d) && !isPast(x) && (mine(x) || isBooked(x))),
            faded: (d) => SESSIONS.some((x) => x.date === toKey(d)) && !SESSIONS.some((x) => x.date === toKey(d) && matches(x)),
          }}
          labels={{
            labelDayButton: (d) => {
              const l = SESSIONS.find((x) => x.date === toKey(d));
              return l ? `${zoneName(l.zone)}, ${longDay(l.date)}, ${l.time}${isPast(l) ? ", s-a încheiat" : mine(l) || isBooked(l) ? ", ai loc" : `, ${nr(free(l), "un loc liber", "locuri libere")}`}` : `${d.getDate()}, fără ședință`;
            },
          }}
          components={{ DayButton: MeetDay }}
          className="w-full bg-transparent p-0 [--cell-size:52px]"
          classNames={{
            root: "w-full",
            month_caption: "sr-only",
            month: "flex w-full flex-col gap-2",
            weekday: "flex-1 text-[13px] font-semibold select-none text-[#3f4443]",
            week: "mt-1.5 flex w-full",
            day: "group/day relative flex h-[70px] flex-1 items-center justify-center p-0 text-center select-none",
            today: "",
          }}
        />
        <div className="flex items-center gap-6 px-1 text-[14px] leading-tight" style={{ color: C.mute }}>
          <span className="flex items-center gap-2">
            <i className="size-[8px] rounded-full" style={{ background: C.dark }} aria-hidden /> ședință live
          </span>
          <span className="flex items-center gap-2">
            <i className="size-[8px] rounded-full" style={{ background: C.lime, boxShadow: `0 0 0 1.5px ${C.dark}` }} aria-hidden /> ai loc
          </span>
          <span className="flex items-center gap-2">
            <i className="size-[8px] rounded-full" style={{ background: C.recOld }} aria-hidden /> s-a încheiat
          </span>
        </div>
      </div>

      {/* The selected session, the issue cards of the copy. */}
      <SectionLabel x={DETAIL.x} y={BODY_Y}>
        Ședința aleasă
      </SectionLabel>
      <article data-meet="detail" className="rounded-[28px]" style={{ ...box(DETAIL.x, CARD_Y, INFO_W, CARD_H), background: C.issue }}>
        <h3 className="absolute text-[21px] leading-[26px] font-medium" style={{ left: 24, top: 22, right: 130 }}>
          {sel.title}
        </h3>
        <span className="absolute text-[14px] tnum" style={{ right: 22, top: 26, color: C.mute }}>
          {ddmm(sel.date)}, {sel.time}
        </span>
        <p className="absolute text-[15px] leading-[23px]" style={{ left: 24, right: 24, bottom: 24, color: C.body }}>
          {past
            ? `S-a ținut ${longDay(sel.date)}, la ${sel.time}, cu ${THERAPIST.name}.`
            : `${cap(longDay(sel.date))}, la ${sel.time}. O ține ${THERAPIST.name}, cu cel mult ${sel.seats} pacienți. Lucrați împreună exercițiile pentru ${zoneName(sel.zone).toLowerCase()}.`}
        </p>
      </article>
      <article data-meet="seats" className="rounded-[28px]" style={{ ...box(DETAIL.x + INFO_W + GAP, CARD_Y, DETAIL.w - INFO_W - GAP, CARD_H), background: C.issue }}>
        <h3 className="absolute text-[21px] leading-[26px] font-medium" style={{ left: 24, top: 22 }}>
          Locuri
        </h3>
        <span className="absolute text-[14px] tnum" style={{ right: 22, top: 26, color: C.mute }}>
          {taken(sel)} din {sel.seats} ocupate
        </span>
        <div className="absolute grid grid-cols-4 gap-2.5" style={{ left: 24, top: 64 }} aria-hidden>
          {Array.from({ length: sel.seats }, (_, i) => {
            const t = taken(sel);
            const yoursSeat = !past && (mine(sel) || isBooked(sel)) && i === t - 1;
            // Taken seats dark, free ones as rings, yours lime with a dark centre (the day ring's live-day mark).
            return yoursSeat ? (
              <span key={i} data-seat="yours" className="grid size-[30px] place-items-center rounded-full" style={{ background: C.lime }}>
                <span className="size-[14px] rounded-full" style={{ background: C.dark }} />
              </span>
            ) : (
              <span key={i} data-seat={i < t ? "taken" : "free"} className="size-[30px] rounded-full" style={i < t ? { background: C.dark } : { border: "1.4px solid #c4c5c2" }} />
            );
          })}
        </div>
        <p className="absolute text-[15px] leading-[23px]" style={{ left: 24, right: 22, bottom: 24, color: C.body }}>
          {past
            ? "Ședința s-a încheiat."
            : free(sel) === 0 && !(mine(sel) || isBooked(sel))
              ? `Toate cele ${sel.seats} locuri sunt ocupate.`
              : `${cap(nr(free(sel), "un loc liber", "locuri libere"))}.${mine(sel) || isBooked(sel) ? " Cel marcat e al tău." : ""}`}
        </p>
      </article>

      <SectionLabel x={DETAIL.x} y={SEAT_Y}>
        Locul tău
      </SectionLabel>
      <div className="absolute flex gap-2" style={{ left: DETAIL.x, top: SEAT_Y + 26, height: 54 }}>
        {past ? (
          <span data-meet="action" className="flex h-[54px] items-center rounded-full px-7 text-[15px]" style={{ background: C.issue, color: C.mute }}>
            S-a încheiat
          </span>
        ) : mine(sel) ? (
          <Link data-meet="action" href="/live" className="flex h-[54px] items-center gap-2 rounded-full px-7 text-[15px] font-medium text-white" style={{ background: C.dark }}>
            <Video className="size-[18px]" strokeWidth={1.5} aria-hidden />
            Intră în ședință
          </Link>
        ) : isBooked(sel) ? (
          <>
            <span data-meet="action" className="flex h-[54px] items-center gap-2 rounded-full px-7 text-[15px] font-medium text-white" style={{ background: C.dark }}>
              <Check className="size-[18px]" strokeWidth={1.6} aria-hidden />
              Loc rezervat
            </span>
            <button type="button" data-meet="cancel" onClick={() => setBooked((b) => b.filter((id) => id !== sel.id))} className="flex h-[54px] items-center rounded-full px-7 text-[15px]" style={{ background: C.issue }}>
              Anulează
            </button>
          </>
        ) : (
          <button
            type="button"
            data-meet="action"
            disabled={free(sel) === 0 || !canBook}
            onClick={() => setBooked((b) => [...b, sel.id])}
            className="flex h-[54px] items-center rounded-full px-7 text-[15px] disabled:cursor-not-allowed"
            style={{ background: C.issue, color: free(sel) === 0 || !canBook ? C.mute : C.ink }}
          >
            {free(sel) === 0 ? "Complet" : canBook ? "Rezervă un loc" : "Nu mai ai ore luna asta"}
          </button>
        )}
        <Link data-meet="exercise" href={`/exercitiu/${slug}`} className="flex h-[54px] items-center rounded-full px-7 text-[15px]" style={{ background: C.issue }}>
          Vezi exercițiul
        </Link>
      </div>
      <p data-meet="note" className="absolute text-[14px] leading-[20px]" style={{ left: DETAIL.x, top: SEAT_Y + 92, width: DETAIL.w, color: C.mute }} aria-live="polite">
        {past
          ? `Ședința din ${ddmm(sel.date)} a trecut. Alege una din zilele următoare.`
          : mine(sel)
            ? `Loc din datele demonstrative. Camera live are deja codul ${sel.code}.`
            : isBooked(sel)
              ? "Rezervat doar aici, ca demonstrație, până reîncarci. Nu pleacă nicăieri."
              : free(sel) === 0
                ? "Nu mai sunt locuri. Alege altă zi."
                : !canBook
                  ? `Ai folosit sau ai rezervat toate cele ${PLAN.liveHours} ore din ${MONTH_NAME}.`
                  : "O rezervare rămâne doar aici, ca demonstrație, până reîncarci pagina."}
      </p>

      <SectionLabel x={DETAIL.x} y={HOURS_Y}>
        Orele tale în {MONTH_NAME}
      </SectionLabel>
      <div className="absolute flex gap-2" style={{ left: DETAIL.x, top: HOURS_Y + 26, width: DETAIL.w, height: 54 }}>
        {hours.map((h, i) => (
          <span
            key={i}
            data-meet="hour"
            data-kind={h.kind}
            className="flex h-[54px] flex-1 items-center justify-center rounded-full text-[15px] whitespace-nowrap tnum"
            style={{ background: h.kind === "held" ? C.dark : h.kind === "used" ? C.recOld : C.issue, color: h.kind === "free" ? C.ink : h.kind === "used" ? C.ink : "#fff" }}
          >
            Ora {i + 1} · {h.text}
          </span>
        ))}
      </div>
      <p className="absolute text-[14px] leading-[20px]" style={{ left: DETAIL.x, top: HOURS_Y + 92, width: DETAIL.w, color: C.mute }}>
        Abonamentul are {PLAN.liveHours} ore live pe lună. O oră se consumă când intri în ședință.
      </p>
      {plan === "basic" && (
        // Basic: the sessions stay visible behind a veil; booking is part of Pro.
        <div data-ref="meet-pro-lock" className="grid place-items-center rounded-l-[34px]" style={{ ...box(AREA.panel.x, AREA.panel.y, AREA.panel.w, AREA.panel.h), background: "rgb(244 244 242 / 0.86)", zIndex: 20 }}>
          <div className="w-[520px] rounded-[30px] bg-white px-9 py-8 text-center" style={{ boxShadow: "0 10px 30px -14px rgb(20 24 28 / 0.25)" }}>
            <Lock className="mx-auto size-6" strokeWidth={1.6} style={{ color: C.mute }} aria-hidden />
            <h3 className="mt-3 text-[26px] leading-[30px] font-medium">Ședințele live sunt în Pro</h3>
            <p className="mt-2 text-[16px] leading-[23px]" style={{ color: C.body }}>
              Cu Pro te programezi la o ședință online cu un fizioterapeut, care îți verifică progresul recuperării. {SESSION_PRICE_RON} lei ședința.
            </p>
            <Link href="/alege-plan" className="mt-5 inline-flex h-[52px] items-center rounded-full px-6 text-[16px] font-medium" style={{ background: C.lime, color: C.ink }}>
              Vezi planul Pro
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
