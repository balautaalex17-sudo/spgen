// Numbers for the Meet tab: the sample month's sessions around TODAY, and what a live session sends.
import { useSyncExternalStore } from "react";
import { DIAGNOSES, PROGRAMS, ZONES, type ZoneKey } from "@/lib/data/catalog";
import { LIVE_SESSIONS, type LiveSession } from "@/lib/data/sample";
import { FPS, packFrames } from "@/lib/pose/format";
import { VIDEO_720P_BYTES_PER_S, fmtBytesPerSecond } from "@/lib/realtime/room";
import { synthFrame } from "@/lib/recording/synth";
import { TODAY } from "../model";

/** "04.12.2026" → "2026-12-04", so it compares with the sessions' ISO dates. */
export const TODAY_ISO = TODAY.split(".").reverse().join("-");

/** December's sessions in time order. */
export const SESSIONS: LiveSession[] = [...LIVE_SESSIONS].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
export const isPast = (l: LiveSession) => l.date < TODAY_ISO;
/** The first session after today. */
export const NEXT = SESSIONS.find((l) => l.date > TODAY_ISO);

const WEEKDAYS = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
const parts = (iso: string) => iso.split("-").map(Number) as [number, number, number];
export const weekday = (iso: string) => {
  const [y, m, d] = parts(iso);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
};
/** "sâmbătă, 5 decembrie" */
export const longDay = (iso: string) => `${weekday(iso)}, ${parts(iso)[2]} ${MONTHS[parts(iso)[1] - 1]}`;
/** The sample month's name, from TODAY: "decembrie". */
export const MONTH_NAME = MONTHS[parts(TODAY_ISO)[1] - 1];

// Seats booked in this demo. Held in memory only: they survive switching tabs, not a reload,
// and nothing is sent anywhere.
let bookedIds: string[] = [];
const bookListeners = new Set<() => void>();
const NONE: string[] = [];
export function setBooked(update: (ids: string[]) => string[]) {
  bookedIds = update(bookedIds);
  bookListeners.forEach((l) => l());
}
export function useBooked() {
  return useSyncExternalStore(
    (l) => {
      bookListeners.add(l);
      return () => bookListeners.delete(l);
    },
    () => bookedIds,
    () => NONE,
  );
}

/** "05.12" */
export const ddmm = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;
/** "05.12.2026" */
export const dmy = (iso: string) => iso.split("-").reverse().join(".");
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export const zoneName = (z: string) => ZONES.find((x) => x.key === z)?.name ?? z;

/** The exercise the figure plays for a zone: the patient's own if it is their zone, else the zone's program's first. */
export function zoneExercise(zone: string, own: { zone: ZoneKey; slug: string }) {
  if (zone === own.zone) return own.slug;
  const program = DIAGNOSES.find((d) => d.zone === zone)?.program;
  return program ? PROGRAMS[program].exercises[0] : own.slug;
}

// What one pose message weighs on the wire, as the live room sends it: 2 frames of JSON, FPS / 2 times a second.
const SAMPLE_FRAME = synthFrame("singleLegSquat", 1.3, { noise: 0.0025, seed: 7 });
const FRAMES_PER_MSG = 2;
const RATE = new TextEncoder().encode(JSON.stringify({ t: "pose", id: "p-abc123", seq: 1200, d: packFrames([SAMPLE_FRAME, SAMPLE_FRAME]) })).length * (FPS / FRAMES_PER_MSG);

export const WIRE = {
  points: SAMPLE_FRAME.length,
  fps: FPS,
  skeleton: fmtBytesPerSecond(RATE),
  video: fmtBytesPerSecond(VIDEO_720P_BYTES_PER_S),
  /** How many times less than a 720p video call. */
  times: Math.round(VIDEO_720P_BYTES_PER_S / RATE),
};

/** Romanian count with "de" where the language needs it. */
export function nr(n: number, one: string, many: string) {
  if (n === 1) return one;
  const r = n % 100;
  return n !== 0 && (r === 0 || r >= 20) ? `${n} de ${many}` : `${n} ${many}`;
}
