// MediaPipe Pose Landmarker as /demo uses it (its "Body only" mode), for other pages.
// Loaded from public CDNs at runtime, so it needs internet.
import type { PoseLandmarker } from "@mediapipe/tasks-vision";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm";
const POSE_MODEL = (v: "full" | "heavy") =>
  `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${v}/float16/latest/pose_landmarker_${v}.task`;
// Heavy on the GPU (most accurate); full on the CPU fallback, where heavy runs at a few frames a second.
const MODELS = { GPU: POSE_MODEL("heavy"), CPU: POSE_MODEL("full") } as const;

// Same gates as /demo's CONFIDENCE: slightly stricter than MediaPipe's 0.5 defaults.
const CONFIDENCE = { minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.6, minTrackingConfidence: 0.6 };

export async function createPoseLandmarker(): Promise<{ landmarker: PoseLandmarker; delegate: "GPU" | "CPU" }> {
  const vision = await import("@mediapipe/tasks-vision");
  const files = await vision.FilesetResolver.forVisionTasks(WASM);
  const create = (delegate: "GPU" | "CPU") =>
    vision.PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: MODELS[delegate], delegate },
      runningMode: "VIDEO",
      numPoses: 1,
      ...CONFIDENCE,
    });
  try {
    return { landmarker: await create("GPU"), delegate: "GPU" };
  } catch {
    return { landmarker: await create("CPU"), delegate: "CPU" };
  }
}
