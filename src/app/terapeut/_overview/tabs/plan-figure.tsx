"use client";

// The picked exercise, moving, sized to fill its area: the stick figure's own extent over one cycle is
// measured once, then the canvas is scaled and placed so that extent fits the box. A standing exercise
// fills the column with one figure. A lying one is a wide strip, so it gets three rows instead: the start
// pose, the pose halfway through the rep, and the movement itself, which keeps the column full.
import { useMemo } from "react";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import type { Exercise } from "@/lib/data/catalog";
import { MOTION_CAMERA, synthFrame } from "@/lib/recording/synth";
import { C, box } from "../frame";

type Area = { x: number; y: number; w: number; h: number };
type Extent = { minX: number; maxX: number; minY: number; maxY: number };

/** Extent of the figure (0..1 of its frame) over one rep or one hold cycle. */
function extent(ex: Exercise): Extent {
  const hold = ex.hold ?? 0;
  const cycle = hold ? Math.min(hold, 10) + 2 : ex.repSeconds * 2;
  let minX = 1;
  let maxX = 0;
  let minY = 1;
  let maxY = 0;
  for (let i = 0; i <= 48; i++) {
    const t = (i / 48) * cycle;
    const f = synthFrame(ex.motion, t, { repSeconds: ex.repSeconds, rest: hold ? t > cycle - 2 : false });
    for (const p of f) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
  }
  return { minX, maxX, minY, maxY };
}

/** Line width in px whatever the scale, so every exercise reads with the same stroke. */
const STROKE = 4.4;

/** Canvas size and place (relative to the area) so the extent fills the area, centred. */
function fitTo(e: Extent, aspect: number, w: number, h: number) {
  // Room for the head ring (drawn around the nose point), the joint dots and the floor line.
  const dx = e.maxX - e.minX + 0.06;
  const dy = e.maxY - e.minY + 0.1;
  const cw = Math.min(w / dx, (h * aspect) / dy);
  const ch = cw / aspect;
  const left = w / 2 - ((e.minX + e.maxX) / 2) * cw;
  const top = h / 2 - ((e.minY - 0.04 + e.maxY + 0.02) / 2) * ch;
  const scale = Math.min(ch, cw * 1.4);
  return { cw, ch, left, top, drawnH: dy * ch, weight: STROKE / Math.max(1.6, scale * 0.011) };
}

const ROW_LABEL = 22;

export function PlanFigure({ ex, area, paused }: { ex: Exercise; area: Area; paused: boolean }) {
  const layout = useMemo(() => {
    const aspect = MOTION_CAMERA[ex.motion].aspect;
    const e = extent(ex);
    const one = fitTo(e, aspect, area.w, area.h);
    if (one.drawnH >= area.h * 0.5) return { aspect, rows: null, one };
    // Wide figure: three rows, each fitted to its own strip.
    const rowH = area.h / 3;
    const fit = fitTo(e, aspect, area.w, rowH - ROW_LABEL);
    const at = (t: number) => synthFrame(ex.motion, t, { repSeconds: ex.repSeconds });
    return {
      aspect,
      one,
      rows: [
        { label: "Începi așa", frame: at(0), fit, y: 0 },
        { label: "Ajungi aici", frame: at(ex.repSeconds / 2), fit, y: rowH },
        { label: "În mișcare", frame: null, fit, y: rowH * 2 },
      ],
    };
  }, [ex, area.w, area.h]);

  if (!layout.rows) {
    const f = layout.one;
    return (
      <div data-ref="plan-figure" className="overflow-hidden" style={box(area.x, area.y, area.w, area.h)}>
        <div style={box(f.left, f.top, f.cw, f.ch)}>
          <MotionFigure key={ex.slug} exercise={ex.slug} paused={paused} tone="ink" weight={f.weight} floor />
        </div>
      </div>
    );
  }
  return (
    <div data-ref="plan-figure" className="overflow-hidden" style={box(area.x, area.y, area.w, area.h)}>
      {layout.rows.map((r) => (
        <div key={r.label} style={box(0, r.y, area.w, area.h / 3)}>
          <div className="absolute text-[13px]" style={{ left: 12, top: 0, color: C.mute }}>
            {r.label}
          </div>
          <div className="absolute overflow-hidden" style={box(0, ROW_LABEL, area.w, area.h / 3 - ROW_LABEL)}>
            <div style={box(r.fit.left, r.fit.top, r.fit.cw, r.fit.ch)}>
              {r.frame ? (
                <SkeletonCanvas frame={r.frame} aspect={layout.aspect} tone="ink" weight={r.fit.weight} floor label={`${ex.name}: ${r.label.toLocaleLowerCase("ro")}`} />
              ) : (
                <MotionFigure key={ex.slug} exercise={ex.slug} paused={paused} tone="ink" weight={r.fit.weight} floor />
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
