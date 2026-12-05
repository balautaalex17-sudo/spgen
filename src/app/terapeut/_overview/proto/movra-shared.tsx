"use client";

// Prototypes 604-606 for the patient Overview (2026-12-05). Alex picked the Movra shot (board 604, Dribbble
// "Movra: A clearer view of recovery"): cards on the left with a line to the knee, the body in the middle,
// a big card on the right, the 470 Scrubber, old colours on the cards. "No new blender manechin use the one
// from other chat" and "the problem is there are two human skeletons": there is one body, the detailed
// Blender body from the body-hd session, in the centre column (it covers the red 3D body for these
// prototypes only). It is a Cycles turntable (blender/overview-turntable/turntable_hd.py) with a mask per
// region, so a region can keep its real colour while the rest goes pale. All values are sample data.
import NumberFlow from "@number-flow/react";
import { Rotate3d } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { C, box } from "../frame";
import { Bubble, LAYER } from "../bubble";
import { PainBars } from "./movra-charts";
import { KNEE_AT, SHOWS, TURN_FRAMES, TURN_IMG } from "./turntable-data";

// ------------------------------------------------------------------ data (sample)

/** Pain after the day's exercises, Monday to Saturday; today comes from the screen. */
export const DAYS = [
  { d: "L", v: 5 },
  { d: "Ma", v: 5 },
  { d: "Mi", v: 4 },
  { d: "J", v: 4 },
  { d: "V", v: 3 },
  { d: "S", v: 4 },
];
/** Weekly averages, weeks 1-6 of 12 (as PROGRESS in ../progress.tsx). */
export const WEEKS = [
  { w: 1, pain: 6, bend: 95 },
  { w: 2, pain: 5, bend: 102 },
  { w: 3, pain: 5, bend: 108, note: "mers fără cârje" },
  { w: 4, pain: 4, bend: 111 },
  { w: 5, pain: 3, bend: 115 },
  { w: 6, pain: 3, bend: 118 },
];
export const BEND = { now: 118, goal: 130, first: 95 };

export function painWord(v: number) {
  if (v === 0) return "fără durere";
  if (v <= 3) return "durere ușoară";
  if (v <= 6) return "durere moderată";
  return "durere puternică";
}

/** The lead line: what today's number says against the first week. */
export function leadFor(v: number): [string, string] {
  if (v === 0) return ["Azi nu te mai doare.", "În prima săptămână era 6 din 10."];
  if (v === 3) return ["Durerea a scăzut", "la jumătate."];
  if (v < 6) return ["Durerea a scăzut", `de la 6 la ${v} din 10.`];
  if (v === 6) return ["Durerea e ca", "în prima săptămână."];
  return ["Durerea a crescut", `de la 6 la ${v} din 10.`];
}

export function trendVsMonday(v: number) {
  const d = DAYS[0].v - v;
  if (d === 0) return "la fel ca luni";
  return d > 0 ? `${d} mai puțin decât luni` : `${-d} mai mult decât luni`;
}

/** Two-line head (DESIGN.md Head: 300, 30/33), second line in mute, then the sample label. */
export function Lead({ x, y, lines, note = "date demonstrative" }: { x: number; y: number; lines: [string, string]; note?: string }) {
  return (
    <div data-ref="lead" className="absolute" style={{ left: x, top: y }}>
      <h3 className="text-[30px] leading-[33px] font-light whitespace-nowrap">
        {lines[0]}
        <br />
        <span style={{ color: C.mute }}>{lines[1]}</span>
      </h3>
      <p className="mt-3 text-[13px]" style={{ color: C.mute }}>
        {note}
      </p>
    </div>
  );
}

// ------------------------------------------------------------------ the body

/** The MuscleFigure box in the centre column: the renders use its camera, so the body lands where it was. */
export const BODY = { x: 352, y: 75, w: 358, h: 846 };
const K = BODY.h / TURN_IMG.h;
const pad2 = (i: number) => String(i).padStart(2, "0");
const bodySrc = (i: number) => `/renders/body-turn/body-${pad2(i)}.webp`;
const maskSrc = (m: string, i: number) => `/renders/body-turn/mask-${m}-${pad2(i)}.webp`;
/** The rest of the body when one region keeps its colour. */
const PALE = "grayscale(1) brightness(1.3) contrast(0.78)";

export function kneeAt(frame: number) {
  const [x, y] = KNEE_AT[frame];
  return { x: BODY.x + x * K, y: BODY.y + y * K, show: SHOWS.knee[frame] };
}

/** Frame where these regions show best (sum of their shows). */
export function bestFrame(masks: string[]) {
  let best = 0;
  let score = -1;
  for (let i = 0; i < TURN_FRAMES; i++) {
    const s = masks.reduce((a, m) => a + (SHOWS[m]?.[i] ?? 0), 0);
    if (s > score + 0.05) {
      score = s;
      best = i;
    }
  }
  return best;
}

/** Turntable frame: turns in from 75 degrees to `first` on open, and turnTo() walks the short way to a frame. */
export function useTurn(first = 0) {
  const from = TURN_FRAMES - 5;
  const [frame, setFrame] = useState(from);
  const cur = useRef(from);
  const raf = useRef(0);
  const set = useCallback((f: number) => {
    cur.current = ((f % TURN_FRAMES) + TURN_FRAMES) % TURN_FRAMES;
    setFrame(cur.current);
  }, []);
  const turnTo = useCallback(
    (target: number, ms = 520, delay = 0) => {
      cancelAnimationFrame(raf.current);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const start = cur.current;
      let d = (((target - start) % TURN_FRAMES) + TURN_FRAMES) % TURN_FRAMES;
      if (d > TURN_FRAMES / 2) d -= TURN_FRAMES;
      const t0 = performance.now() + delay;
      const tick = (t: number) => {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
        const e = 1 - Math.pow(1 - p, 3);
        set(start + Math.round(d * e));
        if (p < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [set],
  );
  useEffect(() => {
    turnTo(first, 900, 250);
    const r = raf.current;
    return () => cancelAnimationFrame(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the opening turn runs once
  }, [turnTo]);
  return { frame, set, turnTo };
}

/** Loads every frame (and the masks in use) once, so turning never waits on the network. */
function usePreload(masks: string[]) {
  const key = masks.join(",");
  useEffect(() => {
    const keep: HTMLImageElement[] = [];
    for (let i = 0; i < TURN_FRAMES; i++) {
      for (const src of [bodySrc(i), ...key.split(",").filter(Boolean).map((m) => maskSrc(m, i))]) {
        const im = new Image();
        im.src = src;
        keep.push(im);
      }
    }
    return () => void keep.length;
  }, [key]);
}

export type Reveal = { mask: string; strength: number };

/**
 * The detailed body. `pale` turns it white-grey and each reveal brings back the real colour inside its mask
 * (the knee, or the muscles an exercise works). Drag sideways or use the arrow keys to turn it.
 */
export function Body({ frame, set, pale, reveal = [], label, preload = [] }: { frame: number; set: (f: number) => void; pale: boolean; reveal?: Reveal[]; label: string; preload?: string[] }) {
  usePreload(preload);
  const drag = useRef<{ x: number; f: number; scale: number } | null>(null);
  const hit: [number, number, number, number] = [BODY.x + 50, BODY.y + 20, BODY.w - 100, 800];
  return (
    <>
      {/* Prototype only: hides the red 3D body and its buttons underneath. */}
      <div aria-hidden className="pointer-events-auto" style={{ ...box(336, 72, 372, 828), background: LAYER.page }} />
      <div data-ref="body" role="img" aria-label={label} className="pointer-events-none" style={{ ...box(BODY.x, BODY.y, BODY.w, BODY.h), isolation: "isolate" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- turntable frames swap on every drag step */}
        <img src={bodySrc(frame)} alt="" decoding="sync" draggable={false} className="absolute inset-0 size-full select-none" style={{ filter: pale ? PALE : "none", transition: "filter 450ms ease-out" }} />
        {reveal.map((r) => (
          // eslint-disable-next-line @next/next/no-img-element -- same frame, shown only inside the region's mask
          <img
            key={r.mask}
            src={bodySrc(frame)}
            alt=""
            decoding="sync"
            draggable={false}
            className="absolute inset-0 size-full select-none"
            style={{
              opacity: r.strength,
              maskImage: `url(${maskSrc(r.mask, frame)})`,
              WebkitMaskImage: `url(${maskSrc(r.mask, frame)})`,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
              transition: "opacity 350ms ease-out",
            }}
          />
        ))}
      </div>
      <div
        data-ref="body-drag"
        role="slider"
        tabIndex={0}
        aria-label="Întoarce corpul"
        aria-valuemin={0}
        aria-valuemax={345}
        aria-valuenow={frame * (360 / TURN_FRAMES)}
        aria-valuetext={`${frame * (360 / TURN_FRAMES)} de grade`}
        className="pointer-events-auto cursor-grab touch-none rounded-[30px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#121818] active:cursor-grabbing"
        style={box(...hit)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, f: frame, scale: e.currentTarget.getBoundingClientRect().width / hit[2] };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) set(d.f - Math.round((e.clientX - d.x) / d.scale / 16));
        }}
        onPointerUp={() => (drag.current = null)}
        onDoubleClick={() => set(0)}
        onKeyDown={(e) => {
          const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
          if (s === undefined) return;
          e.preventDefault();
          set(frame + s);
        }}
      />
      <p className="pointer-events-none absolute flex -translate-x-1/2 items-center gap-1.5 text-[13px] whitespace-nowrap" style={{ left: BODY.x + BODY.w / 2, top: 862, color: C.mute }}>
        <Rotate3d className="size-4" strokeWidth={1.5} aria-hidden />
        Trage ca să-l întorci
      </p>
    </>
  );
}

/** Movra's line from the card to the knee: a hairline with a dot on the knee, drawn in after the turn. */
export function Connector({ fromX, frame }: { fromX: number; frame: number }) {
  const knee = kneeAt(frame);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 1200);
    return () => clearTimeout(t);
  }, []);
  const x0 = Math.min(fromX, knee.x);
  const len = Math.abs(knee.x - fromX);
  const vis = Math.max(0, Math.min(1, (knee.show - 0.3) / 0.3));
  return (
    <svg data-ref="connector" aria-hidden className="pointer-events-none absolute overflow-visible" style={{ left: x0, top: knee.y - 8, width: Math.max(1, len), height: 16, opacity: vis, transition: "opacity 200ms" }}>
      <line x1={fromX - x0} y1={8} x2={knee.x - x0} y2={8} stroke={C.ink} strokeWidth={1.5} pathLength={1} strokeDasharray={1} strokeDashoffset={drawn ? 0 : 1} style={{ transition: "stroke-dashoffset 500ms cubic-bezier(0.23, 1, 0.32, 1)" }} />
      <circle cx={knee.x - x0} cy={8} r={5} fill={C.ink} stroke="#fff" strokeWidth={2} style={{ opacity: drawn ? 1 : 0, transition: "opacity 200ms 450ms" }} />
    </svg>
  );
}

// ------------------------------------------------------------------ the knee card (left column)

/**
 * Movra's "Left knee" card, as the left column's bubble from Diagnostic's top to Recuperare's foot
 * (y 308-804; the line to the knee lands on it): name, when, the number, pain bars (shadcn chart), and a
 * footer slot (the 407 check-in button).
 */
export function KneeCard({ pain, sub, barsTitle, bars, now, trend, footer }: { pain: number; sub: string; barsTitle: string; bars: { d: string; v: number }[]; now?: number; trend: string; footer?: ReactNode }) {
  const inner = 300 - 44;
  return (
    <Bubble data-ref="knee-card" at={[32, 308, 300, 496]} aria-label="Genunchiul drept" className="pointer-events-auto">
      <div className="flex h-full flex-col" style={{ padding: 22 }}>
        <h4 className="flex items-center gap-2 text-[17px] leading-[23px] font-semibold">
          <span className="size-2.5 rounded-full" style={{ background: C.ink }} aria-hidden />
          Genunchiul drept
        </h4>
        <p className="mt-1 text-[13px]" style={{ color: C.mute }}>
          {sub}
        </p>
        <div className="mt-5 flex items-baseline gap-1 whitespace-nowrap">
          <span className="text-[30px] leading-[33px] font-semibold tnum">
            <NumberFlow value={pain} />
          </span>
          <span className="text-[15px]" style={{ color: C.mute }}>
            din 10
          </span>
          <span className="ml-auto text-[14px]" style={{ color: C.body }}>
            {painWord(pain)}
          </span>
        </div>
        <div className="mt-7 flex items-baseline whitespace-nowrap">
          <h5 className="text-[15px] font-semibold">{barsTitle}</h5>
          <span className="ml-auto text-[13px]" style={{ color: C.body }}>
            {trend}
          </span>
        </div>
        <div className="mt-3">
          <PainBars items={bars} now={now} width={inner} height={150} label={barsTitle} />
        </div>
        <div className="mt-auto">{footer}</div>
      </div>
    </Bubble>
  );
}
