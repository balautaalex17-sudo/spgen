import {
  DIAGNOSES,
  PREVENTION_PROGRAM,
  PROGRAMS,
  equipmentByKey,
  exerciseBySlug,
  zoneByKey,
  type EquipmentKey,
  type Exercise,
  type Program,
  type ZoneKey,
} from "@/lib/data/catalog";
import type { PatientState } from "@/lib/store";

export type Mode = PatientState["mode"];

/** The program a choice opens: a diagnosis opens its own program, a zone its prevention program. */
export function programFor(mode: Mode, zone: ZoneKey, diagnosis: string | null): Program {
  if (mode === "recuperare" && diagnosis) {
    const d = DIAGNOSES.find((x) => x.key === diagnosis);
    if (d) return PROGRAMS[d.program];
  }
  return PROGRAMS[PREVENTION_PROGRAM[zone]];
}

/** "După accidentare" + "Operație de ligament încrucișat anterior, săptămâna 6", or "Prevenție" + "Genunchi". */
export function choiceLabel(s: Pick<PatientState, "mode" | "zone" | "diagnosis">) {
  if (s.mode === "recuperare" && s.diagnosis) {
    const d = DIAGNOSES.find((x) => x.key === s.diagnosis);
    if (d) return { kind: "După accidentare", what: `${d.name}, ${d.detail}` };
  }
  return { kind: "Prevenție", what: zoneByKey(s.zone).name };
}

export function programExercises(p: Program): Exercise[] {
  return p.exercises.map((slug) => exerciseBySlug(slug)).filter((e): e is Exercise => Boolean(e));
}

/** "fără echipament", "bandă elastică", "scaun" */
export function equipmentLabel(key: EquipmentKey) {
  const e = equipmentByKey(key);
  return key === "nimic" ? e.short : e.name.toLocaleLowerCase("ro");
}

/** "genunchi", "umăr", "spate", "gleznă" */
export const zoneLower = (z: ZoneKey) => zoneByKey(z).name.toLocaleLowerCase("ro");
