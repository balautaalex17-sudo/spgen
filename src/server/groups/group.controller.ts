import "server-only";
import { AuthRepository } from "@/server/auth/auth.repository";
import { errorResponse } from "@/server/http/errors";
import { readJsonObject } from "@/server/http/request";
import { ProfileRepository } from "@/server/profiles/profile.repository";
import { createSupabaseServerClient } from "@/server/supabase/server-client";
import { GroupSeatRepository } from "./group.repository";
import { GroupService } from "./group.service";

async function service() {
  const db = await createSupabaseServerClient();
  return new GroupService(new AuthRepository(db), new ProfileRepository(db), new GroupSeatRepository(db));
}

const handle = (fn: (request: Request) => Promise<Response>) => async (request: Request) => {
  try {
    return await fn(request);
  } catch (err) {
    return errorResponse(err);
  }
};

/** HTTP layer for /api/groups/**. Route files only re-export these. 503 groups_unavailable = the table isn't there yet. */
export const groupController = {
  /** GET → { mine, counts, people } (people only for trainer accounts, else null). */
  get: handle(async () => Response.json(await (await service()).overview())),

  /** POST { id } → { mine, counts, people: null }; patients only. 409 session_full / limit_reached / session_over. */
  book: handle(async (req) => {
    const b = await readJsonObject(req);
    return Response.json(await (await service()).book(b.id));
  }),
};
