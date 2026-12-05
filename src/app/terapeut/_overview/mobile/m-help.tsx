"use client";

// Help on a phone: a chat screen. Irina's card on top, the thread (the desktop's sample exchange, with the exercise
// she sent as a card inside her answer), the four starters when the composer is empty, and the composer pinned above
// the tab bar. Messages and videos behave as in today/help-chat.tsx: they stay in this browser and never reach Irina.
/* eslint-disable @next/next/no-img-element -- crops of the body render */
import { ChevronRight, Phone, Play, Send, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { AppLink } from "../frame";
import { listVideos, saveVideo, type SavedVideo } from "../tabs/help-store";
import { STARTERS, WELL, videoLength } from "../today/help-chat";
import { SH, T } from "../today/tokens";
import { MCard, NAV_H, ROUND, ROUND_STYLE } from "./ui";

type Sent = { id: string; text: string; at: number; video?: { url: string; durationMs: number } };
const MUTE = "#55585c";
// The desktop Help moved to the shared chat-ui.tsx; these are the values its picture copy used.
const PATIENT = "#fdf6c3";
const CTA = "#ffea19";
const GREEN = "#34c759";
const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.round((ms % 60000) / 1000)).padStart(2, "0")}`;
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function MHelp() {
  const first = THERAPIST.name.split(" ")[0];
  const [draft, setDraft] = useState("");
  const [attached, setAttached] = useState<{ file: File; url: string; durationMs: number } | null>(null);
  const [sent, setSent] = useState<Sent[]>([]);
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let alive = true;
    listVideos().then(
      (list) => alive && setSent(list.slice().reverse().map((v: SavedVideo) => ({ id: v.id, text: v.message, at: v.at, video: { url: URL.createObjectURL(v.blob), durationMs: v.durationMs } }))),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (sent.length) end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [sent.length]);

  const start = (text: string) => {
    setDraft(text);
    input.current?.focus();
    setTimeout(() => input.current?.setSelectionRange(text.length, text.length), 0);
  };

  const pick = async (file: File | undefined) => {
    if (!file) return;
    if (attached) URL.revokeObjectURL(attached.url);
    const url = URL.createObjectURL(file);
    setAttached({ file, url, durationMs: await videoLength(url) });
    setNote("");
    input.current?.focus();
  };

  const send = async () => {
    const text = draft.trim();
    if (!text && !attached) return;
    const item: Sent = { id: newId(), text, at: Date.now(), ...(attached ? { video: { url: attached.url, durationMs: attached.durationMs } } : {}) };
    if (attached) {
      try {
        await saveVideo({ id: item.id, blob: attached.file, message: text, at: item.at, durationMs: attached.durationMs, source: "file", name: attached.file.name });
        setNote("Videoul e salvat în acest browser. În demo nu ajunge la Irina.");
      } catch {
        setNote("Nu am putut salva videoul în browser. Încearcă unul mai scurt.");
        return;
      }
    } else {
      setNote("Mesaj demonstrativ: rămâne pe acest ecran.");
    }
    setSent((s) => [...s, item]);
    setDraft("");
    setAttached(null);
  };

  return (
    <div data-ref="m-help" style={{ paddingBottom: 76 }}>
      {/* Who answers */}
      <MCard label={THERAPIST.name} className="mt-4 flex items-center gap-3 p-4">
        <span className="relative grid size-[48px] shrink-0 place-items-center rounded-full text-[16px] font-bold text-white" style={{ background: T.dark }}>
          {THERAPIST.initials}
          <span className="absolute right-0 bottom-0 size-[12px] rounded-full border-2 border-white" style={{ background: GREEN }} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] leading-[21px] font-bold" style={{ color: T.ink }}>
            {THERAPIST.name}
          </span>
          <span className="block text-[13px]" style={{ color: MUTE }}>
            Răspunde de obicei în 2–5 min.
          </span>
        </span>
        <a href="tel:+40700000000" aria-label={`Sun-o pe ${first} (număr demonstrativ)`} className={ROUND} style={ROUND_STYLE}>
          <Phone className="size-[18px]" strokeWidth={1.9} aria-hidden />
        </a>
        <AppLink href="#meet" aria-label={`Apel video cu ${first}, în Meet`} className={ROUND} style={ROUND_STYLE}>
          <Video className="size-[19px]" strokeWidth={1.9} aria-hidden />
        </AppLink>
      </MCard>

      {/* The thread */}
      <div className="mt-4 flex flex-col">
        <DayPill>Ieri</DayPill>
        <div className="mt-3 ml-auto w-[86%] rounded-[20px] rounded-br-[6px] p-2.5" style={{ background: PATIENT }}>
          <div className="relative h-[140px] overflow-hidden rounded-[14px]" style={{ background: "#22272b" }}>
            <img src="/renders/body-turn/body-01.webp" alt="" className="pointer-events-none absolute max-w-none select-none" style={{ left: -8, top: -400, width: 300 }} />
            <span className="absolute bottom-2 left-2 flex h-[28px] items-center gap-1.5 rounded-full px-2.5 text-[13px] text-white tnum" style={{ background: "rgb(20 24 28 / 0.55)" }}>
              <Play className="size-[12px] fill-white" strokeWidth={0} aria-hidden />
              0:58
            </span>
          </div>
          <p className="mt-2 px-1.5 text-[15px] leading-[21px]" style={{ color: T.ink }}>
            La a treia repetare de genuflexiune simt o înțepătură sub rotulă. E normal?
          </p>
        </div>
        <Time right>09:05</Time>

        <div className="mt-3 flex items-end gap-2">
          <span className="grid size-[30px] shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: T.dark }}>
            {THERAPIST.initials}
          </span>
          <div className="w-[86%] rounded-[20px] rounded-bl-[6px] bg-white p-3" style={{ boxShadow: `inset 0 0 0 1px ${T.hair}, 0 4px 14px -6px rgb(20 24 28 / 0.14)` }}>
            <p className="text-[15px] leading-[21px]" style={{ color: T.ink }}>
              Am văzut videoclipul. Genunchiul îți fuge spre interior când cobori, de acolo vine înțepătura. Fă întâi exercițiul de mai jos, apoi genuflexiunea mai încet, în fața oglinzii.
            </p>
            {/* The exercise she sent */}
            <div data-ref="m-help-exercise" className="mt-3 overflow-hidden rounded-[16px]" style={{ background: WELL }}>
              <div className="relative h-[120px] overflow-hidden">
                <img src="/renders/body-turn/body-01.webp" alt="Coapsele, din față" className="pointer-events-none absolute max-w-none select-none" style={{ left: -40, top: -330, width: 340 }} />
                <span className="absolute top-[64px] right-3 flex h-[26px] items-center rounded-full px-3 text-[12px] font-medium text-white" style={{ background: T.dark }}>
                  Banda fesieră
                </span>
              </div>
              <div className="p-3">
                <h3 className="text-[17px] leading-[21px] font-bold" style={{ color: T.ink }}>
                  Pod fesier cu bandă
                </h3>
                <p className="mt-1 text-[13px] leading-[18px]" style={{ color: "#24272b" }}>
                  Banda deasupra genunchilor. Împinge-i spre exterior când ridici șoldurile.
                </p>
                <p className="mt-1.5 text-[13px]" style={{ color: MUTE }}>
                  3 serii × 12 repetări · bandă elastică
                </p>
                <Link href="/exercitiu/pod-fesier" data-ref="m-help-do" className="mt-3 flex h-[44px] items-center justify-center gap-2 rounded-full text-[15px] font-bold active:scale-[0.98]" style={{ background: CTA, color: T.ink, boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.5), 0 2px 4px -1px rgb(140 125 0 / 0.16)" }}>
                  <Play className="size-[14px] fill-current" strokeWidth={0} aria-hidden />
                  Fă-l acum
                </Link>
              </div>
            </div>
          </div>
        </div>
        <Time left>{first} · 18:20</Time>

        <DayPill>Azi</DayPill>
        <div className="mt-3 ml-auto max-w-[86%] rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[15px] leading-[21px]" style={{ background: PATIENT, color: T.ink }}>
          Am făcut așa, nu mai simt înțepătura. Mulțumesc!
        </div>
        <Time right>08:40 · văzut de {first}</Time>

        {sent.map((s) => (
          <div key={s.id} data-ref="m-help-sent" className="mt-3 flex flex-col items-end">
            <div className="max-w-[86%] rounded-[20px] rounded-br-[6px] px-4 py-2.5 text-[15px] leading-[21px]" style={{ background: PATIENT, color: T.ink }}>
              {s.video && <video src={s.video.url} controls className="mb-2 block max-h-[200px] rounded-[12px] bg-[#22272b]" aria-label={`Videoul tău${s.video.durationMs ? `, ${clock(s.video.durationMs)}` : ""}`} />}
              {s.text}
            </div>
            <span className="mt-1 text-[12px]" style={{ color: MUTE }}>
              {hhmm(s.at)}
            </span>
          </div>
        ))}
        <p data-ref="m-help-note" aria-live="polite" className="mt-4 text-center text-[12px]" style={{ color: MUTE }}>
          {note || "Conversație cu date demonstrative."}
        </p>
        <div ref={end} />
      </div>

      {/* How to start */}
      {!draft && !attached && (
        <section aria-label="Începe de aici" className="mt-4">
          <h2 className="mb-2 text-[15px] font-semibold" style={{ color: T.ink }}>
            Începe de aici
          </h2>
          <MCard as="div" className="divide-y overflow-hidden" style={{ borderColor: T.hair }}>
            {STARTERS.map((s) => {
              const Icon = s.icon;
              return (
                <button key={s.label} type="button" data-ref="m-help-starter" onClick={() => start(s.text)} className="flex min-h-[54px] w-full items-center gap-3 px-4 text-left text-[15px] font-medium active:bg-[#f6f6f7]" style={{ color: T.ink, borderColor: T.hair }}>
                  <span className="grid size-[36px] shrink-0 place-items-center rounded-[11px]" style={{ background: WELL }}>
                    <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden />
                  </span>
                  <span className="flex-1">{s.label}</span>
                  <ChevronRight className="size-[18px]" strokeWidth={1.8} style={{ color: MUTE }} aria-hidden />
                </button>
              );
            })}
          </MCard>
        </section>
      )}

      {/* Composer, pinned above the tab bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="fixed inset-x-0 z-30 flex items-center gap-2 border-t bg-white/95 px-3 py-2.5 backdrop-blur"
        style={{ bottom: `calc(${NAV_H}px + env(safe-area-inset-bottom))`, borderColor: T.hair }}
      >
        <div className="flex h-[46px] min-w-0 flex-1 items-center rounded-full bg-white" style={{ boxShadow: "inset 0 0 0 1px #d6d8db" }}>
          <label htmlFor="m-help-draft" className="sr-only">
            Mesaj pentru {THERAPIST.name}
          </label>
          <input
            id="m-help-draft"
            ref={input}
            value={draft}
            maxLength={500}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={attached ? "Spune-i ce să vadă…" : `Scrie-i ${first === "Irina" ? "Irinei" : first}…`}
            className="h-full min-w-0 flex-1 rounded-full bg-transparent pl-4 text-[16px] outline-none placeholder:text-[#55585c] placeholder:opacity-100"
            style={{ color: T.ink }}
          />
          {attached && (
            <span data-ref="m-help-attached" className="mr-1 shrink-0 text-[12px] tnum" style={{ color: MUTE }}>
              video{attached.durationMs ? ` ${clock(attached.durationMs)}` : ""}
            </span>
          )}
          <button type="button" data-ref="m-help-video" aria-label="Trimite un video" onClick={() => picker.current?.click()} className="mr-1 grid size-[38px] shrink-0 place-items-center rounded-full" style={{ color: T.ink }}>
            <Video className="size-[20px]" strokeWidth={1.7} aria-hidden />
          </button>
          <input ref={picker} type="file" accept="video/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void pick(e.target.files?.[0])} />
        </div>
        <button type="submit" data-ref="m-help-send" aria-label={`Trimite-i lui ${first}`} className="grid size-[46px] shrink-0 place-items-center rounded-full active:scale-95" style={{ background: CTA, boxShadow: SH.cta, color: T.ink }}>
          <Send className="size-[19px]" strokeWidth={1.8} aria-hidden />
        </button>
      </form>
    </div>
  );
}

function DayPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="mx-auto mt-3 flex h-[26px] items-center rounded-full px-4 text-[13px]" style={{ background: WELL, color: T.ink }}>
      {children}
    </span>
  );
}

function Time({ left, right, children }: { left?: boolean; right?: boolean; children: React.ReactNode }) {
  return (
    <span className={`mt-1 text-[12px] tnum ${right ? "self-end" : ""} ${left ? "ml-[38px]" : ""}`} style={{ color: MUTE }}>
      {children}
    </span>
  );
}
