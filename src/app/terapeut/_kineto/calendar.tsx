"use client";

// Kineto Calendar, the month (Alex picked mock 1502 on 2026-12-05: "this is good"). Same geometry as the patient
// Plan tab: a 2043 x 885 area at ZOOM under the 68 bar, 44 edges, the month card on the left (x 44, y 184) and the
// picked session on the right (x 1570, y 76), both ending at y 810. Every session chip is a button that retargets
// the right card. The schedule is sample data, and the screen says so; the participants are only patients who
// booked a seat from their Meet tab (no invented ones since 2026-12-05).
// Calendar is also where the live session starts (Alex, 2026-12-05: "combina calendar si meet intr-unul"): the one
// room link sits top right, and today's next session has "Pornește ședința", which opens the real LiveKit room as
// the signed-in account (/meeting/rehab-test-01?join=1, the room patients reach from their Meet tab).
import { Check, ChevronLeft, ChevronRight, Copy, Link2, Mail, Video } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { box } from "../_overview/frame";
import { BAR_H } from "../_overview/today/top-bar";
import { AREA, ZOOM } from "../_overview/today/today";
import { SH, T } from "../_overview/today/tokens";
import { rosterOf, takenIn, useGroupSeats } from "@/lib/group-seats";
import { NEXT, NOW, ROOM, SESSIONS, ZONE_LABEL, isPast, type KinetoSession } from "./data";
import { useSent } from "./sent";

const PATH = `/meeting/${ROOM}`;
const noop = () => () => {};

const MONTHS = ["Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];
const WEEKDAYS = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
const DAY_LABELS = ["lu", "ma", "mi", "jo", "vi", "sâ", "du"];
/** Day cells, a step darker than the page. */
const CELL = "#f4f3f4";
/** Day numbers already gone this month, and days of the next or last month (as in mock 1502). */
const PAST_DAY = "#8b8a8e";
const OTHER_MONTH = "#a7a6a9";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const sameDay = (a: Date, b: Date) => iso(a) === iso(b);
/** Romanian puts "de" after 20 and up (40 de locuri, 7 locuri). */
const count = (n: number, one: string, many: string) => (n === 1 ? one : `${n}${n % 100 >= 20 || (n && n % 100 === 0) ? " de" : ""} ${many}`);
const people =(n: number) => (n === 1 ? "un pacient" : `${n} pacienți`);

/** Monday-first weeks covering the month: 5 or 6 rows. */
function monthDays(y: number, m: number) {
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7;
  const len = new Date(y, m + 1, 0).getDate();
  const rows = Math.ceil((lead + len) / 7);
  return Array.from({ length: rows * 7 }, (_, i) => new Date(y, m, 1 - lead + i));
}

function whenLabel(s: KinetoSession) {
  const [y, m, d] = s.date.split("-").map(Number);
  const day = new Date(y, m - 1, d);
  const today = sameDay(day, NOW);
  if (s.id === NEXT.id) return `Următoarea · azi la ${s.time}`;
  if (isPast(s)) return today ? `Trecută · azi la ${s.time}` : `Trecută · ${WEEKDAYS[day.getDay()]}, ${d} ${MONTHS[m - 1].toLowerCase()}`;
  return `${WEEKDAYS[day.getDay()]}, ${d} ${MONTHS[m - 1].toLowerCase()} · ${s.time}`;
}

function Avatar({ initials }: { initials: string }) {
  return (
    <span className="grid size-[40px] shrink-0 place-items-center rounded-full text-[14px] font-semibold" style={{ background: T.well, color: T.ink }}>
      {initials}
    </span>
  );
}

export function KinetoCalendar() {
  const [month, setMonth] = useState({ y: NOW.getFullYear(), m: NOW.getMonth() });
  const [pick, setPick] = useState(NEXT.id);
  const [sent, setSent] = useSent();
  // Seats patients booked from their Meet tab (real when signed in) come on top of the sample ones.
  const seats = useGroupSeats();
  const taken = (s: KinetoSession) => takenIn(seats, s);
  const sel = SESSIONS.find((s) => s.id === pick)!;
  const days = monthDays(month.y, month.m);
  const inMonth = SESSIONS.filter((s) => s.date.startsWith(`${month.y}-${String(month.m + 1).padStart(2, "0")}`));
  const booked = inMonth.reduce((n, s) => n + taken(s), 0);
  const shift = (d: number) => setMonth(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));

  // Month card geometry (area px): 7 columns inside 24 px padding, rows under the weekday labels.
  const W = 1478;
  const H = 626;
  const cw = (W - 48) / 7;
  const top = 118;
  const rh = (H - top - 20) / (days.length / 7);
  /** Chips that fit a cell: each is 26 tall, 30 apart, from 34 down (two in a 5-week month, one in a 6-week one). */
  const fit = Math.max(1, Math.floor((rh - 8 + 1 - 60) / 30) + 1);

  const past = isPast(sel);
  /** Today's next session is the one the therapist can start from here. */
  const startable = sel.id === NEXT.id && !past;
  const list = rosterOf(seats, sel);
  const selTaken = taken(sel);
  // Room for six patient rows; the start button takes one row's height, so one fewer then.
  const rows = startable ? 5 : 6;
  const shown = list.length > rows ? list.slice(0, rows - 1) : list;

  const host = useSyncExternalStore(noop, () => window.location.host, () => "");
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${PATH}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div data-ref="kineto-calendar" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      {/* The Overview's line grid, fading out from the month. */}
      <div
        aria-hidden
        data-ref="bg-grid"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          maskImage: "radial-gradient(ellipse 1100px 640px at 780px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 1100px 640px at 780px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />

      {/* ---- Heading: the tabs' shared title, 44 down the area ---- */}
      <div data-ref="calendar-lead" className="absolute" style={{ left: 44, top: 44 }}>
        <h1 className="text-[41px] leading-[45px] font-semibold tracking-[-0.025em] whitespace-nowrap" style={{ color: T.ink }}>
          Calendar
        </h1>
        <p className="mt-[12px] flex items-center gap-[10px] text-[17px] tracking-[0.005em] whitespace-nowrap" style={{ color: T.mute }}>
          {MONTHS[month.m]} {month.y}
          <Dot />
          {inMonth.length ? `${count(inMonth.length, "o ședință", "ședințe")}, ${count(booked, "un loc rezervat", "locuri rezervate")}` : "nicio ședință încă"}
          <Dot />
          date demonstrative
        </p>
      </div>

      {/* ---- The one room for every session, level with the title, ending on the month's right edge ---- */}
      <div data-ref="room" className="absolute flex h-[46px] items-center gap-[14px]" style={{ right: AREA.w - (44 + W), top: 44 }}>
        <span className="text-[15px]" style={{ color: T.mute }}>
          Același link pentru toate ședințele
        </span>
        <span className="flex h-[46px] items-center gap-[10px] rounded-[23px] pr-[6px] pl-[18px] text-[15px]" style={{ background: T.card, boxShadow: SH.control, color: T.ink }}>
          <Link2 className="size-[18px]" strokeWidth={1.8} aria-hidden />
          <span data-ref="room-link">{host ? `${host}${PATH}` : PATH}</span>
          <button
            type="button"
            data-ref="copy-link"
            onClick={copy}
            aria-label={copied ? "Linkul a fost copiat" : "Copiază linkul"}
            className="lb-control grid size-[34px] place-items-center rounded-full"
            style={{ background: T.well }}
          >
            {copied ? <Check className="size-[16px]" strokeWidth={2.2} aria-hidden /> : <Copy className="size-[16px]" strokeWidth={1.8} aria-hidden />}
          </button>
        </span>
        <span className="sr-only" aria-live="polite">
          {copied ? "Copiat" : ""}
        </span>
      </div>

      {/* ---- The month ---- */}
      <section data-ref="month" aria-label={`${MONTHS[month.m]} ${month.y}`} style={{ ...box(44, 184, W, H), background: T.card, borderRadius: 28, boxShadow: SH.card }}>
        <h2 className="absolute text-[20px] font-bold" style={{ left: 28, top: 26, color: T.ink }} aria-live="polite">
          {MONTHS[month.m]} {month.y}
        </h2>
        <div className="absolute flex gap-[10px]" style={{ right: 24, top: 16 }}>
          <RoundButton label="Luna trecută" onClick={() => shift(-1)}>
            <ChevronLeft className="size-[18px]" strokeWidth={1.8} aria-hidden />
          </RoundButton>
          <RoundButton
            onClick={() => {
              setMonth({ y: NOW.getFullYear(), m: NOW.getMonth() });
              setPick(NEXT.id);
            }}
            wide
          >
            Azi
          </RoundButton>
          <RoundButton label="Luna viitoare" onClick={() => shift(1)}>
            <ChevronRight className="size-[18px]" strokeWidth={1.8} aria-hidden />
          </RoundButton>
        </div>
        {DAY_LABELS.map((d, c) => (
          <span key={d} aria-hidden className="absolute text-[15px]" style={{ left: 24 + c * cw + 14, top: 86, color: T.mute }}>
            {d}
          </span>
        ))}
        {days.map((day, k) => {
          const own = day.getMonth() === month.m;
          const today = sameDay(day, NOW);
          const gone = own && day < NOW && !today;
          const list = SESSIONS.filter((s) => s.date === iso(day));
          // Six-week months have shorter cells: chips that don't fit go behind a "+N" button (the picked one stays shown).
          let shownChips = list.slice(0, fit);
          const picked = list.find((s) => s.id === pick);
          if (picked && !shownChips.includes(picked)) shownChips = [...shownChips.slice(0, fit - 1), picked];
          const more = list.filter((s) => !shownChips.includes(s));
          return (
            <div
              key={k}
              data-day={iso(day)}
              className="absolute rounded-[16px]"
              style={{ ...box(24 + (k % 7) * cw + 4, top + Math.floor(k / 7) * rh + 4, cw - 8, rh - 8), background: today ? T.navOn : CELL }}
            >
              <span className="absolute text-[16px]" style={{ left: 12, top: 8, fontWeight: today ? 700 : 500, color: !own ? OTHER_MONTH : gone ? PAST_DAY : T.ink }}>
                {day.getDate()}
              </span>
              {more.length > 0 && (
                <button
                  type="button"
                  aria-label={`Încă ${more.length === 1 ? "o ședință" : `${more.length} ședințe`} pe ${day.getDate()} ${MONTHS[day.getMonth()].toLowerCase()}`}
                  onClick={() => setPick(more[0].id)}
                  className="lb-control absolute grid h-[22px] place-items-center rounded-[11px] bg-white px-[8px] text-[13px] font-medium"
                  style={{ right: 8, top: 7, boxShadow: SH.control, color: T.ink }}
                >
                  +{more.length}
                </button>
              )}
              {shownChips.map((s, j) => {
                const on = s.id === pick;
                return (
                  <button
                    key={s.id}
                    type="button"
                    data-session={s.id}
                    aria-pressed={on}
                    aria-label={`${s.title}, ${day.getDate()} ${MONTHS[day.getMonth()].toLowerCase()} la ${s.time}, ${taken(s)} din ${s.seats} locuri`}
                    onClick={() => setPick(s.id)}
                    className="lb-control absolute flex h-[26px] items-center gap-[6px] overflow-hidden rounded-[13px] px-[10px] text-[13px] whitespace-nowrap"
                    style={{
                      left: 8,
                      right: 8,
                      top: 34 + j * 30,
                      background: on ? T.dark : "#fff",
                      color: on ? "#fff" : T.ink,
                      boxShadow: on ? SH.dark : SH.control,
                      opacity: isPast(s) && !on ? 0.7 : 1,
                    }}
                  >
                    <b className="font-semibold">{s.time}</b>
                    {ZONE_LABEL[s.zone]}
                    <span className="ml-auto" style={{ color: on ? "#fff" : T.mute }}>
                      {taken(s)} din {s.seats}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </section>

      {/* ---- The picked session (the next one by default): start it, or mark its link sent ---- */}
      <section data-ref="session" aria-label="Ședința aleasă" style={{ ...box(1570, 76, 429, 734), background: T.card, borderRadius: 28, boxShadow: sel.id === NEXT.id ? SH.selected : SH.card }}>
        <div className="absolute" style={{ left: 32, right: 32, top: 30 }}>
          <p className="text-[15px] font-semibold tracking-[0.02em] uppercase" style={{ color: T.mute }}>
            {whenLabel(sel)}
          </p>
          <h2 className="mt-[12px] text-[30px] leading-[36px] font-bold" style={{ color: T.ink }}>
            {sel.title}
          </h2>
          <p className="mt-[10px] flex items-center gap-[10px] text-[16px]" style={{ color: T.mute }}>
            {selTaken} din {sel.seats} locuri
            <Dot />o oră
            <Dot />
            grupa de {ZONE_LABEL[sel.zone].toLowerCase()}
          </p>
          <div className="my-[24px] h-px" style={{ background: T.hair }} />
          {list.length ? (
            <ul aria-label="Pacienți rezervați">
              {shown.map((p) => (
                <li key={p.name} className="flex h-[56px] items-center gap-[14px]">
                  <Avatar initials={p.initials} />
                  <span className="min-w-0 text-[16px] font-medium" style={{ color: T.ink }}>
                    {p.name}
                    <span className="block truncate text-[14px] font-normal" style={{ color: T.mute }}>
                      {p.diagnosis}
                    </span>
                  </span>
                </li>
              ))}
              {list.length > shown.length && (
                <li className="flex h-[56px] items-center gap-[14px] text-[16px]" style={{ color: T.mute }}>
                  <span className="grid size-[40px] shrink-0 place-items-center rounded-full text-[14px] font-semibold" style={{ boxShadow: `inset 0 0 0 1.5px ${T.well}`, color: T.mute }}>
                    +{list.length - shown.length}
                  </span>
                  și încă {people(list.length - shown.length)}
                </li>
              )}
            </ul>
          ) : (
            <p className="text-[16px]" style={{ color: T.mute }}>
              Niciun loc rezervat încă.
            </p>
          )}
        </div>

        <div className="absolute" style={{ left: 32, right: 32, bottom: 30 }}>
          {past ? (
            <p className="flex h-[60px] items-center justify-center gap-[10px] rounded-[30px] text-[17px]" style={{ background: T.well, color: T.ink }}>
              {selTaken ? <Check className="size-[18px]" strokeWidth={2.2} aria-hidden /> : null}
              {selTaken === 0 ? "Nu a rezervat nimeni" : `Ținută, ${selTaken === 1 ? "a venit un pacient" : `au venit ${selTaken}`}`}
            </p>
          ) : (
            <>
              {/* Today's next session can be started even before anyone books: patients join from their Meet tab. */}
              {startable && (
                <a
                  href={`${PATH}?join=1`}
                  data-ref="start-meeting"
                  className={cn("lb-control lb-fill-primary flex h-[60px] w-full items-center justify-center gap-[10px] rounded-[30px] text-[18px] font-semibold", selTaken > 0 && "mb-[12px]")}
                >
                  <Video className="size-5" strokeWidth={1.75} aria-hidden />
                  Pornește ședința
                </a>
              )}
              {selTaken === 0 ? (
                <p className="mt-[12px] text-center text-[14px] leading-[20px]" style={{ color: T.mute }}>
                  Când rezervă cineva, îi trimiți linkul de aici.
                </p>
              ) : (
              <>
              <button
                type="button"
                data-ref="send-link"
                onClick={() => setSent((v) => ({ ...v, [sel.id]: true }))}
                disabled={sent[sel.id]}
                className={cn("lb-control flex h-[60px] w-full items-center justify-center gap-[10px] rounded-[30px] text-[18px] font-semibold", sent[sel.id] || startable ? "lb-fill-outline" : "lb-fill-primary")}
              >
                {sent[sel.id] ? <Check className="size-5" strokeWidth={2.2} aria-hidden /> : <Mail className="size-5" strokeWidth={1.75} aria-hidden />}
                {sent[sel.id] ? "Marcat ca trimis" : "Trimite linkul participanților"}
              </button>
              <p className="mt-[12px] text-center text-[14px] leading-[20px]" style={{ color: T.mute }}>
                {selTaken === 1 ? "Pentru pacientul rezervat" : `Pentru cei ${selTaken} pacienți`}, același link la fiecare ședință.
                <br />
                Demonstrativ: emailul nu pleacă încă.
              </p>
              </>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

const Dot = () => <span aria-hidden className="inline-block size-[4px] rounded-full" style={{ background: T.mute }} />;

function RoundButton({ children, label, onClick, wide }: { children: React.ReactNode; label?: string; onClick: () => void; wide?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("lb-control flex h-[44px] items-center justify-center rounded-full bg-white text-[15px] font-medium", wide ? "px-[22px]" : "w-[44px]")}
      style={{ boxShadow: SH.control, color: T.ink }}
    >
      {children}
    </button>
  );
}
