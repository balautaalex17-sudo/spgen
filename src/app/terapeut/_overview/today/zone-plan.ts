"use client";
// The Overview's exercise list (desktop stage and phone layout): the patient's list from src/lib/data/exercise-plan.ts
// (the diagnosis given on /ce-te-doare, else the injured zone's 8), cut to the plan: Basic opens the first
// BASIC_ZONE_EXERCISES and shows the rest blurred, Pro opens all of them.
import { exercisePlan, openCount, type PlanExercise } from "@/lib/data/exercise-plan";
import { INJURY_ZONES, type InjuryZoneKey } from "@/lib/data/injury-zones";
import { useDiagnosisKey, useInjuryZone, usePlanTier, type Tier } from "@/lib/plan-access";
import { bestFrame } from "./body";

export type ZoneItem = PlanExercise & { frame: number };

/** Every body mask any zone colours, preloaded once. */
export const ZONE_MASKS = [...new Set(INJURY_ZONES.flatMap((z) => z.masks))];

const frames = new Map<string, number>();
/** A list exercise with the turntable frame that best shows its muscles. */
export function withFrame(e: PlanExercise): ZoneItem {
  const k = e.masks.join(",");
  if (!frames.has(k)) frames.set(k, e.masks.length ? bestFrame(e.masks) : 0);
  return { ...e, frame: frames.get(k)! };
}

const cache = new Map<string, ZoneItem[]>();
function planItems(zone: InjuryZoneKey, dx: string | null) {
  const p = exercisePlan(zone, dx);
  const key = `${p.zone}|${p.diagnosis?.key ?? ""}`;
  if (!cache.has(key)) cache.set(key, p.all.map(withFrame));
  return { p, all: cache.get(key)! };
}

export type ZonePlan = {
  zone: InjuryZoneKey;
  /** The list's name: the diagnosis's, else the zone's. */
  zoneName: string;
  diagnosisKey: string | null;
  tier: Tier | null;
  pro: boolean;
  /** The exercises the plan opens. */
  items: ZoneItem[];
  /** The rest, shown blurred on Basic (empty on Pro). */
  locked: ZoneItem[];
  total: number;
  hidden: number;
};

/** The signed-in patient's list and plan, and the exercises that plan opens. Basic while the plan loads. */
export function useZonePlan(): ZonePlan {
  const zone = useInjuryZone();
  const dx = useDiagnosisKey();
  const tier = usePlanTier();
  const pro = tier === "pro";
  const { p, all } = planItems(zone, dx);
  const n = openCount(pro, all.length);
  return {
    zone: p.zone,
    zoneName: p.title,
    diagnosisKey: p.diagnosis?.key ?? null,
    tier,
    pro,
    items: all.slice(0, n),
    locked: all.slice(n),
    total: all.length,
    hidden: all.length - n,
  };
}
