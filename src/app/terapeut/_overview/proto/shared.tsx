"use client";

// Pieces shared by the set-panel prototypes 301-303 (2026-12-05, Alex: "full redesign ... wow clean less text
// and more space"). A prototype is picked with ?proto=301 on /app; without it the shipped panel shows.
import { useSyncExternalStore } from "react";
import { House } from "lucide-react";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { AppLink as Link, C, PATIENT_DX, PW, box } from "../frame";
import { TAB_LABEL, type OverviewModel } from "../model";

export const PX = 663 + PATIENT_DX; // panel left on the 1920 stage
export const X0 = PX + 48; // content left
export const X1 = PW - 48; // content right
export const CW = X1 - X0;

const noop = () => () => {};
/** The prototype number from ?proto=, read on the client only (no useSearchParams under Cache Components). */
export function useProto(): string {
  return useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get("proto") ?? "",
    () => "",
  );
}

export type ProtoProps = { m: OverviewModel; activeTab: string; onTab: (slug: string) => void };

/** Home button and the exercise switch (ui-sdk Segmented Control), as on the shipped panel. */
export function ExerciseSwitch({ m, activeTab, onTab, top = 102 }: ProtoProps & { top?: number }) {
  return (
    <>
      <Link href="#plan" data-ref="tab-home" aria-label="Toate exercițiile" className="grid place-items-center rounded-full bg-white" style={box(PX - 2, top, 56, 56)}>
        <House className="size-[19px]" strokeWidth={1.5} />
      </Link>
      <div className="absolute" style={{ left: PX + 60, top, height: 56 }}>
        <SegmentedControl aria-label="Exercițiu" value={activeTab} onValueChange={(v) => v && onTab(v)} className="relative isolate flex h-[56px] gap-1.5">
          <SegmentedControlIndicator
            className="absolute -z-10 rounded-full transition-[left,width] duration-200 data-[activation-direction=none]:transition-none not-data-visible:hidden"
            style={{ top: 0, height: 56, left: "var(--segmented-control-indicator-left)", width: "var(--segmented-control-indicator-width)", background: C.dark }}
          />
          {m.tabs.map((slug) => (
            <SegmentedControlItem
              key={slug}
              value={slug}
              className="h-[56px] rounded-full px-6 text-[15px] whitespace-nowrap transition-colors data-checked:font-medium data-checked:text-white data-unchecked:bg-[#edede9] data-unchecked:hover:bg-white"
            >
              {TAB_LABEL[slug] ?? slug}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
    </>
  );
}

export function PanelBg() {
  return <section data-ref="right-panel" aria-label="Setul trimis" className="rounded-l-[34px]" style={{ ...box(PX, 168, PW - PX, 644), background: C.panel }} />;
}

/** Short Romanian count words: 1 → "o greșeală", 4 → "4 greșeli". */
export const mistakes = (n: number) => (n === 1 ? "o greșeală" : `${n} greșeli`);

/** A row of small cells, one per rep, dark where `on` holds. */
export function RepCells({ total, on, size = 14, gap = 5 }: { total: number; on: (n: number) => boolean; size?: number; gap?: number }) {
  return (
    <span className="inline-flex" style={{ gap }} aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="rounded-[4px]" style={{ width: size, height: size, background: on(i + 1) ? C.dark : "#dcddd8" }} />
      ))}
    </span>
  );
}

export function repList(reps: number[]) {
  if (!reps.length) return "în alte seturi, săptămâna asta";
  return `${reps.length === 1 ? "repetarea" : "repetările"} ${reps.join(", ")}`;
}
