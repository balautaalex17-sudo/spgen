// Lobby's one skeleton format: 13 points, 10 frames a second.
// Coordinates follow MediaPipe's normalized image space: x and y in 0..1 of the image
// (y grows downward, "left" is the person's own left), z is depth on roughly the x scale
// (smaller = closer to the camera). v is visibility 0..1.

/** MediaPipe Pose landmark index for each of our 13 points. */
export const MP_INDEX = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28] as const;

export const J = {
  nose: 0,
  lShoulder: 1,
  rShoulder: 2,
  lElbow: 3,
  rElbow: 4,
  lWrist: 5,
  rWrist: 6,
  lHip: 7,
  rHip: 8,
  lKnee: 9,
  rKnee: 10,
  lAnkle: 11,
  rAnkle: 12,
} as const;

export type JointIndex = (typeof J)[keyof typeof J];

export const JOINT_NAMES_RO: Record<number, string> = {
  0: "cap",
  1: "umărul stâng",
  2: "umărul drept",
  3: "cotul stâng",
  4: "cotul drept",
  5: "încheietura stângă",
  6: "încheietura dreaptă",
  7: "șoldul stâng",
  8: "șoldul drept",
  9: "genunchiul stâng",
  10: "genunchiul drept",
  11: "glezna stângă",
  12: "glezna dreaptă",
};

/** Bones drawn between points. The head joins the middle of the shoulders (see NECK). */
export const EDGES: [number, number][] = [
  [J.lShoulder, J.rShoulder],
  [J.lShoulder, J.lElbow],
  [J.lElbow, J.lWrist],
  [J.rShoulder, J.rElbow],
  [J.rElbow, J.rWrist],
  [J.lShoulder, J.lHip],
  [J.rShoulder, J.rHip],
  [J.lHip, J.rHip],
  [J.lHip, J.lKnee],
  [J.lKnee, J.lAnkle],
  [J.rHip, J.rKnee],
  [J.rKnee, J.rAnkle],
];

export const NECK = -1; // marker for the virtual neck point (shoulder midpoint)

export type Point = { x: number; y: number; z: number; v: number };
export type Frame = Point[]; // length 13

export const FPS = 10;
export const POINTS = 13;

export type Side = "L" | "R";
export const side = {
  shoulder: (s: Side) => (s === "L" ? J.lShoulder : J.rShoulder),
  elbow: (s: Side) => (s === "L" ? J.lElbow : J.rElbow),
  wrist: (s: Side) => (s === "L" ? J.lWrist : J.rWrist),
  hip: (s: Side) => (s === "L" ? J.lHip : J.rHip),
  knee: (s: Side) => (s === "L" ? J.lKnee : J.rKnee),
  ankle: (s: Side) => (s === "L" ? J.lAnkle : J.rAnkle),
};
export const other = (s: Side): Side => (s === "L" ? "R" : "L");

/** Pick our 13 points from a MediaPipe result's 33 landmarks. */
export function fromMediaPipe(landmarks: { x: number; y: number; z: number; visibility?: number }[]): Frame {
  return MP_INDEX.map((i) => {
    const p = landmarks[i];
    return { x: p.x, y: p.y, z: p.z, v: p.visibility ?? 1 };
  });
}

/** Mirror a frame left-right for the selfie view. Labels stay the person's own left and right. */
export function mirror(f: Frame): Frame {
  return f.map((p) => ({ ...p, x: 1 - p.x }));
}

// ---- transport: int16 values, 4 per point (x, y, z × 10000, visibility × 100) ----

const Q = 10000;

/** Pack frames into a flat array of int16-range integers: 13 × (x, y, z, v) per frame. */
export function packFrames(frames: Frame[]): number[] {
  const out: number[] = [];
  for (const f of frames)
    for (const p of f) out.push(Math.round(p.x * Q), Math.round(p.y * Q), Math.round(Math.max(-3, Math.min(3, p.z)) * Q), Math.round(p.v * 100));
  return out;
}

export function unpackFrames(data: ArrayLike<number>): Frame[] {
  const per = POINTS * 4;
  const frames: Frame[] = [];
  for (let o = 0; o + per <= data.length; o += per) {
    const f: Frame = [];
    for (let i = 0; i < POINTS; i++) {
      const k = o + i * 4;
      f.push({ x: data[k] / Q, y: data[k + 1] / Q, z: data[k + 2] / Q, v: data[k + 3] / 100 });
    }
    frames.push(f);
  }
  return frames;
}

/** Bytes one packed frame takes as int16: 13 points × 4 values × 2 bytes. */
export const BYTES_PER_FRAME = POINTS * 4 * 2;

export function lerpFrame(a: Frame, b: Frame, t: number): Frame {
  return a.map((p, i) => {
    const q = b[i];
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: p.z + (q.z - p.z) * t, v: Math.min(p.v, q.v) };
  });
}

/** Exponential smoothing for noisy camera points. */
export function smoothFrame(prev: Frame | null, next: Frame, alpha = 0.5): Frame {
  if (!prev) return next;
  return next.map((p, i) => {
    const q = prev[i];
    return { x: q.x + (p.x - q.x) * alpha, y: q.y + (p.y - q.y) * alpha, z: q.z + (p.z - q.z) * alpha, v: p.v };
  });
}
