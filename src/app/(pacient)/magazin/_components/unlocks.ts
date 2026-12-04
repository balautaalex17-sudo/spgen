// What each product unlocks, counted from the patient's program and the exercise catalog.
import { DIAGNOSES, EQUIPMENT, EXERCISES, PREVENTION_PROGRAM, PROGRAMS, ZONES, exerciseBySlug, groupByEquipment, type EquipmentKey, type Exercise, type Program, type ZoneKey } from "@/lib/data/catalog";
import type { Product } from "@/lib/data/products";
import type { PatientState } from "@/lib/store";

/** The program the patient follows: the diagnosis's program, or the prevention program for the zone. */
export function patientProgram(s: PatientState): Program {
  const d = s.mode === "recuperare" && s.diagnosis ? DIAGNOSES.find((x) => x.key === s.diagnosis) : undefined;
  return d ? PROGRAMS[d.program] : PROGRAMS[PREVENTION_PROGRAM[s.zone]];
}

const zoneWord = (z: ZoneKey) => (ZONES.find((x) => x.key === z)?.name ?? z).toLowerCase();

/** "a, b și c" */
export function andList(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} și ${items[items.length - 1]}`;
}

export type Unlock = {
  /** "program": exercises in the patient's own program; "toate": none there, so across the whole catalog. */
  scope: "program" | "toate";
  exercises: Exercise[];
  zones: string[];
};

/**
 * Exercises a product unlocks. An exercise counts when it needs the product's equipment and works a zone the
 * product is sold for (so a knee-only mini band never claims a shoulder exercise).
 */
export function unlocksFor(p: Product, program: Program): Unlock {
  const fits = (e: Exercise) => e.equipment === p.equipment && e.zones.some((z) => p.zones.includes(z));
  const inProgram = program.exercises.map((slug) => exerciseBySlug(slug)).filter((e): e is Exercise => !!e && fits(e));
  if (inProgram.length) {
    const zones = [...new Set(inProgram.map((e) => (e.zones.includes(program.zone) ? program.zone : e.zones.find((z) => p.zones.includes(z))!)))];
    return { scope: "program", exercises: inProgram, zones: zones.map(zoneWord) };
  }
  const all = EXERCISES.filter(fits);
  const zones = [...new Set(all.flatMap((e) => e.zones.filter((z) => p.zones.includes(z))))];
  return { scope: "toate", exercises: all, zones: zones.map(zoneWord) };
}

/** What is still missing for the program: kinds of equipment and the exercises they lock. */
export function missing(program: Program, owned: EquipmentKey[]) {
  const { locked } = groupByEquipment(program, owned);
  return { kinds: locked.length, exercises: locked.reduce((a, g) => a + g.exercises.length, 0) };
}

export const equipmentName = (k: EquipmentKey) => EQUIPMENT.find((e) => e.key === k)!;
