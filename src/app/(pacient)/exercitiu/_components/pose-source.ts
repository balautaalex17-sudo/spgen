// Where the skeleton comes from on the camera and live screens: the phone's camera through
// MediaPipe (the image stays on the device), or the demonstrative motion with planned mistakes.
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import type { Exercise } from "@/lib/data/catalog";
import { J, smoothFrame, type Frame } from "@/lib/pose/format";
import { detect } from "@/lib/pose/landmarker";
import { synthFrame, type Flaws } from "@/lib/recording/synth";

export type CameraProblem = "denied" | "none" | "insecure" | "busy" | "model" | "other";

export const CAMERA_PROBLEM_TEXT: Record<CameraProblem, { title: string; detail: string }> = {
  denied: {
    title: "Nu ai dat voie la cameră",
    detail: "Permite camera din bara de adrese a browserului și încearcă din nou. Sau vezi cum merge fără cameră.",
  },
  none: {
    title: "Nu am găsit nicio cameră",
    detail: "Pe acest dispozitiv nu e nicio cameră disponibilă. Poți vedea cum merge fără cameră.",
  },
  insecure: {
    title: "Camera pornește doar pe o adresă sigură",
    detail: "Deschide aplicația pe o adresă care începe cu https. Până atunci, poți încerca fără cameră.",
  },
  busy: {
    title: "Camera e folosită de altă aplicație",
    detail: "Închide aplicația care folosește camera și încearcă din nou.",
  },
  model: {
    title: "Nu am putut porni recunoașterea mișcării",
    detail: "Verifică legătura la internet și încearcă din nou. Poți încerca și fără cameră.",
  },
  other: {
    title: "Camera nu a pornit",
    detail: "Încearcă din nou sau vezi cum merge fără cameră.",
  },
};

export class CameraError extends Error {
  constructor(public problem: CameraProblem) {
    super(problem);
  }
}

function problemOf(e: unknown): CameraProblem {
  const name = e instanceof DOMException || e instanceof Error ? e.name : "";
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") return "none";
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
  return "other";
}

/** Start the front camera into `video` (about 640x480) and wait until its size is known. */
export async function openCamera(video: HTMLVideoElement): Promise<MediaStream> {
  if (!window.isSecureContext) throw new CameraError("insecure");
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError("none");
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    });
  } catch (e) {
    throw new CameraError(problemOf(e));
  }
  video.srcObject = stream;
  video.muted = true;
  video.playsInline = true;
  if (video.readyState < 1) await new Promise<void>((res) => video.addEventListener("loadedmetadata", () => res(), { once: true }));
  try {
    await video.play();
  } catch {
    // Autoplay of a muted inline video is allowed; a rejection here only means it was interrupted.
  }
  return stream;
}

export function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop());
}

let lastTs = 0;

/** Reads the current video frame: detect, then smooth. Returns null when nobody is found. */
export function createCameraReader(lm: PoseLandmarker, video: HTMLVideoElement) {
  let prev: Frame | null = null;
  return (): Frame | null => {
    if (video.readyState < 2 || !video.videoWidth) return null;
    // MediaPipe needs strictly increasing timestamps, also across restarts (the model is shared).
    const ts = Math.max(lastTs + 1, Math.round(performance.now()));
    lastTs = ts;
    let f: Frame | null = null;
    try {
      f = detect(lm, video, ts);
    } catch {
      f = null;
    }
    if (!f) {
      prev = null;
      return null;
    }
    prev = smoothFrame(prev, f, 0.6);
    return prev;
  };
}

/** Head and feet both in view: enough of the body for the checks to mean something. */
export function wholeBody(f: Frame | null) {
  if (!f) return false;
  const feet = Math.max(f[J.lAnkle].v, f[J.rAnkle].v);
  const top = Math.max(f[J.lShoulder].v, f[J.rShoulder].v);
  return feet > 0.4 && top > 0.4;
}

/** Demo mode: the typical mistake switched on for reps 3 and 5 of every 8. */
export function demoFlaws(ex: Exercise, n: number): Flaws {
  const rule = ex.rules[0];
  if (!rule) return {};
  const k = n % 8;
  return k === 2 || k === 4 ? { [rule]: 1 } : {};
}

export const DEMO_LEAD_SECONDS = 1;

/** One frame of the demonstrative set at time t, timed like `synthRecording`. */
export function demoFrame(ex: Exercise, t: number, seed = 7): Frame {
  const base = { repSeconds: ex.repSeconds, noise: 0.0025, seed };
  if (ex.hold) {
    const cycle = ex.hold + 3;
    const n = Math.floor(t / cycle);
    const local = t % cycle;
    return synthFrame(ex.motion, local, { ...base, flaws: demoFlaws(ex, n), rest: local >= ex.hold });
  }
  if (t < DEMO_LEAD_SECONDS) return synthFrame(ex.motion, 0, { ...base, rest: true });
  const n = Math.floor((t - DEMO_LEAD_SECONDS) / ex.repSeconds);
  return synthFrame(ex.motion, t - DEMO_LEAD_SECONDS, { ...base, flaws: demoFlaws(ex, n) });
}
