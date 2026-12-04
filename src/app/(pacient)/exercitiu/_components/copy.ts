// Small pieces of copy and lookups shared by the exercise, camera and live screens.
import { DIAGNOSES, EXERCISES, PREVENTION_PROGRAM, PROGRAMS, type Exercise, type RuleKey, type View } from "@/lib/data/catalog";
import type { PatientState } from "@/lib/store";

/** Where the phone goes, per camera view. */
export function placementLine(view: View) {
  return view === "fata" ? "Pune telefonul în față, la înălțimea șoldului, la 2 metri" : "Pune telefonul într-o parte, la înălțimea șoldului";
}

export const PRIVACY_LINE = "Imaginea camerei nu pleacă de pe telefon. Pleacă doar 13 puncte, și doar când le trimiți tu.";

/** Short names for rep chips and summaries (the catalog only has the spoken cues). */
export const RULE_SHORT: Record<RuleKey, string> = {
  valgus: "genunchi spre interior",
  depth: "prea puțin coborât",
  pelvis: "bazin lăsat",
  trunk: "trunchi înclinat",
  footDown: "piciorul a atins jos",
  hipsLow: "șolduri prea jos",
  hipRock: "șolduri legănate",
  elbowDrop: "cotul coborât",
  kneeBent: "genunchi neîntins",
};

/** The per-set target from the dose ("3 serii × 8 repetări" → 8). */
export function setTarget(ex: Exercise) {
  const m = /×\s*(\d+)/.exec(ex.dose);
  return m ? Number(m[1]) : null;
}

/** "o repetare", "2 repetări", "20 de repetări". */
export function repetari(n: number) {
  if (n === 1) return "o repetare";
  return n >= 20 ? `${n} de repetări` : `${n} repetări`;
}

/** "o dată", "de 2 ori", "de 20 de ori". */
export function ori(n: number) {
  if (n === 1) return "o dată";
  return n >= 20 ? `de ${n} de ori` : `de ${n} ori`;
}

/** "o analiză", "2 analize", "20 de analize". */
export function analize(n: number) {
  if (n === 1) return "o analiză";
  return n >= 20 ? `${n} de analize` : `${n} analize`;
}

/** "o secundă", "45 de secunde". */
export function secunde(n: number) {
  if (n === 1) return "o secundă";
  return n >= 20 ? `${n} de secunde` : `${n} secunde`;
}

/** The exercises of the patient's current program, starred one first. */
export function programExercises(s: Pick<PatientState, "mode" | "zone" | "diagnosis">) {
  const diag = s.mode === "recuperare" ? DIAGNOSES.find((d) => d.key === s.diagnosis) : undefined;
  const key = diag?.program ?? PREVENTION_PROGRAM[s.zone];
  const program = PROGRAMS[key];
  return program.exercises.map((slug) => EXERCISES.find((e) => e.slug === slug)!).filter(Boolean);
}

/** The exercise a live hour defaults to: the starred one of the program, else its first. */
export function defaultLiveExercise(s: Pick<PatientState, "mode" | "zone" | "diagnosis">) {
  const list = programExercises(s);
  return (list.find((e) => e.star) ?? list[0] ?? EXERCISES[0]).slug;
}
