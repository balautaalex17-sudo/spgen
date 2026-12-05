// The exercise list a patient gets, shared by the sign-up step /ce-te-doare and the Overview (today/zone-plan.ts), so
// both show the same list: the doctor's diagnosis, when the patient gave one we have a program for (catalog.ts, 8
// exercises), else the injured zone picked on /date-corporale (injury-zones.ts, 8 exercises). Basic opens the first
// BASIC_ZONE_EXERCISES and shows the rest blurred; Pro opens all of them.
import { DIAGNOSES, PROGRAMS, exerciseBySlug, type Diagnosis } from "./catalog";
import { BASIC_ZONE_EXERCISES, INJURY_ZONES, injuryZone, isInjuryZone, type InjuryZoneKey } from "./injury-zones";

export type PlanExercise = {
  key: string;
  name: string;
  dose: string;
  /** What it works, in plain words. */
  works: string;
  steps: string[];
  /** What the camera checks; null when the exercise has no camera analysis in the catalog yet. */
  targets: { label: string; value: string }[] | null;
  /** Catalog slug: the exercise and camera pages exist only for these. */
  slug: string | null;
  zone: InjuryZoneKey;
  /** Body regions coloured on the turntable body (only the right leg has masks). */
  masks: string[];
};

/** Muscles the turntable body can colour for each catalog leg exercise, and what they work in plain words. */
export const LEG_WORK: Record<string, { masks: string[]; works: string }> = {
  "genuflexiune-pe-un-picior": { masks: ["quadriceps_r", "gluteal_r"], works: "Coapsa din față și fesierii" },
  "echilibru-pe-un-picior": { masks: ["calf_r", "gluteal_r"], works: "Gamba și fesierii" },
  "pod-fesier": { masks: ["gluteal_r", "hamstrings_r"], works: "Fesierii și coapsa din spate" },
  "extensie-genunchi-cu-banda": { masks: ["quadriceps_r"], works: "Coapsa din față" },
  genuflexiune: { masks: ["quadriceps_r", "gluteal_r"], works: "Coapsa din față și fesierii" },
  "urcare-pe-treapta": { masks: ["quadriceps_r", "gluteal_r"], works: "Coapsa din față și fesierii" },
  "fandare-inainte": { masks: ["quadriceps_r", "gluteal_r", "hamstrings_r"], works: "Coapsele și fesierii" },
  "pasi-laterali-cu-banda": { masks: ["gluteal_r"], works: "Fesierii, din lateral" },
  "echilibru-pe-perna": { masks: ["calf_r", "gluteal_r"], works: "Gamba și fesierii" },
  "ridicari-pe-varfuri": { masks: ["calf_r"], works: "Gamba" },
  "intindere-gamba-la-perete": { masks: ["calf_r"], works: "Gamba, întinsă" },
  "rulare-coapsa": { masks: ["quadriceps_r"], works: "Coapsa din față, relaxată" },
  "balans-din-sold": { masks: ["hamstrings_r", "gluteal_r"], works: "Coapsa din spate și fesierii" },
  "sarituri-pe-loc": { masks: ["calf_r", "quadriceps_r"], works: "Gamba și coapsa din față" },
};

export const diagnosisByKey = (key: string | null | undefined): Diagnosis | null => DIAGNOSES.find((d) => d.key === key) ?? null;

/** The injured zone a diagnosis belongs to (catalog zones are a subset of the 8 injured zones). */
export function diagnosisZone(d: Diagnosis): InjuryZoneKey {
  return isInjuryZone(d.zone) ? d.zone : "genunchi";
}

const zoneCache = new Map<InjuryZoneKey, PlanExercise[]>();
/** The zone's 8 exercises from injury-zones.ts, in order of progression. */
export function zoneExercises(zone: InjuryZoneKey): PlanExercise[] {
  const hit = zoneCache.get(zone);
  if (hit) return hit;
  const z = injuryZone(zone);
  const items = z.exercises.map((e): PlanExercise => {
    const ex = e.slug ? exerciseBySlug(e.slug) : undefined;
    return {
      key: e.id,
      name: e.name,
      dose: e.dose,
      works: e.works,
      steps: ex?.steps?.length ? ex.steps : [e.how],
      targets: ex?.targets?.length ? ex.targets : null,
      slug: ex ? ex.slug : null,
      zone,
      masks: z.masks,
    };
  });
  zoneCache.set(zone, items);
  return items;
}

/** "What it works" for a catalog exercise: the leg table, else the injured-zone entry with the same slug. */
function worksFor(slug: string, fallback: string) {
  if (LEG_WORK[slug]) return LEG_WORK[slug].works;
  for (const z of INJURY_ZONES) for (const e of z.exercises) if (e.slug === slug) return e.works;
  return fallback;
}

const dxCache = new Map<string, PlanExercise[]>();
/** A diagnosis's 8-exercise program from the catalog. */
export function diagnosisExercises(d: Diagnosis): PlanExercise[] {
  const hit = dxCache.get(d.key);
  if (hit) return hit;
  const zone = diagnosisZone(d);
  const items = PROGRAMS[d.program].exercises.flatMap((slug): PlanExercise[] => {
    const ex = exerciseBySlug(slug);
    if (!ex) return [];
    return [
      {
        key: `${d.key}:${slug}`,
        name: ex.name,
        dose: ex.dose,
        works: worksFor(slug, ex.short),
        steps: ex.steps,
        targets: ex.targets.length ? ex.targets : null,
        slug,
        zone,
        masks: LEG_WORK[slug]?.masks ?? injuryZone(zone).masks,
      },
    ];
  });
  dxCache.set(d.key, items);
  return items;
}

export type ExercisePlan = {
  zone: InjuryZoneKey;
  diagnosis: Diagnosis | null;
  /** What the list is for: the diagnosis's name or the zone's. */
  title: string;
  /** Every exercise of the list, in order. */
  all: PlanExercise[];
};

/** The patient's list: the diagnosis's program when there is one, else the injured zone's exercises. */
export function exercisePlan(zone: InjuryZoneKey, diagnosisKey: string | null): ExercisePlan {
  const d = diagnosisByKey(diagnosisKey);
  if (d) return { zone: diagnosisZone(d), diagnosis: d, title: d.name, all: diagnosisExercises(d) };
  return { zone, diagnosis: null, title: injuryZone(zone).name, all: zoneExercises(zone) };
}

/** How many of a list the plan opens: Basic the first BASIC_ZONE_EXERCISES, Pro all of them. */
export const openCount = (pro: boolean, total: number) => (pro ? total : Math.min(BASIC_ZONE_EXERCISES, total));
