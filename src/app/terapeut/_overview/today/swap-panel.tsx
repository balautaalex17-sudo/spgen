"use client";

// The Overview's "Înlocuiește" panel (Alex, 2026-12-05: a button to replace an exercise and see the general
// exercises). It takes the right card's box while open: the rest of the patient's list and their zone first, then
// every zone's exercises (src/lib/data/injury-zones.ts, 8 zones x 8). On Basic, what Pro opens (each list past its
// first BASIC_ZONE_EXERCISES) is blurred with a lock to /upgrade. Swaps stay in this tab; the therapist sets the plan.
import { ArrowLeftRight, Lock, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { openCount, zoneExercises, type PlanExercise } from "@/lib/data/exercise-plan";
import { BASIC_ZONE_EXERCISES, INJURY_ZONES, injuryZone, type InjuryZoneKey } from "@/lib/data/injury-zones";
import { UPGRADE_PATH } from "@/lib/plan-access";
import { SH, T } from "./tokens";

type Row = { ex: PlanExercise; locked: boolean };

/** The same exercise, whichever list it came from (a zone's or a diagnosis's). */
const same = (a: PlanExercise, b: PlanExercise) => a.key === b.key || (!!a.slug && a.slug === b.slug);

/** The joints next to each zone along the body: their exercises come next in "Asemănătoare". */
const NEIGHBOURS: Record<InjuryZoneKey, InjuryZoneKey[]> = {
  gat: ["umar", "spate"],
  umar: ["gat", "cot"],
  cot: ["umar", "incheietura"],
  incheietura: ["cot"],
  spate: ["sold", "gat"],
  sold: ["spate", "genunchi"],
  genunchi: ["sold", "glezna"],
  glezna: ["genunchi"],
};

/** The rest of the patient's own list, their zone's exercises, then the neighbouring joints'; minus what is planned. */
function similar(own: PlanExercise[], zone: InjuryZoneKey, planned: PlanExercise[], pro: boolean): Row[] {
  const open = openCount(pro, own.length);
  const rows: Row[] = own.map((ex, i) => ({ ex, locked: i >= open }));
  for (const z of [zone, ...NEIGHBOURS[zone]])
    zoneExercises(z).forEach((ex, i) => {
      if (!rows.some((r) => same(r.ex, ex))) rows.push({ ex, locked: !pro && i >= BASIC_ZONE_EXERCISES });
    });
  return rows.filter((r) => !planned.some((p) => same(p, r.ex)));
}

/** Pill that opens the panel, top right of the exercise card. */
export function SwapButton({ onClick, buttonRef }: { onClick: () => void; buttonRef: React.Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      data-ref="swap"
      onClick={onClick}
      className="absolute flex h-[40px] items-center gap-2 rounded-full px-[16px] text-[16px] font-semibold transition-transform hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
      style={{ right: 32, top: 28, background: T.card, boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}
    >
      <ArrowLeftRight className="size-[17px]" strokeWidth={1.8} aria-hidden />
      Înlocuiește
    </button>
  );
}

const ALL_COUNT = INJURY_ZONES.reduce((n, z) => n + z.exercises.length, 0);

export function SwapPanel({
  current,
  index,
  own,
  zone,
  planned,
  pro,
  onPick,
  onClose,
}: {
  current: PlanExercise;
  index: number;
  /** The patient's whole list (diagnosis or zone), open and Pro parts. */
  own: PlanExercise[];
  zone: InjuryZoneKey;
  /** What today's list shows now. */
  planned: PlanExercise[];
  pro: boolean;
  onPick: (ex: PlanExercise) => void;
  onClose: () => void;
}) {
  const near = similar(own, zone, planned, pro);
  const [tab, setTab] = useState<"near" | "all">(near.length ? "near" : "all");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  const groups =
    tab === "near"
      ? [{ key: "near", title: null as string | null, rows: near }]
      : INJURY_ZONES.map((z) => ({ key: z.key, title: z.name, rows: zoneExercises(z.key).map((ex, i): Row => ({ ex, locked: !pro && i >= BASIC_ZONE_EXERCISES })) }));

  return (
    <div data-ref="swap-panel" className="absolute inset-0">
      <p className="absolute text-[15px]" style={{ left: 45, top: 44, color: T.mute }}>
        Înlocuiești exercițiul {index + 1}: {current.name}
      </p>
      <button
        ref={closeRef}
        type="button"
        aria-label="Închide lista"
        onClick={onClose}
        className="absolute grid size-[40px] place-items-center rounded-full transition-transform hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
        style={{ right: 32, top: 28, background: T.card, boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}
      >
        <X className="size-[18px]" strokeWidth={1.8} />
      </button>
      <h2 className="absolute text-[28px] leading-[34px] font-semibold tracking-[-0.015em]" style={{ left: 44, top: 74, color: T.ink }}>
        Alege alt exercițiu
      </h2>

      <div role="tablist" aria-label="Ce exerciții vezi" className="absolute flex gap-[8px] rounded-full p-[4px]" style={{ left: 42, top: 128, background: T.well, boxShadow: SH.well }}>
        {(
          [
            ["near", "Asemănătoare", near.length],
            ["all", "Toate exercițiile", ALL_COUNT],
          ] as const
        ).map(([k, label, n]) => {
          const on = tab === k;
          return (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={on}
              data-ref={`swap-tab-${k}`}
              onClick={() => setTab(k)}
              className="flex h-[36px] items-center gap-2 rounded-full px-[16px] text-[16px] font-semibold transition-[background-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
              style={{ background: on ? T.card : "transparent", boxShadow: on ? SH.control : "none", color: T.ink }}
            >
              {label}
              <span className="font-normal tnum" style={{ color: T.mute }}>
                {n}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="absolute overflow-y-auto pb-[36px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ left: 28, right: 28, top: 190, bottom: 62, maskImage: "linear-gradient(#000 calc(100% - 40px), transparent)", WebkitMaskImage: "linear-gradient(#000 calc(100% - 40px), transparent)" }}>
        {groups.map((g) => (
          <section key={g.key} aria-label={g.title ?? `Asemănătoare, ${injuryZone(zone).name}`} className="pb-[8px]">
            {g.title && (
              <h3 className="flex items-baseline gap-2 px-[16px] pt-[12px] pb-[8px] text-[16px] font-semibold" style={{ color: T.ink }}>
                {g.title}
                <span className="font-normal tnum" style={{ color: T.mute }}>
                  {g.rows.length}
                </span>
              </h3>
            )}
            {!g.rows.length && (
              <p className="px-[16px] py-[12px] text-[16px]" style={{ color: T.mute }}>
                Toate exercițiile pentru zona ta sunt deja în planul de azi.
              </p>
            )}
            <ul className="flex flex-col gap-[6px]">
              {g.rows.map(({ ex, locked }) => {
                const inPlan = planned.some((p) => same(p, ex));
                return (
                  <li key={ex.key} data-ref={`swap-row-${ex.key}`} data-locked={locked || undefined} className="flex min-h-[76px] items-center gap-[14px] rounded-[24px] px-[16px] py-[10px]" style={{ background: inPlan ? T.yellowWash : undefined }}>
                    {/* Basic: what Pro opens is blurred, its name read out as "inclus în Pro". */}
                    <span className="min-w-0 flex-1" aria-hidden={locked || undefined} style={locked ? { filter: "blur(5px)", opacity: 0.7 } : undefined}>
                      <span className="block truncate text-[18px] leading-[24px] font-semibold" style={{ color: T.ink }}>
                        {ex.name}
                      </span>
                      <span className="mt-[2px] block truncate text-[15px] leading-[20px]" style={{ color: T.mute }}>
                        {ex.dose} · {ex.works}
                      </span>
                    </span>
                    {locked && <span className="sr-only">Exercițiu inclus în Pro</span>}
                    {inPlan ? (
                      <span className="shrink-0 text-[15px] font-semibold" style={{ color: T.ink }}>
                        În planul de azi
                      </span>
                    ) : locked ? (
                      <Link
                        href={UPGRADE_PATH}
                        aria-label="Deblochează cu Pro"
                        className="flex h-[40px] shrink-0 items-center gap-1.5 rounded-full px-[16px] text-[15px] font-semibold transition-transform hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
                        style={{ background: T.yellow, boxShadow: SH.control, color: T.ink }}
                      >
                        <Lock className="size-[15px]" strokeWidth={2} aria-hidden />
                        Pro
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onPick(ex)}
                        aria-label={`Pune ${ex.name} în locul exercițiului ${index + 1}`}
                        className="h-[40px] shrink-0 rounded-full bg-white px-[16px] text-[15px] font-semibold transition-[transform,background-color] hover:-translate-y-px hover:bg-[#fcf23b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
                        style={{ boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}
                      >
                        Pune în plan
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <p className="absolute w-full text-center text-[14px]" style={{ left: 0, bottom: 24, color: T.mute }}>
        Schimbarea rămâne doar în această filă. Planul îl stabilește kinetoterapeutul.
      </p>
    </div>
  );
}
