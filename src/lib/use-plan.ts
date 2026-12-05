"use client";
// The signed-in patient's plan, read once from /api/plan and shared by every screen.
import { useSyncExternalStore } from "react";
import type { PlanKind, Subscription } from "./plans";
import { planApi } from "./profile-api";

export type PlanState =
  | { status: "loading" }
  /** Signed out, or a trainer account: the app shows Basic features. */
  | { status: "none"; reason: "signed-out" | "not-patient" | "error" }
  | { status: "ready"; subscription: Subscription | null };

let state: PlanState = { status: "loading" };
let started = false;
const listeners = new Set<() => void>();
const set = (s: PlanState) => {
  state = s;
  listeners.forEach((l) => l());
};

/** Reads the plan again (after choosing, changing or canceling). */
export async function refreshPlan() {
  started = true;
  const r = await planApi.get();
  if (r.ok) set({ status: "ready", subscription: r.data.subscription });
  else set({ status: "none", reason: r.error.code === "unauthorized" ? "signed-out" : r.error.code === "patients_only" ? "not-patient" : "error" });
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
