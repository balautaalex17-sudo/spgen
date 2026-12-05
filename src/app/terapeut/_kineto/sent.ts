"use client";

// Which sessions the therapist marked "link sent", kept outside Calendar so the mark survives a switch to Chat and
// back. In memory for this browser tab only: no email leaves the app yet (the screen says so).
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
