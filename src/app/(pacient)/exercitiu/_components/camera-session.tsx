"use client";

import { Camera, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Ring, SampleBadge } from "@/components/shell/bits";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import { ExerciseVideoPlayer } from "@/components/exercise-video";
import { CUES, exerciseBySlug, type RuleKey } from "@/lib/data/catalog";
import { exerciseVideo } from "@/lib/data/exercise-videos";
import { PLAN, THERAPIST } from "@/lib/data/sample";
import { ANALYZERS } from "@/lib/pose/analyzers";
import { createCoach, type Coach, type RepMark } from "@/lib/pose/coach";
import { FPS, lerpFrame, type Frame } from "@/lib/pose/format";
import { loadLandmarker } from "@/lib/pose/landmarker";
import { markReps, toStored, type Recording } from "@/lib/recording/recording";
import { MOTION_CAMERA } from "@/lib/recording/synth";
import { setPatient, usePatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { speak } from "@/lib/voice";
import { PRIVACY_LINE, RULE_SHORT, analize, ori, placementLine, repetari, secunde, setTarget } from "./copy";
import { CAMERA_PROBLEM_TEXT, CameraError, createCameraReader, demoFrame, openCamera, stopStream, wholeBody, type CameraProblem } from "./pose-source";

type Phase = "intro" | "starting" | "running" | "summary" | "problem";
type Mode = "camera" | "demo";
type Live = { reps: RepMark[]; holdSeconds: number; metrics: { label: string; value: string }[]; frames: number };

const EMPTY: Live = { reps: [], holdSeconds: 0, metrics: [], frames: 0 };
/** The one secondary text colour on the dark overlay (solid, not faded white). */
const DIM = "text-[#cfc8be]";
const NOT_SEEN_MS = 2500;
// Clocks, read only from event handlers and the frame loop (never while rendering).
const clock = () => performance.now();
const wallClock = () => Date.now();
const CUE_MS = 2600;

type Run = {
  aspect: number;
  paused: boolean;
  read: (() => Frame | null) | null;
  coach: Coach | null;
  frames: Frame[];
  prev: Frame | null;
  last: Frame | null;
  lastTickAt: number;
  nextTick: number;
  red: number[];
  lastSeenAt: number;
  notSeen: boolean;
};

/** Screen 5, "Faci exercițiul cu camera pornită": a full-screen overlay over the app shell. */
export function CameraSession({ slug }: { slug: string }) {
  const ex = exerciseBySlug(slug)!;
  const video = exerciseVideo(slug);
  const cam = MOTION_CAMERA[ex.motion];
  const kind = ANALYZERS[ex.motion].kind;
  const target = setTarget(ex);
  const patient = usePatient();
  const reviewsLeft = Math.max(0, PLAN.reviews - patient.usedReviews);

  const [phase, setPhase] = useState<Phase>("intro");
  const [mode, setMode] = useState<Mode>("demo");
  const [loading, setLoading] = useState<"camera" | "model">("camera");
  const [problem, setProblem] = useState<CameraProblem>("other");
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [aspect, setAspect] = useState(cam.aspect);
  const [live, setLive] = useState<Live>(EMPTY);
  const [cue, setCue] = useState<{ text: string; key: number } | null>(null);
  const [notSeen, setNotSeen] = useState(false);
  const [sentId, setSentId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const sessionRef = useRef(0);
  const cueTimer = useRef<number | undefined>(undefined);
  const mutedRef = useRef(false);
  const runRef = useRef<Run>({
    aspect: cam.aspect,
    paused: false,
    read: null,
    coach: null,
    frames: [],
    prev: null,
    last: null,
    lastTickAt: 0,
    nextTick: 0,
    red: [],
    lastSeenAt: 0,
    notSeen: false,
  });

  // Leaving the screen stops the camera, the loop and any cue still speaking.
  useEffect(() => {
    const session = sessionRef;
    const raf = rafRef;
    const stream = streamRef;
    const timer = cueTimer;
    return () => {
      session.current++;
      cancelAnimationFrame(raf.current);
      stopStream(stream.current);
      stream.current = null;
      window.clearTimeout(timer.current);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const showCue = (text: string) => {
    setCue({ text, key: clock() });
    window.clearTimeout(cueTimer.current);
    cueTimer.current = window.setTimeout(() => setCue(null), CUE_MS);
    if (!mutedRef.current) speak(text);
  };

  /** One analysed frame, 10 times a second: read, keep, coach. */
  const tick = (now: number) => {
    const run = runRef.current;
    const f = run.read ? run.read() : demoFrame(ex, run.frames.length / FPS);
    if (run.read) {
      if (wholeBody(f)) run.lastSeenAt = now;
      const lost = now - run.lastSeenAt > NOT_SEEN_MS;
      if (lost !== run.notSeen) {
        run.notSeen = lost;
        setNotSeen(lost);
      }
    }
    if (!f || !run.coach) {
      run.prev = null;
      run.last = null;
      run.red = [];
      return;
    }
    run.prev = run.last ?? f;
    run.last = f;
    run.lastTickAt = now;
    const i = run.frames.length;
    run.frames.push(f);
    // Same stepping as markReps, so the live marks and the sent recording agree.
    const st = run.coach.step(f, run.aspect, i, i / FPS);
    run.red = st.redJoints;
    for (const e of st.events) if (e.type === "cue") showCue(e.text);
    setLive({ reps: st.reps, holdSeconds: st.holdSeconds, metrics: st.analysis.metrics, frames: run.frames.length });
  };

  const startLoop = () => {
    cancelAnimationFrame(rafRef.current);
    const run = runRef.current;
    run.nextTick = clock();
    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      if (run.paused) {
        run.nextTick = now;
        return;
      }
      if (now < run.nextTick) return;
      run.nextTick = now - run.nextTick > 250 ? now + 100 : run.nextTick + 100;
      tick(now);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const stopCamera = () => {
    cancelAnimationFrame(rafRef.current);
    stopStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const begin = async (m: Mode) => {
    const token = ++sessionRef.current;
    stopCamera();
    const run = runRef.current;
    Object.assign(run, { paused: false, read: null, coach: createCoach(ex.motion, { holdTarget: ex.hold }), frames: [], prev: null, last: null, red: [], notSeen: false });
    setMode(m);
    setLive(EMPTY);
    setCue(null);
    setNotSeen(false);
    setPaused(false);
    setSentId(null);
    if (m === "demo") {
      run.aspect = cam.aspect;
      setAspect(cam.aspect);
      setPhase("running");
      startLoop();
      return;
    }
    setPhase("starting");
    setLoading("camera");
    try {
      const video = videoRef.current;
      if (!video) throw new CameraError("other");
      const stream = await openCamera(video);
      if (token !== sessionRef.current) {
        stopStream(stream);
        return;
      }
      streamRef.current = stream;
      const a = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 4 / 3;
      run.aspect = a;
      setAspect(a);
      setLoading("model");
      const lm = await loadLandmarker().catch(() => {
        throw new CameraError("model");
      });
      if (token !== sessionRef.current) return;
      run.read = createCameraReader(lm, video);
      run.lastSeenAt = clock();
      setPhase("running");
      startLoop();
    } catch (e) {
      if (token !== sessionRef.current) return;
      stopCamera();
      setProblem(e instanceof CameraError ? e.problem : "other");
      setPhase("problem");
    }
  };

  const togglePause = () => {
    const next = !paused;
    runRef.current.paused = next;
    setPaused(next);
  };

  const toggleMute = () => {
    const next = !muted;
    mutedRef.current = next;
    setMuted(next);
    if (next && "speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const finish = () => {
    sessionRef.current++;
    stopCamera();
    window.clearTimeout(cueTimer.current);
    setCue(null);
    setNotSeen(false);
    setPhase("summary");
  };

  const send = () => {
    const frames = runRef.current.frames;
    if (sentId || reviewsLeft <= 0 || !frames.length) return;
    const a = runRef.current.aspect;
    const rec: Recording = {
      id: `local-${wallClock()}`,
      exercise: ex.slug,
      view: ex.view,
      aspect: a,
      fps: FPS,
      frames,
      reps: markReps(ex.slug, frames, a),
      createdAt: new Date().toISOString(),
      origin: mode === "camera" ? "camera" : "demonstrativ",
    };
    const stored = toStored(rec);
    setPatient((s) => ({ sent: [...s.sent, stored], usedReviews: s.usedReviews + 1 }));
    setSentId(rec.id);
    const left = reviewsLeft - 1;
    toast.success(`Trimis către ${THERAPIST.name}`, {
      description: left > 0 ? `Mai ai ${analize(left)} luna asta.` : "A fost ultima analiză din luna asta.",
    });
  };

  // Drawn between the 10-a-second frames so the figure moves smoothly.
  const getFrame = (now: number) => {
    const run = runRef.current;
    if (!run.last) return null;
    if (!run.prev || run.paused) return run.last;
    return lerpFrame(run.prev, run.last, Math.min(1, (now - run.lastTickAt) / 100));
  };

  const showStage = phase === "starting" || phase === "running";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#12100e] text-white" role="dialog" aria-modal="true" aria-label={`${ex.name}, cu camera`}>
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 px-3 lg:h-16 lg:px-5">
        <Link
          href={`/exercitiu/${ex.slug}`}
          className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
          aria-label="Închide și înapoi la exercițiu"
        >
          <X className="size-[18px]" aria-hidden />
        </Link>
        <div className="min-w-0 text-center">
          <p className="truncate text-[14px] font-bold tracking-[-0.01em]">{ex.name}</p>
          <p className={cn("text-[12px] font-semibold", DIM)}>{ex.dose}</p>
        </div>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          className="grid size-10 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20"
          aria-label={muted ? "Pornește vocea" : "Oprește vocea"}
        >
          {muted ? <VolumeX className="size-[18px]" aria-hidden /> : <Volume2 className="size-[18px]" aria-hidden />}
        </button>
      </header>

      {/* Always mounted so the camera can attach to it. */}
      <div className={cn("flex min-h-0 flex-1 flex-col lg:flex-row lg:gap-4 lg:px-5 lg:pb-5", !showStage && "hidden")}>
        <div className="relative mx-3 min-h-0 flex-1 overflow-hidden rounded-3xl bg-[#1f1c19] lg:mx-0">
          <video
            ref={videoRef}
            muted
            playsInline
            aria-hidden
            className={cn("absolute inset-0 size-full -scale-x-100 object-contain opacity-50", mode !== "camera" && "hidden")}
          />
          <div className={cn("absolute inset-0", mode === "demo" && "px-4 pt-14 pb-4 lg:pt-16")}>
            {phase === "running" && (
              <SkeletonCanvas
                tone="camera"
                mirror
                aspect={aspect}
                getFrame={getFrame}
                getRed={() => runRef.current.red}
                weight={1.25}
                floor={mode === "demo"}
                label={`Scheletul tău: ${ex.name}`}
              />
            )}
          </div>

          <span className="absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur-sm">
            {mode === "demo" ? "mod demonstrativ" : "imaginea rămâne pe telefon"}
          </span>

          {cue && (
            <div className="pointer-events-none absolute inset-x-3 top-14 flex justify-center lg:top-16" aria-live="assertive">
              <p
                key={cue.key}
                className="animate-in rounded-full bg-brand px-5 py-3 text-center text-[20px] leading-tight font-extrabold tracking-[-0.02em] text-ink shadow-[0_10px_30px_-10px_rgba(190,170,0,0.45)] duration-200 fade-in zoom-in-95 lg:px-7 lg:text-[26px]"
              >
                {cue.text}
              </p>
            </div>
          )}

          {phase === "running" && notSeen && !paused && (
            <div className="absolute inset-x-4 bottom-5 flex justify-center" aria-live="polite">
              <p className="rounded-full bg-white px-4 py-2.5 text-center text-[14px] font-bold text-ink">Nu te văd întreg: depărtează-te puțin</p>
            </div>
          )}

          {phase === "running" && paused && (
            <div className="absolute inset-0 grid place-items-center bg-black/35">
              <p className="rounded-full bg-white px-5 py-2.5 text-[15px] font-bold text-ink">Pauză</p>
            </div>
          )}

          {phase === "starting" && (
            <div className="absolute inset-0 grid place-items-center bg-black/55 px-6" aria-live="polite">
              <div className="flex max-w-[300px] flex-col items-center text-center">
                <span aria-hidden className="size-9 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
                <p className="mt-4 text-[16px] font-bold">{loading === "camera" ? "Pornim camera" : "Pregătim recunoașterea mișcării"}</p>
                <p className={cn("mt-1 text-[13px]", DIM)}>
                  {loading === "camera" ? "Dacă browserul te întreabă, permite camera." : "Se încarcă o singură dată și rulează doar pe telefonul tău."}
                </p>
              </div>
            </div>
          )}
        </div>

        <LivePanel
          kind={kind}
          live={live}
          target={target}
          hold={ex.hold}
          paused={paused}
          ready={phase === "running"}
          onPause={togglePause}
          onFinish={finish}
        />
      </div>

      {phase === "intro" && (
        <Centered>
          {video ? (
            <figure>
              <ExerciseVideoPlayer
                video={video}
                label={`${ex.name}: video demonstrativ`}
                className="aspect-video w-full overflow-hidden rounded-3xl bg-[#1f1c19]"
              />
              <figcaption className={cn("mt-2 text-[12px] font-semibold", DIM)}>
                Video demonstrativ: {video.channel}, pe YouTube
              </figcaption>
            </figure>
          ) : (
            <div className="relative h-[34vh] max-h-[320px] min-h-[200px] rounded-3xl bg-[#1f1c19] px-4 pt-10 pb-3">
              <MotionFigure exercise={ex.slug} tone="light" weight={1.2} />
              <span className={cn("absolute top-3.5 left-4 text-[12px] font-semibold", DIM)}>mișcare demonstrativă</span>
            </div>
          )}
          <h1 className="mt-5 text-[26px] leading-[1.1] font-bold tracking-[-0.03em] lg:text-[30px]">Faci exercițiul cu camera pornită</h1>
          <p className={cn("mt-2 text-[15px] leading-snug", DIM)}>{placementLine(ex.view)}, cu tot corpul în cadru.</p>
          <p className="mt-4 rounded-2xl bg-white/[0.07] p-4 text-[14px] leading-snug">{PRIVACY_LINE}</p>
          <div className="mt-auto space-y-2.5 pt-6">
            <button
              type="button"
              onClick={() => void begin("camera")}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand text-[15px] font-bold text-ink transition-colors hover:bg-brand-ink"
            >
              <Camera className="size-[18px]" aria-hidden />
              Pornește camera
            </button>
            <button
              type="button"
              onClick={() => void begin("demo")}
              className="flex h-12 w-full items-center justify-center rounded-full bg-white/10 text-[15px] font-bold text-white transition-colors hover:bg-white/20"
            >
              Încearcă fără cameră
            </button>
          </div>
        </Centered>
      )}

      {phase === "problem" && (
        <Centered>
          <div className="mt-[8vh] rounded-3xl bg-[#1f1c19] p-6" role="alert">
            <p className="text-[22px] leading-tight font-bold tracking-[-0.02em]">{CAMERA_PROBLEM_TEXT[problem].title}</p>
            <p className={cn("mt-2 text-[14px] leading-snug", DIM)}>{CAMERA_PROBLEM_TEXT[problem].detail}</p>
          </div>
          <div className="mt-auto space-y-2.5 pt-6">
            <button
              type="button"
              onClick={() => void begin("demo")}
              className="flex h-12 w-full items-center justify-center rounded-full bg-white text-[15px] font-bold text-ink transition-colors hover:bg-page"
            >
              Încearcă fără cameră
            </button>
            {problem !== "insecure" && problem !== "none" && (
              <button
                type="button"
                onClick={() => void begin("camera")}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-white/10 text-[15px] font-bold text-white transition-colors hover:bg-white/20"
              >
                <RotateCcw className="size-4" aria-hidden />
                Încearcă din nou
              </button>
            )}
          </div>
        </Centered>
      )}

      {phase === "summary" && (
        <Summary
          exName={ex.name}
          slug={ex.slug}
          kind={kind}
          live={live}
          mode={mode}
          reviewsLeft={reviewsLeft}
          sent={Boolean(sentId)}
          onSend={send}
          onAgain={() => setPhase("intro")}
        />
      )}
    </div>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div className="no-scrollbar flex min-h-0 flex-1 justify-center overflow-y-auto px-5 pb-6 lg:pt-4">
      <div className="flex w-full max-w-[440px] flex-col">{children}</div>
    </div>
  );
}

function LivePanel({
  kind,
  live,
  target,
  hold,
  paused,
  ready,
  onPause,
  onFinish,
}: {
  kind: "reps" | "hold" | "time";
  live: Live;
  target: number | null;
  hold?: number;
  paused: boolean;
  ready: boolean;
  onPause: () => void;
  onFinish: () => void;
}) {
  const all = [...live.reps].reverse();
  const recent = all.slice(0, 6);
  const seconds = Math.floor(live.frames / FPS);
  return (
    <section className="flex shrink-0 flex-col gap-3 px-4 pt-3 pb-4 lg:w-[380px] lg:gap-5 lg:rounded-3xl lg:bg-[#1f1c19] lg:p-6" aria-label="Seria ta">
      <div className="flex items-start gap-4 lg:flex-col lg:gap-5">
        <div className="flex shrink-0 items-center gap-3">
          {kind === "hold" && hold ? (
            <>
              <Ring value={live.holdSeconds} max={hold} size={72} stroke={7} label={`${Math.floor(live.holdSeconds)} din ${hold} secunde`}>
                <span className="text-[20px] font-extrabold tnum">{Math.floor(live.holdSeconds)}</span>
              </Ring>
              <div>
                <p className="text-[13px] font-semibold">Ții {hold} s</p>
                <p className={cn("text-[12.5px] tnum", DIM)}>{live.reps.length ? `${live.reps.length} gata` : "prima menținere"}</p>
              </div>
            </>
          ) : kind === "time" ? (
            <div>
              <p className="text-[52px] leading-none font-extrabold tracking-[-0.04em] tnum lg:text-[72px]">{seconds}</p>
              <p className={cn("mt-1 text-[12.5px] font-semibold", DIM)}>secunde</p>
            </div>
          ) : (
            <div>
              <p className="text-[52px] leading-none font-extrabold tracking-[-0.04em] tnum lg:text-[72px]" aria-live="polite">
                {live.reps.length}
              </p>
              <p className={cn("mt-1 text-[12.5px] font-semibold", DIM)}>{target ? `repetări din ${target}` : "repetări"}</p>
            </div>
          )}
        </div>

        <dl className="min-w-0 flex-1 space-y-1.5 lg:w-full lg:space-y-0 lg:divide-y lg:divide-white/10">
          {(live.metrics.length ? live.metrics : [{ label: ready ? "Aștept mișcarea" : "Se pregătește", value: "" }]).map((m) => (
            <div key={m.label} className="flex items-baseline justify-between gap-3 lg:py-2.5">
              <dt className={cn("truncate text-[12.5px] font-semibold", DIM)}>{m.label}</dt>
              <dd className="shrink-0 text-[16px] font-bold tnum lg:text-[18px]">{m.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {kind === "reps" && target && (
        <div className="hidden lg:block">
          <p className={cn("text-[12.5px] font-semibold", DIM)}>Seria</p>
          <ol className="mt-2 grid grid-cols-8 gap-1.5" aria-label="Seria, repetare cu repetare">
            {Array.from({ length: Math.max(target, live.reps.length) }, (_, i) => live.reps[i]).map((r, i) => (
              <li
                key={i}
                className={cn(
                  "grid h-9 place-items-center rounded-xl text-[12.5px] font-bold tnum",
                  !r ? "border border-dashed border-white/20 text-[#cfc8be]" : r.ok ? "bg-white/12 text-white" : "bg-brand text-ink",
                )}
              >
                {i + 1}
              </li>
            ))}
          </ol>
        </div>
      )}

      {kind !== "time" && (
        <ul className="no-scrollbar hidden min-h-0 flex-1 divide-y divide-white/10 overflow-y-auto lg:block" aria-label="Repetările, ultima sus">
          {all.length === 0 && <li className={cn("py-2.5 text-[13px]", DIM)}>Fiecare repetare apare aici, cu greșeala ei, dacă are una.</li>}
          {all.map((r) => (
            <li key={r.n} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
              <span className="font-semibold">
                {kind === "hold" ? "Menținerea" : "Repetarea"} {r.n}
              </span>
              <span className="flex items-center gap-2 font-bold">
                <span aria-hidden className={cn("size-2 rounded-full", r.ok ? "bg-white/40" : "bg-brand")} />
                {r.ok ? (r.seconds !== undefined ? `${Math.round(r.seconds)} s, bună` : "bună") : RULE_SHORT[r.errors[0]]}
              </span>
            </li>
          ))}
        </ul>
      )}

      {kind !== "time" && (
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:hidden" aria-label="Ultimele repetări">
          {recent.length === 0 && <span className={cn("h-8 rounded-full border border-dashed border-white/20 px-3 text-[12.5px] leading-[30px] font-semibold", DIM)}>Repetările apar aici</span>}
          {recent.map((r) => (
            <span
              key={r.n}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-bold whitespace-nowrap",
                r.ok ? "bg-white/10 text-white" : "bg-brand text-ink",
              )}
            >
              <span className="tnum">{r.n}</span>
              <span className="font-semibold">{r.ok ? (r.seconds !== undefined ? `${Math.round(r.seconds)} s` : "bună") : RULE_SHORT[r.errors[0]]}</span>
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2.5 lg:mt-auto">
        <button
          type="button"
          onClick={onPause}
          disabled={!ready}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-white/10 text-[15px] font-bold text-white transition-colors hover:bg-white/20 disabled:opacity-50"
        >
          {paused ? <Play className="size-4 fill-current" aria-hidden /> : <Pause className="size-4 fill-current" aria-hidden />}
          {paused ? "Continuă" : "Pauză"}
        </button>
        <button
          type="button"
          onClick={onFinish}
          className="flex h-12 flex-1 items-center justify-center rounded-full bg-white text-[15px] font-bold text-ink transition-colors hover:bg-page"
        >
          Termină
        </button>
      </div>
    </section>
  );
}

function Summary({
  exName,
  slug,
  kind,
  live,
  mode,
  reviewsLeft,
  sent,
  onSend,
  onAgain,
}: {
  exName: string;
  slug: string;
  kind: "reps" | "hold" | "time";
  live: Live;
  mode: Mode;
  reviewsLeft: number;
  sent: boolean;
  onSend: () => void;
  onAgain: () => void;
}) {
  const reps = live.reps;
  const good = reps.filter((r) => r.ok).length;
  const tally = new Map<RuleKey, number>();
  for (const r of reps) for (const e of r.errors) tally.set(e, (tally.get(e) ?? 0) + 1);
  const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
  const seconds = Math.round(live.frames / FPS);
  const empty = live.frames === 0;
  const noun = kind === "hold" ? (reps.length === 1 ? "menținere" : "mențineri") : reps.length === 1 ? "repetare" : "repetări";

  return (
    <div className="no-scrollbar flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-3 pb-6 lg:pb-10">
      <div className="my-auto h-fit w-full max-w-[460px] rounded-3xl bg-white p-5 text-ink sm:p-6" aria-label={`Rezumat: ${exName}`}>
        <p className="text-[12.5px] font-semibold text-ink-2">{mode === "demo" ? "Seria e gata, în mod demonstrativ" : "Seria e gata"}</p>

        {empty ? (
          <div className="mt-3">
            <h2 className="text-[24px] leading-tight font-bold tracking-[-0.03em]">Nu am înregistrat nicio mișcare</h2>
            <p className="mt-1.5 text-[14px] text-ink-2">Camera nu a găsit pe nimeni în cadru, așa că nu avem ce trimite. Încearcă din nou cu tot corpul în imagine.</p>
          </div>
        ) : kind === "time" ? (
          <div className="mt-3">
            <p className="text-[56px] leading-none font-extrabold tracking-[-0.04em] tnum">{seconds}</p>
            <p className="mt-1 text-[14px] font-semibold text-ink-2">{secunde(seconds)} de lucru, fără reguli de verificat la acest exercițiu.</p>
          </div>
        ) : (
          <>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="text-[56px] leading-none font-extrabold tracking-[-0.04em] tnum">{reps.length}</p>
                <p className="mt-1 text-[14px] font-semibold text-ink-2">{noun}</p>
              </div>
              <p className="pb-1 text-right text-[15px] font-bold">
                {reps.length === 0 ? "Nicio repetare încheiată" : good === reps.length ? "Toate bune" : `${good} din ${reps.length} bune`}
              </p>
            </div>
            {reps.length > 0 && (
              <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Repetările, în ordine">
                {reps.map((r) => (
                  <li
                    key={r.n}
                    className={cn(
                      "grid h-10 min-w-10 flex-1 place-items-center rounded-xl text-[13px] font-bold tnum",
                      r.ok ? "bg-sunken text-ink" : "bg-brand text-ink",
                    )}
                    title={r.ok ? `Repetarea ${r.n}: bună` : `Repetarea ${r.n}: ${RULE_SHORT[r.errors[0]]}`}
                  >
                    {r.seconds !== undefined ? `${Math.round(r.seconds)}s` : r.n}
                  </li>
                ))}
              </ol>
            )}
            {top ? (
              <div className="mt-4 rounded-2xl bg-page p-4">
                <p className="text-[13px] font-semibold text-ink-2">
                  Cel mai des: {RULE_SHORT[top[0]]}, {ori(top[1])}
                </p>
                <p className="mt-1 text-[19px] leading-tight font-bold tracking-[-0.015em]">„{CUES[top[0]]}”</p>
              </div>
            ) : (
              reps.length > 0 && (
                <p className="mt-4 rounded-2xl bg-page p-4 text-[14px] font-semibold">
                  {reps.length === 1 ? "Nicio greșeală: repetarea a fost corectă." : `Nicio greșeală: toate cele ${repetari(reps.length)} au fost corecte.`}
                </p>
              )
            )}
          </>
        )}

        <div className="mt-5">
          <button
            type="button"
            onClick={onSend}
            disabled={empty || sent || reviewsLeft <= 0}
            className="flex h-12 w-full items-center justify-center rounded-full bg-brand text-[15px] font-bold text-ink transition-colors hover:bg-brand-ink disabled:bg-sunken disabled:text-ink-2"
          >
            {sent ? "Trimis terapeutului" : "Trimite terapeutului"}
          </button>
          <p className="mt-2.5 text-[13px] leading-snug text-ink-2">
            {reviewsLeft <= 0 && !sent
              ? "Ai folosit toate analizele din luna asta, așa că setul nu se trimite. Poți lucra mai departe cu corectarea din aplicație."
              : sent
                ? `${THERAPIST.name} a primit setul. ${reviewsLeft > 0 ? `Mai ai ${analize(reviewsLeft)} luna asta.` : "A fost ultima analiză din luna asta."}`
                : `${THERAPIST.name} primește doar punctele, nu imaginea. Mai ai ${analize(reviewsLeft)} luna asta.`}
          </p>
          <SampleBadge className="mt-2.5" />
        </div>

        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={onAgain}
            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-hair text-[14px] font-bold transition-colors hover:bg-page"
          >
            <RotateCcw className="size-4" aria-hidden />
            Mai fă o serie
          </button>
          <Link
            href={`/exercitiu/${slug}`}
            className="flex h-11 flex-1 items-center justify-center rounded-full border border-hair text-[14px] font-bold transition-colors hover:bg-page"
          >
            Înapoi
          </Link>
        </div>
      </div>
    </div>
  );
}
