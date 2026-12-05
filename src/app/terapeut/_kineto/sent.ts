"use client";

// Which sessions the therapist marked "link sent", shared by Calendar and Meet so both tabs agree. Kept in memory
// for this tab only: no email leaves the app yet (the screens say so).
import { useSyncExternalStore } from "react";

type Sent = Record<string, boolean>;
let sent: Sent = {};
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
const EMPTY: Sent = {};

export function setSent(update: (v: Sent) => Sent) {
  sent = update(sent);
  listeners.forEach((l) => l());
}

export function useSent() {
  const value = useSyncExternalStore(subscribe, () => sent, () => EMPTY);
  return [value, setSent] as const;
}
