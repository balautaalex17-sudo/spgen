import "server-only";
import type { AuthRepository } from "@/server/auth/auth.repository";
import { AppError, badRequest, unauthorized } from "@/server/http/errors";
import type { ProfileRepository } from "@/server/profiles/profile.repository";
import { livekitEnv, signJoinToken } from "./livekit-token";
import type { MeetingJoin, MeetingRole } from "./meeting.types";

const ROOM_RE = /^[a-z0-9][a-z0-9-]{2,62}$/;

/** The one room that works with no configuration, for the hackathon test. */
export const DEFAULT_TEST_ROOM = "rehab-test-01";

const list = (raw: string | undefined) =>
  (raw ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

/**
 * Who may join which room. Hackathon rules, not a production access system:
 * - only rooms in MEETING_ROOMS (comma list; default "rehab-test-01");
 * - if MEETING_ALLOWED_EMAILS is set, only those accounts; otherwise any signed-in account with a profile.
 */
export function meetingRooms(): string[] {
  const rooms = list(process.env.MEETING_ROOMS);
  return rooms.length ? rooms : [DEFAULT_TEST_ROOM];
}

const roleOf = (profileRole: "user" | "trainer"): MeetingRole => (profileRole === "trainer" ? "trainer" : "patient");

/** Decides whether the signed-in account may join a room and, if so, signs its LiveKit token. */
export class MeetingService {
  constructor(
    private readonly auth: AuthRepository,
    private readonly profiles: ProfileRepository,
  ) {}

  async join(rawRoom: string): Promise<MeetingJoin> {
    const room = rawRoom.trim().toLowerCase();
    if (!ROOM_RE.test(room)) throw badRequest("invalid_room", "Codul sălii nu e valid.");

    // Identity, name and role come from Supabase, never from the request body.
    const user = await this.auth.currentUser();
    if (!user) throw unauthorized("Intră în cont ca să participi la ședință.");
    const profile = await this.profiles.findById(user.id);
    if (!profile) throw new AppError(403, "profile_missing", "Contul nu are profil. Scrie-ne și rezolvăm.");

    if (!meetingRooms().includes(room)) throw new AppError(404, "room_not_found", "Sala aceasta nu există.");
    const allowed = list(process.env.MEETING_ALLOWED_EMAILS);
    if (allowed.length && !allowed.includes(profile.email.toLowerCase())) {
      throw new AppError(403, "not_invited", "Contul tău nu are acces la această sală.");
    }

    const env = livekitEnv();
    if (!env) {
      console.error("[meeting] LIVEKIT_URL, LIVEKIT_API_KEY or LIVEKIT_API_SECRET is not set");
      throw new AppError(503, "meeting_not_configured", "Videoconferința nu e configurată pe server încă.");
    }

    const role = roleOf(profile.role);
    const name = profile.fullName.trim() || profile.email;
    const token = await signJoinToken(env, { room, identity: user.id, name, role });
    return { serverUrl: env.url, token, room, identity: user.id, name, role };
  }
}
