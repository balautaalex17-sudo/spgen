// The two plans a patient picks from after sign-up, shared by the server and the screens.
// Prices are shown only: no payment is taken yet.

import { BASIC_ZONE_EXERCISES } from "./data/injury-zones";

export const PLAN_KINDS = ["basic", "pro"] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

/** Monthly price in lei. */
export const PLAN_PRICE_RON: Record<PlanKind, number> = { basic: 0, pro: 79 };
/** Each online session with a physiotherapist, on top of Pro. */
export const SESSION_PRICE_RON = 69;
export const SESSION_MINUTES = 60;

/** How many exercises each plan gives: Basic per zone, Pro per diagnosis. */
export const BASIC_EXERCISE_COUNT = 6;
export const PRO_EXERCISE_COUNT = 8;

export const PLAN_INFO: Record<PlanKind, { name: string; tagline: string; features: string[] }> = {
  basic: {
    name: "Basic",
    tagline: "Alegi zona care te deranjează și primești exercițiile.",
    features: [
      "Alegi zona accidentată, una din cele 8",
      `${BASIC_ZONE_EXERCISES} exerciții pentru zona aleasă, în Overview`,
      "Magazinul, la fel ca în Pro",
    ],
  },
  pro: {
    name: "Pro",
    tagline: "Toată aplicația: camera care îți corectează mișcarea, toate exercițiile și terapeutul.",
    features: [
      "O ședință gratuită de consult live cu un terapeut",
      "Motion tracking: camera îți urmărește și îți corectează mișcarea",
      "Numărul maxim de exerciții în Overview și în program, pentru fiecare zonă",
      `Plan, Help și Meet, plus ședințe live în plus la ${SESSION_PRICE_RON} lei ședința`,
    ],
  },
};

export const priceLine = (kind: PlanKind) => (PLAN_PRICE_RON[kind] === 0 ? "Gratuit" : `${PLAN_PRICE_RON[kind]} lei / lună`);

export type Subscription = {
  plan: PlanKind;
  status: "active" | "canceled";
  startedAt: string;
  canceledAt: string | null;
  diagnosisText: string | null;
  diagnosisKey: string | null;
};

export type LiveSession = {
  id: string;
  startsAt: string;
  status: "requested" | "confirmed" | "canceled";
  priceRon: number;
  note: string | null;
};

export const SESSION_STATUS_LABEL: Record<LiveSession["status"], string> = {
  requested: "Cerere trimisă",
  confirmed: "Confirmată",
  canceled: "Anulată",
};

/** "joi, 10 decembrie, 14:00", always in Romanian time. */
export function sessionWhen(iso: string) {
  return new Intl.DateTimeFormat("ro-RO", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" }).format(new Date(iso));
}
