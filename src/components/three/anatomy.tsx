"use client";

import dynamic from "next/dynamic";
import { cn } from "@/lib/utils";
import type { AnatomySceneProps } from "./anatomy-scene";
import { ANATOMY_CREDIT } from "./credit";

/** While the 3D model loads: a soft body silhouette, never an empty box. */
function AnatomyPlaceholder({ mode }: { mode?: "corp" | "genunchi" }) {
  return (
    <div className="grid size-full place-items-center" aria-hidden>
      {mode === "genunchi" ? (
        <div className="h-3/4 w-1/3 animate-pulse rounded-[45%] bg-gradient-to-b from-sunken to-hair/60" />
      ) : (
        <svg viewBox="0 0 120 300" className="h-[88%] animate-pulse text-hair">
          <circle cx="60" cy="24" r="17" fill="currentColor" />
          <rect x="34" y="46" width="52" height="96" rx="24" fill="currentColor" />
          <rect x="14" y="52" width="16" height="92" rx="8" fill="currentColor" />
          <rect x="90" y="52" width="16" height="92" rx="8" fill="currentColor" />
          <rect x="38" y="134" width="19" height="150" rx="9" fill="currentColor" />
          <rect x="63" y="134" width="19" height="150" rx="9" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}

const Scene = dynamic(() => import("./anatomy-scene").then((m) => m.AnatomyScene), {
  ssr: false,
  loading: () => <AnatomyPlaceholder />,
}) as React.ComponentType<AnatomySceneProps>;

const SceneKnee = dynamic(() => import("./anatomy-scene").then((m) => m.AnatomyScene), {
  ssr: false,
  loading: () => <AnatomyPlaceholder mode="genunchi" />,
});

/** The anatomy model, loaded only in the browser. */
export function Anatomy(props: AnatomySceneProps) {
  return props.mode === "genunchi" ? <SceneKnee {...props} /> : <Scene {...props} />;
}

/** The credit line the model's licence requires wherever it is shown. */
export function AnatomyCredit({ className }: { className?: string }) {
  return <p className={cn("text-[10.5px] leading-snug text-ink-2", className)}>{ANATOMY_CREDIT}</p>;
}
