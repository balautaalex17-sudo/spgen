import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/server/http/errors";

export type SeatPerson = { sessionId: string; name: string; bookedAt: string };

/** PostgREST / Postgres codes for a table or function that isn't there yet (migration 20261205030000 not run). */
const MISSING = new Set(["PGRST202", "PGRST205", "42P01", "42883"]);

function fail(error: { code?: string; message?: string }): never {
  if (error.code && MISSING.has(error.code)) throw new AppError(503, "groups_unavailable", "Rezervările nu sunt pornite încă pe server.");
  throw error;
}

/** Data access for public.group_seats. Row level security limits reads and writes to the signed-in user's seats. */
export class GroupSeatRepository {
  constructor(private readonly db: SupabaseClient) {}

  /** The session ids the user holds a seat in. */
  async mine(userId: string): Promise<string[]> {
    const { data, error } = await this.db.from("group_seats").select("session_id").eq("user_id", userId).returns<{ session_id: string }[]>();
    if (error) fail(error);
    return (data ?? []).map((r) => r.session_id);
  }

  /** Seats taken per session, everyone's (a security-definer function; no names). */
  async counts(): Promise<Record<string, number>> {
    const { data, error } = await this.db.rpc("group_seat_counts");
    if (error) fail(error);
    const rows = (data ?? []) as { session_id: string; taken: number }[];
    return Object.fromEntries(rows.map((r) => [r.session_id, r.taken]));
  }

  /** Who booked, newest first. The function returns rows only to trainer accounts. */
  async people(): Promise<SeatPerson[]> {
    const { data, error } = await this.db.rpc("group_seat_people");
    if (error) fail(error);
    const rows = (data ?? []) as { session_id: string; full_name: string; booked_at: string }[];
    return rows.map((r) => ({ sessionId: r.session_id, name: r.full_name, bookedAt: r.booked_at }));
  }

  /** Returns false when the user already holds that seat (primary key). */
  async book(userId: string, sessionId: string): Promise<boolean> {
    const { error } = await this.db.from("group_seats").insert({ session_id: sessionId, user_id: userId });
    if (error?.code === "23505") return false;
    if (error) fail(error);
    return true;
  }
}
