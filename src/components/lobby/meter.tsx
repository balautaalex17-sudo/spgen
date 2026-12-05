"use client";

// Meter (a track with a yellow knob on the value) and DayBars (one bar per day, the last one in yellow).
// Meter's semantics come from Base UI's Meter (role="meter" with value, min and max).
import { Meter as BaseMeter } from "@base-ui/react/meter";
import { cn } from "@/lib/utils";

type MeterProps = {
  value: number;
  max: number;
  min?: number;
  /** Accessible name. */
  label: string;
  /** Read-out for assistive tech, e.g. "3 din 10, durere ușoară". */
  valueText?: string;
  /** "steps": `max` separate dashes with the knob on the value. "line": a filled rail with the knob at its end. */
  kind?: "steps" | "line";
  className?: string;
};

export function Meter({ value, max, min = 0, label, valueText, kind = "line", className }: MeterProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return (
    <BaseMeter.Root
      value={value}
      min={min}
      max={max}
      aria-label={label}
      getAriaValueText={valueText ? () => valueText : undefined}
      className={cn("w-full", className)}
    >
      {kind === "steps" ? (
        <div className="flex h-6 items-center gap-2">
          {Array.from({ length: max - min }, (_, i) =>
            i + 1 + min === value ? (
              <span key={i} className="lb-knob h-6 w-7 shrink-0 rounded-full" />
            ) : (
              <span key={i} className="lb-track h-2 flex-1 rounded-full" />
            ),
          )}
        </div>
      ) : (
        <BaseMeter.Track className="relative flex h-4 items-center">
          <span className="lb-track h-2 w-full rounded-full" />
          <span className="lb-fill-dark absolute left-0 h-2 rounded-full" style={{ width: `${pct}%`, boxShadow: "none" }} />
          <span className="lb-knob absolute size-4 -translate-x-1/2 rounded-full" style={{ left: `${pct}%` }} />
        </BaseMeter.Track>
      )}
    </BaseMeter.Root>
  );
}

/** Bars per day, taller = more. The last bar (today) is yellow. Fills its parent's height. */
export function DayBars({ days, max, label, className }: { days: { d: string; v: number }[]; max: number; label: string; className?: string }) {
  return (
    <div role="img" aria-label={label} className={cn("grid min-h-0", className)} style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
      {days.map((w, i) => {
        const today = i === days.length - 1;
        return (
          <div key={w.d} className="flex min-h-0 flex-col items-center gap-2">
            <span className="flex min-h-0 w-full flex-1 items-end justify-center">
              <span className={cn("block rounded-full", today ? "lb-knob w-4" : "lb-fill-dark w-3")} style={{ height: `${Math.max(12, (w.v / max) * 100)}%`, ...(today ? {} : { boxShadow: "none" }) }} />
            </span>
            <span className={cn("lb-caption", today ? "lb-ink font-medium" : "lb-mute")}>{w.d}</span>
          </div>
        );
      })}
    </div>
  );
}
