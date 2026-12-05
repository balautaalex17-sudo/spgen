// Draws the tracked skeleton in Kemtai's style: glowing yellow-green dots on
// thin lines, with a dotted spine. Colour sampled from the hero image on
// kemtai.com/our-computer-vision (2026-12-04).
import { P, spineChain, type Fault, type Pt, type Side } from "./motion";

export const SKELETON_COLOR = "#E0F030";
const GLOW = "rgba(224, 240, 48, 0.85)";
const FAULT_COLOR = "#FF5A4F";
const FAULT_GLOW = "rgba(255, 90, 79, 0.9)";

type Seg = [number, number];

const BODY: Seg[] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
  [23, 24], // no shoulder-to-hip side lines: Kemtai joins the torso through the spine
  [23, 25], [25, 27], [27, 29], [29, 31], [27, 31],
  [24, 26], [26, 28], [28, 30], [30, 32], [28, 32],
];
// Rough hand from the body model, used only when the hand model sees no hand.
const BODY_HAND: Seg[] = [[15, 19], [15, 21], [16, 20], [16, 22]];
const BODY_POINTS = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];

const HAND: Seg[] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

export type Highlight = { points: Set<number>; segments: Set<string>; spine: boolean };

const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** Which joints and lines turn red for the current faults. */
export function highlightFor(faults: Fault[], stance: Side | null): Highlight {
  const h: Highlight = { points: new Set(), segments: new Set(), spine: false };
  const knee = stance === "right" ? P.rKnee : P.lKnee;
  const hip = stance === "right" ? P.rHip : P.lHip;
  const ankle = stance === "right" ? P.rAnkle : P.lAnkle;
  for (const f of faults) {
    if (f === "knee-drift" || f === "knee-in" || f === "too-deep") {
      if (!stance) continue;
      h.points.add(knee);
      h.segments.add(key(hip, knee)).add(key(knee, ankle));
    } else if (f === "pelvis-drop" || f === "hips-rock") {
      h.points.add(P.lHip).add(P.rHip);
      h.segments.add(key(P.lHip, P.rHip));
    } else if (f === "trunk-lean") {
      h.spine = true;
    } else if (f === "hips-sag" || f === "hips-high") {
      h.spine = true;
      h.points.add(P.lHip).add(P.rHip);
    }
  }
  return h;
}

const visible = (p: Pt | undefined) => !!p && (p.visibility ?? 1) > 0.5;

export function drawSkeleton(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pose: Pt[] | null,
  hands: Pt[][],
  hot: Highlight,
) {
  ctx.clearRect(0, 0, w, h);
  if (!pose) return;
  const s = Math.max(w, h) / 1280;
  const px = (p: Pt) => [p.x * w, p.y * h] as const;

  const line = (a: Pt, b: Pt, width: number, red: boolean, alpha = 0.9) => {
    const [ax, ay] = px(a);
    const [bx, by] = px(b);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = red ? FAULT_COLOR : SKELETON_COLOR;
    ctx.lineWidth = width * (red ? 1.6 : 1);
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
  };

  const dot = (p: Pt, r: number, red: boolean) => {
    const [x, y] = px(p);
    ctx.globalAlpha = 1;
    ctx.fillStyle = red ? FAULT_COLOR : SKELETON_COLOR;
    ctx.shadowColor = red ? FAULT_GLOW : GLOW;
    ctx.shadowBlur = r * 2.6;
    ctx.beginPath();
    ctx.arc(x, y, r * (red ? 1.35 : 1), 0, Math.PI * 2);
    ctx.fill();
  };

  ctx.lineCap = "round";

  // Body lines, then the rough hand lines where no hand model result exists.
  for (const [a, b] of BODY) {
    if (visible(pose[a]) && visible(pose[b])) line(pose[a], pose[b], 2.2 * s, hot.segments.has(key(a, b)));
  }
  if (hands.length === 0) {
    for (const [a, b] of BODY_HAND) {
      if (visible(pose[a]) && visible(pose[b])) line(pose[a], pose[b], 1.6 * s, false, 0.7);
    }
  }

  // Spine: drawn between the shoulder and hip midpoints (estimated, not tracked).
  const shouldersSeen = visible(pose[P.lShoulder]) && visible(pose[P.rShoulder]);
  const hipsSeen = visible(pose[P.lHip]) && visible(pose[P.rHip]);
  if (shouldersSeen && hipsSeen) {
    const chain = spineChain(pose);
    for (let i = 1; i < chain.length; i++) line(chain[i - 1], chain[i], 2.2 * s, hot.spine);
    for (const p of chain) dot(p, 4.2 * s, hot.spine);
  }

  // Hands from the hand model: every finger joint.
  for (const hand of hands) {
    for (const [a, b] of HAND) line(hand[a], hand[b], 1.4 * s, false, 0.85);
    for (const p of hand) dot(p, 2.4 * s, false);
  }

  for (const i of BODY_POINTS) {
    if (visible(pose[i])) dot(pose[i], 5.6 * s, hot.points.has(i));
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}
