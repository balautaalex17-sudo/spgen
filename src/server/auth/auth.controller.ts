import "server-only";
import { cookies } from "next/headers";
import { BodyProfileRepository } from "@/server/body/body.repository";
import { SubscriptionRepository } from "@/server/plans/plan.repository";
import { errorResponse, unauthorized } from "@/server/http/errors";
import { readJsonObject, str } from "@/server/http/request";
import { ProfileRepository } from "@/server/profiles/profile.repository";
import { createSupabaseServerClient } from "@/server/supabase/server-client";
import { AuthRepository } from "./auth.repository";
import { AuthService } from "./auth.service";

/** Set after a correct reset PIN; only then may /api/auth/password/reset change the password. */
const RESET_COOKIE = "lobby_pw_reset";
const RESET_WINDOW_S = 15 * 60;

/** Wires the layers for one request: the Supabase client is bound to this request's cookies. */
async function service() {
  const db = await createSupabaseServerClient();
  return new AuthService(new AuthRepository(db), new ProfileRepository(db), new BodyProfileRepository(db), new SubscriptionRepository(db));
}

/** Runs a handler and turns thrown errors into JSON error responses. */
const handle = (fn: (request: Request) => Promise<Response>) => async (request: Request) => {
  try {
    return await fn(request);
  } catch (err) {
    return errorResponse(err);
  }
};

/** HTTP layer: reads requests, calls AuthService, shapes responses. Route files only re-export these. */
export const authController = {
  /** POST { email, password, fullName, role: "user" | "trainer" } → 201 { email }; a PIN is emailed. */
  register: handle(async (req) => {
    const b = await readJsonObject(req);
    const result = await (await service()).register({ email: str(b.email), password: str(b.password), fullName: str(b.fullName), role: str(b.role), phone: str(b.phone) });
    return Response.json(result, { status: 201 });
  }),

  /** POST { email, pin } → { account }; confirms the account and signs in. */
  confirm: handle(async (req) => {
    const b = await readJsonObject(req);
    const account = await (await service()).confirmSignup({ email: str(b.email), pin: str(b.pin) });
    return Response.json({ account });
  }),

  /** POST { email } → { ok }; emails a new sign-up PIN. */
  resend: handle(async (req) => {
    const b = await readJsonObject(req);
    await (await service()).resendSignupPin(str(b.email));
    return Response.json({ ok: true });
  }),

  /** POST { email, password } → { account }. 403 email_not_confirmed when the PIN was never entered. */
  login: handle(async (req) => {
    const b = await readJsonObject(req);
    const account = await (await service()).login({ email: str(b.email), password: str(b.password) });
    return Response.json({ account });
  }),

  /** POST → { ok }. */
  logout: handle(async () => {
    await (await service()).logout();
    (await cookies()).delete(RESET_COOKIE);
    return Response.json({ ok: true });
  }),

  /** GET → { account } or { account: null }. */
  me: handle(async () => {
    const account = await (await service()).currentAccount();
    return Response.json({ account });
  }),

  /** POST { email } → { ok }; emails a reset PIN if the account exists (same answer either way). */
  forgotPassword: handle(async (req) => {
    const b = await readJsonObject(req);
    await (await service()).requestPasswordReset(str(b.email));
    return Response.json({ ok: true });
  }),

  /** POST { email, pin } → { ok }; opens a 15-minute window to set a new password. */
  verifyResetPin: handle(async (req) => {
    const b = await readJsonObject(req);
    const userId = await (await service()).verifyPasswordResetPin({ email: str(b.email), pin: str(b.pin) });
    (await cookies()).set(RESET_COOKIE, userId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: RESET_WINDOW_S });
    return Response.json({ ok: true });
  }),

  /** POST { password } → { account }; only after verifyResetPin. */
  resetPassword: handle(async (req) => {
    const b = await readJsonObject(req);
    const store = await cookies();
    const userId = store.get(RESET_COOKIE)?.value;
    if (!userId) throw unauthorized("Confirmă întâi codul primit pe email.");
    const account = await (await service()).resetPassword(userId, str(b.password));
    store.delete(RESET_COOKIE);
    return Response.json({ account });
  }),
};
