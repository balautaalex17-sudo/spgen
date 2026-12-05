// Browser side of /api/profile/body: the patient's sex, age, weight and height.
import { apiCall } from "./auth-api";

export type BodySex = "female" | "male";
export type BodyProfile = { sex: BodySex; ageYears: number; weightKg: number; heightCm: number; updatedAt: string };
/** Numbers may be sent as typed ("72,5"); the server parses and checks them. */
export type BodyProfileInput = { sex: BodySex | ""; ageYears: string; weightKg: string; heightCm: string };

export const SEX_LABEL: Record<BodySex, string> = { female: "Feminin", male: "Masculin" };

export const profileApi = {
  /** 401 when signed out, 403 for trainer accounts. */
  getBody: () => apiCall<{ body: BodyProfile | null }>("/api/profile/body", "GET"),
  saveBody: (b: BodyProfileInput) => apiCall<{ body: BodyProfile }>("/api/profile/body", "PUT", b),
};
