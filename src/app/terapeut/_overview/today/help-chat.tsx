"use client";

// The patient Help tab as Alex's picture (2026-12-05, docs/refs/help.webp, from idea
// 1102): Irina's card and four ways to start a message on the left, the thread with her in the middle, the
// exercise she sent open on the right. Every box is measured from the picture (ref px x 1.048 = stage px).
// The earlier exchange is sample data. Messages typed here stay on this screen; a video picked with "Video"
// is kept in this browser (IndexedDB, help-store.ts) and never reaches Irina in this demo.
import { ChevronRight, CircleCheck, Phone, Play, Radio, RefreshCw, Send, Video, Zap, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { AppLink, box } from "../frame";
import type { buildOverview } from "../model";
import { listVideos, saveVideo, type SavedVideo } from "../tabs/help-store";
import { SH, T } from "./tokens";

type Model = ReturnType<typeof buildOverview>;

/** Colours sampled from the picture. */
export const HELP_PAGE = "#f4f6f8";
export const MUTE = "#55585c";
const BODY = "#24272b";
export const PATIENT = "#fdf6c3";
export const CTA = "#ffea19";
export const WELL = "#f2f3f5";
export const GREEN = "#34c759";

export const STARTERS: { icon: LucideIcon; label: string; text: string }[] = [
  { icon: Play, label: "Mă doare la un exercițiu", text: "Mă doare la exercițiul " },
  { icon: CircleCheck, label: "Nu știu dacă îl fac corect", text: "Nu știu dacă fac corect exercițiul " },
  { icon: Zap, label: "Pot să alerg, să urc scări?", text: "Pot să alerg sau să urc scări în săptămâna asta?" },
  { icon: Radio, label: "Vreau să mut ora live", text: "Aș vrea să mut ora live pe " },
];
const ROW_Y = [569, 636, 700, 766];

type Sent = { id: string; text: string; at: number; video?: { url: string; durationMs: number } };

export const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.round((ms % 60000) / 1000)).padStart(2, "0")}`;
export const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

/** Reads a picked video's length; 0 if the browser can't tell. */
export function videoLength(url: string): Promise<number> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => resolve(Number.isFinite(v.duration) ? v.duration * 1000 : 0);
    v.onerror = () => resolve(0);
    v.src = url;
  });
}

export function HelpChat({ m }: { m: Model }) {
  void m;
  const first = THERAPIST.name.split(" ")[0];
  const [draft, setDraft] = useState("");
  const [attached, setAttached] = useState<{ file: File; url: string; durationMs: number } | null>(null);
  const [sent, setSent] = useState<Sent[]>([]);
  const [note, setNote] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);

  // Videos sent earlier from this browser come back into the thread.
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
    const el = thread.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [sent.length]);

  const start = (text: string) => {
    setDraft(text);
    input.current?.focus();
    // Put the caret after the starter once React has written the value.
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
    <>
      {/* ---- Left: who answers, and how to start ---- */}
      <h1 className="absolute text-[44px] leading-[49px] font-bold tracking-[-0.025em]" style={{ left: 57, top: 137, color: T.ink }}>
        Întreab-o pe {first}
        <span className="block font-medium" style={{ color: T.soft }}>
          Orice despre plan.
        </span>
      </h1>

      <section data-ref="help-irina" className="absolute rounded-[26px] bg-white" style={{ ...box(32, 265, 422, 175), boxShadow: SH.card }}>
        <span className="absolute grid size-[60px] place-items-center rounded-full text-[19px] font-bold text-white" style={{ left: 26, top: 31, background: T.dark }}>
          {THERAPIST.initials}
        </span>
        <span className="absolute" style={{ left: 105, top: 33 }}>
          <span className="block text-[24px] leading-[28px] font-bold" style={{ color: T.ink }}>
            {THERAPIST.name}
          </span>
          <span className="block text-[17px] leading-[24px]" style={{ color: MUTE }}>
            {THERAPIST.role}
          </span>
        </span>
        <a href="tel:+40700000000" aria-label={`Sun-o pe ${first} (număr demonstrativ)`} className="absolute grid size-[50px] place-items-center rounded-full bg-white transition-colors hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-[#15191c]" style={{ left: 284, top: 36, boxShadow: `inset 0 0 0 1px ${T.hair}, ${SH.control}`, color: T.ink }}>
          <Phone className="size-[23px]" strokeWidth={1.9} aria-hidden />
        </a>
        <AppLink href="#meet" aria-label={`Apel video cu ${first}, în Meet`} className="absolute grid size-[50px] place-items-center rounded-full bg-white transition-colors hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-[#15191c]" style={{ left: 347, top: 36, boxShadow: `inset 0 0 0 1px ${T.hair}, ${SH.control}`, color: T.ink }}>
          <Video className="size-[24px]" strokeWidth={1.9} aria-hidden />
        </AppLink>
        <span className="absolute h-px" style={{ left: 26, right: 26, top: 111, background: T.hair }} />
        <span className="absolute flex items-center gap-[12px] text-[16px]" style={{ left: 32, top: 126, color: MUTE }}>
          <span className="size-[8px] rounded-full" style={{ background: GREEN }} aria-hidden />
          Îți răspunde de obicei în 2–5 min.
        </span>
      </section>

      <section data-ref="help-start" className="absolute rounded-[26px] bg-white" style={{ ...box(32, 466, 422, 404), boxShadow: SH.card }}>
        <h2 className="absolute text-[28px] leading-[32px] font-bold tracking-[-0.015em]" style={{ left: 26, top: 19, color: T.ink }}>
          Începe de aici
        </h2>
        {[138, 203, 268].map((y) => (
          <span key={y} aria-hidden className="absolute h-px" style={{ left: 93, right: 24, top: y, background: T.hair }} />
        ))}
        {STARTERS.map((s, i) => {
          const Icon = s.icon;
          const cy = ROW_Y[i] - 466;
          return (
            <button
              key={s.label}
              type="button"
              data-ref="help-starter"
              onClick={() => start(s.text)}
              className="group absolute flex items-center text-left text-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c] rounded-[16px]"
              style={{ left: 26, top: cy - 27, width: 372, height: 54, color: T.ink }}
            >
              <span className="grid size-[49px] shrink-0 place-items-center rounded-[14px] transition-colors group-hover:bg-[#ebedf0]" style={{ background: WELL }}>
                <Icon className="size-[24px]" strokeWidth={1.9} aria-hidden />
              </span>
              <span className="ml-[18px] flex-1 font-medium">{s.label}</span>
              <ChevronRight className="size-[22px] transition-transform group-hover:translate-x-0.5" strokeWidth={1.8} aria-hidden />
            </button>
          );
        })}
      </section>

      {/* ---- Middle: the thread ---- */}
      <section data-ref="help-thread" className="absolute rounded-[28px] bg-white" style={{ ...box(480, 117, 872, 759), boxShadow: SH.card }}>
        <div ref={thread} className="absolute overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ left: 0, top: 0, right: 0, height: 666 }}>
          <div className="relative" style={{ height: 666, marginTop: -10, marginBottom: 10 }}>
            <DayPill y={35}>Ieri</DayPill>

            {/* Patient's video message (sample) */}
            <div className="absolute rounded-[24px]" style={{ left: 265, top: 88, width: 584, height: 262, background: PATIENT }}>
              <div className="absolute overflow-hidden rounded-[14px]" style={{ left: 24, top: 17, width: 338, height: 165, background: "#22272b" }}>
                <img src="/renders/body-turn/body-01.webp" alt="" className="pointer-events-none absolute max-w-none select-none" style={{ left: -11, top: -470, width: 360 }} />
                <span className="absolute flex items-center gap-[8px] rounded-full px-[12px] text-[16px] text-white tnum" style={{ left: 12, bottom: 12, height: 32, background: "rgb(20 24 28 / 0.55)" }}>
                  <Play className="size-[14px] fill-white" strokeWidth={0} aria-hidden />
                  0:58
                </span>
              </div>
              <p className="absolute text-[19px] leading-[27px] tracking-[-0.012em]" style={{ left: 24, top: 190, right: 18, color: T.ink }}>
                La a treia repetare de genuflexiune simt o înțepătură sub rotulă. E normal?
              </p>
            </div>
            <Time right={35} y={356}>09:05</Time>

            {/* Irina's answer (sample) */}
            <span className="absolute grid size-[42px] place-items-center rounded-full text-[14px] font-bold text-white" style={{ left: 32, top: 371, background: T.dark }}>
              {THERAPIST.initials}
            </span>
            <span className="absolute text-[17px]" style={{ left: 94, top: 380, color: T.ink }}>
              {first}
            </span>
            <div className="absolute rounded-[20px] bg-white" style={{ left: 57, top: 410, width: 625, height: 103, boxShadow: `inset 0 0 0 1px ${T.hair}, 0 4px 14px -6px rgb(20 24 28 / 0.14)` }}>
              <p className="absolute text-[19px] leading-[27px]" style={{ left: 24, top: 11, right: 20, color: T.ink }}>
                Am văzut videoclipul. Genunchiul îți fuge spre interior când cobori, de acolo vine înțepătura. Fă întâi exercițiul de mai jos, apoi genuflexiunea mai încet, în fața oglinzii.
              </p>
            </div>
            <Time left={82} y={520}>18:20</Time>

            <DayPill y={547}>Azi</DayPill>
            <div className="absolute flex items-center rounded-full px-[30px] text-[19px]" style={{ right: 23, top: 600, height: 46, background: PATIENT, color: T.ink }}>
              Am făcut așa, nu mai simt înțepătura. Mulțumesc!
            </div>
            <Time right={32} y={653}>08:40 · văzut de {first}</Time>
          </div>

          {/* What the patient sends here, under the sample */}
          {sent.map((s) => (
            <div key={s.id} data-ref="help-sent" className="flex flex-col items-end px-[23px] pb-[14px]">
              <div className="max-w-[584px] rounded-[24px] px-[24px] py-[14px] text-[19px] leading-[27px]" style={{ background: PATIENT, color: T.ink }}>
                {s.video && (
                  <video src={s.video.url} controls className="mb-[10px] block max-h-[220px] rounded-[14px] bg-[#22272b]" aria-label={`Videoul tău${s.video.durationMs ? `, ${clock(s.video.durationMs)}` : ""}`} />
                )}
                {s.text}
              </div>
              <span className="mt-[6px] text-[15px]" style={{ color: MUTE }}>
                {hhmm(s.at)}
              </span>
            </div>
          ))}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <div className="absolute flex items-center rounded-full bg-white" style={{ left: 23, top: 685, width: 746, height: 54, boxShadow: `inset 0 0 0 1px #d6d8db, 0 1px 2px rgb(20 24 28 / 0.05)` }}>
            <label htmlFor="help-draft" className="sr-only">
              Mesaj pentru {THERAPIST.name}
            </label>
            <input
              id="help-draft"
              ref={input}
              value={draft}
              maxLength={500}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={attached ? "Spune-i ce să vadă în video..." : `Scrie-i ${first === "Irina" ? "Irinei" : first}...`}
              className="h-full flex-1 rounded-full bg-transparent pl-[21px] text-[19px] outline-none placeholder:text-[#55585c] placeholder:opacity-100"
              style={{ color: T.ink }}
            />
            {attached && (
              <span data-ref="help-attached" className="mr-[10px] text-[15px] tnum" style={{ color: MUTE }}>
                video{attached.durationMs ? ` de ${clock(attached.durationMs)}` : ""}
              </span>
            )}
            <button
              type="button"
              data-ref="help-video"
              onClick={() => picker.current?.click()}
              className="mr-[2px] flex h-[48px] items-center gap-[12px] rounded-full bg-white px-[18px] text-[18px] transition-colors hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-[#15191c]"
              style={{ boxShadow: `inset 0 0 0 1px ${T.hair}, ${SH.control}`, color: T.ink }}
            >
              <Video className="size-[21px]" strokeWidth={1.7} aria-hidden />
              Video
            </button>
            <input ref={picker} type="file" accept="video/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => void pick(e.target.files?.[0])} />
          </div>
          <button
            type="submit"
            data-ref="help-send"
            aria-label={`Trimite-i lui ${first}`}
            className="absolute grid size-[63px] place-items-center rounded-full transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
            style={{ left: 782, top: 681, background: CTA, boxShadow: SH.cta, color: T.ink }}
          >
            <Send className="size-[23px]" strokeWidth={1.8} aria-hidden />
          </button>
        </form>
      </section>
      <p data-ref="help-note" aria-live="polite" className="absolute text-[13px]" style={{ left: 503, top: 880, color: MUTE }}>
        {note || "Conversație cu date demonstrative."}
      </p>

      {/* ---- Right: the exercise Irina sent ---- */}
      <section data-ref="help-exercise" className="absolute rounded-[28px] bg-white" style={{ ...box(1374, 118, 518, 758), boxShadow: SH.card }}>
        <div className="absolute overflow-hidden rounded-[20px]" style={{ left: 16, top: 18, width: 486, height: 250, background: WELL }}>
          <img src="/renders/body-turn/body-01.webp" alt="Coapsele, din față" className="pointer-events-none absolute max-w-none select-none" style={{ left: -97, top: -537, width: 553 }} />
          <svg aria-hidden className="absolute inset-0" width="486" height="250" fill="none">
            <path d="M268 161 H 300 C 318 161 318 166 340 166" stroke={T.ink} strokeWidth="1.6" />
            <circle cx="268" cy="161" r="8" fill="white" stroke={T.ink} strokeWidth="1.6" />
            <circle cx="268" cy="161" r="3.4" fill={T.ink} />
          </svg>
          <span className="absolute flex items-center rounded-full px-[20px] text-[15px] font-medium text-white" style={{ left: 336, top: 149, height: 33, background: T.dark }}>
            Banda fesieră
          </span>
        </div>
        <h2 className="absolute text-[34px] leading-[40px] font-bold tracking-[-0.02em]" style={{ left: 36, top: 287, color: T.ink }}>
          Pod fesier cu bandă
        </h2>
        <p className="absolute text-[20px] leading-[27px]" style={{ left: 36, top: 333, right: 34, color: BODY }}>
          Banda deasupra genunchilor. Împinge-i spre exterior când ridici șoldurile, pentru a activa corect fesierii.
        </p>
        {[
          { y: 464, label: "Mușchi activați", sub: "Fesieri, stabilizatori ai șoldului", icon: <Glutes /> },
          { y: 536, label: "Dozaj", sub: "3 serii × 12 repetări", icon: <RefreshCw className="size-[34px]" strokeWidth={1.8} color={T.ink} aria-hidden /> },
          { y: 607, label: "Echipament", sub: "Bandă elastică", icon: <Band /> },
        ].map((r) => (
          <div key={r.label} className="absolute flex items-center" style={{ left: 36, top: r.y - 29, height: 58 }}>
            <span className="grid h-[58px] w-[108px] place-items-center rounded-full" style={{ background: WELL }}>
              {r.icon}
            </span>
            <span className="ml-[22px] -mt-[8px]">
              <span className="block text-[19px] leading-[21px] font-bold" style={{ color: T.ink }}>
                {r.label}
              </span>
              <span className="block text-[18px] leading-[24px]" style={{ color: MUTE }}>
                {r.sub}
              </span>
            </span>
          </div>
        ))}
        <Link
          href="/exercitiu/pod-fesier"
          data-ref="help-do"
          className="absolute flex items-center justify-center gap-[16px] rounded-full text-[26px] font-bold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
          style={{ left: 29, top: 665, width: 465, height: 61, background: CTA, boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.5), 0 2px 4px -1px rgb(140 125 0 / 0.16)", color: T.ink }}
        >
          <Play className="size-[22px] fill-current" strokeWidth={0} aria-hidden />
          Fă-l acum
        </Link>
      </section>
    </>
  );
}

function DayPill({ y, children }: { y: number; children: React.ReactNode }) {
  return (
    <span className="absolute flex h-[31px] -translate-x-1/2 items-center rounded-full px-[27px] text-[16px]" style={{ left: 452, top: y, background: WELL, color: T.ink }}>
      {children}
    </span>
  );
}

function Time({ y, left, right, children }: { y: number; left?: number; right?: number; children: React.ReactNode }) {
  return (
    <span className="absolute text-[16px] tnum" style={{ top: y, left, right, color: MUTE }}>
      {children}
    </span>
  );
}

/** The picture's yellow glutes mark: two solid lobes with a thin outline and short hip lines. */
export function Glutes() {
  return (
    <svg aria-hidden width="62" height="48" viewBox="0 0 54 42">
      <g style={{ fill: "#fde74c", stroke: T.ink, strokeWidth: 1.4, strokeLinejoin: "round" }}>
        <path d="M27 8 C 21 5 10 7 9 19 C 8 29 15 34 21 32 C 25 31 27 27 27 22 Z" />
        <path d="M27 8 C 33 5 44 7 45 19 C 46 29 39 34 33 32 C 29 31 27 27 27 22 Z" />
      </g>
      <path d="M10 6 C 10 9 10 11 10 13 M44 6 C 44 9 44 11 44 13 M12 31 L 10 37 M42 31 L 44 37" style={{ fill: "none", stroke: T.ink, strokeWidth: 1.4, strokeLinecap: "round" }} />
    </svg>
  );
}

/** The picture's yellow band: a flat stretched loop seen from the side. */
export function Band() {
  return (
    <svg aria-hidden width="70" height="30" viewBox="0 0 64 26">
      <g transform="rotate(-3 32 13)">
        <ellipse cx="32" cy="13.5" rx="28" ry="8.5" style={{ fill: "#fde74c", stroke: T.ink, strokeWidth: 1.4 }} />
        <ellipse cx="32" cy="11" rx="24" ry="4" style={{ fill: WELL, stroke: T.ink, strokeWidth: 1.2 }} />
      </g>
    </svg>
  );
}
