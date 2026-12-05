"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { HolisticLandmarker, PoseLandmarker } from "@mediapipe/tasks-vision";
import {
  FAULT_TEXT,
  HalfSquatAnalyzer,
  P,
  LandmarkSmoother,
  SQUAT_LIMITS,
  ShoulderTapAnalyzer,
  TAP_LIMITS,
  type Fault,
  type Pt,
  type Side,
  type SideStats,
  type SquatFrame,
  type TapFrame,
} from "@/lib/motion";
import { FAULT_SHORT as SHORT, FacingFix, relabel } from "@/lib/replay";
import { drawSkeleton, highlightFor } from "@/lib/skeleton-draw";
// Loaded from public CDNs at runtime, so the demo needs internet.
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const POSE_MODEL = (v: "full" | "heavy") =>
  `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${v}/float16/latest/pose_landmarker_${v}.task`;
const MODELS = {
  holistic:
    "https://storage.googleapis.com/mediapipe-models/holistic_landmarker/holistic_landmarker/float16/latest/holistic_landmarker.task",
  // BlazePose model card: heavy 94.2% of keypoints right (PCK@0.2), full 91.8%, lite 87.0%.
  // Heavy is too slow on a CPU (~4 FPS on a Pixel 3), so the CPU path uses full.
  pose: { GPU: POSE_MODEL("heavy"), CPU: POSE_MODEL("full") },
};
const MODEL_NAME = { holistic: "Holistic", GPU: "Pose heavy", CPU: "Pose full" } as const;

// MediaPipe's own confidence gates. Its defaults are 0.5; slightly stricter so a
// lost or guessed body is dropped and re-detected instead of being scored.
const CONFIDENCE = {
  minPoseDetectionConfidence: 0.5,
  minPosePresenceConfidence: 0.6,
  minTrackingConfidence: 0.6, // Pose Landmarker only: Holistic has no tracking gate
};

type Mode = "holistic" | "pose";
type Exercise = "squat" | "taps";
type Source = "none" | "camera" | "file";
type Entry = { kind: "holistic"; lm: HolisticLandmarker } | { kind: "pose"; lm: PoseLandmarker };
type Status =
  | { kind: "loading" }
  | { kind: "ready"; delegate: "GPU" | "CPU"; model: string }
  | { kind: "error"; message: string };

type Snapshot = {
  fps: number;
  bodyPoints: number;
  handPoints: number;
  squat: SquatFrame | null;
  squatStats: Record<Side, SideStats>;
  taps: TapFrame | null;
  tapCounts: Record<Side, { total: number; clean: number }>;
  kneeOver: KneeOver;
};

/** Times the standing knee went past the sideways limit, and the last one. */
type KneeOver = { count: number; last: { leg: Side; peak: number } | null; now: boolean };
const KNEE_LIMIT_CM = SQUAT_LIMITS.kneeDrift * 100;

declare global {
  interface Window {
    __motionDemo?: { frames: number; kind: Mode; hasPose: boolean; bodyPoints: number; handPoints: number };
  }
}

const EXERCISES: Record<Exercise, { name: string; area: string; camera: string }> = {
  squat: {
    name: "Pistol squat",
    area: "Knee · return to sport after ACL surgery",
    camera: `Camera in front, whole body in view. Lift one foot and lower your hips at least ${Math.round(
      SQUAT_LIMITS.travel * 100,
    )}% of your leg length, keeping the standing knee over the foot.`,
  },
  taps: {
    name: "Plank shoulder taps",
    area: "Shoulder · later-stage rehab",
    camera: "Camera low, about 45° from the head end. Hold a plank and tap the opposite shoulder.",
  },
};

const cap = (s: Side) => (s === "left" ? "Left" : "Right");
const deg = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)}°`);
const cm = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)} cm`);
const cm1 = (v: number) => `${v.toFixed(1)} cm`;

/** Knee deviation label next to the standing knee, red past the limit. */
function drawKneeLabel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  knee: Pt,
  drift: number,
  mirrored: boolean,
) {
  const over = Math.abs(drift) > KNEE_LIMIT_CM;
  const s = Math.max(w, h) / 1280;
  const text = over ? `Knee ${cm1(Math.abs(drift))} · over ${KNEE_LIMIT_CM} cm` : `Knee ${cm1(Math.abs(drift))}`;
  ctx.save();
  // The canvas is flipped with CSS for the camera: flip the text back so it reads.
  let x = knee.x * w;
  if (mirrored) {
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
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = over ? "#FF5A4F" : "rgba(12,12,13,0.82)";
  ctx.beginPath();
  ctx.roundRect(bx, by, tw + padX * 2, boxH, boxH / 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = over ? "#ffffff" : "#E0F030";
  ctx.textBaseline = "middle";
  ctx.fillText(text, bx + padX, by + boxH / 2 + 1);
  ctx.restore();
}

export default function DemoClient() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const landmarkerRef = useRef<Entry | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const urlRef = useRef<string | null>(null);
  const exerciseRef = useRef<Exercise>("squat");
  const squatRef = useRef(new HalfSquatAnalyzer());
  const tapsRef = useRef(new ShoulderTapAnalyzer());
  const smootherRef = useRef(new LandmarkSmoother());
  const eventRef = useRef<string | null>(null);
  const facingRef = useRef(new FacingFix());
  const mirroredRef = useRef(false);
  const kneeOverRef = useRef<KneeOver>({ count: 0, last: null, now: false });
  const overPeakRef = useRef<{ leg: Side; peak: number } | null>(null);

  const [mode, setMode] = useState<Mode>("pose");
  const [exercise, setExercise] = useState<Exercise>("squat");
  const [source, setSource] = useState<Source>("none");
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<string | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);

  // Create the tracker for the chosen mode. GPU first, CPU if the GPU path fails.
  useEffect(() => {
    let cancelled = false;
    let created: Entry | null = null;
    (async () => {
      try {
        const vision = await import("@mediapipe/tasks-vision");
        const files = await vision.FilesetResolver.forVisionTasks(WASM);
        const create = async (delegate: "GPU" | "CPU"): Promise<Entry> =>
          mode === "holistic"
            ? {
                kind: "holistic",
                lm: await vision.HolisticLandmarker.createFromOptions(files, {
                  baseOptions: { modelAssetPath: MODELS.holistic, delegate },
                  runningMode: "VIDEO",
                  minPoseDetectionConfidence: CONFIDENCE.minPoseDetectionConfidence,
                  minPosePresenceConfidence: CONFIDENCE.minPosePresenceConfidence,
                }),
              }
            : {
                kind: "pose",
                lm: await vision.PoseLandmarker.createFromOptions(files, {
                  baseOptions: { modelAssetPath: MODELS.pose[delegate], delegate },
                  runningMode: "VIDEO",
                  numPoses: 1,
                  ...CONFIDENCE,
                }),
              };
        let delegate: "GPU" | "CPU" = "GPU";
        try {
          created = await create("GPU");
        } catch {
          delegate = "CPU";
          created = await create("CPU");
        }
        if (cancelled) {
          created.lm.close();
          return;
        }
        smootherRef.current.reset();
        landmarkerRef.current = created;
        setStatus({ kind: "ready", delegate, model: mode === "holistic" ? MODEL_NAME.holistic : MODEL_NAME[delegate] });
      } catch (e) {
        if (!cancelled) setStatus({ kind: "error", message: e instanceof Error ? e.message : String(e) });
      }
    })();
    return () => {
      cancelled = true;
      if (created && landmarkerRef.current === created) landmarkerRef.current = null;
      created?.lm.close();
    };
  }, [mode]);

  // One animation loop for the page's lifetime: track, analyse, draw.
  useEffect(() => {
    let raf = 0;
    let lastVideoTime = -1;
    let lastTs = 0;
    let frames = 0;
    let fpsFrames = 0;
    let fpsStart = performance.now();
    let fps = 0;
    let lastUi = 0;
    let clock = 0;
    let rawPrev: number | null = null;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const entry = landmarkerRef.current;
      if (!video || !canvas || !entry || video.readyState < 2 || video.videoWidth === 0) return;
      if (video.currentTime === lastVideoTime) return;
      lastVideoTime = video.currentTime;

      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }
      let ts = performance.now();
      if (ts <= lastTs) ts = lastTs + 1;
      lastTs = ts;
      // Analysis clock: a file advances by its own media time (a slow or stalled
      // page then does not stretch the reps), the camera by wall time. Loops,
      // seeks and source switches step one frame, so the clock never runs back.
      const raw = video.srcObject ? ts / 1000 : video.currentTime;
      const step = rawPrev === null ? 0 : raw - rawPrev;
      clock += step > 0 && step < 1 ? step : 1 / 30;
      rawPrev = raw;
      const tSec = clock;

      let pose: Pt[] | undefined;
      let world: Pt[] | undefined;
      const rawHands: { key: string; pts: Pt[] }[] = [];
      if (entry.kind === "holistic") {
        const r = entry.lm.detectForVideo(video, ts);
        pose = r.poseLandmarks[0];
        world = r.poseWorldLandmarks[0];
        if (r.leftHandLandmarks[0]?.length) rawHands.push({ key: "lh", pts: r.leftHandLandmarks[0] });
        if (r.rightHandLandmarks[0]?.length) rawHands.push({ key: "rh", pts: r.rightHandLandmarks[0] });
      } else {
        const r = entry.lm.detectForVideo(video, ts);
        pose = r.landmarks[0];
        world = r.worldLandmarks[0];
      }

      const smoother = smootherRef.current;
      const ctx = canvas.getContext("2d");
      frames++;
      fpsFrames++;
      const now = performance.now();
      if (now - fpsStart >= 1000) {
        fps = (fpsFrames * 1000) / (now - fpsStart);
        fpsFrames = 0;
        fpsStart = now;
      }

      let squat: SquatFrame | null = null;
      let taps: TapFrame | null = null;
      let bodyPoints = 0;
      let handPoints = 0;

      if (pose?.length && world?.length) {
        // Squat: MediaPipe sometimes reads the person, who faces the camera, as facing
        // away (left/right labels swapped). Turn such frames back before smoothing and
        // scoring, so the filters never blend a left point into a right one and the
        // analyzer keeps the real standing leg instead of cancelling the rep.
        if (exerciseRef.current === "squat") {
          const facing = facingRef.current;
          world = facing.update(world);
          if (facing.away) pose = relabel(pose);
        }
        const img = smoother.smooth("img", pose, tSec);
        const wld = smoother.smooth("world", world, tSec);
        for (const k of ["lh", "rh"]) if (!rawHands.some((h) => h.key === k)) smoother.drop(k);
        const hands = rawHands.map((h) => smoother.smooth(h.key, h.pts, tSec));
        bodyPoints = img.filter((p) => (p.visibility ?? 1) > 0.5).length;
        handPoints = hands.reduce((n, h) => n + h.length, 0);

        let faults: Fault[] = [];
        let stance: Side | null = null;
        if (exerciseRef.current === "squat") {
          const an = squatRef.current;
          an.aspect = video.videoWidth / video.videoHeight;
          const out = an.update(img, wld, tSec);
          squat = out.frame;
          faults = out.frame.faults;
          stance = out.frame.stance;
          if (out.event) {
            const { side, result } = out.event;
            eventRef.current =
              result.kind === "shallow"
                ? `${cap(side)} leg: not deep enough, lower the hips further`
                : `${cap(side)} leg rep ${an.stats[side].reps}: ${
                    result.clean ? "clean" : result.faults.map((f) => SHORT[f]).join(", ")
                  }`;
          }
        } else {
          const out = tapsRef.current.update(wld, tSec);
          taps = out.frame;
          faults = out.frame.faults;
          if (out.event) {
            const { hand, clean } = out.event;
            eventRef.current = `${cap(hand)} hand tap: ${
              clean ? "clean" : out.event.faults.map((f) => SHORT[f]).join(", ")
            }`;
          }
        }
        if (ctx) drawSkeleton(ctx, canvas.width, canvas.height, img, hands, highlightFor(faults, stance));
        // Knee deviation: shown beside the standing knee, and each time it goes past the limit is kept.
        const drift = squat?.stance && squat.kneeDrift != null ? squat.kneeDrift : null;
        const ko = kneeOverRef.current;
        if (drift !== null && squat?.stance) {
          const knee = img[squat.stance === "left" ? P.lKnee : P.rKnee];
          if (ctx && knee) drawKneeLabel(ctx, canvas.width, canvas.height, knee, drift, mirroredRef.current);
        }
        const over = drift !== null && Math.abs(drift) > KNEE_LIMIT_CM;
        if (over && squat?.stance) {
          const leg = squat.stance;
          const peak = overPeakRef.current;
          overPeakRef.current = { leg, peak: Math.max(peak?.peak ?? 0, Math.abs(drift)) };
          if (!ko.now) ko.count += 1;
          ko.now = true;
          ko.last = overPeakRef.current;
        } else if (ko.now) {
          ko.now = false;
          overPeakRef.current = null;
        }
      } else {
        smoother.reset();
        facingRef.current.reset();
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
      }

      window.__motionDemo = { frames, kind: entry.kind, hasPose: !!pose?.length, bodyPoints, handPoints };

      if (now - lastUi > 100) {
        lastUi = now;
        setSnap({
          fps,
          bodyPoints,
          handPoints,
          squat,
          squatStats: { left: { ...squatRef.current.stats.left }, right: { ...squatRef.current.stats.right } },
          taps,
          kneeOver: { ...kneeOverRef.current },
          tapCounts: {
            left: { ...tapsRef.current.taps.left },
            right: { ...tapsRef.current.taps.right },
          },
        });
        setLastEvent(eventRef.current);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => () => stopSource(), []);
  useEffect(() => {
    mirroredRef.current = source === "camera";
  }, [source]);

  function stopSource() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  }

  async function startCamera() {
    setSourceError(null);
    const video = videoRef.current;
    if (!video) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
        audio: false,
      });
      stopSource();
      streamRef.current = stream;
      video.removeAttribute("src");
      video.srcObject = stream;
      video.loop = false;
      await video.play();
      setSource("camera");
    } catch (e) {
      setSourceError(e instanceof Error ? `Camera not available: ${e.message}` : "Camera not available.");
    }
  }

  function openFile(file: File) {
    setSourceError(null);
    const video = videoRef.current;
    if (!video) return;
    stopSource();
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    video.srcObject = null;
    video.src = url;
    video.loop = true;
    video.muted = true;
    void video.play();
    setSource("file");
  }

  function chooseExercise(next: Exercise) {
    exerciseRef.current = next;
    setExercise(next);
    facingRef.current.reset();
    smootherRef.current.reset();
    eventRef.current = null;
    setLastEvent(null);
    kneeOverRef.current = { count: 0, last: null, now: false };
    overPeakRef.current = null;
  }

  function resetCounts() {
    squatRef.current.reset();
    tapsRef.current.reset();
    kneeOverRef.current = { count: 0, last: null, now: false };
    overPeakRef.current = null;
    eventRef.current = null;
    setLastEvent(null);
  }

  function togglePause() {
    const v = videoRef.current;
    if (!v || source !== "file") return;
    if (v.paused) void v.play();
    else v.pause();
  }

  const mirrored = source === "camera";
  const ex = EXERCISES[exercise];
  const faults = (exercise === "squat" ? snap?.squat?.faults : snap?.taps?.faults) ?? [];
  const frame = exercise === "squat" ? snap?.squat : snap?.taps;
  const outOfView = frame?.inView === false;
  const guidance = outOfView
    ? exercise === "squat"
      ? "Step back so your whole body, feet included, is in view."
      : "Move the camera so your shoulders and hips are in view."
    : faults.length
    ? FAULT_TEXT[faults[0]]
    : exercise === "squat"
      ? snap?.squat?.stance
        ? "Good. Lower your hips on the standing leg, then stand tall."
        : "Lift one foot off the floor to start."
      : snap?.taps?.inPlank
        ? "Good. Tap the opposite shoulder, one hand at a time."
        : "Get into a plank with straight arms.";

  return (
    <div className="flex min-h-screen flex-col bg-[#0c0c0d] font-sans text-[13px] text-[#ededed]">
      <header className="flex h-12 items-center justify-between border-b border-[#232326] px-5">
        <div className="flex items-baseline gap-3">
          <span className="text-[15px] font-semibold tracking-tight">spgen</span>
          <span className="text-[#9a9aa1]">Motion tracking demo</span>
        </div>
        <div className="flex items-center gap-4 text-[#9a9aa1] tabular-nums">
          <span>
            {status.kind === "loading" && "Loading tracking model…"}
            {status.kind === "ready" && `${status.model} · ${status.delegate}`}
            {status.kind === "error" && "Model failed to load"}
          </span>
          <span>{snap ? `${Math.round(snap.fps)} fps` : "– fps"}</span>
        </div>
      </header>

      <main className="grid flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="flex min-w-0 flex-col gap-3">
          <div>
            <div
              className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#232326] bg-black"
              onClick={togglePause}
            >
              <video
                ref={videoRef}
                playsInline
                muted
                className={`absolute inset-0 h-full w-full object-contain ${mirrored ? "-scale-x-100" : ""}`}
              />
              <canvas
                ref={canvasRef}
                data-testid="skeleton"
                className={`pointer-events-none absolute inset-0 h-full w-full object-contain ${mirrored ? "-scale-x-100" : ""}`}
              />
              {source === "none" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
                  <p className="max-w-md text-[15px] text-[#cfcfd4]">
                    Start the camera, or open a recorded clip of the exercise.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        void startCamera();
                      }}
                      className="rounded-lg bg-white px-4 py-2 font-medium text-black hover:bg-[#e6e6e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Start camera
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        fileRef.current?.click();
                      }}
                      className="rounded-lg border border-[#3a3a3f] px-4 py-2 font-medium hover:bg-[#1c1c1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Open video file
                    </button>
                  </div>
                  {sourceError && <p className="text-[#ff8a80]">{sourceError}</p>}
                </div>
              )}
              {status.kind === "error" && (
                <div className="absolute inset-x-0 bottom-0 bg-black/80 px-4 py-3 text-[#ff8a80]">
                  Tracking model failed to load: {status.message}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Segmented
              label="Tracking mode"
              value={mode}
              onChange={(v) => {
                if (v === mode) return;
                setStatus({ kind: "loading" });
                setMode(v as Mode);
              }}
              options={[
                { value: "holistic", label: "Body + hands" },
                { value: "pose", label: "Body only (most accurate)" },
              ]}
            />
            <div className="ml-auto flex gap-2">
              <SmallButton onClick={() => void startCamera()}>Camera</SmallButton>
              <SmallButton onClick={() => fileRef.current?.click()}>Video file</SmallButton>
              <SmallButton onClick={resetCounts}>Reset counts</SmallButton>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="video/*"
              className="hidden"
              data-testid="file-input"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) openFile(f);
                e.target.value = "";
              }}
            />
          </div>

          <p className="text-[#9a9aa1]">
            Points tracked now:{" "}
            <span className="text-[#ededed] tabular-nums" data-testid="points">
              {snap ? snap.bodyPoints + snap.handPoints : 0}
            </span>{" "}
            ({snap?.bodyPoints ?? 0} body + {snap?.handPoints ?? 0} hand). The dotted spine line is drawn
            between the shoulders and hips, not tracked.
          </p>

        </section>

        <aside className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(EXERCISES) as Exercise[]).map((k) => (
              <button
                key={k}
                onClick={() => chooseExercise(k)}
                aria-pressed={exercise === k}
                className={`rounded-xl border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  exercise === k
                    ? "border-[#4a4a50] bg-[#1b1b1e]"
                    : "border-[#232326] hover:bg-[#151517]"
                }`}
              >
                <span className="block font-medium">{EXERCISES[k].name}</span>
                <span className="mt-0.5 block text-[12px] text-[#9a9aa1]">{EXERCISES[k].area}</span>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[#232326] bg-[#121214] p-4">
            <p className="text-[#9a9aa1]">{ex.camera}</p>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-[56px] leading-none font-semibold tabular-nums" data-testid="clean-count">
                {exercise === "squat"
                  ? (snap?.squatStats.left.clean ?? 0) + (snap?.squatStats.right.clean ?? 0)
                  : (snap?.tapCounts.left.clean ?? 0) + (snap?.tapCounts.right.clean ?? 0)}
              </span>
              <span className="pb-1.5 text-[#9a9aa1]">
                clean {exercise === "squat" ? "reps" : "taps"} of{" "}
                {exercise === "squat"
                  ? (snap?.squatStats.left.reps ?? 0) + (snap?.squatStats.right.reps ?? 0)
                  : (snap?.tapCounts.left.total ?? 0) + (snap?.tapCounts.right.total ?? 0)}
              </span>
            </div>
            <p className="mt-4 flex items-start gap-2 text-[14px] leading-snug" aria-live="polite">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${faults.length ? "bg-[#FF5A4F]" : "bg-[#E0F030]"}`}
              />
              {guidance}
            </p>
            {lastEvent && <p className="mt-2 text-[#9a9aa1]">Last: {lastEvent}</p>}
            {exercise === "squat" && snap?.kneeOver.last && (
              <p
                data-testid="knee-over"
                className={`mt-3 rounded-lg px-3 py-2 ${
                  snap.kneeOver.now ? "bg-[#FF5A4F] text-white" : "bg-[#2a1715] text-[#ff8a80]"
                }`}
              >
                {snap.kneeOver.now ? "Knee over the limit now: " : "Knee went over the limit: "}
                {cap(snap.kneeOver.last.leg)} knee moved {cm1(snap.kneeOver.last.peak)} sideways (limit{" "}
                {KNEE_LIMIT_CM} cm). {snap.kneeOver.count} {snap.kneeOver.count === 1 ? "time" : "times"} so far.
              </p>
            )}
          </div>

          {exercise === "squat" ? <SquatPanel snap={snap} /> : <TapsPanel snap={snap} />}
        </aside>
      </main>
    </div>
  );
}

function SquatPanel({ snap }: { snap: Snapshot | null }) {
  const f = snap?.squat;
  const L = snap?.squatStats.left;
  const R = snap?.squatStats.right;
  const symmetry =
    L && R && L.reps > 0 && R.reps > 0
      ? Math.round((Math.min(L.deepest, R.deepest) / Math.max(L.deepest, R.deepest)) * 100)
      : null;
  const weaker = L && R && L.deepest < R.deepest ? "Left" : "Right";
  return (
    <>
      <Readings
        rows={[
          { label: "Standing leg", value: f?.inView === false ? "Not in view" : f?.stance ? cap(f.stance) : "Both feet down" },
          {
            label: "Hip travel",
            value:
              f?.travel != null && f.travelShare != null
                ? `${cm(f.travel)} · ${Math.round(f.travelShare * 100)}%`
                : "–",
            limit:
              f?.legLength != null
                ? `rep at ${cm(SQUAT_LIMITS.travel * f.legLength)} (${Math.round(SQUAT_LIMITS.travel * 100)}% of ${cm(f.legLength)} leg)`
                : `rep at ${Math.round(SQUAT_LIMITS.travel * 100)}% of leg`,
          },
          {
            label: "Knee deviation",
            value: f?.kneeDrift != null ? cm1(Math.abs(f.kneeDrift)) : "–",
            limit: `limit ${KNEE_LIMIT_CM} cm, left or right`,
            bad: f?.kneeDrift != null && Math.abs(f.kneeDrift) > KNEE_LIMIT_CM,
          },
          {
            label: "Hip tilt",
            value: deg(f?.pelvisDrop != null ? Math.max(0, f.pelvisDrop) : null),
            limit: `limit ${SQUAT_LIMITS.pelvisDrop}°`,
            bad: f?.faults.includes("pelvis-drop"),
          },
          {
            label: "Trunk lean",
            value: deg(f?.trunkLean),
            limit: `limit ${SQUAT_LIMITS.trunkLean}°`,
            bad: f?.faults.includes("trunk-lean"),
          },
        ]}
      />
      <div className="rounded-xl border border-[#232326] bg-[#121214] p-4">
        <h2 className="text-[11px] font-medium tracking-wide text-[#9a9aa1] uppercase">Left vs right</h2>
        <table className="mt-2 w-full tabular-nums">
          <thead className="text-[#9a9aa1]">
            <tr>
              <th className="py-1 text-left font-normal" />
              <th className="py-1 text-right font-normal">Left</th>
              <th className="py-1 text-right font-normal">Right</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-[#1f1f22]">
              <td className="py-1.5">Clean / reps</td>
              <td className="text-right">{L ? `${L.clean} / ${L.reps}` : "0 / 0"}</td>
              <td className="text-right">{R ? `${R.clean} / ${R.reps}` : "0 / 0"}</td>
            </tr>
            <tr className="border-t border-[#1f1f22]">
              <td className="py-1.5">Deepest hip travel</td>
              <td className="text-right">{L?.reps ? cm(L.deepest) : "–"}</td>
              <td className="text-right">{R?.reps ? cm(R.deepest) : "–"}</td>
            </tr>
            <tr className="border-t border-[#1f1f22]">
              <td className="py-1.5">Worst knee deviation</td>
              <td className={`text-right ${L?.reps && L.worstDrift > KNEE_LIMIT_CM ? "text-[#FF5A4F]" : ""}`}>
                {L?.reps ? cm1(L.worstDrift) : "–"}
              </td>
              <td className={`text-right ${R?.reps && R.worstDrift > KNEE_LIMIT_CM ? "text-[#FF5A4F]" : ""}`}>
                {R?.reps ? cm1(R.worstDrift) : "–"}
              </td>
            </tr>
          </tbody>
        </table>
        <p className="mt-3 text-[#9a9aa1]">
          {symmetry === null
            ? "Do reps on both legs to compare them."
            : `${weaker} leg reaches ${symmetry}% of the other leg's depth.`}
        </p>
      </div>
    </>
  );
}

function TapsPanel({ snap }: { snap: Snapshot | null }) {
  const f = snap?.taps;
  const tilt = f?.hipTilt ?? 0;
  const pos = Math.max(-20, Math.min(20, tilt));
  const bad = Math.abs(tilt) > TAP_LIMITS.hipRock;
  const L = snap?.tapCounts.left;
  const R = snap?.tapCounts.right;
  return (
    <>
      <div className="rounded-xl border border-[#232326] bg-[#121214] p-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[11px] font-medium tracking-wide text-[#9a9aa1] uppercase">Hip level</h2>
          <span className="tabular-nums">{f?.inPlank ? `${tilt > 0 ? "+" : ""}${Math.round(tilt)}°` : "–"}</span>
        </div>
        <div className="relative mt-3 h-2 rounded-full bg-[#232326]" aria-hidden>
          <div
            className="absolute inset-y-0 rounded-full bg-[#2c2c30]"
            style={{
              left: `${50 - (TAP_LIMITS.hipRock / 20) * 50}%`,
              right: `${50 - (TAP_LIMITS.hipRock / 20) * 50}%`,
            }}
          />
          <div className="absolute inset-y-[-3px] left-1/2 w-px bg-[#5a5a60]" />
          <div
            className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left] duration-100 ${
              bad ? "bg-[#FF5A4F]" : "bg-[#E0F030]"
            }`}
            style={{ left: `${50 + (pos / 20) * 50}%` }}
          />
        </div>
        <p className="mt-3 text-[#9a9aa1]">
          The dot should stay inside the grey band ({TAP_LIMITS.hipRock}° each way) while a hand is off the floor.
        </p>
      </div>
      <Readings
        rows={[
          { label: "In plank", value: f?.inPlank ? "Yes" : "No" },
          { label: "Hold time", value: f ? `${Math.floor(f.holdSeconds)} s` : "–" },
          {
            label: "Body line",
            value: deg(f?.bodyLine),
            limit: `straight above ${TAP_LIMITS.bodyLine}°`,
            bad: f?.faults.includes("hips-sag") || f?.faults.includes("hips-high"),
          },
          { label: "Hand on shoulder", value: f?.touching ? cap(f.touching) : "–" },
          { label: "Left hand taps", value: L ? `${L.clean} clean / ${L.total}` : "0 / 0" },
          { label: "Right hand taps", value: R ? `${R.clean} clean / ${R.total}` : "0 / 0" },
        ]}
      />
    </>
  );
}

function Readings({
  rows,
}: {
  rows: { label: string; value: string; limit?: string; bad?: boolean }[];
}) {
  return (
    <div className="rounded-xl border border-[#232326] bg-[#121214] px-4 py-2">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between border-b border-[#1f1f22] py-2 last:border-0">
          <span>{r.label}</span>
          <span className="flex items-center gap-2 tabular-nums">
            {r.limit && <span className="text-[12px] text-[#9a9aa1]">{r.limit}</span>}
            {r.bad && <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A4F]" aria-label="out of range" />}
            <span className="min-w-[3.5rem] text-right font-medium">{r.value}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function Segmented({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg border border-[#232326] p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`rounded-md px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-white ${
            value === o.value ? "bg-[#232326] font-medium" : "text-[#9a9aa1] hover:text-[#ededed]"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function SmallButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="rounded-lg border border-[#232326] px-3 py-1.5 hover:bg-[#1a1a1d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {children}
    </button>
  );
}
