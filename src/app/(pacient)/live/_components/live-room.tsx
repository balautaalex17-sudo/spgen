"use client";

import { Camera, LogOut } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { SampleBadge, SectionTitle } from "@/components/shell/bits";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import { EXERCISES, exerciseBySlug, type Exercise } from "@/lib/data/catalog";
import { DEMO_ROOM, LIVE_SESSIONS, THERAPIST } from "@/lib/data/sample";
import { createCoach, type Coach } from "@/lib/pose/coach";
import { FPS, lerpFrame, packFrames, type Frame } from "@/lib/pose/format";
import { loadLandmarker } from "@/lib/pose/landmarker";
import { VIDEO_720P_BYTES_PER_S, fmtBytesPerSecond, openRoom, type Msg, type Room } from "@/lib/realtime/room";
import { MOTION_CAMERA, synthFrame } from "@/lib/recording/synth";
import { remainingLine, setPatient, usePatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { speak } from "@/lib/voice";
import { defaultLiveExercise, ori, placementLine, programExercises } from "@/app/(pacient)/exercitiu/_components/copy";
import {
  CAMERA_PROBLEM_TEXT,
  CameraError,
  createCameraReader,
  demoFrame,
  openCamera,
  stopStream,
  type CameraProblem,
} from "@/app/(pacient)/exercitiu/_components/pose-source";

type Phase = "form" | "starting" | "room";
type Mode = "camera" | "demo";
type CueCard = { text: string; from: string; key: number; at: string };

// Clocks and ids, read only from event handlers and timers (never while rendering).
const clock = () => performance.now();
const newPeerId = () => `p-${Math.random().toString(36).slice(2, 8)}`;
const timeNow = () => new Date().toTimeString().slice(0, 5);

const WEEKDAYS = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
function sessionDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[day]}, ${d} ${MONTHS[m - 1]}`;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** What one pose message weighs on the wire (2 frames, JSON), times 5 a second. */
const ESTIMATED_RATE = (() => {
  const f = synthFrame("singleLegSquat", 1.3, { noise: 0.0025, seed: 7 });
  const msg = { t: "pose", id: "p-abc123", seq: 1200, d: packFrames([f, f]) };
  return new TextEncoder().encode(JSON.stringify(msg)).length * 5;
})();

type Engine = {
  room: Room;
  id: string;
  name: string;
  exercise: Exercise;
  aspect: number;
  read: (() => Frame | null) | null;
  coach: Coach;
  timer: number;
  frames: number;
  nextFrameAt: number;
  pending: Frame[];
  lastSendAt: number;
  seq: number;
  prev: Frame | null;
  last: Frame | null;
  lastFrameAt: number;
  red: number[];
  meterAt: number;
  meterSent: number;
  others: Map<string, number>;
  /** Frames stepped through the coach (its frame index, as in markReps). */
  coachIndex: number;
  onHide: () => void;
};

/** Screen 8: join the live hour, then send only skeleton points while the therapist watches. */
export function LiveRoom() {
  const patient = usePatient();
  const program = programExercises(patient);
  const [codeTyped, setCode] = useState<string | null>(null);
  const [nameTyped, setName] = useState<string | null>(null);
  const [exTyped, setEx] = useState<string | null>(null);
  const code = codeTyped ?? DEMO_ROOM;
  const name = nameTyped ?? patient.name;
  const slug = exTyped ?? defaultLiveExercise(patient);
  const ex = exerciseBySlug(slug) ?? EXERCISES[0];
  const session = LIVE_SESSIONS.find((s) => s.code === code.trim().toUpperCase());

  const [phase, setPhase] = useState<Phase>("form");
  const [mode, setMode] = useState<Mode>("demo");
  const [problem, setProblem] = useState<CameraProblem | null>(null);
  const [joined, setJoined] = useState<{ code: string; id: string; kind: Room["kind"]; aspect: number; slug: string } | null>(null);
  const [rate, setRate] = useState(0);
  const [others, setOthers] = useState(0);
  const [therapistHere, setTherapistHere] = useState(false);
  const [cueCard, setCueCard] = useState<CueCard | null>(null);
  const [cues, setCues] = useState<CueCard[]>([]);
  const [reps, setReps] = useState({ total: 0, bad: 0 });

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const countedRef = useRef(false);
  const tokenRef = useRef(0);
  const cueTimer = useRef<number | undefined>(undefined);

  const teardown = (sayBye: boolean) => {
    const e = engineRef.current;
    engineRef.current = null;
    if (e) {
      window.clearInterval(e.timer);
      window.removeEventListener("pagehide", e.onHide);
      if (sayBye) e.room.send({ t: "bye", id: e.id });
      e.room.close();
    }
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    window.clearTimeout(cueTimer.current);
  };

  // Leaving the page says bye and closes the room.
  useEffect(() => {
    const engine = engineRef;
    const stream = streamRef;
    const timer = cueTimer;
    const token = tokenRef;
    return () => {
      token.current++;
      const e = engine.current;
      engine.current = null;
      if (e) {
        window.clearInterval(e.timer);
        window.removeEventListener("pagehide", e.onHide);
        e.room.send({ t: "bye", id: e.id });
        e.room.close();
      }
      stopStream(stream.current);
      window.clearTimeout(timer.current);
    };
  }, []);

  const onMessage = (m: Msg) => {
    const e = engineRef.current;
    if (!e) return;
    const now = clock();
    if (m.t === "roll") {
      setTherapistHere(true);
      e.room.send({ t: "hello", id: e.id, name: e.name, exercise: e.exercise.slug, aspect: e.aspect });
    } else if (m.t === "cue") {
      if (m.to !== e.id) return;
      setTherapistHere(true);
      const card = { text: m.text, from: m.from || THERAPIST.name, key: now, at: timeNow() };
      setCueCard(card);
      setCues((list) => [card, ...list].slice(0, 6));
      window.clearTimeout(cueTimer.current);
      cueTimer.current = window.setTimeout(() => setCueCard(null), 7000);
      speak(m.text);
    } else if (m.t === "hello" || m.t === "pose") {
      if (m.id !== e.id) e.others.set(m.id, now);
    } else if (m.t === "bye") {
      e.others.delete(m.id);
    }
  };

  /** Every 100 ms: make the frames due, coach them, and every 200 ms send what is new. */
  const tick = () => {
    const e = engineRef.current;
    if (!e) return;
    const now = clock();
    const fresh: Frame[] = [];
    if (e.read) {
      const f = e.read();
      if (f) fresh.push(f);
      e.nextFrameAt = now + 100;
    } else {
      // A hidden tab runs timers about once a second: catch up so the therapist still sees every frame.
      if (now - e.nextFrameAt > 1000) e.nextFrameAt = now - 1000;
      while (e.nextFrameAt <= now) {
        fresh.push(demoFrame(e.exercise, e.frames / FPS, 7));
        e.frames++;
        e.nextFrameAt += 100;
      }
    }
    let total = -1;
    let bad = 0;
    for (const f of fresh) {
      const st = e.coach.step(f, e.aspect, e.coachIndex, e.coachIndex / FPS);
      e.coachIndex++;
      e.red = st.redJoints;
      total = st.reps.length;
      bad = st.reps.filter((r) => !r.ok).length;
    }
    if (fresh.length) {
      e.prev = e.last ?? fresh[fresh.length - 1];
      e.last = fresh[fresh.length - 1];
      e.lastFrameAt = now;
      e.pending.push(...fresh);
    } else if (e.read) {
      e.prev = null;
      e.last = null;
      e.red = [];
    }
    if (total >= 0) setReps((r) => (r.total === total && r.bad === bad ? r : { total, bad }));
    // Normally 2 frames every 200 ms; after a throttled stretch, everything since the last send.
    if (e.pending.length >= 2 || (e.pending.length && now - e.lastSendAt >= 300)) {
      e.room.send({ t: "pose", id: e.id, seq: e.seq++, d: packFrames(e.pending.slice(-10)) });
      e.pending = [];
      e.lastSendAt = now;
    }
    if (now - e.meterAt >= 1000) {
      const s = e.room.stats();
      const r = ((s.sent - e.meterSent) * 1000) / (now - e.meterAt);
      e.meterAt = now;
      e.meterSent = s.sent;
      setRate(r);
      for (const [id, at] of e.others) if (now - at > 5000) e.others.delete(id);
      setOthers(e.others.size);
    }
  };

  const join = async (m: Mode) => {
    const roomCode = code.trim().toUpperCase();
    if (!roomCode) return;
    const token = ++tokenRef.current;
    teardown(true);
    setProblem(null);
    setMode(m);
    setCueCard(null);
    setCues([]);
    setReps({ total: 0, bad: 0 });
    setRate(0);
    setOthers(0);
    setTherapistHere(false);
    // Render the room first so the video element exists for the camera.
    flushSync(() => setPhase("starting"));
    let read: Engine["read"] = null;
    let aspect = MOTION_CAMERA[ex.motion].aspect;
    if (m === "camera") {
      try {
        const video = videoRef.current;
        if (!video) throw new CameraError("other");
        const stream = await openCamera(video);
        if (token !== tokenRef.current) {
          stopStream(stream);
          return;
        }
        streamRef.current = stream;
        aspect = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 4 / 3;
        const lm = await loadLandmarker().catch(() => {
          throw new CameraError("model");
        });
        if (token !== tokenRef.current) return;
        read = createCameraReader(lm, video);
      } catch (err) {
        if (token !== tokenRef.current) return;
        teardown(false);
        setProblem(err instanceof CameraError ? err.problem : "other");
        setPhase("form");
        return;
      }
    }
    const id = newPeerId();
    const now = clock();
    const engine: Engine = {
      room: openRoom(roomCode, (msg) => onMessage(msg)),
      id,
      name: name.trim() || patient.name,
      exercise: ex,
      aspect,
      read,
      coach: createCoach(ex.motion, { holdTarget: ex.hold }),
      timer: 0,
      frames: 0,
      nextFrameAt: now,
      pending: [],
      lastSendAt: now,
      seq: 0,
      prev: null,
      last: null,
      lastFrameAt: now,
      red: [],
      meterAt: now,
      meterSent: 0,
      others: new Map(),
      coachIndex: 0,
      onHide: () => engineRef.current?.room.send({ t: "bye", id }),
    };
    engineRef.current = engine;
    engine.room.send({ t: "hello", id, name: engine.name, exercise: ex.slug, aspect });
    window.addEventListener("pagehide", engine.onHide);
    engine.timer = window.setInterval(tick, 100);
    if (!countedRef.current) {
      countedRef.current = true;
      setPatient((s) => ({ usedLive: s.usedLive + 1 }));
    }
    setJoined({ code: roomCode, id, kind: engine.room.kind, aspect, slug: ex.slug });
    setPhase("room");
  };

  const leave = () => {
    tokenRef.current++;
    teardown(true);
    setJoined(null);
    setCueCard(null);
    setPhase("form");
  };

  const getFrame = (now: number) => {
    const e = engineRef.current;
    if (!e?.last) return null;
    if (!e.prev) return e.last;
    return lerpFrame(e.prev, e.last, Math.min(1, (now - e.lastFrameAt) / 100));
  };

  if (phase === "form") {
    return (
      <div className="pt-4 pb-4 lg:pt-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-[30px] leading-[1.05] font-bold tracking-[-0.03em] text-ink lg:text-[34px]">Ora live</h1>
          <SampleBadge />
        </div>
        <p className="mt-2 max-w-[560px] text-[15px] leading-snug text-ink-2">
          Faci exercițiile în grup, iar terapeutul te vede ca schelet și îți spune pe loc ce să corectezi. Nu se trimite video.
        </p>

        <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
          <form
            className="rounded-3xl border border-hair bg-white p-5"
            onSubmit={(e) => {
              e.preventDefault();
              void join("camera");
            }}
          >
            {session ? (
              <div className="rounded-2xl bg-page px-4 py-3">
                <p className="text-[13px] font-semibold text-ink-2">
                  {cap(sessionDate(session.date))}, ora {session.time}
                </p>
                <p className="mt-0.5 text-[15px] font-bold text-ink">{session.title}</p>
                <p className="mt-0.5 text-[13px] text-ink-2 tnum">
                  {THERAPIST.name}, {session.taken} din {session.seats} locuri ocupate
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-page px-4 py-3 text-[13px] text-ink-2">Codul îl primești de la terapeut, odată cu ora programată.</div>
            )}

            <div className="mt-4 space-y-3.5">
              <Field label="Codul orei" htmlFor="live-code">
                <input
                  id="live-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-11 w-full rounded-xl border border-hair bg-white px-3.5 text-[15px] font-bold tracking-[0.04em] text-ink uppercase tnum outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </Field>
              <Field label="Prenumele tău" htmlFor="live-name">
                <input
                  id="live-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="given-name"
                  className="h-11 w-full rounded-xl border border-hair bg-white px-3.5 text-[15px] font-semibold text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </Field>
              <Field label="Exercițiul din ora asta" htmlFor="live-ex">
                <select
                  id="live-ex"
                  value={slug}
                  onChange={(e) => setEx(e.target.value)}
                  className="h-11 w-full appearance-none rounded-xl border border-hair bg-white bg-[length:16px] bg-[right_12px_center] bg-no-repeat px-3.5 pr-10 text-[15px] font-semibold text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2357524b' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E")` }}
                >
                  {(program.some((e) => e.slug === slug) ? program : [...program, ex]).map((e) => (
                    <option key={e.slug} value={e.slug}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            {problem && (
              <div className="mt-4 rounded-2xl border border-hair bg-page p-4" role="alert">
                <p className="text-[14px] font-bold text-ink">{CAMERA_PROBLEM_TEXT[problem].title}</p>
                <p className="mt-1 text-[13px] leading-snug text-ink-2">{CAMERA_PROBLEM_TEXT[problem].detail}</p>
              </div>
            )}

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              <button
                type="submit"
                className="flex h-12 items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold text-white transition-colors hover:bg-brand-ink"
              >
                <Camera className="size-[18px]" aria-hidden />
                Intră cu camera
              </button>
              <button
                type="button"
                onClick={() => void join("demo")}
                className="flex h-12 items-center justify-center rounded-full border border-hair bg-white text-[15px] font-bold text-ink transition-colors hover:bg-page"
              >
                Intră fără cameră
              </button>
            </div>
            <p className="mt-3 text-center text-[13px] text-ink-2">{remainingLine(patient)}</p>
          </form>

          <section className="relative flex min-h-[380px] flex-col overflow-hidden rounded-3xl bg-ink p-5 text-white lg:min-h-0 lg:p-6" aria-label="Ce vede terapeutul">
            <p className="text-[13px] font-semibold text-[#cfc8be]">Ce vede terapeutul</p>
            <p className="mt-1 max-w-[380px] text-[20px] leading-tight font-bold tracking-[-0.02em]">Scheletul tău, nu imaginea ta. 13 puncte, de 10 ori pe secundă.</p>
            <div className="relative mt-3 min-h-[220px] flex-1">
              <MotionFigure exercise={ex.slug} tone="light" weight={1.2} />
              <span className="absolute top-0 right-0 text-[12px] font-semibold text-[#cfc8be]">mișcare demonstrativă</span>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <p className="text-[22px] font-extrabold tracking-[-0.02em] tnum">≈ {fmtBytesPerSecond(ESTIMATED_RATE)}</p>
                <p className="text-[12.5px] font-semibold text-[#cfc8be]">trimiți tu, ca schelet</p>
              </div>
              <div>
                <p className="text-[22px] font-extrabold tracking-[-0.02em] tnum">{fmtBytesPerSecond(VIDEO_720P_BYTES_PER_S)}</p>
                <p className="text-[12.5px] font-semibold text-[#cfc8be]">un apel video 720p</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const roomEx = exerciseBySlug(joined?.slug ?? slug) ?? ex;
  const kindLabel = joined?.kind === "supabase" ? "Supabase Realtime" : "în același browser (demo)";
  const times = rate > 0 ? Math.round(VIDEO_720P_BYTES_PER_S / rate) : 0;

  return (
    <div className="pt-4 pb-4 lg:pt-8" data-peer-id={joined?.id ?? ""}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-[30px] leading-[1.05] font-bold tracking-[-0.03em] text-ink lg:text-[34px]">Ora live</h1>
            <span className="rounded-full bg-white px-3 py-1 text-[13px] font-bold tracking-[0.04em] text-ink tnum ring-1 ring-hair">{joined?.code ?? code}</span>
            <SampleBadge />
          </div>
          <p className="mt-2 text-[14px] text-ink-2">
            {phase === "starting"
              ? "Intri în oră…"
              : therapistHere
                ? `${THERAPIST.name} e în oră și te vede.`
                : `Ești în oră. ${THERAPIST.name} te vede de îndată ce deschide ora.`}
          </p>
        </div>
        <button
          type="button"
          onClick={leave}
          className="flex h-10 shrink-0 items-center gap-2 rounded-full border border-hair bg-white px-4 text-[14px] font-bold text-ink transition-colors hover:bg-page"
        >
          <LogOut className="size-4" aria-hidden />
          Ieși
        </button>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
        <section className="relative h-[min(62vh,520px)] overflow-hidden rounded-3xl bg-ink lg:h-[600px]" aria-label="Scheletul tău">
          <video
            ref={videoRef}
            muted
            playsInline
            aria-hidden
            className={cn("absolute inset-0 size-full -scale-x-100 object-contain opacity-45", mode !== "camera" && "hidden")}
          />
          {/* In demo mode the figure steps down under a cue card; over a camera image it must stay aligned. */}
          <div className={cn("absolute inset-0", mode === "demo" && (cueCard ? "px-4 pt-[150px] pb-5 lg:pt-[170px]" : "px-4 pt-14 pb-5"))}>
            {phase === "room" && (
              <SkeletonCanvas
                tone="camera"
                mirror
                aspect={joined?.aspect ?? 1}
                getFrame={getFrame}
                getRed={() => engineRef.current?.red ?? []}
                weight={1.2}
                floor={mode === "demo"}
                label="Scheletul tău, așa cum îl vede terapeutul"
              />
            )}
          </div>
          <span className="absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur-sm">
            {mode === "demo" ? "mod demonstrativ" : "imaginea rămâne pe telefon"}
          </span>
          {phase === "starting" && (
            <div className="absolute inset-0 grid place-items-center bg-black/55 px-6" aria-live="polite">
              <div className="flex flex-col items-center text-center text-white">
                <span aria-hidden className="size-9 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
                <p className="mt-4 text-[16px] font-bold">{mode === "camera" ? "Pornim camera" : "Intrăm în oră"}</p>
                <p className="mt-1 text-[13px] text-[#cfc8be]">{placementLine(ex.view)}.</p>
              </div>
            </div>
          )}
          {cueCard && (
            <div className="absolute inset-x-3 top-14 lg:inset-x-5 lg:top-16" aria-live="assertive">
              <div key={cueCard.key} className="animate-in rounded-2xl bg-brand p-4 text-white shadow-[0_16px_40px_-16px_rgba(240,83,43,0.8)] duration-200 fade-in slide-in-from-top-2 lg:p-5">
                <p className="text-[13px] font-semibold">{cueCard.from} îți spune</p>
                <p className="mt-1 text-[26px] leading-[1.1] font-extrabold tracking-[-0.025em] lg:text-[32px]">{cueCard.text}</p>
              </div>
            </div>
          )}
        </section>

        <div className="space-y-4">
          <section className="rounded-3xl border border-hair bg-white p-5" aria-label="Ce trimiți">
            <p className="text-[13px] font-semibold text-ink-2">Ce trimiți acum</p>
            <p className="mt-0.5 text-[34px] leading-none font-extrabold tracking-[-0.03em] text-ink tnum" data-testid="rate">
              {rate > 0 ? fmtBytesPerSecond(rate) : "…"}
            </p>
            <div className="mt-4 space-y-2">
              <Bar label="Tu, ca schelet" value={rate} />
              <Bar label="Un apel video 720p" value={VIDEO_720P_BYTES_PER_S} muted />
            </div>
            <p className="mt-3 text-[13.5px] leading-snug text-ink">
              Nu se trimite video: doar 13 puncte pe corp, de 10 ori pe secundă
              {times > 1 ? `, adică ${ori(times)} mai puțin decât un apel video` : ""}.
            </p>
            <p className="mt-2 text-[12.5px] text-ink-2">
              Legătura: {kindLabel}
              {others > 0 ? `. În oră mai sunt ${others === 1 ? "o persoană" : `${others} persoane`}.` : "."}
            </p>
          </section>

          <section className="rounded-3xl border border-hair bg-white p-5">
            <SectionTitle count={cues.length}>Indicații primite</SectionTitle>
            {cues.length === 0 ? (
              <p className="mt-2 text-[13.5px] leading-snug text-ink-2">Când terapeutul vede ceva de corectat, indicația apare mare pe ecran și o auzi.</p>
            ) : (
              <ul className="mt-2 divide-y divide-hair">
                {cues.map((c) => (
                  <li key={c.key} className="flex items-baseline justify-between gap-3 py-2">
                    <span className="text-[14px] font-bold text-ink">{c.text}</span>
                    <span className="shrink-0 text-[12.5px] text-ink-2 tnum">{c.at}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="flex items-center justify-between gap-4 rounded-3xl border border-hair bg-white p-5">
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink-2">Exercițiul tău</p>
              <Link href={`/exercitiu/${roomEx.slug}`} className="mt-0.5 block truncate text-[15px] font-bold text-ink underline decoration-hair underline-offset-4 hover:decoration-ink">
                {roomEx.name}
              </Link>
              <p className="mt-0.5 text-[12.5px] text-ink-2">{roomEx.dose}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-[30px] leading-none font-extrabold tracking-[-0.03em] text-ink tnum">{reps.total}</p>
              <p className="mt-1 text-[12.5px] text-ink-2 tnum">{reps.bad ? `${reps.bad} cu greșeli` : "repetări"}</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-ink-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function Bar({ label, value, muted }: { label: string; value: number; muted?: boolean }) {
  const pct = Math.max(0.6, Math.min(100, (value / VIDEO_720P_BYTES_PER_S) * 100));
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
        <span className="font-semibold text-ink-2">{label}</span>
        <span className="font-bold text-ink tnum">{value > 0 ? fmtBytesPerSecond(value) : "…"}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-sunken">
        <div className={cn("h-full rounded-full", muted ? "bg-ink/80" : "bg-brand")} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
