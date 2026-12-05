import type { InjuryZoneKey } from "@/lib/data/injury-zones";

/** user_metadata keys written by /ce-te-doare (no table column, so no migration). */
export const INTAKE_META = { diagnosisKey: "diagnosis_key", diagnosisText: "diagnosis_text", at: "intake_at" } as const;

/** Mirrors the enum public.body_sex. */
export const BODY_SEXES = ["female", "male"] as const;
export type BodySex = (typeof BODY_SEXES)[number];

/** Limits shared by the service and the CHECK constraints in supabase/migrations/20261205010000_body_profiles.sql. */
export const BODY_LIMITS = {
  ageYears: { min: 10, max: 110 },
  weightKg: { min: 20, max: 300 },
  heightCm: { min: 100, max: 230 },
} as const;

export type BodyProfile = {
  sex: BodySex;
  ageYears: number;
  weightKg: number;
  heightCm: number;
  updatedAt: string;
};

/** What the API answers: the row, plus the birth date and injured zone kept in the account's user_metadata
 * (no table column for them, so they work without a migration). Older accounts may have neither. */
export type BodyDetails = BodyProfile & {
  birthDate: string | null;
  injuryZone: InjuryZoneKey | null;
  /** From the sign-up step /ce-te-doare (also user_metadata): the doctor's diagnosis when it is one we have a program for. */
  diagnosisKey: string | null;
  /** When the patient finished /ce-te-doare; null until then. */
  intakeAt: string | null;
};

/** PUT /api/profile/intake, unchecked: diagnosisKey is one of DIAGNOSES or null (no diagnosis, or not in the list). */
export type IntakeInput = { diagnosisKey: unknown; diagnosisText: unknown };

/** Values arrive unchecked from the request; BodyProfileService validates them. The age is computed from birthDate. */
export type BodyProfileInput = { sex: unknown; birthDate: unknown; weightKg: unknown; heightCm: unknown; injuryZone: unknown };
