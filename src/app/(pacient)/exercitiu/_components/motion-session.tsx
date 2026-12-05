"use client";

// "Începe exercițiul" for the two exercises the /demo motion tracking scores: the single-leg squat
// (pistol squat) and the plank shoulder taps. Same pipeline as /demo: Pose Landmarker (heavy on the
// GPU, full on the CPU), the facing fix, One Euro smoothing, then HalfSquatAnalyzer / ShoulderTapAnalyzer.
// The camera image stays in the browser. Colours are the patient Overview's (today/tokens.ts).
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { Camera, Film, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { T, SH } from "@/app/terapeut/_overview/today/tokens";
import { exerciseBySlug } from "@/lib/data/catalog";
import { EXERCISE_CAMERA, SIDE_RO, type SupervisedExercise } from "@/lib/meeting/supervise";
import {
  HalfSquatAnalyzer,
  LandmarkSmoother,
  P,
  SQUAT_LIMITS,
  ShoulderTapAnalyzer,
  TAP_LIMITS,
  type Fault,
  type Pt,
  type Side,
  type SquatFrame,
  type TapFrame,
} from "@/lib/motion";
import { createPoseLandmarker } from "@/lib/pose-model";
import { FacingFix, relabel } from "@/lib/replay";
import { drawSkeleton, highlightFor } from "@/lib/skeleton-draw";
import { speak } from "@/lib/voice";
import { setTarget } from "./copy";
import { CAMERA_PROBLEM_TEXT, CameraError, openCamera, stopStream, type CameraProblem } from "./pose-source";

/** What the patient reads (and hears) for each mistake. */
const FAULT_CUE: Record<Fault, string> = {
  "knee-drift": "Ține genunchiul deasupra labei piciorului",
  "knee-in": "Împinge genunchiul spre exterior",
  "pelvis-drop": "Ține bazinul drept",
  "trunk-lean": "Ține trunchiul drept",
  "too-deep": "Nu coborî atât de jos",
  "hips-rock": "Ține șoldurile nemișcate",
  "hips-sag": "Ridică șoldurile, corpul în linie dreaptă",
  "hips-high": "Coboară șoldurile, corpul în linie dreaptă",
};
/** Short names for the rep list and the summary. */
const FAULT_SHORT: Record<Fault, string> = {
  "knee-drift": "genunchiul a ieșit în lateral",
  "knee-in": "genunchiul spre interior",
  "pelvis-drop": "bazinul a coborât",
  "trunk-lean": "trunchiul aplecat",
  "too-deep": "prea jos",
  "hips-rock": "șoldurile s-au legănat",
  "hips-sag": "șoldurile lăsate",
  "hips-high": "șoldurile prea sus",
};
const HAND_RO: Record<Side, string> = { left: "stângă", right: "dreaptă" };
const KNEE_LIMIT_CM = SQUAT_LIMITS.kneeDrift * 100;
const RED = "#e5483d";

type Phase = "intro" | "starting" | "running" | "summary" | "problem";
type Source = "camera" | "file";
type Model = { status: "loading" } | { status: "ready"; name: string } | { status: "error" };
type Rep = { n: number; side: Side; faults: Fault[] };
type Snap = { squat: SquatFrame | null; taps: TapFrame | null; seen: boolean; kneeOver: KneeOver };
type KneeOver = { count: number; peak: number; leg: Side | null; now: boolean };

const NO_KNEE: KneeOver = { count: 0, peak: 0, leg: null, now: false };
const cm = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)} cm`);
const cm1 = (v: number) => `${v.toFixed(1).replace(".", ",")} cm`;
const deg = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)}°`);

declare global {
  interface Window {
    /** Dev checks: frames analysed, whether a body is seen, the reps so far. */
    __motionSession?: { frames: number; seen: boolean; reps: number; clean: number };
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

export function MotionSession({ slug, kind }: { slug: string; kind: SupervisedExercise }) {
  const ex = exerciseBySlug(slug)!;
  const target = setTarget(ex);
  const router = useRouter();
  const noun = kind === "squat" ? "repetări" : "atingeri";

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
    squat: new HalfSquatAnalyzer(),
    taps: new ShoulderTapAnalyzer(),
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
  const [snap, setSnap] = useState<Snap>({ squat: null, taps: null, seen: false, kneeOver: NO_KNEE });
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
      if (!runningRef.current || !video || !canvas || !lm || video.readyState < 2 || !video.videoWidth) return;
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
      const a = an.current;
      const ctx = canvas.getContext("2d");
      let squat: SquatFrame | null = null;
      let taps: TapFrame | null = null;
      const seen = Boolean(pose?.length && world?.length);

      if (pose?.length && world?.length) {
        if (kind === "squat") {
          world = a.facing.update(world);
          if (a.facing.away) pose = relabel(pose);
        }
        const img = a.smoother.smooth("img", pose, t);
        const wld = a.smoother.smooth("world", world, t);
        let faults: Fault[] = [];
        let stance: Side | null = null;
        let done: Rep | null = null;
        if (kind === "squat") {
          a.squat.aspect = video.videoWidth / video.videoHeight;
          const out = a.squat.update(img, wld, t);
          squat = out.frame;
          faults = out.frame.faults;
          stance = out.frame.stance;
          if (out.event) {
            const { side, result } = out.event;
            if (result.kind === "shallow") a.event = "Coboară mai mult: repetarea nu s-a numărat";
            else done = { n: a.reps.length + 1, side, faults: result.faults };
          }
        } else {
          const out = a.taps.update(wld, t);
          taps = out.frame;
          faults = out.frame.faults;
          if (out.event) done = { n: a.reps.length + 1, side: out.event.hand, faults: out.event.faults };
        }
        if (done) {
          a.reps = [...a.reps, done];
          const what = kind === "squat" ? `Repetarea ${done.n}, piciorul ${SIDE_RO[done.side]}` : `Atingerea ${done.n}, mâna ${HAND_RO[done.side]}`;
          a.event = done.faults.length ? `${what}: ${FAULT_SHORT[done.faults[0]]}` : `${what}: bună`;
          if (done.faults.length && !mutedRef.current) speak(FAULT_CUE[done.faults[0]]);
        }
        if (ctx) drawSkeleton(ctx, canvas.width, canvas.height, img, [], highlightFor(faults, stance));
        // Knee deviation beside the standing knee; each time it goes past the limit is counted.
        const drift = squat?.stance && squat.kneeDrift != null ? squat.kneeDrift : null;
        if (drift !== null && squat?.stance) {
          const knee = img[squat.stance === "left" ? P.lKnee : P.rKnee];
          if (ctx && knee) drawKneeLabel(ctx, canvas.width, canvas.height, knee, drift, mirroredRef.current);
        }
        const k = a.knee;
        if (drift !== null && Math.abs(drift) > KNEE_LIMIT_CM && squat?.stance) {
          if (!k.now) {
            k.count += 1;
            k.peak = 0;
          }
          k.now = true;
          k.leg = squat.stance;
          k.peak = Math.max(k.peak, Math.abs(drift));
        } else k.now = false;
      } else {
        a.smoother.reset();
        a.facing.reset();
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }

      const clean = a.reps.filter((r) => !r.faults.length).length;
      window.__motionSession = { frames, seen, reps: a.reps.length, clean };
      const now = performance.now();
      if (now - lastUi > 100) {
        lastUi = now;
        setSnap({ squat, taps, seen, kneeOver: { ...a.knee } });
        setReps(a.reps);
        setEvent(a.event);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [kind]);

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
      stopSource();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  const resetCounts = () => {
    const a = an.current;
    a.squat = new HalfSquatAnalyzer();
    a.taps = new ShoulderTapAnalyzer();
    a.smoother.reset();
    a.facing.reset();
    a.reps = [];
    a.knee = { ...NO_KNEE };
    a.event = null;
    setReps([]);
    setEvent(null);
    setSnap({ squat: null, taps: null, seen: false, kneeOver: NO_KNEE });
  };

  /** Waits for the model, then starts the loop; false if this start was replaced or the model failed. */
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
  const frame = kind === "squat" ? snap.squat : snap.taps;
  const faults = frame?.faults ?? [];
  const guidance = !snap.seen
    ? "Nu te văd. Intră în cadru, cu tot corpul."
    : frame?.inView === false
      ? kind === "squat"
        ? "Fă un pas înapoi, să se vadă și picioarele."
        : "Mută camera să se vadă umerii și șoldurile."
      : faults.length
        ? FAULT_CUE[faults[0]]
        : kind === "squat"
          ? snap.squat?.stance
            ? "Bine. Coboară pe piciorul de sprijin, apoi ridică-te."
            : "Ridică un picior de pe podea ca să începi."
          : snap.taps?.inPlank
            ? "Bine. Atinge umărul opus, pe rând cu fiecare mână."
            : "Intră în plank, cu brațele întinse.";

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
            {ex.dose} · {model.status === "ready" ? model.name : model.status === "error" ? "modelul nu s-a încărcat" : "se încarcă modelul…"}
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

      <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 pb-4 lg:flex-row lg:px-6 lg:pb-6">
        {/* The video is always mounted so the camera can attach to it. */}
        <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-[28px] bg-[#15191c]" style={{ boxShadow: SH.card }}>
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
          {phase === "running" && snap.kneeOver.now && (
            <p className="absolute top-4 right-4 rounded-full px-4 py-2 text-[15px] font-semibold text-white" style={{ background: RED }} aria-live="assertive">
              {FAULT_CUE["knee-drift"]}
            </p>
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
          {(phase === "intro" || phase === "problem" || phase === "summary") && (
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
                    <p className="mt-2 text-[15px] text-white/75">{EXERCISE_CAMERA[kind]}</p>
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
              {target ? `${noun} din ${target}` : noun} · <span data-testid="clean">{clean}</span> bune
            </span>
          </div>

          {phase !== "summary" ? (
            <p className="flex items-start gap-2.5 text-[17px] leading-snug font-medium" aria-live="polite">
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

          {kind === "squat" ? <SquatReadings f={snap.squat} /> : <TapReadings f={snap.taps} />}

          {reps.length > 0 && (
            <ol className="flex flex-wrap gap-1.5" aria-label={`${noun}, în ordine`}>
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
      </div>
    </div>
  );
}

function Summary({ reps, kind }: { reps: Rep[]; kind: SupervisedExercise }) {
  const tally = new Map<Fault, number>();
  for (const r of reps) for (const f of r.faults) tally.set(f, (tally.get(f) ?? 0) + 1);
  const top = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];
  const by = (s: Side) => reps.filter((r) => r.side === s);
  const sideWord = kind === "squat" ? (s: Side) => `Piciorul ${SIDE_RO[s]}` : (s: Side) => `Mâna ${HAND_RO[s]}`;
  if (!reps.length) return <p className="text-[17px] font-medium">Nicio {kind === "squat" ? "repetare" : "atingere"} încheiată în seria asta.</p>;
  return (
    <div className="flex flex-col gap-3" data-testid="summary">
      <p className="text-[17px] font-medium">
        {top ? `Cel mai des: ${FAULT_SHORT[top[0]]} (${top[1] === 1 ? "o dată" : `de ${top[1]} ori`}). ${FAULT_CUE[top[0]]}.` : "Nicio greșeală în seria asta."}
      </p>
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
    </div>
  );
}

function Readings({ rows }: { rows: { label: string; value: string; limit?: string; bad?: boolean }[] }) {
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

function SquatReadings({ f }: { f: SquatFrame | null }) {
  return (
    <Readings
      rows={[
        { label: "Piciorul de sprijin", value: f?.inView === false ? "nu se vede" : f?.stance ? SIDE_RO[f.stance] : "ambele jos" },
        {
          label: "Coborârea",
          value: f?.travel != null && f.travelShare != null ? `${cm(f.travel)} · ${Math.round(f.travelShare * 100)}%` : "–",
          limit: `de la ${Math.round(SQUAT_LIMITS.travel * 100)}%`,
        },
        {
          label: "Genunchiul lateral",
          value: f?.kneeDrift != null ? cm1(Math.abs(f.kneeDrift)) : "–",
          limit: `max ${KNEE_LIMIT_CM} cm`,
          bad: f?.kneeDrift != null && Math.abs(f.kneeDrift) > KNEE_LIMIT_CM,
        },
        {
          label: "Bazinul",
          value: deg(f?.pelvisDrop != null ? Math.max(0, f.pelvisDrop) : null),
          limit: `max ${SQUAT_LIMITS.pelvisDrop}°`,
          bad: f?.faults.includes("pelvis-drop"),
        },
        { label: "Trunchiul", value: deg(f?.trunkLean), limit: `max ${SQUAT_LIMITS.trunkLean}°`, bad: f?.faults.includes("trunk-lean") },
      ]}
    />
  );
}

function TapReadings({ f }: { f: TapFrame | null }) {
  return (
    <Readings
      rows={[
        { label: "În plank", value: f?.inPlank ? "da" : "nu" },
        { label: "Timp în plank", value: f ? `${Math.floor(f.holdSeconds)} s` : "–" },
        {
          label: "Linia corpului",
          value: deg(f?.bodyLine),
          limit: `dreaptă peste ${TAP_LIMITS.bodyLine}°`,
          bad: f?.faults.includes("hips-sag") || f?.faults.includes("hips-high"),
        },
        {
          label: "Șoldurile",
          value: f?.inPlank ? `${f.hipTilt > 0 ? "+" : ""}${Math.round(f.hipTilt)}°` : "–",
          limit: `max ±${TAP_LIMITS.hipRock}°`,
          bad: f?.faults.includes("hips-rock"),
        },
      ]}
    />
  );
}
