"use client";

// The detailed Blender body as a 24-frame turntable (frames and masks from blender/overview-turntable,
// data in ../proto/turntable-data.ts). The body is silver-grey; the muscles the picked exercise works keep
// their real colour inside their masks. Drag sideways or use the arrow keys to turn it.
// Ported from the Movra 606 prototype (proto/movra-shared.tsx), which is slated for deletion.
import { Rotate3d } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { box } from "../frame";
import { SHOWS, TURN_FRAMES, TURN_IMG } from "./turntable-data";
import { T } from "./tokens";

/** Where the turntable image sits on the 1920 stage: the figure spans y 137-819 as in the picture. */
export const BODY = { x: 434, y: 56, w: 330, h: Math.round((330 * TURN_IMG.h) / TURN_IMG.w) };
const pad2 = (i: number) => String(i).padStart(2, "0");
export const bodySrc = (i: number) => `/renders/body-turn/body-${pad2(i)}.webp`;
export const maskSrc = (m: string, i: number) => `/renders/body-turn/mask-${m}-${pad2(i)}.webp`;
/** Silver-grey, as the picture's body. */
export const GREY = "grayscale(1) brightness(1.3) contrast(0.92)";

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

/** Turntable frame; turnTo() walks the short way to a frame with an ease-out. */
export function useTurn(first: number) {
  const [frame, setFrame] = useState(first);
  const cur = useRef(first);
  const raf = useRef(0);
  const set = useCallback((f: number) => {
    cur.current = ((f % TURN_FRAMES) + TURN_FRAMES) % TURN_FRAMES;
    setFrame(cur.current);
  }, []);
  const turnTo = useCallback(
    (target: number, ms = 520) => {
      cancelAnimationFrame(raf.current);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const start = cur.current;
      let d = (((target - start) % TURN_FRAMES) + TURN_FRAMES) % TURN_FRAMES;
      if (d > TURN_FRAMES / 2) d -= TURN_FRAMES;
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = reduce ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
        set(start + Math.round(d * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    },
    [set],
  );
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { frame, set, turnTo };
}

/** Loads every frame and the masks in use once, so turning never waits on the network. */
export function usePreload(masks: string[]) {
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

export function TurnBody({ frame, set, show, all, label }: { frame: number; set: (f: number) => void; show: string[]; all: string[]; label: string }) {
  usePreload(all);
  const drag = useRef<{ x: number; f: number; scale: number } | null>(null);
  const hit: [number, number, number, number] = [BODY.x + 40, BODY.y + 10, BODY.w - 80, 720];
  return (
    <>
      <div data-ref="body" role="img" aria-label={label} className="pointer-events-none" style={{ ...box(BODY.x, BODY.y, BODY.w, BODY.h), isolation: "isolate" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- turntable frames swap on every drag step */}
        <img src={bodySrc(frame)} alt="" decoding="sync" draggable={false} className="absolute inset-0 size-full select-none" style={{ filter: GREY }} />
        {all.map((m) => (
          // eslint-disable-next-line @next/next/no-img-element -- same frame, shown only inside the region's mask
          <img
            key={m}
            src={bodySrc(frame)}
            alt=""
            decoding="sync"
            draggable={false}
            className="absolute inset-0 size-full select-none"
            style={{
              opacity: show.includes(m) ? 1 : 0,
              maskImage: `url(${maskSrc(m, frame)})`,
              WebkitMaskImage: `url(${maskSrc(m, frame)})`,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
              filter: "saturate(1.45) contrast(1.12) brightness(0.9)",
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
        className="cursor-grab touch-none rounded-[30px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#15191c] active:cursor-grabbing"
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
        onKeyDown={(e) => {
          const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
          if (s === undefined) return;
          e.preventDefault();
          set(frame + s);
        }}
      />
      <p data-ref="body-hint" className="pointer-events-none absolute flex -translate-x-1/2 items-center gap-2 text-[15px] whitespace-nowrap" style={{ left: 599, top: 788, color: T.mute }}>
        <Rotate3d className="size-[17px]" strokeWidth={1.5} aria-hidden />
        Trage ca să-l întorci
      </p>
    </>
  );
}
