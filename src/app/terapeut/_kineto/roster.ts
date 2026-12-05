// The patients assigned to the therapist, for the Pacienți tab. There is no code to type: every patient gets an
// assigned therapist (Alex, 2026-12-05: "fără cod, pacientul primește un terapeut desemnat"). Sample: the app's
// sample patients (names and diagnoses from lib/data/sample.ts, ages as in Chat, assignment dates from their
// `since` where they have one) plus Cosmin Barbu, assigned today. The real list comes from the backend
// (docs/plan/kineto.md, step 1); until then the screen says "date demonstrative".
import { PATIENTS } from "@/lib/data/sample";
import { OVERVIEW_PATIENTS } from "../_overview/model";
import { NOW, type Zone } from "./data";

export type Assigned = {
  id: string;
  name: string;
  initials: string;
  diagnosis: string;
  age: number;
  zone: Zone;
  /** When the patient was assigned to this therapist. */
  since: Date;
  /** Only the four sample patients have a file page (/terapeut/pacient/<id>). */
  hasFile: boolean;
  /** Their last workout, as the sample says it ("azi, 08:10"). */
  lastWorkout: string;
};

const at = (m: number, d: number, h = 12, min = 0) => new Date(2026, m - 1, d, h, min);
const fromSample = (id: string, age: number, zone: Zone, since: Date): Assigned => {
  const p = PATIENTS.find((x) => x.id === id)!;
  return { id, name: p.name, initials: p.initials, diagnosis: p.diagnosis, age, zone, since, hasFile: (OVERVIEW_PATIENTS as readonly string[]).includes(id), lastWorkout: p.lastSession };
};

const ALL: Assigned[] = [
  { id: "cosmin", name: "Cosmin Barbu", initials: "CB", diagnosis: "Hernie de disc lombară", age: 52, zone: "spate", since: at(12, 5, 15, 20), hasFile: false, lastWorkout: "niciunul încă" },
  fromSample("ioana", 29, "glezna", at(11, 25)),
  fromSample("ana", 36, "spate", at(11, 16)),
  fromSample("radu", 41, "genunchi", at(11, 12)),
  fromSample("mihai", 45, "umar", at(11, 9)),
  fromSample("elena", 58, "umar", at(11, 2)),
  fromSample("andrei", 34, "genunchi", at(10, 23)),
  fromSample("vlad", 27, "genunchi", at(9, 28)),
];
/** Newest first. */
export const ASSIGNED = [...ALL].sort((a, b) => b.since.getTime() - a.since.getTime());

export const isToday = (d: Date) => d.getFullYear() === NOW.getFullYear() && d.getMonth() === NOW.getMonth() && d.getDate() === NOW.getDate();
