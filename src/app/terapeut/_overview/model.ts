// The therapist's patient screen: everything on it comes from the sample data and from running the
// exercise rules over the patient's newest set. Nothing here is typed by hand per patient except
// the short labels below.
import { EQUIPMENT, PROGRAMS, exerciseBySlug, type ProgramKey, type RuleKey } from "@/lib/data/catalog";
import { productByKey } from "@/lib/data/products";
import { PATIENTS, REPS_14_DAYS, REVIEWS, type SamplePatient, type SampleReview } from "@/lib/data/sample";
import { synthRecording } from "@/lib/recording/recording";
import { MISTAKES } from "../(sidebar)/analize/_components/shared";

export const TODAY = "04.12.2026";

/** Patients with a set waiting for the therapist, in the order of the avatar row. */
export const OVERVIEW_PATIENTS = ["andrei", "elena", "mihai", "ana"] as const;
export type OverviewPatientId = (typeof OVERVIEW_PATIENTS)[number];

const PROGRAM_OF: Record<OverviewPatientId, ProgramKey> = { andrei: "genunchi-lia", elena: "umar", mihai: "umar", ana: "spate" };
const SHORT_DIAGNOSIS: Record<OverviewPatientId, string> = {
  andrei: "LIA dreapta, operat",
  elena: "Umăr înghețat",
  mihai: "Impingement umăr",
  ana: "Durere lombară",
};
const REVIEW_SEED: Record<OverviewPatientId, number> = { andrei: 3, elena: 5, mihai: 8, ana: 17 };

/** Tab labels: one or two words per exercise. */
export const TAB_LABEL: Record<string, string> = {
  "genuflexiune-pe-un-picior": "Genuflexiune",
  "echilibru-pe-un-picior": "Echilibru",
  "pod-fesier": "Pod fesier",
  "atingeri-de-umar-in-plank": "Plank",
  "rotatie-in-poarta": "Rotație",
  "mana-pe-spate": "Mâna pe spate",
  "extensie-genunchi-cu-banda": "Extensie",
  "pasi-laterali-cu-banda": "Pași laterali",
  "rotatie-externa-cu-banda": "Rotație externă",
  "ridicari-pe-varfuri": "Vârfuri",
  "echilibru-pe-perna": "Pernă",
  "rulare-coapsa": "Rulare",
};

/** Where each mistake shows on the body (model space of the anatomy figure; x is the person's left). */
export type BodyPoint = "genunchi" | "sold" | "bazin" | "trunchi" | "glezna" | "cot";
export const POINTS: Record<BodyPoint, { label: string; anchor: [number, number, number] }> = {
  genunchi: { label: "Genunchiul drept", anchor: [-0.08, 0.47, 0.07] },
  sold: { label: "Șoldul drept", anchor: [-0.13, 0.86, 0.06] },
  bazin: { label: "Bazinul", anchor: [0.02, 0.97, 0.12] },
  trunchi: { label: "Trunchiul", anchor: [0.04, 1.3, 0.13] },
  glezna: { label: "Glezna", anchor: [-0.09, 0.09, 0.04] },
  cot: { label: "Cotul drept", anchor: [-0.25, 1.08, 0.02] },
};
const RULE_POINT: Record<RuleKey, BodyPoint> = {
  valgus: "genunchi",
  kneeBent: "genunchi",
  depth: "sold",
  pelvis: "bazin",
  hipsLow: "bazin",
  hipRock: "bazin",
  trunk: "trunchi",
  footDown: "glezna",
  elbowDrop: "cot",
};

/** One or two words per mistake, for pins and short lists. */
export const RULE_WORD: Record<RuleKey, string> = {
  valgus: "genunchi",
  depth: "adâncime",
  pelvis: "bazin",
  trunk: "trunchi",
  footDown: "picior",
  hipsLow: "șolduri",
  hipRock: "legănare",
  elbowDrop: "cot",
  kneeBent: "genunchi",
};

/** What each rule saw, in one plain sentence (matches what the analyzers measure). */
const RULE_SEEN: Record<RuleKey, string> = {
  valgus: "La coborâre genunchiul trece spre interior de linia dintre șold și gleznă.",
  depth: "Coborârea se oprește mai sus decât ținta exercițiului.",
  pelvis: "Bazinul coboară pe partea piciorului ridicat.",
  trunk: "Trunchiul se apleacă într-o parte în loc să rămână drept.",
  footDown: "Piciorul ridicat atinge podeaua înainte de final.",
  hipsLow: "Șoldurile nu mai urcă până la linia dintre umeri și genunchi.",
  hipRock: "Șoldurile se leagănă când mâna se ridică de pe podea.",
  elbowDrop: "Cotul coboară sub nivelul umărului în timpul rotației.",
  kneeBent: "Genunchiul nu ajunge la întindere completă.",
};

/** Exercises that train against each mistake. */
export const RULE_HELPS: Record<RuleKey, string[]> = {
  valgus: ["pasi-laterali-cu-banda", "pod-fesier"],
  depth: ["pod-fesier", "extensie-genunchi-cu-banda"],
  pelvis: ["pasi-laterali-cu-banda", "echilibru-pe-un-picior"],
  trunk: ["echilibru-pe-un-picior", "pod-fesier"],
  footDown: ["echilibru-pe-perna", "ridicari-pe-varfuri"],
  hipsLow: ["rulare-coapsa", "echilibru-pe-un-picior"],
  hipRock: ["pod-fesier", "echilibru-pe-un-picior"],
  elbowDrop: ["rotatie-externa-cu-banda", "mana-pe-spate"],
  kneeBent: ["extensie-genunchi-cu-banda", "rulare-coapsa"],
};

export type OverviewModel = ReturnType<typeof buildOverview>;

const sentDate = (sentAt: string) => (sentAt.startsWith("ieri") ? "03.12.2026" : TODAY);
const sentTime = (sentAt: string) => sentAt.split(", ")[1] ?? "";
const pad2 = (n: number) => String(n).padStart(2, "0");

export function buildOverview(id: OverviewPatientId) {
  const patient = PATIENTS.find((p) => p.id === id) as SamplePatient;
  const review = REVIEWS.find((r) => r.patientId === id) as SampleReview;
  const exercise = exerciseBySlug(review.exercise)!;
  const program = PROGRAMS[PROGRAM_OF[id]];
  const rec = synthRecording({ id: review.id, exercise: review.exercise, reps: review.reps, flawsForRep: review.flawsForRep, seed: REVIEW_SEED[id] });
  const badReps = rec.reps.filter((r) => !r.ok);

  // Mistakes in this set, most frequent first.
  const ruleCounts = new Map<RuleKey, number[]>();
  for (const r of badReps) for (const e of r.errors) ruleCounts.set(e, [...(ruleCounts.get(e) ?? []), r.n]);
  const rules = [...ruleCounts.entries()].sort((a, b) => b[1].length - a[1].length);
  const mainRule = rules[0]?.[0] ?? patient.mainIssue ?? "trunk";

  // Body markers: this week's reps with a mistake, gathered per body point.
  const perPoint = new Map<BodyPoint, number>();
  for (const [rule, n] of Object.entries(patient.weekByRule ?? {}) as [RuleKey, number][]) {
    perPoint.set(RULE_POINT[rule], (perPoint.get(RULE_POINT[rule]) ?? 0) + n);
  }
  const markers = [...perPoint.entries()].map(([point, count]) => ({ point, count, expanded: point === RULE_POINT[mainRule] }));

  // Tabs: the program's exercises with the sent one second, as in the picture.
  const others = program.exercises.filter((s) => s !== review.exercise);
  const tabs = [others[0], review.exercise, ...others.slice(1, 3)].filter(Boolean) as string[];

  // The piece of equipment the program uses most (and the shop sells).
  const useCount = new Map<string, number>();
  for (const s of program.exercises) {
    const k = exerciseBySlug(s)!.equipment;
    if (EQUIPMENT.find((e) => e.key === k)?.product) useCount.set(k, (useCount.get(k) ?? 0) + 1);
  }
  const topKey = [...useCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const equipment = EQUIPMENT.find((e) => e.key === topKey);
  const product = equipment?.product ? productByKey(equipment.product) : undefined;
  const usesEquipment = topKey ? useCount.get(topKey)! : 0;

  // Reps per day: the sample history, scaled to this patient's week.
  const scale = patient.repsWeek / 142;
  const days = REPS_14_DAYS.map((d) => ({ day: d.day, ok: Math.round(d.ok * scale), bad: Math.round(d.bad * scale) }));
  // For the small chart: a three-day average, so rest days read as dips rather than spikes.
  const trend = days.map((_, i) => {
    const w = days.slice(Math.max(0, i - 1), i + 2);
    return { ok: w.reduce((a, d) => a + d.ok, 0) / w.length, bad: w.reduce((a, d) => a + d.bad, 0) / w.length };
  });

  const recommended = (RULE_HELPS[mainRule] ?? []).filter((s) => s !== review.exercise).map((s) => exerciseBySlug(s)!);

  // Two mistake cards: this set's two most frequent; if the set had only one, the week's next one.
  const issues: { rule: RuleKey; title: string; reps: number[]; text: string }[] = rules.slice(0, 2).map(([rule, reps], i) => ({
    rule,
    title: MISTAKES[rule].name,
    reps,
    text: i === 0 ? `${RULE_SEEN[rule]} Pacientul scrie: „${review.note}”` : RULE_SEEN[rule],
  }));
  if (issues.length < 2) {
    const week = (Object.entries(patient.weekByRule ?? {}) as [RuleKey, number][])
      .filter(([rule]) => !issues.some((it) => it.rule === rule))
      .sort((a, b) => b[1] - a[1])[0];
    if (week) issues.push({ rule: week[0], title: MISTAKES[week[0]].name, reps: [], text: `Săptămâna asta: ${week[1]} repetări în alte seturi. ${RULE_SEEN[week[0]]}` });
  }

  const [first, ...rest] = patient.name.split(" ");

  return {
    patient,
    firstName: first,
    lastName: rest.join(" "),
    shortDiagnosis: SHORT_DIAGNOSIS[id],
    review,
    exercise,
    program,
    rec,
    date: sentDate(review.sentAt),
    time: sentTime(review.sentAt),
    tabs,
    markers,
    mainRule,
    issues,
    pins: badReps.map((r) => ({ n: r.n, word: RULE_WORD[r.errors[0]] })),
    chips: [
      { label: "Repetări", value: pad2(rec.reps.length), on: true },
      { label: "Greșeli", value: pad2(badReps.length), on: true },
      { label: "Corecte", value: pad2(rec.reps.length - badReps.length), on: false },
      { label: "Mesaje", value: "01", on: false },
    ],
    sets: [
      { date: sentDate(review.sentAt), exercise: exercise.name, reps: rec.reps.length, bad: badReps.length, newest: true },
      ...(patient.earlierSets ?? []).map((s, i) => ({
        date: s.date,
        exercise: exerciseBySlug(s.exercise)!.name,
        reps: s.reps,
        bad: s.bad,
        newest: false,
        old: i === 1,
      })),
    ],
    recommended,
    equipment,
    product,
    usesEquipment,
    days,
    trend,
  };
}
