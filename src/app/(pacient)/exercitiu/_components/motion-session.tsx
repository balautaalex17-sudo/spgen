"use client";

// "Începe exercițiul" for the exercises scored live with MediaPipe Pose (TRACKED_EXERCISES): the same
// pipeline as /demo — Pose Landmarker (heavy on the GPU, full on the CPU), the facing fix on front views,
// One Euro smoothing — then each exercise's tracker (src/lib/motion-trackers.ts).
// The camera image stays in the browser. Colours are the patient Overview's (today/tokens.ts).
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { Camera, Film, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { T, SH } from "@/app/terapeut/_overview/today/tokens";
import { ExerciseVideoPlayer } from "@/components/exercise-video";
import { exerciseBySlug } from "@/lib/data/catalog";
import { exerciseVideo } from "@/lib/data/exercise-videos";
import { CAMERA_CHECKS } from "@/lib/motion-checks";
import { LandmarkSmoother, type Pt, type Side } from "@/lib/motion";
import {
  FAULT_CUE,
  FAULT_SHORT,
  HAND_RO,
  KNEE_LIMIT_CM,
  SIDE_RO,
  TRACKERS,
  cm1,
  highlightAll,
  type AnyFault,
  type Reading,
  type TrackOut,
  type TrackedKind,
  type Tracker,
} from "@/lib/motion-trackers";
import { createPoseLandmarker } from "@/lib/pose-model";
import { FacingFix, relabel } from "@/lib/replay";
import { drawSkeleton } from "@/lib/skeleton-draw";
import { speak } from "@/lib/voice";
import { setTarget } from "./copy";
import { ExerciseBody, hasExerciseBody } from "./exercise-body";
import { CAMERA_PROBLEM_TEXT, CameraError, openCamera, stopStream, type CameraProblem } from "./pose-source";

const RED = "#e5483d";

type Phase = "intro" | "starting" | "running" | "summary" | "problem";
type Source = "camera" | "file";
type Model = { status: "loading" } | { status: "ready"; name: string } | { status: "error" };
type Rep = { n: number; side: Side; faults: AnyFault[]; seconds?: number };
type KneeOver = { count: number; peak: number; leg: Side | null; now: boolean };
type Snap = { out: TrackOut | null; seen: boolean; kneeOver: KneeOver };

const NO_KNEE: KneeOver = { count: 0, peak: 0, leg: null, now: false };

declare global {
  interface Window {
    /** Dev checks: frames analysed, whether a body is seen, the reps so far. */
    __motionSession?: { kind: TrackedKind; frames: number; seen: boolean; inView: boolean; reps: number; clean: number };
  }
}

/** Knee deviation beside the standing knee, red past the limit (as on /demo). */
function drawKneeLabel(ctx: CanvasRenderingContext2D, w: number, h: number, knee: Pt, drift: number, mirrored: boolean) {
  const over = Math.abs(drift) > KNEE_LIMIT_CM;
  const s = Math.max(w, h) / 1280;
  const text = over ? `Genunchi ${cm1(Math.abs(drift))} · peste ${KNEE_LIMIT_CM} cm` : `Genunchi ${cm1(Math.abs(drift))}`;
  ctx.save();
  let x = knee.x * w;
  if (mirrored) {
    // The canvas is flipped with CSS for the camera: flip the text back so it reads.
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    x = w - x;
  }
  const y = knee.y * h;
  ctx.font = `600 ${Math.round(17 * s)}px system-ui, sans-serif`;
  const tw = ctx.measureText(text).width;
  const padX = 9 * s, boxH = 28 * s, gap = 20 * s;
  const bx = Math.min(x + gap, w - tw - padX * 2 - 4);
  const by = y - boxH / 2;
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = over ? RED : "rgba(12,12,13,0.82)";
  ctx.beginPath();
  ctx.roundRect(bx, by, tw + padX * 2, boxH, boxH / 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = over ? "#ffffff" : "#E0F030";
  ctx.textBaseline = "middle";
  ctx.fillText(text, bx + padX, by + boxH / 2 + 1);
  ctx.restore();
}

export function MotionSession({ slug, kind }: { slug: string; kind: TrackedKind }) {
  const ex = exerciseBySlug(slug)!;
  const video = exerciseVideo(slug);
  const def = TRACKERS[kind];
  // Balance: "3 × 30 de secunde pe fiecare picior" is 6 holds of ex.hold seconds.
  const target = kind === "balance" ? 6 : setTarget(ex);
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const modelRef = useRef<PoseLandmarker | null>(null);
  const modelWait = useRef<Promise<PoseLandmarker | null> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);
  const tokenRef = useRef(0);
  const runningRef = useRef(false);
  const mirroredRef = useRef(true);
  const mutedRef = useRef(false);
  const an = useRef({
    tracker: null as Tracker | null,
    smoother: new LandmarkSmoother(),
    facing: new FacingFix(),
    reps: [] as Rep[],
    knee: { ...NO_KNEE },
    event: null as string | null,
  });

  const [phase, setPhase] = useState<Phase>("intro");
  const [source, setSource] = useState<Source>("camera");
  const [model, setModel] = useState<Model>({ status: "loading" });
  const [loading, setLoading] = useState<"camera" | "model">("camera");
  const [problem, setProblem] = useState<CameraProblem>("other");
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [snap, setSnap] = useState<Snap>({ out: null, seen: false, kneeOver: NO_KNEE });
  const [reps, setReps] = useState<Rep[]>([]);
  const [event, setEvent] = useState<string | null>(null);

  // Load the model as soon as the screen opens, so it is often ready by the time the camera is.
  useEffect(() => {
    let cancelled = false;
    let made: PoseLandmarker | null = null;
    modelWait.current = createPoseLandmarker()
      .then(({ landmarker, delegate }) => {
        made = landmarker;
        if (cancelled) {
          landmarker.close();
          return null;
        }
        modelRef.current = landmarker;
        setModel({ status: "ready", name: delegate === "GPU" ? "Pose heavy · GPU" : "Pose full · CPU" });
        return landmarker;
      })
      .catch(() => {
        if (!cancelled) setModel({ status: "error" });
        return null;
      });
    return () => {
      cancelled = true;
      modelRef.current = null;
      made?.close();
    };
  }, []);

  // One loop for the screen's lifetime: track, analyse, draw (the /demo loop).
  useEffect(() => {
    let raf = 0;
    let lastVideoTime = -1;
    let lastTs = 0;
    let lastUi = 0;
    let clock = 0;
    let rawPrev: number | null = null;
    let frames = 0;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const lm = modelRef.current;
      const a = an.current;
      if (!runningRef.current || !video || !canvas || !lm || !a.tracker || video.readyState < 2 || !video.videoWidth) return;
      if (video.currentTime === lastVideoTime) return;
      lastVideoTime = video.currentTime;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      let ts = performance.now();
      if (ts <= lastTs) ts = lastTs + 1;
      lastTs = ts;
      // A file advances by its own media time, the camera by wall time; jumps count as one frame.
      const raw = video.srcObject ? ts / 1000 : video.currentTime;
      const step = rawPrev === null ? 0 : raw - rawPrev;
      clock += step > 0 && step < 1 ? step : 1 / 30;
      rawPrev = raw;
      const t = clock;

      let pose: Pt[] | undefined;
      let world: Pt[] | undefined;
      try {
        const r = lm.detectForVideo(video, ts);
        pose = r.landmarks[0];
        world = r.worldLandmarks[0];
      } catch {
        return;
      }
      frames++;
      const ctx = canvas.getContext("2d");
      let out: TrackOut | null = null;
      const seen = Boolean(pose?.length && world?.length);

      if (pose?.length && world?.length) {
        // Front views: MediaPipe sometimes reads a person facing the camera as facing away; turn such frames back.
        if (def.front) {
          world = a.facing.update(world);
          if (a.facing.away) pose = relabel(pose);
        }
        const img = a.smoother.smooth("img", pose, t);
        const wld = a.smoother.smooth("world", world, t);
        out = a.tracker.update(img, wld, t, video.videoWidth / video.videoHeight);
        if (out.note) a.event = out.note;
        const done = out.done;
        if (done) {
          const n = a.reps.length + 1;
          a.reps = [...a.reps, { n, ...done }];
          const what =
            kind === "taps"
              ? `Atingerea ${n}, mâna ${HAND_RO[done.side]}`
              : kind === "balance"
                ? `Menținerea ${n}, piciorul ${SIDE_RO[done.side]}, ${Math.floor(done.seconds ?? 0)} s`
                : kind === "squat"
                  ? `Repetarea ${n}, piciorul ${SIDE_RO[done.side]}`
                  : `Repetarea ${n}`;
          a.event = done.faults.length ? `${what}: ${FAULT_SHORT[done.faults[0]]}` : `${what}: bună`;
          if (done.faults.length && !mutedRef.current) speak(FAULT_CUE[done.faults[0]]);
        }
        if (ctx) drawSkeleton(ctx, canvas.width, canvas.height, img, [], highlightAll(out.faults, out.stance));
        // Squat: knee deviation beside the standing knee; each time it goes past the limit is counted.
        const k = a.knee;
        if (out.knee) {
          const knee = img[out.knee.idx];
          if (ctx && knee) drawKneeLabel(ctx, canvas.width, canvas.height, knee, out.knee.drift, mirroredRef.current);
        }
        if (out.knee && Math.abs(out.knee.drift) > KNEE_LIMIT_CM && out.stance) {
          if (!k.now) {
            k.count += 1;
            k.peak = 0;
          }
          k.now = true;
          k.leg = out.stance;
          k.peak = Math.max(k.peak, Math.abs(out.knee.drift));
        } else k.now = false;
      } else {
        a.smoother.reset();
        a.facing.reset();
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }

      const clean = a.reps.filter((r) => !r.faults.length).length;
      window.__motionSession = { kind, frames, seen, inView: Boolean(out?.inView), reps: a.reps.length, clean };
      const now = performance.now();
      if (now - lastUi > 100) {
        lastUi = now;
        setSnap({ out, seen, kneeOver: { ...a.knee } });
        setReps(a.reps);
        setEvent(a.event);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [kind, def]);

  const stopSource = () => {
    runningRef.current = false;
    stopStream(streamRef.current);
    streamRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.srcObject = null;
      v.removeAttribute("src");
    }
  };

  // Leaving the screen stops the camera and any cue still speaking.
  useEffect(
    () => () => {
      tokenRef.current++;
      runningRef.current = false;
      stopStream(streamRef.current);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  const resetCounts = () => {
    const a = an.current;
    a.tracker = def.make(ex.hold);
    a.smoother.reset();
    a.facing.reset();
    a.reps = [];
    a.knee = { ...NO_KNEE };
    a.event = null;
    setReps([]);
    setEvent(null);
    setSnap({ out: null, seen: false, kneeOver: NO_KNEE });
  };

  /** Waits for the model; false if this start was replaced meanwhile. */
  const waitModel = async (token: number) => {
    setLoading("model");
    const lm = modelRef.current ?? (await modelWait.current);
    if (token !== tokenRef.current) return false;
    if (!lm) throw new CameraError("model");
    return true;
  };

  const startCamera = async () => {
    const token = ++tokenRef.current;
    stopSource();
    resetCounts();
    setSource("camera");
    mirroredRef.current = true;
    setPaused(false);
    setPhase("starting");
    setLoading("camera");
    try {
      const video = videoRef.current;
      if (!video) throw new CameraError("other");
      video.loop = false;
      const stream = await openCamera(video);
      if (token !== tokenRef.current) {
        stopStream(stream);
        return;
      }
      streamRef.current = stream;
      if (!(await waitModel(token))) return;
      runningRef.current = true;
      setPhase("running");
    } catch (e) {
      if (token !== tokenRef.current) return;
      stopSource();
      setProblem(e instanceof CameraError ? e.problem : "other");
      setPhase("problem");
    }
  };

  /** A recorded clip instead of the camera (to try the tracking without standing in front of it). */
  const openFile = async (file: File) => {
    const token = ++tokenRef.current;
    stopSource();
    resetCounts();
    setSource("file");
    mirroredRef.current = false;
    setPaused(false);
    setPhase("starting");
    const video = videoRef.current;
    if (!video) return;
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    video.srcObject = null;
    video.src = url;
    video.loop = true;
    video.muted = true;
    try {
      if (!(await waitModel(token))) return;
      await video.play().catch(() => undefined);
      runningRef.current = true;
      setPhase("running");
    } catch (e) {
      if (token !== tokenRef.current) return;
      stopSource();
      setProblem(e instanceof CameraError ? e.problem : "other");
      setPhase("problem");
    }
  };

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    runningRef.current = !next;
    const v = videoRef.current;
    if (v) {
      if (next) v.pause();
      else void v.play().catch(() => undefined);
    }
  };

  const toggleMute = () => {
    const next = !muted;
    mutedRef.current = next;
    setMuted(next);
    if (next && "speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const finish = () => {
    tokenRef.current++;
    stopSource();
    setPaused(false);
    setPhase("summary");
  };

  const close = () => {
    if (window.history.length > 1) router.back();
    else router.push(`/exercitiu/${ex.slug}`);
  };

  const mirrored = source === "camera";
  const clean = reps.filter((r) => !r.faults.length).length;
  const out = snap.out;
  const faults = out?.faults ?? [];
  const guidance = !snap.seen ? "Nu te văd. Intră în cadru, cu tot corpul." : faults.length ? FAULT_CUE[faults[0]] : (out?.guidance ?? "");
  const showStage = phase === "starting" || phase === "running";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: T.page, color: T.ink }}
      role="dialog"
      aria-modal="true"
      aria-label={`${ex.name}, cu camera`}
      data-testid="motion-session"
    >
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 px-4 lg:px-6">
        <button
          type="button"
          onClick={close}
          className="grid size-11 place-items-center rounded-full transition-transform hover:-translate-y-0.5"
          style={{ background: T.card, boxShadow: SH.control }}
          aria-label="Închide"
        >
          <X className="size-[18px]" aria-hidden />
        </button>
        <div className="min-w-0 text-center">
          <p className="truncate text-[17px] font-semibold tracking-[-0.01em]">{ex.name}</p>
          <p className="text-[13px]" style={{ color: T.mute }}>
            {ex.dose}
            {phase !== "intro" && ` · ${model.status === "ready" ? model.name : model.status === "error" ? "modelul nu s-a încărcat" : "se încarcă modelul…"}`}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={muted}
          className="grid size-11 place-items-center rounded-full transition-transform hover:-translate-y-0.5"
          style={{ background: T.card, boxShadow: SH.control }}
          aria-label={muted ? "Pornește vocea" : "Oprește vocea"}
        >
          {muted ? <VolumeX className="size-[18px]" aria-hidden /> : <Volume2 className="size-[18px]" aria-hidden />}
        </button>
      </header>

      {/* Under lg the column scrolls (bar hidden), so the cards under the stage stay reachable on phones. */}
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 lg:flex-row lg:overflow-visible lg:px-6 lg:pb-6">
        {/* The video is always mounted so the camera can attach to it. */}
        <div
          className={`relative overflow-hidden rounded-[28px] bg-[#15191c] ${phase === "intro" && video ? "shrink-0 lg:min-h-[300px] lg:flex-1 lg:shrink" : "min-h-[300px] flex-1"}`}
          style={{ boxShadow: SH.card }}
        >
          <video
            ref={videoRef}
            muted
            playsInline
            aria-hidden
            className={`absolute inset-0 size-full object-contain ${mirrored ? "-scale-x-100" : ""} ${showStage ? "" : "invisible"}`}
          />
          <canvas
            ref={canvasRef}
            data-testid="skeleton"
            aria-label={`Scheletul tău: ${ex.name}`}
            className={`pointer-events-none absolute inset-0 size-full object-contain ${mirrored ? "-scale-x-100" : ""} ${showStage ? "" : "invisible"}`}
          />
          {showStage && (
            <span className="absolute top-4 left-4 rounded-full bg-black/50 px-3 py-1 text-[13px] font-semibold text-white backdrop-blur-sm">
              {source === "camera" ? "imaginea rămâne pe dispozitivul tău" : "video încărcat"}
            </span>
          )}
          {phase === "running" && faults.length > 0 && (
            <p className="absolute top-4 right-4 max-w-[60%] rounded-full px-4 py-2 text-[15px] font-semibold text-white" style={{ background: RED }} aria-live="assertive">
              {FAULT_CUE[faults[0]]}
            </p>
          )}
          {showStage && hasExerciseBody(kind) && (
            <div className="absolute right-4 bottom-4 hidden rounded-[22px] bg-white/92 px-3 pt-3 pb-2 backdrop-blur-sm sm:block" style={{ boxShadow: SH.card }}>
              <ExerciseBody kind={kind} faults={phase === "running" ? faults : []} />
            </div>
          )}
          {phase === "running" && paused && (
            <div className="absolute inset-0 grid place-items-center bg-black/40">
              <p className="rounded-full bg-white px-5 py-2.5 text-[16px] font-semibold">Pauză</p>
            </div>
          )}
          {phase === "starting" && (
            <div className="absolute inset-0 grid place-items-center bg-black/60 px-6 text-white" aria-live="polite">
              <div className="flex max-w-[320px] flex-col items-center text-center">
                <span aria-hidden className="size-9 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
                <p className="mt-4 text-[17px] font-semibold">{loading === "camera" ? "Pornim camera" : "Pregătim recunoașterea mișcării"}</p>
                <p className="mt-1 text-[14px] text-white/75">
                  {loading === "camera" ? "Dacă browserul te întreabă, permite camera." : "Modelul se încarcă o dată și rulează doar în browserul tău."}
                </p>
              </div>
            </div>
          )}
          {phase === "intro" && video && (
            // Mock 2203 (Alex, 2026-12-05: "this is best"): on lg the demo fills the stage and the start sits on it.
            // Under lg a cover crop kept a third of the 16:9 clip and put the words over the body, so phones show
            // the whole clip at 16:9 with the words under it (beside it when the phone lies sideways).
            <div className="relative [@media(orientation:landscape)_and_(max-height:520px)]:flex lg:absolute lg:inset-0 lg:[container-type:size]">
              <ExerciseVideoPlayer
                video={video}
                label={`${ex.name}: video demonstrativ`}
                className="pointer-events-none relative aspect-video w-full shrink-0 [@media(orientation:landscape)_and_(max-height:520px)]:h-auto [@media(orientation:landscape)_and_(max-height:520px)]:max-h-[calc(100dvh-80px)] [@media(orientation:landscape)_and_(max-height:520px)]:min-h-[calc(100dvh-112px)] [@media(orientation:landscape)_and_(max-height:520px)]:self-stretch [@media(orientation:landscape)_and_(max-height:520px)]:w-auto lg:absolute lg:top-1/2 lg:left-1/2 lg:aspect-auto lg:h-[max(100%,calc(100cqw*9/16))] lg:w-[max(100%,calc(100cqh*16/9))] lg:-translate-x-1/2 lg:-translate-y-1/2"
              />
              <span className="absolute top-4 left-4 hidden rounded-full bg-black/50 px-3 py-1 text-[13px] font-semibold text-white backdrop-blur-sm lg:inline">
                Video demonstrativ · {video.channel}, YouTube
              </span>
              <div className="flex flex-col gap-5 px-5 pt-4 pb-5 text-white [@media(orientation:landscape)_and_(max-height:520px)]:min-w-0 [@media(orientation:landscape)_and_(max-height:520px)]:flex-1 [@media(orientation:landscape)_and_(max-height:520px)]:!flex-col [@media(orientation:landscape)_and_(max-height:520px)]:!items-stretch [@media(orientation:landscape)_and_(max-height:520px)]:justify-center [@media(orientation:landscape)_and_(max-height:520px)]:!p-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-6 sm:px-7 sm:pb-6 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-gradient-to-t lg:from-[rgb(16_19_22/0.88)] lg:to-[rgb(16_19_22/0)] lg:pt-20">
                <div className="min-w-0">
                  <p className="mb-2 text-[13px] text-white/70 lg:hidden">
                    Video demonstrativ · {video.channel}, YouTube
                  </p>
                  <p className="text-[22px] leading-tight font-semibold tracking-[-0.02em] sm:text-[26px] [@media(orientation:landscape)_and_(max-height:520px)]:!text-[20px]">Uită-te o dată, apoi e rândul tău</p>
                  <p className="mt-1.5 text-[15px] text-white/85">{def.camera}</p>
                </div>
                <div className="flex w-full shrink-0 flex-col-reverse gap-2.5 sm:w-auto sm:flex-row [@media(orientation:landscape)_and_(max-height:520px)]:!w-full [@media(orientation:landscape)_and_(max-height:520px)]:!flex-col-reverse">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-white/14 px-5 text-[16px] font-semibold text-white backdrop-blur-sm transition-[background-color,scale] duration-150 ease-out hover:bg-white/24 active:scale-[0.97]"
                  >
                    <Film className="size-[18px]" aria-hidden />
                    Folosește un video
                  </button>
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    data-testid="porneste-camera"
                    className="flex h-[52px] items-center justify-center gap-2.5 rounded-full px-7 text-[17px] font-semibold transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97]"
                    style={{ background: T.yellow, color: T.ink, boxShadow: SH.cta }}
                  >
                    <Camera className="size-[19px]" aria-hidden />
                    Pornește camera
                  </button>
                </div>
              </div>
            </div>
          )}
          {((phase === "intro" && !video) || phase === "problem" || phase === "summary") && (
            <div className="absolute inset-0 grid place-items-center px-6 text-center text-white">
              <div className="max-w-[460px]">
                {phase === "problem" ? (
                  <div role="alert">
                    <p className="text-[24px] leading-tight font-semibold">{CAMERA_PROBLEM_TEXT[problem].title}</p>
                    <p className="mt-2 text-[15px] text-white/75">{CAMERA_PROBLEM_TEXT[problem].detail.replace(/ ?(Sau|Poți|Până atunci).*$/, "")}</p>
                  </div>
                ) : (
                  <>
                    <Camera className="mx-auto size-9 text-white/80" aria-hidden />
                    <p className="mt-3 text-[24px] leading-tight font-semibold">{phase === "summary" ? "Seria s-a oprit" : "Camera îți urmărește mișcarea"}</p>
                    <p className="mt-2 text-[15px] text-white/75">{def.camera}</p>
                  </>
                )}
                <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void startCamera()}
                    data-testid="porneste-camera"
                    className="flex h-[52px] items-center gap-2.5 rounded-full px-6 text-[17px] font-semibold transition-transform hover:-translate-y-0.5"
                    style={{ background: T.yellow, color: T.ink, boxShadow: SH.cta }}
                  >
                    {phase === "intro" ? <Camera className="size-[19px]" aria-hidden /> : <RotateCcw className="size-[18px]" aria-hidden />}
                    {phase === "intro" ? "Pornește camera" : phase === "summary" ? "Mai fă o serie" : "Încearcă din nou"}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex h-[52px] items-center gap-2.5 rounded-full bg-white/12 px-5 text-[16px] font-semibold text-white transition-colors hover:bg-white/20"
                  >
                    <Film className="size-[18px]" aria-hidden />
                    Folosește un video
                  </button>
                </div>
              </div>
            </div>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="video/*"
            className="hidden"
            data-testid="file-input"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void openFile(f);
              e.target.value = "";
            }}
          />
        </div>

        {phase === "intro" ? (
          <section
            className="no-scrollbar flex shrink-0 flex-col overflow-y-auto rounded-[28px] p-7 lg:w-[420px]"
            style={{ background: T.card, boxShadow: SH.card }}
            aria-labelledby="ce-verifica"
          >
            <h2 id="ce-verifica" className="text-[22px] leading-tight font-semibold tracking-[-0.015em]">
              Ce verifică camera
            </h2>
            <p className="mt-1.5 text-[15px]" style={{ color: T.mute }}>
              {kind === "balance" ? "La fiecare menținere." : kind === "taps" ? "La fiecare atingere." : target ? `La fiecare repetare, din cele ${target} ale seriei.` : "La fiecare repetare."}
            </p>
            <ol className="mt-5 flex flex-col gap-4" data-testid="checks">
              {CAMERA_CHECKS[kind].map((c, i) => (
                <li key={c.title} className="flex gap-3">
                  <span
                    className="grid size-[26px] shrink-0 place-items-center rounded-full text-[13px] font-semibold tabular-nums"
                    style={{ background: T.well, boxShadow: SH.well }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-[16px] leading-snug">
                    <span className="block font-semibold">{c.title}</span>
                    <span style={{ color: T.mute }}>{c.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-auto pt-6 text-[13px] leading-snug" style={{ color: T.mute }}>
              Repetările și greșelile apar aici după ce pornești camera. Pragurile sunt valori de pornire, încă neverificate pe pacienți.
            </p>
          </section>
        ) : (
        <section
          className="flex shrink-0 flex-col gap-4 overflow-y-auto rounded-[28px] p-6 lg:w-[420px]"
          style={{ background: T.card, boxShadow: SH.card }}
          aria-label="Seria ta"
        >
          <div className="flex items-end gap-3">
            <span className="text-[64px] leading-none font-semibold tracking-[-0.04em] tabular-nums" data-testid="reps" aria-live="polite">
              {reps.length}
            </span>
            <span className="pb-2 text-[16px]" style={{ color: T.mute }}>
              {target ? `${def.noun} din ${target}` : def.noun} · <span data-testid="clean">{clean}</span> bune
            </span>
          </div>

          {phase !== "summary" ? (
            <p className="flex items-start gap-2.5 text-[17px] leading-snug font-medium" aria-live="polite" data-testid="guidance">
              <span className="mt-[7px] size-2.5 shrink-0 rounded-full" style={{ background: phase === "running" && faults.length ? RED : T.yellowEdge }} />
              {phase === "running" ? guidance : "Pornește camera ca să începi seria."}
            </p>
          ) : (
            <Summary reps={reps} kind={kind} />
          )}
          {event && phase !== "summary" && (
            <p className="text-[15px]" style={{ color: T.mute }} data-testid="last-event">
              Ultima: {event}
            </p>
          )}
          {kind === "squat" && snap.kneeOver.count > 0 && snap.kneeOver.leg && (
            <p
              data-testid="knee-over"
              className="rounded-2xl px-4 py-3 text-[15px] leading-snug"
              style={snap.kneeOver.now ? { background: RED, color: "#fff" } : { background: "#fdecea", color: "#9c2a22" }}
            >
              Genunchiul {SIDE_RO[snap.kneeOver.leg]} a ieșit {cm1(snap.kneeOver.peak)} în lateral (limita {KNEE_LIMIT_CM} cm).{" "}
              {snap.kneeOver.count === 1 ? "O dată" : `De ${snap.kneeOver.count} ori`} până acum.
            </p>
          )}

          <Readings rows={out?.readings ?? def.idle.map((label) => ({ label, value: "–" }))} />

          {reps.length > 0 && (
            <ol className="flex flex-wrap gap-1.5" aria-label={`${def.noun}, în ordine`}>
              {reps.map((r) => (
                <li
                  key={r.n}
                  title={r.faults.length ? FAULT_SHORT[r.faults[0]] : "bună"}
                  className="grid h-9 min-w-9 place-items-center rounded-xl px-2 text-[14px] font-semibold tabular-nums"
                  style={r.faults.length ? { background: RED, color: "#fff" } : { background: T.well, boxShadow: SH.well }}
                >
                  {r.n}
                </li>
              ))}
            </ol>
          )}

          <div className="mt-auto flex gap-2.5 pt-2">
            {phase === "running" ? (
              <>
                <button
                  type="button"
                  onClick={togglePause}
                  className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full text-[16px] font-semibold"
                  style={{ background: T.well, boxShadow: SH.well }}
                >
                  {paused ? <Play className="size-4 fill-current" aria-hidden /> : <Pause className="size-4 fill-current" aria-hidden />}
                  {paused ? "Continuă" : "Pauză"}
                </button>
                <button
                  type="button"
                  onClick={finish}
                  data-testid="termina"
                  className="flex h-[52px] flex-1 items-center justify-center rounded-full text-[16px] font-semibold"
                  style={{ background: T.yellow, boxShadow: SH.cta }}
                >
                  Termină
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={close}
                className="flex h-[52px] flex-1 items-center justify-center rounded-full text-[16px] font-semibold"
                style={{ background: T.well, boxShadow: SH.well }}
              >
                Înapoi
              </button>
            )}
          </div>
          <p className="text-[13px] leading-snug" style={{ color: T.mute }}>
            Pragurile sunt valori de pornire, încă neverificate pe pacienți. Nimic nu se trimite terapeutului din acest ecran.
          </p>
        </section>
        )}
      </div>
    </div>
  );
}

function Summary({ reps, kind }: { reps: Rep[]; kind: TrackedKind }) {
  const tally = new Map<AnyFault, number>();
  for (const r of reps) for (const f of r.faults) tally.set(f, (tally.get(f) ?? 0) + 1);
  const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
  const by = (s: Side) => reps.filter((r) => r.side === s);
  const sideWord = (s: Side) => (kind === "taps" ? `Mâna ${HAND_RO[s]}` : `Piciorul ${SIDE_RO[s]}`);
  if (!reps.length) return <p className="text-[17px] font-medium">Nimic încheiat în seria asta.</p>;
  return (
    <div className="flex flex-col gap-3" data-testid="summary">
      <p className="text-[17px] font-medium">
        {top ? `Cel mai des: ${FAULT_SHORT[top[0]]} (${top[1] === 1 ? "o dată" : `de ${top[1]} ori`}). ${FAULT_CUE[top[0]]}.` : "Nicio greșeală în seria asta."}
      </p>
      {kind !== "bridge" && kind !== "tke" && (
        <dl className="grid grid-cols-2 gap-2">
          {(["left", "right"] as Side[]).map((s) => (
            <div key={s} className="rounded-2xl px-4 py-3" style={{ background: T.page }}>
              <dt className="text-[14px]" style={{ color: T.mute }}>
                {sideWord(s)}
              </dt>
              <dd className="text-[20px] font-semibold tabular-nums">
                {by(s).filter((r) => !r.faults.length).length} / {by(s).length} bune
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Readings({ rows }: { rows: Reading[] }) {
  return (
    <dl className="rounded-2xl px-4" style={{ background: T.page }}>
      {rows.map((r, i) => (
        <div key={r.label} className="flex items-center justify-between gap-3 py-2.5 text-[15px]" style={{ borderTop: i ? `1px solid ${T.hair}` : undefined }}>
          <dt>{r.label}</dt>
          <dd className="flex items-center gap-2 tabular-nums">
            {r.limit && (
              <span className="text-[13px]" style={{ color: T.mute }}>
                {r.limit}
              </span>
            )}
            {r.bad && <span className="size-2 rounded-full" style={{ background: RED }} aria-label="în afara limitei" />}
            <span className="min-w-[3.5rem] text-right font-semibold">{r.value}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
