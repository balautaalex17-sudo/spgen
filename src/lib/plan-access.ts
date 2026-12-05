"use client";
// What the patient app unlocks: Basic or Pro, and the injured zone whose exercises it shows.
// The tier comes from /api/plan (no active Pro = Basic), the zone from /api/profile/body (user_metadata).
// Local dev has no Supabase keys, so both can be overridden from DevPlanSwitcher (development builds only).
import { useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { isInjuryZone, type InjuryZoneKey } from "./data/injury-zones";
import { profileApi } from "./profile-api";
import { usePlanState } from "./use-plan";

/** Where every locked feature sends a Basic patient. */
export const UPGRADE_PATH = "/upgrade";
/** Shown until the account's own zone is known (signed out, or not chosen yet). */
export const DEFAULT_ZONE: InjuryZoneKey = "genunchi";

export type Tier = "pro" | "basic";

// ---- dev overrides (localStorage, development builds only) ----
const DEV = process.env.NODE_ENV === "development";
const DEV_PLAN_KEY = "lobby-dev-plan";
const DEV_ZONE_KEY = "lobby-dev-zone";
const devListeners = new Set<() => void>();
function devSubscribe(l: () => void) {
  devListeners.add(l);
  window.addEventListener("storage", l);
  return () => {
    devListeners.delete(l);
    window.removeEventListener("storage", l);
  };
}
function devRead(key: string): string | null {
  if (!DEV || typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
/** Development only: force a tier or a zone (null = use the account's). */
export function setDevOverride(kind: "plan" | "zone", value: string | null) {
  if (!DEV) return;
  const key = kind === "plan" ? DEV_PLAN_KEY : DEV_ZONE_KEY;
  if (value) window.localStorage.setItem(key, value);
  else window.localStorage.removeItem(key);
  devListeners.forEach((l) => l());
}
export function useDevOverride(kind: "plan" | "zone"): string | null {
  return useSyncExternalStore(
    devSubscribe,
    () => devRead(kind === "plan" ? DEV_PLAN_KEY : DEV_ZONE_KEY),
    () => null,
  );
}

/** "pro" with an active Pro plan, "basic" otherwise; null while the plan is still loading. */
export function usePlanTier(): Tier | null {
  const plan = usePlanState();
  const dev = useDevOverride("plan");
  if (dev === "pro" || dev === "basic") return dev;
  if (plan.status === "loading") return null;
  return plan.status === "ready" && plan.subscription?.status === "active" && plan.subscription.plan === "pro" ? "pro" : "basic";
}

// ---- the account's injured zone, read once and shared ----
let zone: InjuryZoneKey | null = null;
let zoneStarted = false;
const zoneListeners = new Set<() => void>();
async function loadZone() {
  zoneStarted = true;
  const r = await profileApi.getBody();
  const z = r.ok ? r.data.body?.injuryZone : null;
  zone = isInjuryZone(z) ? z : null;
  zoneListeners.forEach((l) => l());
}
/** After the zone is changed on /profil or /date-corporale. */
export function setZoneState(z: InjuryZoneKey | null) {
  zoneStarted = true;
  zone = z;
  zoneListeners.forEach((l) => l());
}
function zoneSubscribe(l: () => void) {
  zoneListeners.add(l);
  if (!zoneStarted) void loadZone();
  return () => zoneListeners.delete(l);
}

/** The patient's injured zone (DEFAULT_ZONE until known). */
export function useInjuryZone(): InjuryZoneKey {
  const own = useSyncExternalStore(
    zoneSubscribe,
    () => zone,
    () => null,
  );
  const dev = useDevOverride("zone");
  if (isInjuryZone(dev)) return dev;
  return own ?? DEFAULT_ZONE;
}

/** Patient app tabs that Basic sends to the upgrade page (Overview and Marketplace stay open). */
export const LOCKED_VIEWS = ["plan", "help", "meet"] as const;

/** The tabs locked for this patient right now (none on Pro, none while the plan loads). */
export function useLockedViews(): readonly string[] {
  return usePlanTier() === "basic" ? LOCKED_VIEWS : NONE;
}
const NONE: readonly string[] = [];

/** Sends a Basic patient who opened a locked tab (a #plan link, a bookmark) to the upgrade page. */
export function usePlanGuard(view: string) {
  const router = useRouter();
  const locked = useLockedViews().includes(view);
  useEffect(() => {
    if (locked) router.replace(UPGRADE_PATH);
  }, [locked, router]);
}
