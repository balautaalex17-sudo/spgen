"use client";
// The signed-in patient's plan, read once from /api/plan and shared by every screen.
import { useSyncExternalStore } from "react";
import { DEMO } from "./demo";
import type { PlanKind, Subscription } from "./plans";
import { planApi } from "./profile-api";

export type PlanState =
  | { status: "loading" }
  /** Signed out, or a trainer account: the app shows Basic features. */
  | { status: "none"; reason: "signed-out" | "not-patient" | "error" }
  | { status: "ready"; subscription: Subscription | null };

// Demo build (src/lib/demo.ts): nothing asks the server; the plan is Pro or Basic as picked on DemoSwitch,
// kept in localStorage so it survives reloads. Pro by default.
export type DemoTier = "pro" | "basic";
const DEMO_KEY = "lobby-demo-plan";
const demoState = (tier: DemoTier): PlanState => ({
  status: "ready",
  subscription:
    tier === "pro"
      ? { plan: "pro", status: "active", startedAt: "2026-12-01T00:00:00Z", canceledAt: null, diagnosisText: null, diagnosisKey: null }
      : null,
});
function storedDemoTier(): DemoTier {
  try {
    return typeof window !== "undefined" && window.localStorage.getItem(DEMO_KEY) === "basic" ? "basic" : "pro";
  } catch {
    return "pro";
  }
}
let state: PlanState = DEMO ? demoState(storedDemoTier()) : { status: "loading" };
let started = DEMO;
const listeners = new Set<() => void>();
const set = (s: PlanState) => {
  state = s;
  listeners.forEach((l) => l());
};

/** Reads the plan again (after choosing, changing or canceling). */
export async function refreshPlan() {
  started = true;
  if (DEMO) return;
  const r = await planApi.get();
  if (r.ok) set({ status: "ready", subscription: r.data.subscription });
  else set({ status: "none", reason: r.error.code === "unauthorized" ? "signed-out" : r.error.code === "patients_only" ? "not-patient" : "error" });
}

/** Demo build only: show the patient app as Pro or Basic. */
export function setDemoTier(tier: DemoTier) {
  if (!DEMO) return;
  try {
    window.localStorage.setItem(DEMO_KEY, tier);
  } catch {}
  set(demoState(tier));
}

/** Writes a subscription returned by the server without another request. */
export function setPlanState(subscription: Subscription | null) {
  started = true;
  set({ status: "ready", subscription });
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!started) void refreshPlan();
  return () => listeners.delete(l);
}

const LOADING: PlanState = { status: "loading" };

export function usePlanState(): PlanState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => LOADING,
  );
}

/** The active plan, or null while loading, signed out, canceled or never picked. */
export function useActivePlan(): PlanKind | null {
  const s = usePlanState();
  return s.status === "ready" && s.subscription?.status === "active" ? s.subscription.plan : null;
}

export function useIsPro(): boolean {
  return useActivePlan() === "pro";
}
