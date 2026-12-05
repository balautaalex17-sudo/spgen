// MediaPipe Pose (Apache-2.0) running in the browser. The camera image is read on the device and
// never sent anywhere; only the 13 points leave, and only when the person sends them.
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { fromMediaPipe, type Frame } from "./format";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task";

let loading: Promise<PoseLandmarker> | null = null;

export function loadLandmarker(): Promise<PoseLandmarker> {
  if (!loading) {
    loading = (async () => {
      const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision");
      const vision = await FilesetResolver.forVisionTasks(WASM);
      const make = (delegate: "GPU" | "CPU") =>
        PoseLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL, delegate },
          runningMode: "VIDEO",
          numPoses: 1,
        });
      try {
        return await make("GPU");
      } catch {
        return await make("CPU");
      }
    })();
    loading.catch(() => {
      loading = null;
    });
  }
  return loading;
}

/** Detect on the current video frame. Returns null when no person is found. */
export function detect(lm: PoseLandmarker, video: HTMLVideoElement, ts: number): Frame | null {
  const res = lm.detectForVideo(video, ts);
  const first = res.landmarks?.[0];
  return first ? fromMediaPipe(first) : null;
}
