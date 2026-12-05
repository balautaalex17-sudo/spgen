// Sample data for the kineto (therapist) app. Everything here is demonstrative and labelled so on screen.
// The therapist's sessions are the patient app's LIVE_SESSIONS (same dates, hours, titles and seats) plus the
// other groups Irina runs, so the patient's Meet tab and this calendar never disagree.
import { LIVE_SESSIONS, PATIENTS } from "@/lib/data/sample";

/** The demo's clock: Saturday 5 December 2026, between the morning and the evening session. */
export const NOW = new Date(2026, 11, 5, 17, 0);
/** One fixed link for every session (Alex, 2026-12-05: "același link fix pentru toate ședințele"). */
export const ROOM = "rehab-test-01";

export type Zone = "genunchi" | "umar" | "glezna" | "spate";
export const ZONE_LABEL: Record<Zone, string> = { genunchi: "Genunchi", umar: "Umăr", glezna: "Gleznă", spate: "Spate" };

export type KinetoSession = { id: string; date: string; time: string; title: string; zone: Zone; seats: number; taken: number };

const OTHER_GROUPS: KinetoSession[] = [
  { id: "k1", date: "2026-11-30", time: "18:00", title: "Gleznă: echilibru", zone: "glezna", seats: 8, taken: 7 },
  { id: "k2", date: "2026-12-03", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8, taken: 6 },
  { id: "k3", date: "2026-12-05", time: "10:00", title: "Spate: zona lombară", zone: "spate", seats: 8, taken: 4 },
  { id: "k4", date: "2026-12-10", time: "18:00", title: "Gleznă: echilibru", zone: "glezna", seats: 8, taken: 3 },
  { id: "k5", date: "2026-12-15", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8, taken: 2 },
  { id: "k6", date: "2026-12-22", time: "19:00", title: "Umăr: mobilitate", zone: "umar", seats: 8, taken: 0 },
];

export const SESSIONS: KinetoSession[] = [...LIVE_SESSIONS.map((l) => ({ id: l.id, date: l.date, time: l.time, title: l.title, zone: l.zone as Zone, seats: l.seats, taken: l.taken })), ...OTHER_GROUPS].sort((a, b) =>
  (a.date + a.time).localeCompare(b.date + b.time),
);

export const startOf = (s: KinetoSession) => {
  const [y, m, d] = s.date.split("-").map(Number);
  const [h, min] = s.time.split(":").map(Number);
  return new Date(y, m - 1, d, h, min);
};
export const isPast = (s: KinetoSession) => startOf(s) < NOW;
/** The first session still ahead: today's 18:00 knee group. */
export const NEXT = SESSIONS.find((s) => !isPast(s))!;

export type Person = { initials: string; name: string; diagnosis: string };
const fromSample = (id: string): Person => {
  const p = PATIENTS.find((x) => x.id === id)!;
  return { initials: p.initials, name: p.name, diagnosis: p.diagnosis };
};
const person = (name: string, diagnosis: string): Person => ({ name, diagnosis, initials: name.split(" ").map((w) => w[0]).join("") });

/** Who books each group, in booking order: the sample patients first, then invented ones to fill the seats. */
const POOL: Record<Zone, Person[]> = {
  genunchi: [
    fromSample("andrei"),
    fromSample("vlad"),
    fromSample("radu"),
    person("Maria Cojocaru", "Menisc, după artroscopie"),
    person("Elisabeta Rusu", "Proteză de genunchi"),
    person("Sorin Tudor", "Tendinită rotuliană"),
    person("Bianca Neagu", "Durere sub rotulă"),
    person("George Dinu", "Ligament încrucișat anterior, operat"),
  ],
  umar: [
    fromSample("elena"),
    fromSample("mihai"),
    person("Laura Moraru", "Tendinită a manșetei rotatorilor"),
    person("Paul Iordache", "Luxație de umăr, recuperare"),
    person("Carmen Vasile", "Umăr după fractură"),
    person("Dan Lungu", "Sindrom de impingement al umărului"),
  ],
  glezna: [
    fromSample("ioana"),
    person("Alex Marin", "Entorsă de gleznă"),
    person("Diana Stoica", "Instabilitate de gleznă"),
    person("Victor Nistor", "După fractură de maleolă"),
    person("Oana Preda", "Tendinită ahiliană"),
    person("Mircea Toma", "Entorsă de gleznă, a doua oară"),
    person("Teodora Pană", "Fasceită plantară"),
  ],
  spate: [fromSample("ana"), person("Cosmin Barbu", "Hernie de disc lombară"), person("Raluca Ionescu", "Durere lombară"), person("Florin Avram", "Scolioză ușoară")],
};

export const bookedFor = (s: KinetoSession) => POOL[s.zone].slice(0, s.taken);
