"use client";
// The Overview's exercise list for the patient's injured zone (src/lib/data/injury-zones.ts), cut to the plan:
// Basic sees the first BASIC_ZONE_EXERCISES, Pro all of them. Shared by the desktop stage and the phone layout.
import { exerciseBySlug } from "@/lib/data/catalog";
import { BASIC_ZONE_EXERCISES, INJURY_ZONES, injuryZone, type InjuryZoneKey } from "@/lib/data/injury-zones";
import { useInjuryZone, usePlanTier, type Tier } from "@/lib/plan-access";
import { bestFrame } from "./body";

export type ZoneItem = {
  key: string;
  name: string;
  dose: string;
  works: string;
  steps: string[];
  /** What the camera checks; null when the exercise has no camera analysis in the catalog yet. */
  targets: { label: string; value: string }[] | null;
  /** Catalog slug: the exercise and camera pages exist only for these. */
  slug: string | null;
  masks: string[];
  frame: number;
};

/** Every body mask any zone colours, preloaded once. */
export const ZONE_MASKS = [...new Set(INJURY_ZONES.flatMap((z) => z.masks))];

const cache = new Map<InjuryZoneKey, ZoneItem[]>();
export function zoneItems(key: InjuryZoneKey): ZoneItem[] {
  const hit = cache.get(key);
  if (hit) return hit;
  const z = injuryZone(key);
  const frame = z.masks.length ? bestFrame(z.masks) : 0;
  const items = z.exercises.map((e): ZoneItem => {
    const ex = e.slug ? exerciseBySlug(e.slug) : undefined;
    return {
      key: e.id,
      name: e.name,
      dose: e.dose,
      works: e.works,
      steps: ex?.steps?.length ? ex.steps : [e.how],
      targets: ex?.targets?.length ? ex.targets : null,
      slug: ex ? ex.slug : null,
      masks: z.masks,
      frame,
    };
  });
  cache.set(key, items);
  return items;
}

export type ZonePlan = { zone: InjuryZoneKey; zoneName: string; tier: Tier | null; pro: boolean; items: ZoneItem[]; total: number; hidden: number };

/** The signed-in patient's zone and plan, and the exercises that plan shows. Basic while the plan loads. */
export function useZonePlan(): ZonePlan {
  const zone = useInjuryZone();
  const tier = usePlanTier();
  const pro = tier === "pro";
  const all = zoneItems(zone);
  const items = pro ? all : all.slice(0, BASIC_ZONE_EXERCISES);
  return { zone, zoneName: injuryZone(zone).name, tier, pro, items, total: all.length, hidden: all.length - items.length };
}
