"use client";

import { Maximize2, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import type { Exercise } from "@/lib/data/catalog";
import { createCoach } from "@/lib/pose/coach";
import { FPS, type Frame } from "@/lib/pose/format";
import { loadLandmarker } from "@/lib/pose/landmarker";
import { speak } from "@/lib/voice";
import { CAMERA_PROBLEM_TEXT, CameraError, createCameraReader, openCamera, stopStream, wholeBody, type CameraProblem } from "./pose-source";

type Phase = "starting" | "running" | "problem";

/**
 * Pro: a small floating window that opens when an exercise starts. The camera image stays on the
 * device; MediaPipe finds the 13 points, the coach counts reps and says one short cue per mistake.
 */
export function TrackingWindow({ ex, onClose }: { ex: Exercise; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<Frame | null>(null);
  const redRef = useRef<number[]>([]);
  const mutedRef = useRef(false);
  const [phase, setPhase] = useState<Phase>("starting");
  const [problem, setProblem] = useState<CameraProblem | null>(null);
  const [aspect, setAspect] = useState(4 / 3);
  const [reps, setReps] = useState({ total: 0, ok: 0 });
  const [hold, setHold] = useState(0);
  const [cue, setCue] = useState<string | null>(null);
  const [seen, setSeen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let raf = 0;
    let cancelled = false;
    let cueTimer: ReturnType<typeof setTimeout> | undefined;
    const video = videoRef.current;

    (async () => {
      try {
        if (!video) throw new CameraError("other");
        stream = await openCamera(video);
        if (cancelled) return stopStream(stream);
        const a = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 4 / 3;
        setAspect(a);
        const lm = await loadLandmarker().catch(() => {
          throw new CameraError("model");
        });
        if (cancelled) return;
        const read = createCameraReader(lm, video);
        const coach = createCoach(ex.motion, { holdTarget: ex.hold });
        let i = 0;
        let next = performance.now();
        let lastSeen = performance.now();
        setPhase("running");
        const loop = (now: number) => {
          raf = requestAnimationFrame(loop);
          if (now < next) return;
          next = now + 1000 / FPS;
          const f = read();
          const whole = wholeBody(f);
          if (whole) lastSeen = now;
          setSeen(now - lastSeen < 1500);
          frameRef.current = f;
          if (!f) {
            redRef.current = [];
            return;
          }
          const st = coach.step(f, a, i, i / FPS);
          i++;
          redRef.current = st.redJoints;
          setReps({ total: st.reps.length, ok: st.reps.filter((r) => r.ok).length });
          setHold(Math.floor(st.holdSeconds));
          for (const e of st.events) {
            if (e.type !== "cue") continue;
            setCue(e.text);
            if (!mutedRef.current) speak(e.text);
            clearTimeout(cueTimer);
            cueTimer = setTimeout(() => setCue(null), 2500);
          }
        };
        raf = requestAnimationFrame(loop);
      } catch (e) {
        if (cancelled) return;
        stopStream(stream);
        setProblem(e instanceof CameraError ? e.problem : "other");
        setPhase("problem");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(cueTimer);
      stopStream(stream);
      if (video) video.srcObject = null;
    };
  }, [ex, attempt]);

  const kind = ex.hold ? "hold" : "reps";

  // Portal: inside /app's transformed stage a fixed box would be placed and scaled with the stage.
  return createPortal(
    <div
      role="dialog"
      aria-label={`Verificare cu camera: ${ex.name}`}
      data-testid="fereastra-camera"
      className="fixed right-3 bottom-24 z-50 w-[min(320px,calc(100vw-24px))] overflow-hidden rounded-3xl border border-white/10 bg-[#1f1c19] text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] md:right-5 md:bottom-5"
    >
      <div className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2">
        <div className="min-w-0">
          <p className="text-[11.5px] font-semibold text-white/60">Verificare cu camera</p>
          <p className="truncate text-[13.5px] font-bold">{ex.name}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" onClick={() => setMuted((m) => !m)} className="grid size-8 place-items-center rounded-full hover:bg-white/10" aria-label={muted ? "Pornește vocea" : "Oprește vocea"}>
            {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
          </button>
          <Link href={`/exercitiu/${ex.slug}/camera`} className="grid size-8 place-items-center rounded-full hover:bg-white/10" aria-label="Deschide pe tot ecranul">
            <Maximize2 className="size-4" aria-hidden />
          </Link>
          <button type="button" onClick={onClose} className="grid size-8 place-items-center rounded-full hover:bg-white/10" aria-label="Închide verificarea">
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>

      <div className="relative mx-2 overflow-hidden rounded-2xl bg-black" style={{ aspectRatio: String(aspect) }}>
        <video ref={videoRef} muted playsInline aria-hidden className="absolute inset-0 size-full -scale-x-100 object-cover opacity-55" />
        {phase === "running" && (
          <SkeletonCanvas tone="camera" mirror aspect={aspect} getFrame={() => frameRef.current} getRed={() => redRef.current} weight={1.1} className="absolute inset-0" label={`Scheletul tău: ${ex.name}`} />
        )}
        {phase === "starting" && <p className="absolute inset-0 grid place-items-center text-[13px] font-semibold text-white/80">Pornesc camera…</p>}
        {phase === "problem" && problem && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
            <p className="text-[13.5px] font-bold">{CAMERA_PROBLEM_TEXT[problem].title}</p>
            <p className="text-[12px] text-white/70">{CAMERA_PROBLEM_TEXT[problem].detail}</p>
            <button
              type="button"
              onClick={() => {
                setProblem(null);
                setPhase("starting");
                setAttempt((n) => n + 1);
              }}
              className="mt-1 h-8 rounded-full bg-white px-3 text-[12.5px] font-bold text-ink"
            >
              Încearcă din nou
            </button>
          </div>
        )}
        {phase === "running" && !seen && (
          <p className="absolute inset-x-2 top-2 rounded-full bg-black/60 px-3 py-1 text-center text-[11.5px] font-semibold">Dă-te puțin înapoi: am nevoie de tot corpul</p>
        )}
        {cue && (
          <p aria-live="assertive" className="absolute inset-x-2 bottom-2 rounded-2xl bg-brand px-3 py-1.5 text-center text-[13.5px] font-bold">
            {cue}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 px-3.5 py-3">
        {kind === "reps" ? (
          <p className="text-[13px] text-white/70">
            <span className="text-[20px] font-extrabold text-white tnum">{reps.total}</span> repetări, <span className="font-bold text-white tnum">{reps.ok}</span> corecte
          </p>
        ) : (
          <p className="text-[13px] text-white/70">
            <span className="text-[20px] font-extrabold text-white tnum">{hold}</span> s din {ex.hold} s
          </p>
        )}
        <p className="text-[11px] text-white/50">imaginea rămâne pe dispozitiv</p>
      </div>
    </div>,
    document.body,
  );
}
