"use client";

// Board 470: SmoothUI Scrubber (https://smoothui.dev/r/scrubber.json, MIT, Eduardo Calvo), ported 2026-12-05.
// Changes: the thumb's motion spring is a CSS transition (the app has no `motion` package), Lobby's fills
// (sunken track, ink fill and thumb), a 44 px track, and the value shown with its word by the caller.
import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";

export interface ScrubberProps {
  className?: string;
  label?: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Tick marks inside the track (0 hides them). */
  ticks?: number;
  /** Text at the right end of the track, e.g. "3 din 10". */
  valueText?: string;
  height?: number;
  "data-ref"?: string;
}

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

export function Scrubber({ className, label = "Valoare", value, onValueChange, min = 0, max = 1, step = 0.01, ticks = 9, valueText, height = 44, ...rest }: ScrubberProps) {
  const [dragging, setDragging] = useState(false);
  const [hover, setHover] = useState(false);
  const range = max - min;
  const pct = range > 0 ? ((value - min) / range) * 100 : 0;
  const active = dragging || hover;

  const set = useCallback((v: number) => onValueChange(clamp(Math.round((v - min) / step) * step + min, min, max)), [min, max, step, onValueChange]);
  const fromPointer = (el: HTMLElement, clientX: number) => {
    const r = el.getBoundingClientRect();
    return min + clamp((clientX - r.left) / r.width, 0, 1) * range;
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      data-ref={rest["data-ref"]}
      className={cn("relative w-full cursor-pointer touch-none overflow-hidden rounded-full select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-[#121818]", className)}
      style={{ height, background: "#e4e4de", boxShadow: "inset 0 1px 2px rgb(18 24 24 / 0.06)" }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        set(fromPointer(e.currentTarget, e.clientX));
      }}
      onPointerMove={(e) => dragging && set(fromPointer(e.currentTarget, e.clientX))}
      onPointerUp={() => setDragging(false)}
      onKeyDown={(e) => {
        const next = { ArrowRight: value + step, ArrowUp: value + step, ArrowLeft: value - step, ArrowDown: value - step, Home: min, End: max }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        set(next);
      }}
    >
      {/* Fill */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 rounded-full"
        style={{ width: `${pct}%`, background: "rgb(18 24 24 / 0.14)", transition: dragging ? "none" : "width 150ms cubic-bezier(0.23, 1, 0.32, 1)" }}
      />
      {/* Ticks */}
      {ticks > 0 && (
        <div className="pointer-events-none absolute inset-0">
          {Array.from({ length: ticks }, (_, i) => (
            <span key={i} className="absolute top-1/2 -translate-y-1/2 rounded-full" style={{ left: `${((i + 1) / (ticks + 1)) * 100}%`, width: 1, height: 8, background: "rgb(18 24 24 / 0.16)" }} />
          ))}
        </div>
      )}
      {/* Thumb: a capsule that grows while you hold or hover it */}
      <span
        className="pointer-events-none absolute top-1/2 rounded-full"
        style={{
          left: `${pct}%`,
          width: 4,
          height: 24,
          marginLeft: pct > 96 ? -10 : pct < 4 ? 6 : -2,
          background: "#121818",
          transform: `translateY(-50%) scale(${active ? 1 : 0.75})`,
          opacity: active ? 0.9 : 0.55,
          transition: `transform 220ms cubic-bezier(0.23, 1, 0.32, 1), opacity 220ms, left ${dragging ? 0 : 150}ms cubic-bezier(0.23, 1, 0.32, 1)`,
        }}
      />
      <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[14px] font-medium whitespace-nowrap">{label}</span>
      {valueText && <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[14px] font-semibold whitespace-nowrap tnum">{valueText}</span>}
    </div>
  );
}
