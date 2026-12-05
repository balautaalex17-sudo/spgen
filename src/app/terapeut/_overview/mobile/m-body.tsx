"use client";

// The Overview's turntable body at phone size: the same frames and masks (public/renders/body-turn), sized by its
// box instead of stage px. Drag sideways (or arrow keys) to turn it; vertical swipes still scroll the page.
/* eslint-disable @next/next/no-img-element -- turntable frames swap on every drag step */
import { Rotate3d } from "lucide-react";
import { useRef } from "react";
import { GREY, bodySrc, maskSrc, usePreload } from "../today/body";
import { TURN_FRAMES, TURN_IMG } from "../today/turntable-data";
import { T } from "../today/tokens";

export function MBody({ frame, set, show, all, label, height = 300, hint = true }: { frame: number; set: (f: number) => void; show: string[]; all: string[]; label: string; height?: number; hint?: boolean }) {
  usePreload(all);
  const drag = useRef<{ x: number; f: number } | null>(null);
  const w = Math.round((height * TURN_IMG.w) / TURN_IMG.h);
  return (
    <div className="flex flex-col items-center">
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Întoarce corpul. ${label}`}
        aria-valuemin={0}
        aria-valuemax={345}
        aria-valuenow={frame * (360 / TURN_FRAMES)}
        aria-valuetext={`${frame * (360 / TURN_FRAMES)} de grade`}
        className="relative touch-pan-y rounded-[20px] outline-offset-4 select-none focus-visible:outline-2 focus-visible:outline-[#15191c]"
        style={{ width: w, height, isolation: "isolate" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, f: frame };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) set(d.f - Math.round((e.clientX - d.x) / 14));
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={(e) => {
          const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
          if (s === undefined) return;
          e.preventDefault();
          set(frame + s);
        }}
      >
        <img src={bodySrc(frame)} alt="" decoding="sync" draggable={false} className="pointer-events-none absolute inset-0 size-full" style={{ filter: GREY }} />
        {all.map((m) => (
          <img
            key={m}
            src={bodySrc(frame)}
            alt=""
            decoding="sync"
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full"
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
      {hint && (
        <p className="mt-1 flex items-center gap-1.5 text-[13px]" style={{ color: T.mute }}>
          <Rotate3d className="size-[15px]" strokeWidth={1.5} aria-hidden />
          Trage ca să-l întorci
        </p>
      )}
    </div>
  );
}
