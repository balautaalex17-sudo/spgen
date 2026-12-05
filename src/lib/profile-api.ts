// Browser side of /api/profile/body (sex, age, weight, height), /api/plan (Basic or Pro) and /api/sessions (Pro live sessions).
import { apiCall } from "./auth-api";
import type { InjuryZoneKey } from "./data/injury-zones";
import type { LiveSession, PlanKind, Subscription } from "./plans";

export type BodySex = "female" | "male";
export type BodyProfile = {
  sex: BodySex;
  ageYears: number;
  weightKg: number;
  heightCm: number;
  updatedAt: string;
  birthDate: string | null;
  injuryZone: InjuryZoneKey | null;
  /** Set on /ce-te-doare: the doctor's diagnosis (one of DIAGNOSES) or null, and when the step was finished. */
  diagnosisKey: string | null;
  intakeAt: string | null;
};
/** Numbers may be sent as typed ("72,5"); the server parses and checks them. birthDate is "YYYY-MM-DD". */
export type BodyProfileInput = { sex: BodySex | ""; birthDate: string; weightKg: string; heightCm: string; injuryZone: InjuryZoneKey | "" };

export const SEX_LABEL: Record<BodySex, string> = { female: "Feminin", male: "Masculin" };

export const profileApi = {
  /** 401 when signed out, 403 for trainer accounts. */
  getBody: () => apiCall<{ body: BodyProfile | null }>("/api/profile/body", "GET"),
  saveBody: (b: BodyProfileInput) => apiCall<{ body: BodyProfile }>("/api/profile/body", "PUT", b),
  /** The sign-up step /ce-te-doare. A diagnosis also moves the injured zone to its own. 409 without body data. */
  saveIntake: (b: { diagnosisKey: string | null; diagnosisText?: string | null }) => apiCall<{ body: BodyProfile }>("/api/profile/intake", "PUT", b),
};

export const planApi = {
  get: () => apiCall<{ subscription: Subscription | null }>("/api/plan", "GET"),
  choose: (plan: PlanKind) => apiCall<{ subscription: Subscription }>("/api/plan", "PUT", { plan }),
  cancel: () => apiCall<{ subscription: Subscription }>("/api/plan/cancel", "POST", {}),
  /** 422 diagnosis_unmatched (pick from the list) or diagnosis_needs_doctor. */
  setDiagnosis: (b: { text: string; diagnosisKey?: string }) => apiCall<{ subscription: Subscription }>("/api/plan/diagnosis", "PUT", b),
  sessions: () => apiCall<{ sessions: LiveSession[]; slots: string[] }>("/api/sessions", "GET"),
  book: (b: { startsAt: string; note?: string }) => apiCall<{ session: LiveSession }>("/api/sessions", "POST", b),
  cancelSession: (id: string) => apiCall<{ session: LiveSession }>("/api/sessions/cancel", "POST", { id }),
};
