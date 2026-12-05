// The two plans a patient picks from after sign-up, shared by the server and the screens.
// Prices are shown only: no payment is taken yet.

export const PLAN_KINDS = ["basic", "pro"] as const;
export type PlanKind = (typeof PLAN_KINDS)[number];

/** Monthly price in lei. */
export const PLAN_PRICE_RON: Record<PlanKind, number> = { basic: 0, pro: 59 };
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
      "Alegi zona: genunchi, umăr, spate sau gleznă",
      `${BASIC_EXERCISE_COUNT} exerciții pentru zona aleasă`,
      "Animație pentru fiecare exercițiu, ca să vezi cum se face corect",
      "Magazinul și restul aplicației",
    ],
  },
  pro: {
    name: "Pro",
    tagline: "Tot din Basic, plus verificare cu camera și program după diagnostic.",
    features: [
      "Tot ce include Basic",
      "Verificare cu camera (motion tracking) într-o fereastră mică, la începutul fiecărui exercițiu",
      `Introduci diagnosticul medicului și primești ${PRO_EXERCISE_COUNT} exerciții țintite pentru recuperare`,
      `Ședințe live online cu un fizioterapeut, ${SESSION_PRICE_RON} lei ședința`,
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
