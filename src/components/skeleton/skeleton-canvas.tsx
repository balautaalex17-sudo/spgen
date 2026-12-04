"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { EDGES, J, type Frame } from "@/lib/pose/format";
import { cn } from "@/lib/utils";

export type SkeletonTone = "ink" | "light" | "camera" | "muted";

export type SkeletonCanvasProps = {
  /** A fixed frame, or a function asked for the frame on every animation frame. */
  frame?: Frame | null;
  getFrame?: (now: number) => Frame | null;
  /** Joints drawn in the accent, with a halo. */
  red?: number[];
  getRed?: () => number[];
  /** A faint target pose behind the live one. */
  ghost?: Frame | null;
  aspect: number;
  tone?: SkeletonTone;
  mirror?: boolean;
  /** Line weight relative to the figure; 1 is the default. */
  weight?: number;
  className?: string;
  /** Draw a floor line under the feet. */
  floor?: boolean;
  label?: string;
};

const ACCENT = "#f0532b";

const TONES: Record<SkeletonTone, { bone: string; joint: string; outline?: string; ghost: string; floor: string }> = {
  ink: { bone: "#1a1814", joint: "#1a1814", ghost: "rgba(26,24,20,0.14)", floor: "rgba(26,24,20,0.12)" },
  muted: { bone: "#57524b", joint: "#57524b", ghost: "rgba(87,82,75,0.15)", floor: "rgba(87,82,75,0.15)" },
  light: { bone: "#f6f4f0", joint: "#f6f4f0", ghost: "rgba(246,244,240,0.18)", floor: "rgba(246,244,240,0.14)" },
  camera: { bone: "#ffffff", joint: "#ffffff", outline: "rgba(10,9,8,0.55)", ghost: "rgba(255,255,255,0.22)", floor: "rgba(255,255,255,0.2)" },
};

/**
 * Draws a 13-point skeleton on a canvas, fitted inside its box at the recording's aspect.
 * Lines only; a mistake turns its joint and the bones that meet it orange-red.
 */
export function SkeletonCanvas({ frame, getFrame, red, getRed, ghost, aspect, tone = "ink", mirror, weight = 1, className, floor, label }: SkeletonCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const props = useRef({ frame, getFrame, red, getRed, ghost, aspect, tone, mirror, weight, floor });
  const redraw = useRef<() => void>(() => {});
  const animated = Boolean(getFrame);
  useLayoutEffect(() => {
    props.current = { frame, getFrame, red, getRed, ghost, aspect, tone, mirror, weight, floor };
  });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(() => {
      resize();
      if (!props.current.getFrame) draw(performance.now());
    });
    ro.observe(canvas);
    resize();

    function draw(now: number) {
      const p = props.current;
      ctx!.clearRect(0, 0, w, h);
      const f = p.getFrame ? p.getFrame(now) : p.frame;
      // Fit the recording's image box inside the canvas.
      const boxW = Math.min(w, h * p.aspect);
      const boxH = boxW / p.aspect;
      const ox = (w - boxW) / 2;
      const oy = (h - boxH) / 2;
      const X = (x: number) => ox + (p.mirror ? 1 - x : x) * boxW;
      const Y = (y: number) => oy + y * boxH;
      const scale = Math.min(boxH, boxW * 1.4);
      const lw = Math.max(1.6, scale * 0.011 * p.weight);
      const t = TONES[p.tone];

      if (p.floor && f) {
        const fy = Y(Math.max(f[J.lAnkle].y, f[J.rAnkle].y)) + lw * 2;
        ctx!.strokeStyle = t.floor;
        ctx!.lineWidth = 1;
        ctx!.beginPath();
        ctx!.moveTo(ox + boxW * 0.12, fy);
        ctx!.lineTo(ox + boxW * 0.88, fy);
        ctx!.stroke();
      }
      if (p.ghost) drawFigure(p.ghost, t.ghost, t.ghost, undefined, [], lw * 1.6);
      if (f) {
        const redJ = p.getRed ? p.getRed() : (p.red ?? []);
        if (t.outline) drawFigure(f, t.outline, t.outline, undefined, [], lw + 3, true);
        drawFigure(f, t.bone, t.joint, ACCENT, redJ, lw);
      }

      function drawFigure(fr: Frame, bone: string, joint: string, accent: string | undefined, redJ: number[], width: number, outlineOnly = false) {
        const c = ctx!;
        c.lineCap = "round";
        c.lineJoin = "round";
        const isRed = (i: number) => accent !== undefined && redJ.includes(i);
        const smx = (fr[J.lShoulder].x + fr[J.rShoulder].x) / 2;
        const smy = (fr[J.lShoulder].y + fr[J.rShoulder].y) / 2;
        // Head: a ring around the nose point, joined to the shoulders by the neck.
        const headR = Math.max(width * 2.4, scale * 0.032);
        const hx = X(fr[J.nose].x);
        const hy = Y(fr[J.nose].y);
        const nx = X(smx);
        const ny = Y(smy);
        const dx = hx - nx;
        const dy = hy - ny;
        const dl = Math.hypot(dx, dy) || 1;
        c.strokeStyle = bone;
        c.lineWidth = width;
        c.beginPath();
        c.moveTo(nx, ny);
        c.lineTo(hx - (dx / dl) * headR, hy - (dy / dl) * headR);
        c.stroke();
        c.beginPath();
        c.arc(hx, hy, headR, 0, Math.PI * 2);
        c.stroke();
        for (const [a, b] of EDGES) {
          const pa = fr[a];
          const pb = fr[b];
          c.strokeStyle = isRed(a) || isRed(b) ? accent! : bone;
          c.globalAlpha = Math.min(1, Math.max(0.35, Math.min(pa.v, pb.v) + 0.15));
          c.beginPath();
          c.moveTo(X(pa.x), Y(pa.y));
          c.lineTo(X(pb.x), Y(pb.y));
          c.stroke();
        }
        c.globalAlpha = 1;
        if (outlineOnly) return;
        const jr = Math.max(width * 0.95, 2);
        for (let i = 1; i < fr.length; i++) {
          const px = X(fr[i].x);
          const py = Y(fr[i].y);
          if (isRed(i)) {
            c.fillStyle = "rgba(240,83,43,0.22)";
            c.beginPath();
            c.arc(px, py, jr * 5, 0, Math.PI * 2);
            c.fill();
            c.fillStyle = accent!;
            c.beginPath();
            c.arc(px, py, jr * 2.1, 0, Math.PI * 2);
            c.fill();
          } else {
            c.fillStyle = joint;
            c.beginPath();
            c.arc(px, py, jr, 0, Math.PI * 2);
            c.fill();
          }
        }
      }
    }

    redraw.current = () => draw(performance.now());
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    if (animated) raf = requestAnimationFrame(loop);
    else draw(performance.now());
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [animated]);

  // A fixed frame redraws when its inputs change.
  useEffect(() => {
    if (!animated) redraw.current();
  }, [animated, frame, red, ghost, aspect, tone, mirror, weight, floor]);

  return <canvas ref={ref} role="img" aria-label={label ?? "Schelet"} className={cn("block size-full", className)} />;
}
