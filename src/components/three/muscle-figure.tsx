"use client";

import dynamic from "next/dynamic";
import type { MuscleFigureSceneProps } from "./muscle-figure-scene";

export type { FigureMarker } from "./muscle-figure-scene";

/** While the model loads: a soft body silhouette in the figure's place, never an empty column. */
function Placeholder() {
  return (
    <div className="grid size-full place-items-center" aria-hidden>
      <svg viewBox="0 0 120 300" className="h-[86%] animate-pulse text-[#cfcdc4]">
        <circle cx="60" cy="22" r="15" fill="currentColor" />
        <rect x="36" y="42" width="48" height="96" rx="22" fill="currentColor" />
        <rect x="16" y="48" width="15" height="92" rx="7" fill="currentColor" />
        <rect x="89" y="48" width="15" height="92" rx="7" fill="currentColor" />
        <rect x="39" y="132" width="18" height="160" rx="9" fill="currentColor" />
        <rect x="63" y="132" width="18" height="160" rx="9" fill="currentColor" />
      </svg>
    </div>
  );
}

/** The whole-body muscle figure (opaque, anatomy-atlas red), loaded only in the browser. */
export const MuscleFigure = dynamic(() => import("./muscle-figure-scene").then((m) => m.MuscleFigureScene), {
  ssr: false,
  loading: () => <Placeholder />,
}) as React.ComponentType<MuscleFigureSceneProps>;
