// Date demonstrative: invented people, sessions and numbers so every screen has something real-looking
// to show. Every screen that uses this file shows the "Date demonstrative" badge.
import type { RuleKey } from "./catalog";
import type { Flaws } from "@/lib/recording/synth";

export const THERAPIST = { name: "Irina Pavel", role: "Kinetoterapeut", initials: "IP", clinic: "Cabinet Mobilis, București" };

export type SamplePatient = {
  id: string;
  name: string;
  initials: string;
  diagnosis: string;
  week?: number;
  exercise: string;
  /** Share of planned sessions done in the last 14 days. */
  adherence: number;
  lastSession: string;
  /** Reps done this week and how many of them had a mistake. */
  repsWeek: number;
  badRepsWeek: number;
  mainIssue?: RuleKey;
  /** This week's reps with a mistake, split by mistake (sums to badRepsWeek). */
  weekByRule?: Partial<Record<RuleKey, number>>;
  /** Date of the operation or of the first visit (dd.mm.yyyy). */
  since?: string;
  /** Sets sent before the newest one: date, exercise slug, reps, reps with a mistake. */
  earlierSets?: { date: string; exercise: string; reps: number; bad: number }[];
  /** For the live-hour simulator. */
  live?: { flaws: (t: number) => Flaws; seed: number; dropAt?: [number, number] };
};

const ramp = (t: number, from: number, over: number) => Math.max(0, Math.min(1, (t - from) / over));

export const PATIENTS: SamplePatient[] = [
  {
    id: "andrei",
    name: "Andrei Popa",
    initials: "AP",
    diagnosis: "Ligament încrucișat anterior, operat",
    week: 6,
    exercise: "genuflexiune-pe-un-picior",
    adherence: 0.86,
    lastSession: "azi, 08:10",
    repsWeek: 142,
    badRepsWeek: 31,
    weekByRule: { valgus: 21, depth: 5, pelvis: 3, trunk: 2 },
    since: "23.10.2026",
    earlierSets: [
      { date: "02.12.2026", exercise: "pod-fesier", reps: 10, bad: 1 },
      { date: "30.11.2026", exercise: "echilibru-pe-un-picior", reps: 3, bad: 0 },
    ],
    mainIssue: "valgus",
    live: { flaws: (t) => ({ valgus: ramp(t, 14, 10) }), seed: 3 },
  },
  {
    id: "elena",
    name: "Elena Radu",
    initials: "ER",
    diagnosis: "Umăr înghețat, faza de dezghețare",
    exercise: "rotatie-in-poarta",
    adherence: 0.71,
    lastSession: "ieri, 19:40",
    repsWeek: 96,
    badRepsWeek: 18,
    weekByRule: { elbowDrop: 14, trunk: 4 },
    since: "02.11.2026",
    earlierSets: [
      { date: "01.12.2026", exercise: "mana-pe-spate", reps: 8, bad: 2 },
      { date: "27.11.2026", exercise: "rotatie-in-poarta", reps: 8, bad: 4 },
    ],
    mainIssue: "elbowDrop",
    live: { flaws: (t) => ({ elbowDrop: t % 60 > 34 && t % 60 < 50 ? 1 : 0 }), seed: 5 },
  },
  {
    id: "mihai",
    name: "Mihai Stan",
    initials: "MS",
    diagnosis: "Sindrom de impingement al umărului",
    exercise: "atingeri-de-umar-in-plank",
    adherence: 0.93,
    lastSession: "azi, 07:25",
    repsWeek: 180,
    badRepsWeek: 40,
    weekByRule: { hipRock: 31, hipsLow: 9 },
    since: "09.11.2026",
    earlierSets: [
      { date: "02.12.2026", exercise: "rotatie-externa-cu-banda", reps: 10, bad: 1 },
      { date: "29.11.2026", exercise: "atingeri-de-umar-in-plank", reps: 10, bad: 6 },
    ],
    mainIssue: "hipRock",
    live: { flaws: (t) => ({ hipRock: t % 45 > 22 ? 1 : 0 }), seed: 8 },
  },
  {
    id: "ioana",
    name: "Ioana Dobre",
    initials: "ID",
    diagnosis: "Entorsă de gleznă",
    exercise: "echilibru-pe-un-picior",
    adherence: 0.64,
    lastSession: "acum 3 zile",
    repsWeek: 12,
    badRepsWeek: 4,
    mainIssue: "footDown",
    live: { flaws: () => ({}), seed: 11, dropAt: [26, 36] },
  },
  {
    id: "vlad",
    name: "Vlad Ene",
    initials: "VE",
    diagnosis: "Ligament încrucișat anterior, operat",
    week: 10,
    exercise: "pod-fesier",
    adherence: 0.9,
    lastSession: "azi, 09:02",
    repsWeek: 120,
    badRepsWeek: 6,
    live: { flaws: () => ({}), seed: 13 },
  },
  {
    id: "ana",
    name: "Ana Matei",
    initials: "AM",
    diagnosis: "Durere lombară nespecifică",
    exercise: "pod-fesier",
    adherence: 0.58,
    lastSession: "ieri, 21:15",
    repsWeek: 64,
    badRepsWeek: 22,
    weekByRule: { hipsLow: 16, trunk: 6 },
    since: "16.11.2026",
    earlierSets: [
      { date: "01.12.2026", exercise: "rulare-coapsa", reps: 6, bad: 0 },
      { date: "28.11.2026", exercise: "pod-fesier", reps: 10, bad: 5 },
    ],
    mainIssue: "hipsLow",
    live: { flaws: (t) => ({ hipsLow: t % 40 > 18 && t % 40 < 32 ? 1 : 0 }), seed: 17 },
  },
  {
    id: "radu",
    name: "Radu Ilie",
    initials: "RI",
    diagnosis: "Leziune de menisc, după tratament",
    exercise: "pasi-laterali-cu-banda",
    adherence: 0.79,
    lastSession: "azi, 06:50",
    repsWeek: 150,
    badRepsWeek: 9,
    live: { flaws: () => ({}), seed: 19 },
  },
];

export type SampleReview = {
  id: string;
  patientId: string;
  exercise: string;
  reps: number;
  sentAt: string;
  note: string;
  flawsForRep: (n: number) => Flaws;
};

/** Recordings patients sent for review. The marks come from running the rules over them. */
export const REVIEWS: SampleReview[] = [
  {
    id: "andrei-genuflexiune",
    patientId: "andrei",
    exercise: "genuflexiune-pe-un-picior",
    reps: 8,
    sentAt: "azi, 08:24",
    note: "La ultimele repetări simt că genunchiul fuge înăuntru. E normal?",
    flawsForRep: (n) => (n === 2 || n === 4 || n === 5 ? { valgus: 1 } : n === 6 ? { depth: 1 } : {}),
  },
  {
    id: "elena-rotatie",
    patientId: "elena",
    exercise: "rotatie-in-poarta",
    reps: 8,
    sentAt: "ieri, 19:52",
    note: "Mă doare puțin sus, spre final.",
    flawsForRep: (n) => (n >= 3 && n <= 5 ? { elbowDrop: 1 } : {}),
  },
  {
    id: "mihai-atingeri",
    patientId: "mihai",
    exercise: "atingeri-de-umar-in-plank",
    reps: 10,
    sentAt: "azi, 07:40",
    note: "Am încercat cu picioarele mai depărtate.",
    flawsForRep: (n) => (n >= 5 ? { hipRock: 1 } : {}),
  },
  {
    id: "ana-pod",
    patientId: "ana",
    exercise: "pod-fesier",
    reps: 10,
    sentAt: "ieri, 21:20",
    note: "Spre final nu mai pot ține șoldurile sus.",
    flawsForRep: (n) => (n >= 7 ? { hipsLow: 1 } : {}),
  },
];

export type LiveSession = { id: string; date: string; time: string; title: string; zone: string; seats: number; taken: number; code: string };

/** Live hours this month (December 2026). */
export const LIVE_SESSIONS: LiveSession[] = [
  { id: "l1", date: "2026-12-02", time: "18:00", title: "Genunchi după operația de ligament", zone: "genunchi", seats: 8, taken: 8, code: "GEN-0212" },
  { id: "l2", date: "2026-12-05", time: "18:00", title: "Genunchi după operația de ligament", zone: "genunchi", seats: 8, taken: 6, code: "GEN-0512" },
  { id: "l3", date: "2026-12-08", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8, taken: 5, code: "UMR-0812" },
  { id: "l4", date: "2026-12-12", time: "10:00", title: "Genunchi după operația de ligament", zone: "genunchi", seats: 8, taken: 3, code: "GEN-1212" },
  { id: "l5", date: "2026-12-16", time: "18:00", title: "Gleznă: echilibru", zone: "glezna", seats: 8, taken: 2, code: "GLZ-1612" },
  { id: "l6", date: "2026-12-19", time: "18:00", title: "Genunchi după operația de ligament", zone: "genunchi", seats: 8, taken: 1, code: "GEN-1912" },
];

/** The room code the demo opens by default on both sides. */
export const DEMO_ROOM = "GEN-0512";

/** What the subscription includes each month, and what the sample patient already used. */
export const PLAN = { liveHours: 4, reviews: 4, usedLive: 1, usedReviews: 2 };

/** Reps per day for the last 14 days (good, with a mistake), for the sample patient. */
export const REPS_14_DAYS: { day: string; ok: number; bad: number }[] = [
  { day: "21 nov", ok: 18, bad: 9 },
  { day: "22 nov", ok: 22, bad: 8 },
  { day: "23 nov", ok: 0, bad: 0 },
  { day: "24 nov", ok: 26, bad: 7 },
  { day: "25 nov", ok: 24, bad: 6 },
  { day: "26 nov", ok: 30, bad: 6 },
  { day: "27 nov", ok: 0, bad: 0 },
  { day: "28 nov", ok: 31, bad: 5 },
  { day: "29 nov", ok: 34, bad: 4 },
  { day: "30 nov", ok: 28, bad: 5 },
  { day: "1 dec", ok: 36, bad: 3 },
  { day: "2 dec", ok: 40, bad: 3 },
  { day: "3 dec", ok: 0, bad: 0 },
  { day: "4 dec", ok: 38, bad: 2 },
];

export const patientById = (id: string) => PATIENTS.find((p) => p.id === id);
