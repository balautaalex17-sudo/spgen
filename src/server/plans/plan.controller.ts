import "server-only";
import { AuthRepository } from "@/server/auth/auth.repository";
import { errorResponse } from "@/server/http/errors";
import { readJsonObject } from "@/server/http/request";
import { ProfileRepository } from "@/server/profiles/profile.repository";
import { createSupabaseServerClient } from "@/server/supabase/server-client";
import { LiveSessionRepository, SubscriptionRepository } from "./plan.repository";
import { PlanService } from "./plan.service";

async function service() {
  const db = await createSupabaseServerClient();
  return new PlanService(new AuthRepository(db), new ProfileRepository(db), new SubscriptionRepository(db), new LiveSessionRepository(db));
}

const handle = (fn: (request: Request) => Promise<Response>) => async (request: Request) => {
  try {
    return await fn(request);
  } catch (err) {
    return errorResponse(err);
  }
};

/** HTTP layer for /api/plan/** and /api/sessions/**. Route files only re-export these. */
export const planController = {
  /** GET → { subscription } (null if no plan was ever picked). */
  get: handle(async () => Response.json({ subscription: await (await service()).current() })),

  /** PUT { plan: "basic" | "pro" } → { subscription }; picks or switches the plan. */
  choose: handle(async (req) => {
    const b = await readJsonObject(req);
    return Response.json({ subscription: await (await service()).choose(b.plan) });
  }),

  /** POST → { subscription }; ends the active plan. */
  cancel: handle(async () => Response.json({ subscription: await (await service()).cancel() })),

  /** PUT { text, diagnosisKey? } → { subscription }; Pro only. 422 diagnosis_unmatched / diagnosis_needs_doctor. */
  setDiagnosis: handle(async (req) => {
    const b = await readJsonObject(req);
    return Response.json({ subscription: await (await service()).setDiagnosis(b.text, b.diagnosisKey) });
  }),

  /** GET → { sessions, slots }; Pro only. */
  sessions: handle(async () => Response.json(await (await service()).sessionsOverview())),

  /** POST { startsAt, note? } → 201 { session }; Pro only. */
  book: handle(async (req) => {
    const b = await readJsonObject(req);
    return Response.json({ session: await (await service()).book(b.startsAt, b.note) }, { status: 201 });
  }),

  /** POST { id } → { session }. */
  cancelSession: handle(async (req) => {
    const b = await readJsonObject(req);
    return Response.json({ session: await (await service()).cancelSession(b.id) });
  }),
};
