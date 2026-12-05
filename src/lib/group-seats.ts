"use client";

// Seats in the physio's group sessions, as both apps see them: the patient's Meet tab books them, the kineto
// Calendar counts them and lists who booked. "live" = read from /api/groups (signed in, table in Supabase), so a
// seat booked on one account shows on the other. "local" = signed out or the table isn't there yet: seats are held
// in this tab only, as before, and lost on reload. Refreshes on focus and every 15 s while the tab is visible.
import { useEffect, useSyncExternalStore } from "react";
import { apiCall, type ApiResult } from "./auth-api";
import { initialsOf, type GroupSession, type Person } from "./data/groups";

type View = { mine: string[]; counts: Record<string, number>; people: Record<string, { name: string }[]> | null };
export type GroupSeats = View & { mode: "loading" | "live" | "local" };

const START: GroupSeats = { mode: "loading", mine: [], counts: {}, people: null };
let state: GroupSeats = START;
const listeners = new Set<() => void>();
const set = (next: GroupSeats) => {
  state = next;
  listeners.forEach((l) => l());
};

let inflight: Promise<void> | null = null;
function refresh() {
  inflight ??= apiCall<View>("/api/groups", "GET")
    .then((r) => {
      if (r.ok) set({ mode: "live", ...r.data });
      else if (state.mode === "loading") set({ ...state, mode: "local" });
    })
    .finally(() => (inflight = null));
  return inflight;
}

/** Books a seat: on the server when live, in this tab when local. */
export async function bookSeat(id: string): Promise<ApiResult<View>> {
  if (state.mode === "live") {
    const r = await apiCall<View>("/api/groups/book", "POST", { id });
    if (r.ok) set({ ...state, ...r.data, people: state.people });
    else void refresh();
    return r;
  }
  if (!state.mine.includes(id)) set({ ...state, mine: [...state.mine, id], counts: { ...state.counts, [id]: (state.counts[id] ?? 0) + 1 } });
  return { ok: true, data: state };
}

export function useGroupSeats(): GroupSeats {
  useEffect(() => {
    void refresh();
    const onFocus = () => document.visibilityState === "visible" && void refresh();
    const timer = window.setInterval(onFocus, 15_000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, []);
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => START,
  );
}

/** Seats taken in a group: only seats patient accounts booked (no invented participants). */
export const takenIn = (seats: GroupSeats, s: GroupSession) => seats.counts[s.id] ?? 0;

/** Who is booked, for the physio: the patients who booked, newest first, named from their accounts. */
export function rosterOf(seats: GroupSeats, s: GroupSession): Person[] {
  return (seats.people?.[s.id] ?? []).map((p) => ({ name: p.name, initials: initialsOf(p.name), diagnosis: "A rezervat din aplicație" }));
}
