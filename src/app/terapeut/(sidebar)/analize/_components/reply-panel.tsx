"use client";

import { Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { SectionTitle } from "@/components/shell/bits";
import { Textarea } from "@/components/ui/textarea";
import { CUES, type RuleKey } from "@/lib/data/catalog";
import type { Recording } from "@/lib/recording/recording";
import { setPatient, usePatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { MISTAKES, repetari, secunde, sentLabel, useToday } from "./shared";

const noSubscribe = () => () => {};
/** MediaRecorder and a microphone API exist in this browser (false on the server). */
const useCanRecord = () =>
  useSyncExternalStore(
    noSubscribe,
    () => typeof window !== "undefined" && "MediaRecorder" in window && Boolean(navigator.mediaDevices?.getUserMedia),
    () => false,
  );

const fmtLen = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

/** "3, 5 și 6" */
const listRo = (ns: number[]) => (ns.length <= 1 ? ns.join("") : `${ns.slice(0, -1).join(", ")} și ${ns[ns.length - 1]}`);

type Voice = { url: string; seconds: number };

/** Voice note: microphone → MediaRecorder → a local audio clip. Nothing leaves the browser in the demo. */
function createVoiceRecorder() {
  let mr: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let chunks: Blob[] = [];
  let startedAt = 0;
  let audio: HTMLAudioElement | null = null;
  return {
    async start(onStop: (v: Voice) => void) {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      chunks = [];
      mr = new MediaRecorder(stream);
      mr.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      mr.onstop = () => {
        stream?.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mr?.mimeType || "audio/webm" });
        onStop({ url: URL.createObjectURL(blob), seconds: Math.max(1, Math.round((performance.now() - startedAt) / 1000)) });
      };
      startedAt = performance.now();
      mr.start();
    },
    stop() {
      if (mr && mr.state !== "inactive") mr.stop();
    },
    elapsed: () => (startedAt ? (performance.now() - startedAt) / 1000 : 0),
    play(url: string, onEnd: () => void) {
      audio?.pause();
      audio = new Audio(url);
      audio.onended = onEnd;
      void audio.play().catch(onEnd);
    },
    pause() {
      audio?.pause();
    },
    dispose() {
      this.stop();
      audio?.pause();
      stream?.getTracks().forEach((t) => t.stop());
    },
  };
}

/** Right column: what the patient wrote, the mistakes the rules found, and the therapist's reply. */
export function ReplyPanel({ id, rec, note, patientName }: { id: string; rec: Recording; note: string | null; patientName: string }) {
  const s = usePatient();
  const today = useToday();
  const canRecord = useCanRecord();
  const [voiceRec] = useState(createVoiceRecorder);
  const [text, setText] = useState("");
  const [voice, setVoice] = useState<Voice | null>(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(false);
  const saved = s.replies[id];
  const first = patientName.split(" ")[0];

  useEffect(() => () => voiceRec.dispose(), [voiceRec]);
  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setElapsed(voiceRec.elapsed()), 200);
    return () => clearInterval(t);
  }, [recording, voiceRec]);

  // Mistakes in the order they hurt most: reps affected, then rule order.
  const byRule = new Map<RuleKey, number[]>();
  for (const r of rec.reps) for (const e of r.errors) byRule.set(e, [...(byRule.get(e) ?? []), r.n]);
  const mistakes = [...byRule.entries()].sort((a, b) => b[1].length - a[1].length);
  const top = mistakes[0];

  const wrongReps = rec.reps.filter((r) => !r.ok).length;
  const quick = [
    top ? `${CUES[top[0]]}. Am văzut asta la ${top[1].length === 1 ? "repetarea" : "repetările"} ${listRo(top[1])}${top[1].length === wrongReps ? ", restul arată bine" : ""}.` : null,
    `Bine lucrat, ${first}. Continuă la fel până la ora live.`,
    top ? `Lucrăm asta împreună la ora live. Până atunci fă repetările mai încet, în fața oglinzii.` : `Poți trece la seria următoare.`,
  ].filter(Boolean) as string[];

  const startVoice = async () => {
    try {
      await voiceRec.start((v) => {
        setVoice(v);
        setRecording(false);
      });
      setElapsed(0);
      setRecording(true);
    } catch {
      toast.error("Nu am primit acces la microfon", { description: "Poți trimite răspunsul doar ca text." });
    }
  };

  const send = () => {
    const body = text.trim();
    if (!body && !voice) return;
    setPatient((st) => ({ replies: { ...st.replies, [id]: { text: body, at: new Date().toISOString(), ...(voice ? { voiceSeconds: voice.seconds } : {}) } } }));
    toast.success(`Răspuns trimis lui ${patientName}`, { description: voice ? `Text și o notă vocală de ${secunde(voice.seconds)}.` : "Îl vede în aplicație, sub înregistrare." });
    setText("");
    setVoice(null);
  };

  return (
    <aside className="no-scrollbar flex min-h-0 flex-col gap-4 overflow-y-auto rounded-3xl border border-hair bg-white p-4" aria-label="Răspuns">
      <div>
        <SectionTitle>Mesajul lui {first}</SectionTitle>
        <p className={cn("mt-2 rounded-2xl rounded-tl-md bg-sunken px-3.5 py-2.5 text-[13.5px] leading-snug", note ? "text-ink" : "text-ink-2")}>{note ?? "Nu a scris nimic lângă înregistrare."}</p>
      </div>

      <div>
        <SectionTitle count={mistakes.length}>Greșeli găsite</SectionTitle>
        {mistakes.length ? (
          <ul className="mt-2 flex flex-col gap-2">
            {mistakes.map(([rule, ns]) => (
              <li key={rule} className="rounded-2xl border border-hair px-3.5 py-2.5" data-mistake={rule}>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[13.5px] font-bold text-ink">{MISTAKES[rule].name}</span>
                  <span className="shrink-0 text-[12.5px] font-semibold text-brand-ink tnum">
                    {ns.length} din {rec.reps.length}
                  </span>
                </div>
                <div className="mt-0.5 text-[12.5px] text-ink-2">
                  {ns.length === 1 ? "La repetarea" : "La repetările"} {listRo(ns)}. Indicația: <span className="font-semibold text-ink">„{CUES[rule]}”</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-[13px] text-ink-2">Regulile nu au găsit nicio greșeală în cele {repetari(rec.reps.length)}.</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <SectionTitle>Răspunsul tău</SectionTitle>
        {saved && (
          <div className="rounded-2xl bg-sunken px-3.5 py-2.5" data-saved-reply>
            <div className="text-[12px] font-semibold text-ink-2">Trimis {sentLabel(saved.at, today)}</div>
            {saved.text && <p className="mt-0.5 text-[13px] leading-snug text-ink">{saved.text}</p>}
            {saved.voiceSeconds ? <p className="mt-0.5 text-[12.5px] text-ink-2">Cu o notă vocală de {secunde(saved.voiceSeconds)}.</p> : null}
          </div>
        )}
        <div className="flex flex-col gap-1.5" role="group" aria-label="Răspunsuri rapide">
          {quick.map((q, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setText(q)}
              data-quick-reply={i}
              className="rounded-2xl border border-hair px-3 py-2 text-left text-[12.5px] leading-snug font-medium text-ink outline-none hover:bg-sunken focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {q}
            </button>
          ))}
        </div>
        <label htmlFor="reply-text" className="sr-only">
          Răspunsul pentru {patientName}
        </label>
        <Textarea
          id="reply-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Scrie-i lui ${first} ce să schimbe`}
          className="min-h-24 rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-snug md:text-[13.5px]"
        />

        {canRecord && (
          <div className="flex items-center gap-2">
            {recording ? (
              <button
                type="button"
                onClick={() => voiceRec.stop()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <Square className="size-3.5" fill="currentColor" aria-hidden />
                Oprește, {fmtLen(elapsed)}
              </button>
            ) : voice ? (
              <div className="flex h-10 flex-1 items-center gap-2 rounded-full bg-sunken pr-1 pl-1">
                <button
                  type="button"
                  onClick={() => {
                    if (playing) {
                      voiceRec.pause();
                      setPlaying(false);
                    } else {
                      setPlaying(true);
                      voiceRec.play(voice.url, () => setPlaying(false));
                    }
                  }}
                  aria-label={playing ? "Oprește nota vocală" : "Ascultă nota vocală"}
                  className="grid size-8 place-items-center rounded-full bg-white text-ink outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  {playing ? <Pause className="size-3.5" fill="currentColor" aria-hidden /> : <Play className="ml-0.5 size-3.5" fill="currentColor" aria-hidden />}
                </button>
                <span className="flex-1 text-[13px] font-semibold text-ink tnum" data-voice-length>
                  Notă vocală, {fmtLen(voice.seconds)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    voiceRec.pause();
                    setVoice(null);
                    setPlaying(false);
                  }}
                  aria-label="Șterge nota vocală"
                  className="grid size-8 place-items-center rounded-full text-ink-2 outline-none hover:bg-white hover:text-ink focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startVoice}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-hair px-3.5 text-[13px] font-semibold text-ink outline-none hover:bg-sunken focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Mic className="size-4" aria-hidden />
                Notă vocală
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={send}
          disabled={(!text.trim() && !voice) || recording}
          data-send-reply
          className="mt-1 h-11 rounded-full bg-brand text-[14px] font-bold text-white outline-none hover:bg-brand-ink focus-visible:ring-3 focus-visible:ring-ring disabled:bg-sunken disabled:text-ink-2"
        >
          {saved ? "Trimite încă un răspuns" : "Trimite răspunsul"}
        </button>
      </div>
    </aside>
  );
}
