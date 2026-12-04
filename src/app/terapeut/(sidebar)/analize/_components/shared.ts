// Helpers shared by the three therapist screens (dashboard, live hour, review).
import { useSyncExternalStore } from "react";
import { PROGRAMS, exerciseBySlug, type ProgramKey, type RuleKey, type ZoneKey } from "@/lib/data/catalog";
import { REVIEWS, patientById, type SamplePatient, type SampleReview } from "@/lib/data/sample";
import { errorCount, synthRecording, type Recording } from "@/lib/recording/recording";

/** What each rule means as a mistake: a full name and a short chip label. */
export const MISTAKES: Record<RuleKey, { name: string; short: string }> = {
  valgus: { name: "Genunchiul cade spre interior", short: "genunchi înăuntru" },
  depth: { name: "Nu coboară destul", short: "prea sus" },
  pelvis: { name: "Bazinul coboară pe o parte", short: "bazin" },
  trunk: { name: "Trunchiul se înclină", short: "trunchi" },
  footDown: { name: "Piciorul atinge podeaua", short: "picior jos" },
  hipsLow: { name: "Șoldurile rămân prea jos", short: "șolduri jos" },
  hipRock: { name: "Șoldurile se leagănă", short: "legănare" },
  elbowDrop: { name: "Cotul coboară sub umăr", short: "cot jos" },
  kneeBent: { name: "Genunchiul nu se întinde complet", short: "genunchi îndoit" },
};

// ---- Romanian numbers in plain words ----

/** Romanian puts "de" before the noun from 20 on (except 101 to 119, 201 to 219, ...). */
const needsDe = (n: number) => n >= 20 && (n % 100 === 0 || n % 100 >= 20);

/** "un pacient", "3 pacienți", "20 de pacienți". */
export function count(n: number, one: string, many: string) {
  if (n === 1) return one;
  return `${n} ${needsDe(n) ? "de " : ""}${many}`;
}

/** "o dată", "de 3 ori", "de 48 de ori". */
export function times(n: number) {
  if (n === 1) return "o dată";
  return `de ${n} ${needsDe(n) ? "de " : ""}ori`;
}

export const secunde = (n: number) => count(n, "o secundă", "secunde");
export const repetari = (n: number) => count(n, "o repetare", "repetări");
export const pacienti = (n: number) => count(n, "un pacient", "pacienți");

/** A share in words a person reads at a glance: 0.22 → "1 din 5", 0.86 → "9 din 10". */
export function shareOneIn(part: number, total: number) {
  if (!part || !total) return "niciuna";
  const n = Math.max(1, Math.round(total / part));
  return `1 din ${n}`;
}

/** Adherence (a share) as "cam 9 din 10". */
export function tenths(share: number) {
  return `${Math.round(share * 10)} din 10`;
}

// ---- dates (client only: the server render has no "today") ----

export const RO_MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
export const RO_MONTHS_SHORT = ["ian", "feb", "mar", "apr", "mai", "iun", "iul", "aug", "sep", "oct", "nov", "dec"];
export const RO_WEEKDAYS = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];

/** "2026-12-05" as a local date. */
export const parseDay = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const daysBetween = (a: Date, b: Date) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 86_400_000);

/** "vineri, 5 decembrie" */
export const fmtLongDay = (d: Date) => `${RO_WEEKDAYS[d.getDay()]}, ${d.getDate()} ${RO_MONTHS[d.getMonth()]}`;
export const fmtTime = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

/** "azi", "mâine", "ieri", or "vineri, 5 decembrie". */
export function relativeDay(d: Date, today: Date) {
  if (dayKey(d) === dayKey(today)) return "azi";
  const diff = daysBetween(today, d);
  if (diff === 1) return "mâine";
  if (diff === -1) return "ieri";
  return fmtLongDay(d);
}

/** "azi, 10:42" for a recording's ISO time. */
export function sentLabel(iso: string, today: Date | null) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  if (!today) return `${d.getDate()} ${RO_MONTHS_SHORT[d.getMonth()]}, ${fmtTime(d)}`;
  const rel = relativeDay(d, today);
  return `${rel.includes(",") ? `${d.getDate()} ${RO_MONTHS_SHORT[d.getMonth()]}` : rel}, ${fmtTime(d)}`;
}

let todayCache: Date | null = null;
const noSubscribe = () => () => {};
/** Today's date in the browser; null during the server render and the first paint. */
export function useToday(): Date | null {
  return useSyncExternalStore(
    noSubscribe,
    () => (todayCache ??= new Date()),
    () => null,
  );
}

/** "Bună dimineața" until noon, "Bună ziua" until 18:00, then "Bună seara". */
export function greeting(d: Date) {
  const h = d.getHours();
  return h < 12 ? "Bună dimineața" : h < 18 ? "Bună ziua" : "Bună seara";
}

// ---- patients ----

const ZONE_WORDS: [RegExp, ZoneKey][] = [
  [/genunchi|ligament|menisc/i, "genunchi"],
  [/umăr|umar/i, "umar"],
  [/gleznă|glezna/i, "glezna"],
  [/lombar|spate/i, "spate"],
];

/** The body zone a sample patient is treated for, read from the diagnosis. */
export function zoneOfPatient(p: SamplePatient): ZoneKey {
  for (const [re, z] of ZONE_WORDS) if (re.test(p.diagnosis)) return z;
  return exerciseBySlug(p.exercise)?.zones[0] ?? "genunchi";
}

const PROGRAM_OF_ZONE: Record<ZoneKey, ProgramKey> = { genunchi: "genunchi-lia", umar: "umar", glezna: "glezna", spate: "spate" };
export const programOfPatient = (p: SamplePatient) => PROGRAMS[PROGRAM_OF_ZONE[zoneOfPatient(p)]];

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

// ---- the review queue ----

const recCache = new Map<string, Recording>();

/** The demonstrative recording behind a sample review, built once and marked by the same rules as the camera. */
export function sampleRecording(r: SampleReview): Recording {
  let rec = recCache.get(r.id);
  if (!rec) {
    rec = synthRecording({ id: r.id, exercise: r.exercise, reps: r.reps, flawsForRep: r.flawsForRep, seed: 7, createdAt: "2026-12-04T08:24:00" });
    recCache.set(r.id, rec);
  }
  return rec;
}

export type QueueItem = {
  id: string;
  patientId: string | null;
  patientName: string;
  initials: string;
  exercise: string;
  exerciseName: string;
  sent: string;
  reps: number;
  bad: number;
  sample: boolean;
  replied: boolean;
};

export function sampleQueueItem(r: SampleReview, replied: boolean): QueueItem {
  const p = patientById(r.patientId);
  const rec = sampleRecording(r);
  return {
    id: r.id,
    patientId: r.patientId,
    patientName: p?.name ?? "Pacient",
    initials: p?.initials ?? "?",
    exercise: r.exercise,
    exerciseName: exerciseBySlug(r.exercise)?.name ?? r.exercise,
    sent: r.sentAt,
    reps: rec.reps.length,
    bad: errorCount(rec.reps),
    sample: true,
    replied,
  };
}

export const SAMPLE_REVIEWS = REVIEWS;
