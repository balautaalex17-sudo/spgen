"use client";

// Pieces shared by the Plan and Prevention tabs, in the copy's card language (overview.tsx `rec-1`).
import Link from "next/link";
import { SOURCES, type Exercise } from "@/lib/data/catalog";
import { C } from "../frame";

/** "3 serii × 8 repetări" → "3 × 8", "3 × 30 de secunde pe fiecare picior" → "3 × 30 s": the dose in a card corner. */
export function shortDose(dose: string) {
  const m = dose.match(/^(\d+)\s*(?:serii\s*)?×\s*(\d+)\s*(?:de\s+)?(secunde|pași|atingeri|repetări)?/);
  if (!m) return dose;
  const unit = m[3] === "secunde" ? " s" : m[3] === "pași" ? " pași" : "";
  return `${m[1]} × ${m[2]}${unit}`;
}

/** "American Academy of Orthopaedic Surgeons (OrthoInfo)" → "AAOS", read from the source itself. */
export function sourceShort(key: keyof typeof SOURCES) {
  const name = SOURCES[key].publisher.replace(/\s*\([^)]*\)\s*$/, "");
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .join("");
}

/** The publisher without the site name in brackets. */
export const sourcePublisher = (key: keyof typeof SOURCES) => SOURCES[key].publisher.replace(/\s*\([^)]*\)\s*$/, "");

type Tone = "rec" | "old" | "dark";
const BG: Record<Tone, string> = { rec: C.rec, old: C.recOld, dark: C.dark };

/**
 * One exercise as a sent-set card: 146 wide, radius 28, white text. A round mark top left, the dose top
 * right, the name, and one short line at the bottom. A link, a button or (when it is not offered) plain.
 */
export function ExerciseCard({
  e,
  tone,
  height = 139,
  mark,
  foot,
  href,
  onClick,
  pressed,
  dataRef,
  label,
  title = e.name,
  corner = shortDose(e.dose),
}: {
  e: Exercise;
  /** Overrides for a card whose exercise is not shown yet. */
  title?: string;
  corner?: string;
  tone: Tone;
  height?: number;
  mark: React.ReactNode;
  foot: React.ReactNode;
  href?: string;
  onClick?: () => void;
  pressed?: boolean;
  dataRef?: string;
  label?: string;
}) {
  const style: React.CSSProperties = { position: "relative", display: "block", width: 146, height, background: BG[tone], flexShrink: 0 };
  const inner = (
    <>
      <span className="absolute grid size-[40px] place-items-center rounded-full bg-white/25" style={{ left: 12, top: 12 }} aria-hidden>
        {mark}
      </span>
      <span className="absolute text-[11px] tnum" style={{ right: 14, top: 22 }}>
        {corner}
      </span>
      <span className="absolute w-[124px] text-left text-[14.5px] leading-[17px] font-medium" style={{ left: 14, bottom: 40 }}>
        {title}
      </span>
      <span className="absolute flex items-center gap-1 text-[12px] whitespace-nowrap" style={{ left: 14, bottom: 14 }}>
        {foot}
      </span>
    </>
  );
  const cls = "rounded-[28px] text-white";
  if (href)
    return (
      <Link href={href} data-ref={dataRef} aria-label={label} className={cls} style={style}>
        {inner}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" data-ref={dataRef} aria-label={label} aria-pressed={!!pressed} onClick={onClick} className={cls} style={style}>
        {inner}
      </button>
    );
  return (
    <div data-ref={dataRef} className={cls} style={style}>
      {inner}
    </div>
  );
}
