"use client";

// Help: contact the physiotherapist and send her a video. The centre column films (or takes a file from
// the phone); the panel holds the message, the "Trimite" action and the videos kept so far. The demo has
// no backend, so a sent video is saved in this browser (IndexedDB) and the screen says it goes no further.
import { Camera, Clock3, PenLine, Play, Send, Upload, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CUES } from "@/lib/data/catalog";
import { THERAPIST } from "@/lib/data/sample";
import { AREA, C, Chips, ContactPill, HeadCard, MetaBoxes, PANEL_RIGHT, PW, Panel, PillRow, ScrollBox, SectionLabel, box } from "../frame";
import type { OverviewModel } from "../model";
import { HelpRecorder, LIMIT_MS, clock, type Take, type Viewing } from "./help-recorder";
import { listVideos, saveVideo, type SavedVideo } from "./help-store";

const pad = (n: number) => String(n).padStart(2, "0");
const day = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
};
const dayTime = (ms: number) => `${day(ms)}, ${pad(new Date(ms).getHours())}:${pad(new Date(ms).getMinutes())}`;
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

// Panel body (AREA.body: x 742-1888, y 340-865): the saved videos on the left, running the full height,
// and the message with the earlier exchange on the right. Both columns end on the same line.
const B = AREA.body;
const TOP = B.y + 30; // under the section labels
const BOTTOM = B.y + B.h;
const L = { x: B.x, w: 300 };
const R = { x: B.x + L.w + 28, w: B.w - L.w - 28 };
const LIST_H = BOTTOM - TOP;
const TILE_H = 154;
const COMPOSE_H = 256;
const EX_LABEL = TOP + COMPOSE_H + 24;
const EX_TOP = EX_LABEL + 30;
const EX_H = BOTTOM - EX_TOP;
/** The patient's note is short, the reply long: give the reply the wider card. */
const EX_W = 330;

type Status = { kind: "saved"; at: number } | { kind: "error"; text: string } | null;

export function HelpTab({ m }: { m: OverviewModel }) {
  const first = THERAPIST.name.split(" ")[0];
  const [take, setTake] = useState<Take | null>(null);
  // The camera starts on the patient's tap, not on arrival: many links lead here.
  const [cam, setCam] = useState({ on: false, attempt: 0 });
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState<SavedVideo[]>([]);
  const [viewing, setViewing] = useState<{ id: string; url: string } | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [saving, setSaving] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const urls = useRef({ take: "", viewing: "" });

  useEffect(() => {
    let alive = true;
    listVideos().then(
      (list) => alive && setSaved(list),
      () => alive && setStatus({ kind: "error", text: "Browserul nu ne lasă să citim videourile salvate." }),
    );
    return () => {
      alive = false;
    };
  }, []);

  // Free the object URLs when the tab closes.
  useEffect(() => {
    const u = urls.current;
    return () => {
      if (u.take) URL.revokeObjectURL(u.take);
      if (u.viewing) URL.revokeObjectURL(u.viewing);
    };
  }, []);

  const replaceTake = (t: Take | null) => {
    if (take && take.url !== t?.url) URL.revokeObjectURL(take.url);
    urls.current.take = t?.url ?? "";
    setTake(t);
    if (t) setStatus(null);
  };
  const leaveViewing = () => {
    if (viewing) URL.revokeObjectURL(viewing.url);
    urls.current.viewing = "";
    setViewing(null);
  };
  const openSaved = (v: SavedVideo) => {
    if (viewing?.id === v.id) return leaveViewing();
    if (viewing) URL.revokeObjectURL(viewing.url);
    const url = URL.createObjectURL(v.blob);
    urls.current.viewing = url;
    setViewing({ id: v.id, url });
  };
  const camera = (on: boolean) => setCam((c) => ({ on, attempt: on ? c.attempt + 1 : c.attempt }));
  const showCamera = () => {
    leaveViewing();
    if (!take && !cam.on) camera(true);
  };

  const send = async () => {
    if (!take || saving) return;
    setSaving(true);
    const item: SavedVideo = { id: newId(), blob: take.blob, message: message.trim(), at: Date.now(), durationMs: take.durationMs, source: take.source, ...(take.name ? { name: take.name } : {}) };
    try {
      await saveVideo(item);
      setSaved((s) => [item, ...s]);
      setMessage("");
      replaceTake(null);
      camera(false);
      setStatus({ kind: "saved", at: item.at });
    } catch (e) {
      const quota = e instanceof DOMException && e.name === "QuotaExceededError";
      setStatus({ kind: "error", text: quota ? "Nu mai e loc în browser pentru acest video. Alege unul mai scurt." : "Nu am putut salva videoul în browser. Încearcă din nou." });
    } finally {
      setSaving(false);
    }
  };

  const viewingItem = viewing ? saved.find((v) => v.id === viewing.id) : undefined;
  const view: Viewing | null = viewing && viewingItem ? { url: viewing.url, durationMs: viewingItem.durationMs, label: `Salvat ${dayTime(viewingItem.at)}` } : null;
  const step = !take ? 0 : message.trim() ? 2 : 1;

  // Sample exchange, built from the patient's own set (Date demonstrative).
  const rec = m.recommended[0];
  const reply = `${CUES[m.mainRule]}, la fiecare coborâre. ${rec ? `Înainte de set fă ${rec.name.toLowerCase()}, apoi` : "Până la ora live"} coboară mai încet, în fața oglinzii. Dacă doare, oprește-te și scrie-mi.`;

  const slotsLeft = Math.max(0, 3 - saved.length);

  return (
    <>
      <HelpRecorder take={take} onTake={replaceTake} viewing={view} onLeaveViewing={leaveViewing} cam={cam} onCamera={camera} />

      <PillRow
        items={[
          { key: "film", label: "Filmează", icon: <Video className="size-4" strokeWidth={1.5} aria-hidden />, on: step === 0, onClick: showCamera },
          { key: "write", label: "Scrie", icon: <PenLine className="size-4" strokeWidth={1.5} aria-hidden />, on: step === 1, onClick: () => textRef.current?.focus() },
          { key: "send", label: "Trimite", icon: <Send className="size-4" strokeWidth={1.5} aria-hidden />, on: step === 2, onClick: () => sendRef.current?.focus() },
        ]}
      />
      <Panel label={`Ajutor: ${THERAPIST.name}`} />
      <HeadCard
        line={THERAPIST.clinic.split(",")[0]}
        title="Întreab-o pe"
        sub={THERAPIST.name}
        badge={{ icon: <Video className="size-5" strokeWidth={1.5} />, label: "Arată camera", onClick: showCamera }}
      />
      {/* The pill's message circle opens the message box here instead of reloading this tab. */}
      <div
        className="contents"
        onClickCapture={(e) => {
          const a = (e.target as Element).closest("a");
          if (a && a.getAttribute("href") === "#help") {
            e.preventDefault();
            textRef.current?.focus();
          }
        }}
      >
        <ContactPill initials={THERAPIST.initials} line1="Kinetoterapeutul tău" line2={THERAPIST.name} msgHref="#help" msgLabel={`Scrie-i un mesaj lui ${first}`} />
      </div>
      <MetaBoxes
        a={
          <span>
            cel mult
            <br />
            {LIMIT_MS / 60_000} minut
          </span>
        }
      />
      <Chips
        items={[
          { label: "Videouri", value: saved.length, on: saved.length > 0 },
          { label: "Răspunsuri", value: 1 },
        ]}
      />

      {/* ---- Left column: the videos kept so far (runs the body's full height) ---- */}
      <SectionLabel x={L.x} y={B.y}>
        Videourile tale
      </SectionLabel>
      <ScrollBox x={L.x} y={TOP} w={L.w} h={LIST_H} className="flex flex-col gap-[12px] rounded-[28px]">
        {saved.map((v) => {
          const on = viewing?.id === v.id;
          return (
            <button
              key={v.id}
              type="button"
              data-ref="help-saved"
              aria-pressed={on}
              aria-label={`${on ? "Închide" : "Pornește"} videoul din ${dayTime(v.at)}${v.message ? `: ${v.message}` : ""}`}
              onClick={() => openSaved(v)}
              className="relative shrink-0 rounded-[28px] text-left text-white"
              style={{ height: TILE_H, width: L.w, background: on ? C.dark : C.rec }}
            >
              <span className="absolute grid size-[44px] place-items-center rounded-full bg-white/25" style={{ left: 16, top: 16 }}>
                <Play className="ml-0.5 size-[17px]" strokeWidth={1.5} aria-hidden />
              </span>
              <span className="absolute text-[13px] tnum" style={{ right: 20, top: 28 }}>
                {day(v.at)}
              </span>
              <span className="absolute line-clamp-2 text-[15px] leading-[20px] font-medium" style={{ left: 20, right: 20, bottom: 46 }}>
                {v.message || (v.source === "file" ? "Video din telefon" : "Video filmat aici")}
              </span>
              <span className="absolute flex items-center gap-4 text-[13px] tnum" style={{ left: 20, bottom: 18 }}>
                {v.durationMs > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Clock3 className="size-3.5" strokeWidth={1.8} aria-hidden /> {clock(v.durationMs)}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  {v.source === "file" ? <Upload className="size-3.5" strokeWidth={1.8} aria-hidden /> : <Camera className="size-3.5" strokeWidth={1.8} aria-hidden />} {mb(v.blob.size)}
                </span>
              </span>
            </button>
          );
        })}
        {slotsLeft > 0 && (
          <div
            data-ref="help-empty"
            className="shrink-0 rounded-[28px] border-[1.5px] border-dashed px-5 pt-5 text-[15px] leading-[22px]"
            style={{ height: LIST_H - saved.length * (TILE_H + 12), borderColor: C.recOld, color: C.body }}
          >
            {saved.length ? "Următorul video apare aici." : "Aici apar videourile tale, cel mai nou sus."}
          </div>
        )}
      </ScrollBox>

      {/* ---- Right column: the message and the send action ---- */}
      <SectionLabel x={R.x} y={B.y}>
        Mesaj pentru {first}
      </SectionLabel>
      <article data-ref="help-compose" className="rounded-[26px]" style={{ ...box(R.x, TOP, R.w, COMPOSE_H), background: C.issue }}>
        <h3 className="absolute text-[21px] leading-[26px] font-medium" style={{ left: 24, top: 20 }}>
          Ce vrei să vadă {first}?
        </h3>
        <span data-ref="help-attached" className="absolute text-[13px] tnum" style={{ right: 24, top: 26, color: C.mute }}>
          {take ? (take.durationMs ? `video de ${clock(take.durationMs)}${take.source === "file" ? ", din telefon" : ""}` : "video din telefon") : "fără video încă"}
        </span>
        <label htmlFor="help-message" className="sr-only">
          Mesaj pentru {THERAPIST.name}
        </label>
        <textarea
          id="help-message"
          ref={textRef}
          value={message}
          maxLength={500}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="De exemplu: la a treia repetare simt o înțepătură în genunchi."
          className="absolute resize-none rounded-[18px] bg-white px-4 py-3 text-[15px] leading-[22px] outline-none placeholder:text-[#5c605d] focus-visible:ring-2 focus-visible:ring-[#272d2d]/30"
          style={{ left: 24, top: 62, width: R.w - 48, height: 104 }}
        />
        <p data-ref="help-status" role="status" className="absolute text-[15px] leading-[22px]" style={{ left: 24, top: 188, width: R.w - 48 - 184, color: status?.kind === "error" ? C.ink : C.body }}>
          {status?.kind === "saved" ? (
            <>
              <span className="font-medium" style={{ color: C.ink }}>
                Salvat în acest browser, {dayTime(status.at)}.
              </span>{" "}
              În demo nu ajunge la {first}.
            </>
          ) : status?.kind === "error" ? (
            status.text
          ) : (
            `În acest demo videoul rămâne în acest browser și nu ajunge la ${first}.`
          )}
        </p>
        <button
          ref={sendRef}
          type="button"
          data-ref="help-send"
          onClick={send}
          disabled={!take || saving}
          className="absolute flex items-center justify-center gap-2 rounded-full text-[15px] font-medium"
          style={{ right: 24, top: 180, width: 160, height: 56, background: take ? C.dark : C.row, color: take ? "#fff" : C.mute }}
        >
          <Send className="size-4" strokeWidth={1.6} aria-hidden />
          {saving ? "Se salvează" : "Trimite"}
        </button>
      </article>

      {/* ---- Right column, lower: one earlier exchange (sample) ---- */}
      <SectionLabel x={R.x} y={EX_LABEL}>
        Un schimb mai vechi
      </SectionLabel>
      <span className="absolute text-[13px]" style={{ right: PW - PANEL_RIGHT, top: EX_LABEL + 2, color: C.mute }}>
        Date demonstrative
      </span>
      <article data-ref="help-sample-q" className="rounded-[26px]" style={{ ...box(R.x, EX_TOP, EX_W, EX_H), background: C.issue }}>
        <h3 className="absolute text-[20px] leading-[25px] font-medium" style={{ left: 24, top: 20 }}>
          Ai scris
        </h3>
        <span className="absolute text-[13px] tnum" style={{ right: 24, top: 25, color: C.mute }}>
          {m.date}
        </span>
        <p className="absolute text-[15px] leading-[22px]" style={{ left: 24, right: 24, top: 58, color: C.body }}>
          „{m.review.note}”
        </p>
      </article>
      <article data-ref="help-sample-a" className="rounded-[26px]" style={{ ...box(R.x + EX_W + 12, EX_TOP, R.w - EX_W - 12, EX_H), background: C.issue }}>
        <h3 className="absolute text-[20px] leading-[25px] font-medium" style={{ left: 24, top: 20 }}>
          {first} a răspuns
        </h3>
        <span className="absolute text-[13px] tnum" style={{ right: 24, top: 25, color: C.mute }}>
          {m.date}
        </span>
        <p className="absolute text-[15px] leading-[22px]" style={{ left: 24, right: 24, top: 58, color: C.body }}>
          {reply}
        </p>
      </article>
    </>
  );
}
