import type { PlanKind } from "@/lib/plans";

/** 'user' is a patient, 'trainer' a kinetoterapeut. Mirrors the enum public.account_role. */
export const ACCOUNT_ROLES = ["user", "trainer"] as const;
export type AccountRole = (typeof ACCOUNT_ROLES)[number];

export type Profile = {
  id: string;
  email: string;
  fullName: string;
  role: AccountRole;
  createdAt: string;
};

/** What the API returns about the signed-in account. needsBodyProfile: a patient without body data; plan: the active plan (patients). */
export type Account = Profile & { needsBodyProfile: boolean; plan: PlanKind | null; redirectTo: string };

/** role arrives unchecked from the request; AuthService validates it. */
export type RegisterInput = { email: string; password: string; fullName: string; role: string; phone: string };
export type LoginInput = { email: string; password: string };
export type PinInput = { email: string; pin: string };
