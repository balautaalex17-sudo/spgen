// The patient's choices and history, kept on this device (localStorage). No account in the demo.
import { useSyncExternalStore } from "react";
import type { EquipmentKey, ZoneKey } from "@/lib/data/catalog";
import { PLAN } from "@/lib/data/sample";
import type { StoredRecording } from "@/lib/recording/recording";

export type PatientState = {
  /** "prevenție" = tapped a zone; "recuperare" = picked a diagnosis. */
  mode: "preventie" | "recuperare";
  zone: ZoneKey;
  diagnosis: string | null;
  /** Answers to the 3 safety questions; any true sends the person to a doctor. */
  safety: Record<string, boolean> | null;
  equipment: EquipmentKey[];
  usedLive: number;
  usedReviews: number;
  /** Recordings sent for review from this device. */
  sent: StoredRecording[];
  /** Therapist replies, by recording id. */
  replies: Record<string, { text: string; at: string; voiceSeconds?: number }>;
  name: string;
};

const KEY = "lobby.patient.v1";

export const DEFAULT_STATE: PatientState = {
  mode: "recuperare",
  zone: "genunchi",
  diagnosis: "lia-s6",
  safety: null,
  equipment: ["scaun"],
  usedLive: PLAN.usedLive,
  usedReviews: PLAN.usedReviews,
  sent: [],
  replies: {},
  name: "Matei",
};

let cache: PatientState | null = null;
const listeners = new Set<() => void>();

function read(): PatientState {
  if (cache) return cache;
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<PatientState>) } : DEFAULT_STATE;
  } catch {
    cache = DEFAULT_STATE;
  }
  return cache;
}

export function setPatient(update: Partial<PatientState> | ((s: PatientState) => Partial<PatientState>)) {
  const cur = read();
  const patch = typeof update === "function" ? update(cur) : update;
  cache = { ...cur, ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage full (long recordings): keep the state in memory for this visit.
  }
  listeners.forEach((l) => l());
}

export function resetPatient() {
  cache = DEFAULT_STATE;
  try {
    window.localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Read the patient state in a client component. Server render and first paint use the defaults. */
export function usePatient(): PatientState {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_STATE);
}

/** "Mai ai 3 ore live și 2 analize luna asta" */
export function remainingLine(s: PatientState) {
  const live = Math.max(0, PLAN.liveHours - s.usedLive);
  const rev = Math.max(0, PLAN.reviews - s.usedReviews);
  const ore = live === 1 ? "o oră live" : `${live} ore live`;
  const an = rev === 1 ? "o analiză" : `${rev} analize`;
  return `Mai ai ${ore} și ${an} luna asta`;
}
