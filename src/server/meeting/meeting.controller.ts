import "server-only";
import { AuthRepository } from "@/server/auth/auth.repository";
import { errorResponse } from "@/server/http/errors";
import { readJsonObject, str } from "@/server/http/request";
import { ProfileRepository } from "@/server/profiles/profile.repository";
import { createSupabaseServerClient } from "@/server/supabase/server-client";
import { MeetingService } from "./meeting.service";

async function service() {
  const db = await createSupabaseServerClient();
  return new MeetingService(new AuthRepository(db), new ProfileRepository(db));
}

/** HTTP layer for meetings. Route files only re-export these. */
export const meetingController = {
  /** POST { room } → MeetingJoin (LiveKit URL + a 2-hour token for this user and room). */
  token: async (request: Request) => {
    try {
      const b = await readJsonObject(request);
      const join = await (await service()).join(str(b.room));
      return Response.json(join, { headers: { "Cache-Control": "no-store" } });
    } catch (err) {
      return errorResponse(err);
    }
  },
};
