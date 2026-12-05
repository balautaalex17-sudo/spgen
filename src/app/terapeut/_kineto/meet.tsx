"use client";

// Kineto Meet (mock 1503), the twin of the patient's Meet tab: the month's group sessions on one card over the whole
// area (the patient tab's geometry: 44 edges, rows 104 tall, 116 apart). Today's next session has "Pornește
// ședința", which opens the real LiveKit room as the signed-in account (/meeting/rehab-test-01?join=1, the same
// room the patients reach from their Meet tab with "Locul tău"). Sessions and bookings are sample data.
import { Check, Copy, Link2, Mail, Video } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { BAR_H } from "../_overview/today/top-bar";
import { AREA, ZOOM } from "../_overview/today/today";
import { SH, T } from "../_overview/today/tokens";
import { NEXT, NOW, ROOM, SESSIONS, ZONE_LABEL, bookedFor, isPast, startOf, type KinetoSession } from "./data";
import { useSent } from "./sent";

const MONTHS = ["Ianuarie", "Februarie", "Martie", "Aprilie", "Mai", "Iunie", "Iulie", "August", "Septembrie", "Octombrie", "Noiembrie", "Decembrie"];
const WD = ["du", "lu", "ma", "mi", "jo", "vi", "sâ"];
const ROW = 116;
const noop = () => () => {};

/** The month's sessions, in order. */
const MONTH = SESSIONS.filter((s) => startOf(s).getMonth() === NOW.getMonth() && startOf(s).getFullYear() === NOW.getFullYear());
const PATH = `/meeting/${ROOM}`;

export function KinetoMeet() {
  const [sent, setSent] = useSent();
  const [copied, setCopied] = useState(false);
  const host = useSyncExternalStore(noop, () => window.location.host, () => "");
  const list = useRef<HTMLUListElement>(null);

  // Open with today's session third from the top, the two before it still in view.
  useEffect(() => {
    const i = MONTH.findIndex((s) => s.id === NEXT.id);
    if (list.current && i > 2) list.current.scrollTop = (i - 2) * ROW;
  }, []);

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
    <div data-ref="kineto-meet" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0", color: T.ink }}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          maskImage: "radial-gradient(ellipse 1100px 640px at 957px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 1100px 640px at 957px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />

      <section data-ref="meet-card" aria-label={`Ședințele din ${MONTHS[NOW.getMonth()].toLowerCase()}`} className="absolute rounded-[28px] bg-white" style={{ left: 44, top: 44, width: AREA.w - 88, height: AREA.h - 88, boxShadow: SH.card }}>
        <h1 className="absolute flex items-baseline gap-3 text-[20px] font-semibold" style={{ left: 32, top: 26 }}>
          {MONTHS[NOW.getMonth()]}
          <span className="text-[14px] font-normal" style={{ color: T.mute }}>
            {MONTH.length} ședințe, date demonstrative; „Trimite linkul” doar marchează, emailul nu pleacă încă
          </span>
        </h1>

        {/* One fixed room for every session (Alex: "același link fix pentru toate ședințele"). */}
        <div className="absolute flex items-center gap-[14px]" style={{ right: 28, top: 16 }}>
          <span className="text-[15px]" style={{ color: T.mute }}>
            Același link pentru toate ședințele
          </span>
          <span className="flex h-[46px] items-center gap-[10px] rounded-[23px] pr-[6px] pl-[18px] text-[15px]" style={{ background: T.well }}>
            <Link2 className="size-[18px]" strokeWidth={1.8} aria-hidden />
            <span data-ref="room-link">{host ? `${host}${PATH}` : PATH}</span>
            <button
              type="button"
              data-ref="copy-link"
              onClick={copy}
              aria-label={copied ? "Linkul a fost copiat" : "Copiază linkul"}
              className="lb-control grid size-[34px] place-items-center rounded-full bg-white"
              style={{ boxShadow: SH.control }}
            >
              {copied ? <Check className="size-[16px]" strokeWidth={2.2} aria-hidden /> : <Copy className="size-[16px]" strokeWidth={1.8} aria-hidden />}
            </button>
          </span>
          <span className="sr-only" aria-live="polite">
            {copied ? "Copiat" : ""}
          </span>
        </div>

        <ul
          ref={list}
          aria-label="Ședințe"
          className="absolute overflow-y-auto px-[24px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{
            left: 0,
            right: 0,
            top: 78,
            bottom: 12,
            maskImage: "linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 28px), transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 10px, #000 calc(100% - 28px), transparent 100%)",
          }}
        >
          {MONTH.map((s) => (
            <Row key={s.id} s={s} sent={!!sent[s.id]} onSend={() => setSent((v) => ({ ...v, [s.id]: true }))} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function Row({ s, sent, onSend }: { s: KinetoSession; sent: boolean; onSend: () => void }) {
  const d = startOf(s);
  const past = isPast(s);
  const next = s.id === NEXT.id;
  const people = bookedFor(s);
  const shown = people.slice(0, 4);
  return (
    <li
      data-session={s.id}
      className="mt-[6px] mb-[6px] flex h-[104px] items-center gap-[26px] rounded-[22px] px-[26px]"
      style={{ background: next ? T.yellowWash : undefined, boxShadow: next ? SH.selected : undefined }}
    >
      <span className="grid size-[68px] shrink-0 place-items-center rounded-[20px] text-center" style={{ background: next ? T.yellow : T.well }}>
        <span>
          <span className="block text-[28px] leading-[28px] font-bold">{d.getDate()}</span>
          <span className="text-[14px]" style={{ color: T.mute }}>
            {WD[d.getDay()]}
          </span>
        </span>
      </span>
      <span className="w-[600px] min-w-0 shrink-0" style={{ opacity: past ? 0.72 : 1 }}>
        <span className="block truncate text-[20px] font-semibold">{s.title}</span>
        <span className="mt-1 flex items-center gap-[10px] text-[16px]" style={{ color: T.mute }}>
          {s.time}
          <Dot />
          {ZONE_LABEL[s.zone]}
          <Dot />o oră
        </span>
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-[16px]" style={{ opacity: past ? 0.72 : 1 }}>
        {shown.length > 0 && (
          <span className="flex" aria-hidden>
            {shown.map((p, i) => (
              <span key={p.name} className="grid size-[36px] place-items-center rounded-full text-[13px] font-semibold" style={{ marginLeft: i ? -6 : 0, background: T.well, boxShadow: "0 0 0 3px #fff" }}>
                {p.initials}
              </span>
            ))}
            {people.length > shown.length && (
              <span className="grid size-[36px] place-items-center rounded-full bg-white text-[13px] font-semibold" style={{ marginLeft: -6, color: T.mute, boxShadow: `0 0 0 3px #fff, inset 0 0 0 1.5px ${T.well}` }}>
                +{people.length - shown.length}
              </span>
            )}
          </span>
        )}
        <span className="text-[16px] whitespace-nowrap">
          {s.taken} din {s.seats}
          <span style={{ color: T.mute }}> rezervate</span>
        </span>
      </span>
      <span className="flex w-[440px] shrink-0 items-center justify-end gap-[12px] text-[16px]">
        {past ? (
          <span className="flex items-center gap-[6px]" style={{ color: T.mute }}>
            <Check className="size-[16px]" strokeWidth={2.2} aria-hidden />
            Ținută, {s.taken === 1 ? "a venit un pacient" : `au venit ${s.taken}`}
          </span>
        ) : (
          <>
            {s.taken === 0 ? (
              <span className="text-[15px]" style={{ color: T.mute }}>
                Niciun loc rezervat încă
              </span>
            ) : (
              <button
                type="button"
                data-ref="send-link"
                onClick={onSend}
                disabled={sent}
                title="Demonstrativ: emailul nu pleacă încă"
                className={cn("lb-control flex h-[46px] items-center gap-[8px] rounded-full px-[20px] text-[15px] font-medium", sent ? "" : "lb-fill-outline")}
                style={sent ? { color: T.mute, opacity: 1 } : undefined}
              >
                {sent ? <Check className="size-[16px]" strokeWidth={2.2} aria-hidden /> : <Mail className="size-[18px]" strokeWidth={1.75} aria-hidden />}
                {sent ? "Marcat ca trimis" : "Trimite linkul"}
              </button>
            )}
            {next && (
              <a
                href={`${PATH}?join=1`}
                data-ref="start-meeting"
                className="lb-control lb-fill-primary flex h-[52px] items-center gap-[10px] rounded-full px-[26px] text-[18px] font-semibold"
              >
                <Video className="size-[20px]" strokeWidth={1.75} aria-hidden />
                Pornește ședința
              </a>
            )}
          </>
        )}
      </span>
    </li>
  );
}

const Dot = () => <span aria-hidden className="inline-block size-[4px] shrink-0 rounded-full" style={{ background: T.mute }} />;
