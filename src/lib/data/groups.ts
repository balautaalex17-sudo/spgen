// The physio's group live sessions (one hour, up to 8 people): the one list the patient's Meet tab (/app#meet) and
// the kineto Calendar (/terapeut#calendar) both read, and the demo clock they share. The schedule is sample data and
// labelled so on screen. Nobody sits in a group unless a patient account booked the seat (public.group_seats
// through /api/groups); invented participants were removed on 2026-12-05 (Alex: "remove fake participants").
import { LIVE_SESSIONS, PLAN } from "./sample";

/** The demo's clock on both sides: Saturday 5 December 2026, 17:00, an hour before the evening knee group. */
export const GROUP_NOW = new Date(2026, 11, 5, 17, 0);
/** One fixed link for every session (Alex, 2026-12-05: "același link fix pentru toate ședințele"). */
export const GROUP_ROOM = "rehab-test-01";

export type Zone = "genunchi" | "umar" | "glezna" | "spate";
export const ZONE_LABEL: Record<Zone, string> = { genunchi: "Genunchi", umar: "Umăr", glezna: "Gleznă", spate: "Spate" };

/** `code` marks the groups patients see in their Meet tab. */
export type GroupSession = { id: string; date: string; time: string; title: string; zone: Zone; seats: number; code?: string };

/** Irina's other groups: on the kineto Calendar only. */
const OTHER_GROUPS: GroupSession[] = [
  { id: "k1", date: "2026-11-30", time: "18:00", title: "Gleznă: echilibru", zone: "glezna", seats: 8 },
  { id: "k2", date: "2026-12-03", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8 },
  { id: "k3", date: "2026-12-05", time: "10:00", title: "Spate: zona lombară", zone: "spate", seats: 8 },
  { id: "k4", date: "2026-12-10", time: "18:00", title: "Gleznă: echilibru", zone: "glezna", seats: 8 },
  { id: "k5", date: "2026-12-15", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8 },
  { id: "k6", date: "2026-12-22", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8 },
];

/** Every group, in time order. The patient app's December list (LIVE_SESSIONS) keeps its ids, hours and codes. */
export const GROUP_SESSIONS: GroupSession[] = [
  ...LIVE_SESSIONS.map((l) => ({ id: l.id, date: l.date, time: l.time, title: l.title, zone: l.zone as Zone, seats: l.seats, code: l.code })),
  ...OTHER_GROUPS,
].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

/** The groups a patient can see and book in the Meet tab. */
export const PATIENT_GROUPS = GROUP_SESSIONS.filter((s) => s.code);

export const groupById = (id: string) => GROUP_SESSIONS.find((s) => s.id === id);

export const startOf = (s: GroupSession) => {
  const [y, m, d] = s.date.split("-").map(Number);
  const [h, min] = s.time.split(":").map(Number);
  return new Date(y, m - 1, d, h, min);
};
export const isPast = (s: GroupSession) => startOf(s) < GROUP_NOW;
/** The first group still ahead: today's 18:00 knee group. */
export const NEXT_GROUP = GROUP_SESSIONS.find((s) => !isPast(s))!;

/** Group seats a patient can still book this month: the plan's live hours minus every seat they hold. The server checks bookings with the same rule. */
export const seatsLeft = (mine: readonly string[]) => PLAN.liveHours - PATIENT_GROUPS.filter((s) => mine.includes(s.id)).length;

export type Person = { initials: string; name: string; diagnosis: string };
export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
