import "server-only";
import type { AuthRepository } from "@/server/auth/auth.repository";
import type { Profile } from "@/server/auth/auth.types";
import { AppError, unauthorized } from "@/server/http/errors";
import type { ProfileRepository } from "@/server/profiles/profile.repository";
import { groupById, isPast, seatsLeft } from "@/lib/data/groups";
import type { GroupSeatRepository } from "./group.repository";

/** What both apps read: the account's own seats, every session's real seat count, and (trainers only) who booked. */
export type GroupSeatsView = { mine: string[]; counts: Record<string, number>; people: Record<string, { name: string }[]> | null };

/** Seats in the physio's group sessions (src/lib/data/groups.ts): patients book them, trainers see who did. */
export class GroupService {
  constructor(
    private readonly auth: AuthRepository,
    private readonly profiles: ProfileRepository,
    private readonly seats: GroupSeatRepository,
  ) {}

  async overview(): Promise<GroupSeatsView> {
    const me = await this.account();
    const counts = await this.seats.counts();
    if (me.role !== "trainer") return { mine: await this.seats.mine(me.id), counts, people: null };
    const people: Record<string, { name: string }[]> = {};
    for (const p of await this.seats.people()) (people[p.sessionId] ??= []).push({ name: p.name });
    return { mine: [], counts, people };
  }

  /** A patient takes a seat. Same rules as the Meet tab: the group is ahead, has a free seat, and the month has room. */
  async book(rawId: unknown): Promise<GroupSeatsView> {
    const me = await this.account();
    if (me.role !== "user") throw new AppError(403, "patients_only", "Doar pacienții rezervă locuri.");
    const s = typeof rawId === "string" ? groupById(rawId) : undefined;
    if (!s?.code) throw new AppError(404, "session_not_found", "Ședința nu există.");
    if (isPast(s)) throw new AppError(409, "session_over", "Ședința a trecut deja.");
    const mine = await this.seats.mine(me.id);
    if (!mine.includes(s.id)) {
      if (seatsLeft(mine) < 1) throw new AppError(409, "limit_reached", "Ai folosit toate ședințele lunii.");
      const counts = await this.seats.counts();
      if (s.seats - (counts[s.id] ?? 0) < 1) throw new AppError(409, "session_full", "Nu mai sunt locuri libere.");
      await this.seats.book(me.id, s.id);
    }
    return { mine: await this.seats.mine(me.id), counts: await this.seats.counts(), people: null };
  }

  private async account(): Promise<Profile> {
    const user = await this.auth.currentUser();
    if (!user) throw unauthorized();
    const profile = await this.profiles.findById(user.id);
    if (!profile) throw new AppError(500, "profile_missing", "Contul nu are profil. Scrie-ne și rezolvăm.");
    return profile;
  }
}
