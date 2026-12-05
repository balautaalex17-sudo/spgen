import "server-only";
import { AuthRepository } from "@/server/auth/auth.repository";
import { errorResponse } from "@/server/http/errors";
import { readJsonObject } from "@/server/http/request";
import { ProfileRepository } from "@/server/profiles/profile.repository";
import { createSupabaseServerClient } from "@/server/supabase/server-client";
import { BodyProfileRepository } from "./body.repository";
import { BodyProfileService } from "./body.service";

async function service() {
  const db = await createSupabaseServerClient();
  return new BodyProfileService(new AuthRepository(db), new ProfileRepository(db), new BodyProfileRepository(db));
}

const handle = (fn: (request: Request) => Promise<Response>) => async (request: Request) => {
  try {
    return await fn(request);
  } catch (err) {
    return errorResponse(err);
  }
};

/** HTTP layer for /api/profile/body and /api/profile/intake. The route files only re-export these. */
export const bodyController = {
  /** GET → { body } or { body: null } when not entered yet. 401 signed out, 403 for trainers. */
  get: handle(async () => {
    const body = await (await service()).get();
    return Response.json({ body });
  }),

  /** PUT { sex: "female" | "male", birthDate: "YYYY-MM-DD", weightKg, heightCm, injuryZone } → { body }. */
  save: handle(async (req) => {
    const b = await readJsonObject(req);
    const body = await (await service()).save({ sex: b.sex, birthDate: b.birthDate, weightKg: b.weightKg, heightCm: b.heightCm, injuryZone: b.injuryZone });
    return Response.json({ body });
  }),

  /** PUT /api/profile/intake { diagnosisKey: string | null, diagnosisText?: string } → { body }. 409 without body data. */
  saveIntake: handle(async (req) => {
    const b = await readJsonObject(req);
    const body = await (await service()).saveIntake({ diagnosisKey: b.diagnosisKey ?? null, diagnosisText: b.diagnosisText });
    return Response.json({ body });
  }),
};
