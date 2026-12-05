"use client";

// Kineto Chat, the therapist's side of the patient's Help tab (mock 1505, work/kineto/mocks.mjs). Same geometry as
// the other kineto tabs: a 2043 x 885 area at ZOOM under the 68 bar, 44 edges, three cards from y 76 to 810:
// the inbox (x 44), the open conversation (x 488) and the patient's facts (x 1512). Threads are sample data and
// say so; a message written here stays in this browser tab and never reaches the patient.
import { ArrowRight, Dumbbell, Play, Search, SendHorizontal, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EXERCISES, exerciseBySlug, type ZoneKey } from "@/lib/data/catalog";
import { MISTAKES } from "@/lib/data/mistakes";
import { PATIENTS, type SamplePatient } from "@/lib/data/sample";
import { box } from "../_overview/frame";
import { OVERVIEW_PATIENTS } from "../_overview/model";
import { BAR_H } from "../_overview/today/top-bar";
import { AREA, ZOOM } from "../_overview/today/today";
import { SH, T } from "../_overview/today/tokens";
import { rosterOf, useGroupSeats, type GroupSeats } from "@/lib/group-seats";
import { NOW, ROOM, SESSIONS, ZONE_LABEL, isPast, startOf } from "./data";

/** The search pill and day chips, a step darker than white. */
const CELL = "#f4f3f4";
/** The therapist's own bubbles (the patient Help tab's yellow). */
const OWN = "#fdf6c3";
const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
const WEEKDAYS = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];

type Msg = {
  from: "patient" | "me";
  /** The chip above the day's first message: "Azi", "Ieri" or a weekday. */
  day: string;
  time: string;
  text?: string;
  /** A video the patient sent from Help: its length. */
  video?: string;
  /** An exercise the therapist sent: its slug. */
  exercise?: string;
  seen?: boolean;
  /** Written in this tab: stays here. */
  local?: boolean;
};
type Thread = { id: string; zone: ZoneKey; age: number; unread: boolean; msgs: Msg[] };

/** Sample conversations, newest first. Ages are invented like the rest of the sample. */
const THREADS: Thread[] = [
  {
    id: "andrei",
    zone: "genunchi",
    age: 34,
    unread: false,
    msgs: [
      { from: "patient", day: "Ieri", time: "09:05", video: "0:58", text: "La a treia repetare de genuflexiune simt o înțepătură sub rotulă. E normal?" },
      {
        from: "me",
        day: "Ieri",
        time: "18:20",
        seen: true,
        text: "Am văzut videoclipul. Genunchiul îți fuge spre interior când cobori, de acolo vine înțepătura. Fă întâi podul fesier cu bandă, apoi genuflexiunea mai încet, în fața oglinzii.",
      },
      { from: "patient", day: "Azi", time: "08:40", text: "Am făcut așa, nu mai simt înțepătura. Mulțumesc!" },
    ],
  },
  {
    id: "elena",
    zone: "umar",
    age: 58,
    unread: true,
    msgs: [
      { from: "me", day: "Ieri", time: "19:55", seen: true, text: "Bravo pentru setul de aseară! Cotul a stat mai sus decât săptămâna trecută." },
      { from: "patient", day: "Azi", time: "08:12", text: "Rotația în poartă mă trage în umăr la final. Mă opresc acolo sau continui?" },
    ],
  },
  {
    id: "ana",
    zone: "spate",
    age: 36,
    unread: true,
    msgs: [{ from: "patient", day: "Ieri", time: "21:20", text: "Mă doare puțin spatele după podul fesier, e normal?" }],
  },
  {
    id: "mihai",
    zone: "umar",
    age: 45,
    unread: true,
    msgs: [{ from: "patient", day: "Ieri", time: "07:31", video: "0:42", text: "Așa e bine la atingeri? Simt că mă legăn din șolduri." }],
  },
  {
    id: "vlad",
    zone: "genunchi",
    age: 27,
    unread: false,
    msgs: [
      { from: "me", day: "Joi", time: "17:10", seen: true, text: "Ai trecut de săptămâna 10, adăugăm pașii laterali cu bandă.", exercise: "pasi-laterali-cu-banda" },
      { from: "patient", day: "Joi", time: "17:32", text: "Mulțumesc, ne vedem sâmbătă!" },
    ],
  },
  {
    id: "radu",
    zone: "genunchi",
    age: 41,
    unread: false,
    msgs: [
      { from: "patient", day: "Miercuri", time: "20:05", text: "Am rezervat locul de pe 12 decembrie, la 10:00." },
      { from: "me", day: "Miercuri", time: "20:30", seen: true, text: "Perfect, te aștept." },
    ],
  },
];

const patientOf = (id: string) => PATIENTS.find((p) => p.id === id) as SamplePatient;
const firstName = (p: SamplePatient) => p.name.split(" ")[0];
/** Romanian puts "de" after 20 and up (142 de repetări, 9 repetări). */
const nOf = (n: number, word: string) => `${n}${n % 100 >= 20 || (n && n % 100 === 0) ? " de" : ""} ${word}`;
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const longDate = (dmy: string) => {
  const [d, m, y] = dmy.split(".").map(Number);
  return `${d} ${MONTHS[m - 1]}${y === NOW.getFullYear() ? "" : ` ${y}`}`;
};

/** The next live session the patient booked a seat in (real bookings only), in words. */
function nextSession(p: SamplePatient, seats: GroupSeats) {
  const s = SESSIONS.find((x) => !isPast(x) && rosterOf(seats, x).some((b) => b.name === p.name));
  if (!s) return null;
  const d = startOf(s);
  const day = d.toDateString() === NOW.toDateString() ? "azi" : `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return { when: `${day}, ${s.time}`, title: s.title };
}

function preview(m: Msg) {
  const body = m.video ? `Video, ${m.video}` : m.exercise && !m.text ? `Exercițiu: ${exerciseBySlug(m.exercise)?.name}` : (m.text ?? "");
  return m.from === "me" ? `Tu: ${body}` : body;
}
const listTime = (m: Msg) => (m.day === "Azi" ? m.time : m.day.toLowerCase());

export function KinetoChat() {
  const [threads, setThreads] = useState(THREADS);
  const [openId, setOpenId] = useState(THREADS[0].id);
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [picker, setPicker] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const open = threads.find((t) => t.id === openId)!;
  const p = patientOf(open.id);
  const unread = threads.filter((t) => t.unread).length;
  const shown = threads.filter((t) => fold(patientOf(t.id).name).includes(fold(query.trim())));
  const seats = useGroupSeats();
  const next = nextSession(p, seats);
  const text = draft[open.id] ?? "";
  const exercises = EXERCISES.filter((e) => e.zones.includes(open.zone));

  // Keep the newest message in view when a conversation opens or grows.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [openId, open.msgs.length]);

  // The exercise list closes on Escape or a click outside it.
  useEffect(() => {
    if (!picker) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPicker(false);
    const onDown = (e: MouseEvent) => !(e.target as HTMLElement).closest("[data-picker]") && setPicker(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [picker]);

  const pick = (id: string) => {
    setOpenId(id);
    setPicker(false);
    setThreads((all) => all.map((t) => (t.id === id ? { ...t, unread: false } : t)));
  };
  const send = (msg: Partial<Msg>) => {
    setThreads((all) => all.map((t) => (t.id === open.id ? { ...t, msgs: [...t.msgs, { from: "me", day: "Azi", time: "acum", local: true, ...msg }] } : t)));
  };
  const sendText = () => {
    if (!text.trim()) return;
    send({ text: text.trim() });
    setDraft((d) => ({ ...d, [open.id]: "" }));
  };

  return (
    <div data-ref="kineto-chat" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      {/* ---- Inbox ---- */}
      <section data-ref="inbox" aria-label="Conversații" style={{ ...box(44, 76, 420, 734), background: T.card, borderRadius: 28, boxShadow: SH.card }}>
        <div className="absolute flex items-baseline gap-[12px]" style={{ left: 28, top: 26 }}>
          <h1 className="text-[28px] leading-[34px] font-bold" style={{ color: T.ink }}>
            Mesaje
          </h1>
          <span data-ref="unread" className="text-[15px]" style={{ color: T.mute }} aria-live="polite">
            {unread ? `${unread} ${unread === 1 ? "necitit" : "necitite"}` : "toate citite"}
          </span>
        </div>
        <label className="absolute flex h-[48px] items-center gap-[10px] rounded-[24px] px-[18px]" style={{ left: 20, right: 20, top: 84, background: CELL, color: T.mute }}>
          <Search className="size-[18px] shrink-0" strokeWidth={1.8} aria-hidden />
          <input
            data-ref="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Caută un pacient"
            aria-label="Caută un pacient"
            className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#56595d]"
            style={{ color: T.ink }}
          />
        </label>
        <ul className="absolute overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ left: 12, right: 12, top: 146, bottom: 52 }}>
          {shown.map((t) => {
            const tp = patientOf(t.id);
            const last = t.msgs[t.msgs.length - 1];
            const on = t.id === openId;
            return (
              <li key={t.id} className="mb-[6px]">
                <button
                  type="button"
                  data-thread={t.id}
                  aria-current={on ? "true" : undefined}
                  onClick={() => pick(t.id)}
                  className={cn("lb-control flex h-[76px] w-full items-center gap-[14px] rounded-[20px] px-[16px] text-left", !on && "lb-fill-row")}
                  style={on ? { background: T.yellowWash, boxShadow: SH.selected } : undefined}
                >
                  <Avatar initials={tp.initials} size={46} bg={on ? T.yellow : T.well} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-[8px]">
                      <span className="truncate text-[17px]" style={{ color: T.ink, fontWeight: t.unread ? 700 : 600 }}>
                        {tp.name}
                      </span>
                      <span className="shrink-0 text-[13px]" style={{ color: T.mute }}>
                        {listTime(last)}
                      </span>
                    </span>
                    <span className="mt-[3px] flex items-center gap-[8px] text-[15px]" style={{ color: t.unread ? T.ink : T.mute }}>
                      <span className="min-w-0 flex-1 truncate">{preview(last)}</span>
                      {t.unread && <span aria-label="necitit" className="size-[10px] shrink-0 rounded-full" style={{ background: T.yellow, boxShadow: `0 0 0 1.5px ${T.ink}` }} />}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
          {shown.length === 0 && (
            <li className="px-[16px] pt-[12px] text-[15px]" style={{ color: T.mute }}>
              Niciun pacient cu numele acesta.
            </li>
          )}
        </ul>
        <p className="absolute text-[14px]" style={{ left: 28, bottom: 20, color: T.mute }}>
          Conversații cu date demonstrative
        </p>
      </section>

      {/* ---- The open conversation ---- */}
      <section data-ref="thread" aria-label={`Conversația cu ${p.name}`} style={{ ...box(488, 76, 1000, 734), background: T.card, borderRadius: 28, boxShadow: SH.card }}>
        <div className="absolute flex h-[64px] items-center gap-[14px]" style={{ left: 28, right: 24, top: 20 }}>
          <Avatar initials={p.initials} size={52} bg={T.navOn} />
          <div className="min-w-0 flex-1">
            <h2 className="text-[20px] leading-[26px] font-semibold" style={{ color: T.ink }}>
              {p.name}
            </h2>
            <p className="mt-[2px] flex items-center gap-[10px] truncate text-[15px]" style={{ color: T.mute }}>
              {ZONE_LABEL[open.zone]}
              {p.week ? `, săptămâna ${p.week} de recuperare` : ""}
              <Dot />
              {next ? `în ședința de ${next.when}` : "nicio ședință rezervată"}
            </p>
          </div>
          <Link
            href={`/meeting/${ROOM}`}
            aria-label="Camera ședințelor live"
            title="Camera ședințelor live"
            className="lb-control lb-fill-outline grid size-[50px] shrink-0 place-items-center rounded-full"
          >
            <Video className="size-[20px]" strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
        <div className="absolute h-px" style={{ left: 24, right: 24, top: 96, background: T.hair }} />

        <div
          ref={scrollRef}
          data-ref="messages"
          role="log"
          aria-label="Mesaje"
          className="absolute overflow-y-auto px-[28px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            left: 0,
            right: 0,
            top: 97,
            bottom: 84,
            maskImage: "linear-gradient(to bottom, transparent 0, #000 18px)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 18px)",
          }}
        >
          {/* Short conversations sit on the composer, as in any chat. */}
          <div className="flex min-h-full flex-col justify-end pt-[8px] pb-[4px]">
            {open.msgs.map((m, k) => (
              <div key={k} className="mb-[14px] last:mb-0">
                {(k === 0 || open.msgs[k - 1].day !== m.day) && (
                  <div className="mb-[10px] text-center">
                    <span className="inline-block rounded-[16px] px-[16px] py-[6px] text-[15px]" style={{ background: CELL, color: T.mute }}>
                      {m.day}
                    </span>
                  </div>
                )}
                {m.from === "patient" ? <PatientMsg m={m} p={p} /> : <OwnMsg m={m} p={p} />}
              </div>
            ))}
          </div>
        </div>

        {/* Composer: text, an exercise from the patient's zone, send. */}
        <div
          className="absolute flex h-[54px] items-center rounded-[27px] bg-white pr-[4px] pl-[22px]"
          style={{ left: 24, right: 96, bottom: 20, boxShadow: "inset 0 0 0 1px #d6d8db" }}
        >
          <input
            ref={inputRef}
            data-ref="composer"
            value={text}
            onChange={(e) => setDraft((d) => ({ ...d, [open.id]: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && sendText()}
            placeholder={`Scrie-i lui ${firstName(p)}...`}
            aria-label={`Mesaj pentru ${p.name}`}
            className="min-w-0 flex-1 bg-transparent text-[18px] outline-none placeholder:text-[#56595d]"
            style={{ color: T.ink }}
          />
          <div data-picker="" className="relative">
            <button
              type="button"
              data-ref="exercise-button"
              aria-expanded={picker}
              aria-haspopup="listbox"
              onClick={() => setPicker((v) => !v)}
              className="lb-control lb-fill-outline flex h-[46px] items-center gap-[8px] rounded-full px-[20px] text-[16px] font-medium"
            >
              <Dumbbell className="size-[18px]" strokeWidth={1.8} aria-hidden />
              Exercițiu
            </button>
            {picker && (
              <div
                data-ref="exercise-list"
                className="absolute right-0 bottom-[58px] w-[440px] rounded-[24px] bg-white p-[10px]"
                style={{ boxShadow: "0 2px 6px rgb(20 24 28 / 0.08), 0 24px 48px -16px rgb(20 24 28 / 0.28)" }}
              >
                <p className="px-[14px] pt-[8px] pb-[6px] text-[14px] font-semibold tracking-[0.02em] uppercase" style={{ color: T.mute }}>
                  Exerciții pentru {ZONE_LABEL[open.zone].toLowerCase()}
                </p>
                <ul role="listbox" aria-label="Alege un exercițiu" className="max-h-[360px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {exercises.map((e) => (
                    <li key={e.slug}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => {
                          send({ exercise: e.slug });
                          setPicker(false);
                          inputRef.current?.focus();
                        }}
                        className="lb-control lb-fill-ghost flex w-full flex-col rounded-[16px] px-[14px] py-[10px] text-left"
                      >
                        <span className="text-[16px] font-semibold" style={{ color: T.ink }}>
                          {e.name}
                        </span>
                        <span className="text-[14px]" style={{ color: T.mute }}>
                          {e.dose}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          data-ref="send"
          aria-label="Trimite"
          onClick={sendText}
          disabled={!text.trim()}
          className="lb-control lb-fill-primary absolute grid size-[62px] place-items-center rounded-full"
          style={{ right: 24, bottom: 16 }}
        >
          <SendHorizontal className="size-[22px]" strokeWidth={1.9} aria-hidden />
        </button>
      </section>

      {/* ---- The patient ---- */}
      <section data-ref="patient" aria-label={`Despre ${p.name}`} style={{ ...box(1512, 76, 487, 734), background: T.card, borderRadius: 28, boxShadow: SH.card }}>
        <div className="absolute" style={{ left: 32, right: 32, top: 30 }}>
          <div className="flex items-center gap-[16px]">
            <Avatar initials={p.initials} size={64} bg={T.navOn} />
            <div className="min-w-0">
              <h2 className="truncate text-[26px] leading-[32px] font-bold" style={{ color: T.ink }}>
                {p.name}
              </h2>
              <p className="mt-[2px] flex items-center gap-[10px] text-[16px]" style={{ color: T.mute }}>
                {open.age} de ani
                {p.since && (
                  <>
                    <Dot />
                    în program din {longDate(p.since)}
                  </>
                )}
              </p>
            </div>
          </div>
          <dl className="mt-[22px]">
            <Fact k="Diagnostic" v={p.diagnosis} />
            <Fact k="Abonament" v={`Pro${p.week ? `, săptămâna ${p.week} de recuperare` : ""}`} />
            <Fact k="Următoarea ședință" v={next ? `${next.when[0].toUpperCase()}${next.when.slice(1)}, ${next.title.charAt(0).toLowerCase()}${next.title.slice(1)}` : "Nicio ședință rezervată"} />
            <Fact
              k="Săptămâna asta, cu camera"
              v={`${nOf(p.repsWeek, "repetări")}, ${p.badRepsWeek} cu o greșeală${p.mainIssue ? `. Cel mai des: ${MISTAKES[p.mainIssue].name.toLowerCase()}` : ""}`}
            />
            <Fact k="Ultimul antrenament" v={`${exerciseBySlug(p.exercise)?.name ?? p.exercise}, ${p.lastSession}`} />
            <Fact k="Antrenamente în ultimele 14 zile" v={`${Math.round(p.adherence * 100)}% din cele planificate`} />
          </dl>
        </div>
        <div className="absolute flex items-center justify-between gap-[12px]" style={{ left: 32, right: 32, bottom: 30 }}>
          {(OVERVIEW_PATIENTS as readonly string[]).includes(p.id) ? (
            <Link
              href={`/terapeut/pacient/${p.id}`}
              data-ref="open-file"
              className="lb-control lb-fill-outline inline-flex h-[52px] items-center gap-[8px] rounded-full px-[22px] text-[16px] font-medium"
            >
              Deschide fișa pacientului
              <ArrowRight className="size-[18px]" strokeWidth={1.8} aria-hidden />
            </Link>
          ) : (
            <span />
          )}
          <span className="text-[14px]" style={{ color: T.mute }}>
            date demonstrative
          </span>
        </div>
      </section>
    </div>
  );
}

function PatientMsg({ m, p }: { m: Msg; p: SamplePatient }) {
  return (
    <div className="flex items-end gap-[12px]">
      <Avatar initials={p.initials} size={40} bg={T.well} />
      {m.video ? (
        <div className="w-[480px] rounded-[22px] bg-white p-[12px]" style={{ boxShadow: `inset 0 0 0 1px ${T.hair}, 0 4px 14px -6px rgb(20 24 28 / 0.14)` }}>
          <div className="relative h-[132px] overflow-hidden rounded-[14px]" style={{ background: "#22272b" }} role="img" aria-label={`Video de ${m.video}, exemplu`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a still from the sample body renders, not a real upload */}
            <img src="/renders/body-turn/body-01.webp" alt="" className="absolute" style={{ left: 186, top: 6, height: 150, width: Math.round((150 * 537) / 1269), filter: "grayscale(.2) brightness(.95)" }} />
            <span className="absolute flex h-[30px] items-center gap-[8px] rounded-[15px] px-[12px] text-[15px] text-white" style={{ left: 12, bottom: 12, background: "rgb(20 24 28 / 0.55)" }}>
              <Play className="size-[14px]" fill="currentColor" strokeWidth={0} aria-hidden />
              {m.video}
            </span>
          </div>
          {m.text && (
            <p className="mt-[10px] text-[17px] leading-[24px]" style={{ color: T.ink }}>
              {m.text}
            </p>
          )}
        </div>
      ) : (
        <p className="max-w-[560px] rounded-[20px] bg-white px-[18px] py-[12px] text-[17px] leading-[24px]" style={{ boxShadow: `inset 0 0 0 1px ${T.hair}`, color: T.ink }}>
          {m.text}
        </p>
      )}
      <span className="shrink-0 pb-[4px] text-[14px]" style={{ color: T.mute }}>
        {m.time}
      </span>
    </div>
  );
}

function OwnMsg({ m, p }: { m: Msg; p: SamplePatient }) {
  const ex = m.exercise ? exerciseBySlug(m.exercise) : undefined;
  return (
    <div className="flex flex-col items-end">
      <div className="max-w-[560px] rounded-[22px] px-[20px] py-[16px] text-[17px] leading-[25px]" style={{ background: OWN, color: T.ink }}>
        {m.text}
        {ex && (
          <span className={cn("flex items-center gap-[14px] rounded-[16px] bg-white px-[14px] py-[12px]", m.text && "mt-[12px]")}>
            <span className="grid size-[40px] shrink-0 place-items-center rounded-full" style={{ background: T.navOn }}>
              <Dumbbell className="size-[18px]" strokeWidth={1.8} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[16px] font-semibold">{ex.name}</span>
              <span className="block text-[14px]" style={{ color: T.mute }}>
                {ex.dose}
              </span>
            </span>
          </span>
        )}
      </div>
      <p className="mt-[6px] mr-[2px] flex items-center gap-[10px] text-[14px]" style={{ color: T.mute }}>
        {m.time}
        {m.seen && (
          <>
            <Dot />
            văzut de {firstName(p)}
          </>
        )}
        {m.local && (
          <>
            <Dot />
            demonstrativ: rămâne aici, nu ajunge la pacient
          </>
        )}
      </p>
    </div>
  );
}

function Avatar({ initials, size, bg }: { initials: string; size: number; bg: string }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold" style={{ width: size, height: size, background: bg, color: T.ink, fontSize: Math.round(size * 0.34) }}>
      {initials}
    </span>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div className="py-[14px]" style={{ borderTop: `1px solid ${T.hair}` }}>
      <dt className="text-[14px]" style={{ color: T.mute }}>
        {k}
      </dt>
      <dd className="mt-[4px] text-[17px] leading-[24px]" style={{ color: T.ink }}>
        {v}
      </dd>
    </div>
  );
}

const Dot = () => <span aria-hidden className="inline-block size-[4px] shrink-0 rounded-full" style={{ background: T.mute }} />;
