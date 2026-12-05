import type { InjuryZoneKey } from "@/lib/data/injury-zones";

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
export type BodyDetails = BodyProfile & { birthDate: string | null; injuryZone: InjuryZoneKey | null };

/** Values arrive unchecked from the request; BodyProfileService validates them. The age is computed from birthDate. */
export type BodyProfileInput = { sex: unknown; birthDate: unknown; weightKg: unknown; heightCm: unknown; injuryZone: unknown };
