"use client";

import { ChevronsRight, Pause, Play, RotateCcw, RotateCw, SkipBack } from "lucide-react";
import { useEffect, useState } from "react";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import { Slider } from "@/components/ui/slider";
import type { RepMark } from "@/lib/pose/coach";
import type { Recording } from "@/lib/recording/recording";
import { cn } from "@/lib/utils";
import { createPlayback } from "./playback";
import { MISTAKES } from "./shared";

const SPEEDS = [0.5, 1, 2];
const fmtClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const fmtSpeed = (s: number) => `${String(s).replace(".", ",")}×`;

/** Keys typed into fields or pressed on controls belong to them, not to the player. */
function ownedByControl(target: EventTarget | null, key: string) {
  const el = target as HTMLElement | null;
  if (!el?.closest) return false;
  if (el.closest("input, textarea, select, [contenteditable='true']")) return true;
  if (key === " " && el.closest("button, a, [role='button']")) return true;
  if (key.startsWith("Arrow") && el.closest("[role='slider']")) return true;
  return false;
}

/** Skeleton replay of one set: transport, a scrubber with the wrong reps marked, and the rep strip. */
export function Player({ rec }: { rec: Recording }) {
  const [pb] = useState(() => createPlayback(rec));
  const [ui, setUi] = useState({ idx: 0, playing: false, speed: 1 });
  const [target, setTarget] = useState(false);
  const fps = pb.fps;
  const reps = rec.reps;
  const total = rec.frames.length;

  // One clock for the whole player, advanced on every paint; the controls get a copy when the frame changes.
  useEffect(() => {
    let raf = 0;
    let prev = { idx: -1, playing: false, speed: 1 };
    const loop = (now: number) => {
      pb.advance(now);
      const s = pb.state();
      const idx = Math.round(s.t * fps);
      if (idx !== prev.idx || s.playing !== prev.playing || s.speed !== prev.speed) {
        prev = { idx, playing: s.playing, speed: s.speed };
        setUi(prev);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [pb, fps]);

  const seekFrame = (i: number) => pb.seek(i / fps);
  const startOf = (r: RepMark) => {
    const prevEnd = reps[r.n - 2]?.end ?? 0;
    return Math.max(prevEnd, r.start - 5);
  };
  const current = reps.find((r) => ui.idx >= startOf(r) && ui.idx <= r.end + 2) ?? null;

  const prevRep = () => {
    const i = reps.findIndex((r) => startOf(r) > ui.idx);
    const before = (i === -1 ? reps : reps.slice(0, i)).filter((r) => startOf(r) <= ui.idx);
    const here = before[before.length - 1];
    if (!here) return seekFrame(0);
    // Well into a rep: back to its start; at its start: the rep before.
    if (ui.idx - startOf(here) > 6) seekFrame(startOf(here));
    else seekFrame(before.length > 1 ? startOf(before[before.length - 2]) : 0);
  };
  const nextWrong = () => {
    const wrong = reps.filter((r) => !r.ok);
    if (!wrong.length) return;
    const next = wrong.find((r) => startOf(r) > ui.idx + 1) ?? wrong[0];
    seekFrame(startOf(next));
  };
  const step = (seconds: number) => {
    pb.pause();
    pb.seek(pb.state().t + seconds);
  };

  // Space plays and pauses; arrows step one frame (with Shift, 2 seconds).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || ownedByControl(e.target, e.key)) return;
      if (e.key === " ") {
        e.preventDefault();
        pb.toggle();
      } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        pb.pause();
        pb.seek(pb.state().t + dir * (e.shiftKey ? 2 : 1 / fps));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pb, fps]);

  const wrongCount = reps.filter((r) => !r.ok).length;
  const metric = pb.metricAt(ui.idx);
  const time = ui.idx / fps;

  return (
    <section aria-label="Înregistrarea" className="flex min-h-0 flex-col gap-3 rounded-3xl border border-hair bg-white p-3">
      <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-2xl bg-sunken">
        {target && pb.hasTarget && (
          <div className="pointer-events-none absolute inset-0 p-6 opacity-[0.18]" aria-hidden>
            <SkeletonCanvas getFrame={() => pb.target()} aspect={rec.aspect} tone="ink" weight={1.7} />
          </div>
        )}
        <div className="absolute inset-0 p-6">
          <SkeletonCanvas getFrame={() => pb.frame()} getRed={() => pb.red()} aspect={rec.aspect} tone="ink" floor weight={1.1} label="Scheletul din înregistrare" />
        </div>
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {rec.origin === "demonstrativ" && <span className="rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-ink">mișcare demonstrativă</span>}
          {target && pb.hasTarget && <span className="rounded-full bg-white px-2.5 py-1 text-[12px] font-semibold text-ink-2">Ținta, în spate</span>}
        </div>
        {current && (
          <div
            data-current-rep={current.n}
            className={cn("absolute top-3 right-3 max-w-[60%] truncate rounded-full px-3 py-1 text-[12.5px] font-semibold", current.ok ? "bg-ink text-white" : "bg-brand text-white")}
          >
            Repetarea {current.n}: {current.ok ? "corectă" : current.errors.map((e) => MISTAKES[e].name.toLowerCase()).join(", ")}
          </div>
        )}
        {metric && (
          <div className="absolute bottom-3 left-3 rounded-2xl bg-white px-3 py-1.5">
            <div className="text-[11.5px] text-ink-2">{metric.label}</div>
            <div className="text-[18px] leading-tight font-bold text-ink tnum">{metric.value}</div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 px-1">
        <span className="w-9 shrink-0 text-[12.5px] font-semibold text-ink tnum" data-time>
          {fmtClock(time)}
        </span>
        <div className="relative flex h-6 flex-1 items-center">
          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-sunken" aria-hidden>
            <div className="absolute inset-y-0 left-0 bg-ink/20" style={{ width: `${(ui.idx / Math.max(1, total - 1)) * 100}%` }} />
            {reps
              .filter((r) => !r.ok)
              .map((r) => (
                <div key={r.n} data-mark={r.n} className="absolute inset-y-0 bg-brand" style={{ left: `${(r.start / Math.max(1, total - 1)) * 100}%`, width: `${Math.max(0.8, ((r.end - r.start) / Math.max(1, total - 1)) * 100)}%` }} />
              ))}
          </div>
          <Slider
            value={[time]}
            min={0}
            max={pb.end}
            step={1 / fps}
            onValueChange={(v) => pb.seek(Array.isArray(v) ? v[0] : v)}
            aria-label="Poziția în înregistrare"
            className="relative [&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-thumb]]:size-4 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-ink [&_[data-slot=slider-track]]:bg-transparent"
          />
        </div>
        <span className="w-9 shrink-0 text-right text-[12.5px] text-ink-2 tnum">{fmtClock(pb.end)}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-1">
        <div className="flex items-center gap-1">
          <IconButton label="Repetarea anterioară" onClick={prevRep}>
            <SkipBack className="size-4" aria-hidden />
          </IconButton>
          <IconButton label="Înapoi 2 secunde" onClick={() => step(-2)}>
            <RotateCcw className="size-4" aria-hidden />
          </IconButton>
          <button
            type="button"
            onClick={() => pb.toggle()}
            aria-label={ui.playing ? "Pauză" : "Redă"}
            data-play
            className="grid size-11 place-items-center rounded-full bg-ink text-white outline-none hover:bg-ink/90 focus-visible:ring-3 focus-visible:ring-ring"
          >
            {ui.playing ? <Pause className="size-4.5" fill="currentColor" aria-hidden /> : <Play className="ml-0.5 size-4.5" fill="currentColor" aria-hidden />}
          </button>
          <IconButton label="Înainte 2 secunde" onClick={() => step(2)}>
            <RotateCw className="size-4" aria-hidden />
          </IconButton>
          <button
            type="button"
            onClick={nextWrong}
            disabled={!wrongCount}
            data-next-wrong
            className="ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-hair px-3.5 text-[13px] font-semibold text-ink outline-none hover:bg-sunken focus-visible:ring-3 focus-visible:ring-ring/50 disabled:text-ink-2"
          >
            <span className="size-2 rounded-full bg-brand" aria-hidden />
            Următoarea greșeală
            <ChevronsRight className="size-4" aria-hidden />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-sunken p-0.5" role="group" aria-label="Viteza">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={ui.speed === s}
                onClick={() => pb.setSpeed(s)}
                className={cn(
                  "h-9 min-w-11 rounded-full px-2.5 text-[12.5px] font-semibold outline-none tnum focus-visible:ring-3 focus-visible:ring-ring/50",
                  ui.speed === s ? "bg-white text-ink shadow-sm" : "text-ink-2 hover:text-ink",
                )}
              >
                {fmtSpeed(s)}
              </button>
            ))}
          </div>
          {pb.hasTarget && (
            <button
              type="button"
              aria-pressed={target}
              onClick={() => setTarget((v) => !v)}
              data-target-toggle
              className={cn(
                "h-10 rounded-full border px-3.5 text-[13px] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                target ? "border-ink bg-ink text-white" : "border-hair text-ink hover:bg-sunken",
              )}
            >
              Ținta
            </button>
          )}
        </div>
      </div>

      <ol className="flex flex-wrap gap-1.5 px-1 pb-1" aria-label="Repetările">
        {reps.map((r) => (
          <li key={r.n}>
            <button
              type="button"
              data-rep={r.n}
              data-wrong={r.ok ? undefined : "true"}
              onClick={() => seekFrame(startOf(r))}
              title={r.ok ? `Repetarea ${r.n}: corectă` : `Repetarea ${r.n}: ${r.errors.map((e) => MISTAKES[e].name.toLowerCase()).join(", ")}`}
              className={cn(
                "h-8 rounded-full px-3 text-[12.5px] font-semibold outline-none tnum focus-visible:ring-3 focus-visible:ring-ring/50",
                r.ok ? "bg-ink text-white" : "bg-brand text-white",
                current?.n === r.n && "ring-2 ring-ink/30 ring-offset-2",
              )}
            >
              {r.n}
              {!r.ok && r.errors[0] ? ` · ${MISTAKES[r.errors[0]].short}` : ""}
            </button>
          </li>
        ))}
        {!reps.length && <li className="text-[13px] text-ink-2">Regulile nu au găsit nicio repetare completă în înregistrare.</li>}
      </ol>
    </section>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full text-ink outline-none hover:bg-sunken focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {children}
    </button>
  );
}
