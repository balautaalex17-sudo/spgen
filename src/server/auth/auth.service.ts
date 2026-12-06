import "server-only";
import type { AuthError, User } from "@supabase/supabase-js";
import { isInjuryZone } from "@/lib/data/injury-zones";
import { AppError, badRequest, unauthorized } from "@/server/http/errors";
import type { BodyProfileRepository } from "@/server/body/body.repository";
import { intakeDone } from "@/server/body/body.service";
import type { SubscriptionRepository } from "@/server/plans/plan.repository";
import type { ProfileRepository } from "@/server/profiles/profile.repository";
import type { AuthRepository, AuthResult } from "./auth.repository";
import { ACCOUNT_ROLES, type Account, type AccountRole, type LoginInput, type PinInput, type Profile, type RegisterInput } from "./auth.types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Supabase sends 6 digits by default; the project can be set to up to 10. */
const PIN_RE = /^\d{6,10}$/;

/** Where each kind of account lands after signing in. */
export const HOME_BY_ROLE: Record<AccountRole, string> = { user: "/app", trainer: "/terapeut" };
/** Patients who have not entered sex, birth date, weight, height and the injured zone yet go here first, then to /ce-te-doare.
 * Without an active plan the app runs as Basic; Pro is bought from /upgrade. */
export const BODY_PROFILE_PATH = "/date-corporale";
/** Then the sign-up step that asks for a doctor's diagnosis and the 3 safety questions (Alex, 2026-12-06). */
export const INTAKE_PATH = "/ce-te-doare";

/** Supabase Auth error codes → what the user reads. Unknown codes fall back to a generic message. */
const AUTH_ERRORS: Record<string, { status: number; message: string }> = {
  invalid_credentials: { status: 401, message: "Email sau parolă greșită." },
  email_not_confirmed: { status: 403, message: "Contul nu e confirmat încă. Introdu codul primit pe email." },
  user_already_exists: { status: 409, message: "Există deja un cont cu acest email." },
  email_exists: { status: 409, message: "Există deja un cont cu acest email." },
  otp_expired: { status: 400, message: "Codul e greșit sau a expirat. Cere unul nou." },
  weak_password: { status: 400, message: "Parola e prea scurtă: Supabase cere cel puțin 6 caractere." },
  same_password: { status: 400, message: "Noua parolă trebuie să fie diferită de cea veche." },
  email_address_invalid: { status: 400, message: "Adresa de email nu e validă." },
  over_email_send_rate_limit: { status: 429, message: "Am trimis prea multe emailuri. Așteaptă puțin și încearcă din nou." },
  over_request_rate_limit: { status: 429, message: "Prea multe încercări. Așteaptă puțin și încearcă din nou." },
  signup_disabled: { status: 403, message: "Înregistrările sunt oprite momentan." },
  user_not_found: { status: 404, message: "Nu există un cont cu acest email." },
};

function translate(error: AuthError): AppError {
  const code = error.code ?? "auth_error";
  const known = AUTH_ERRORS[code];
  if (known) return new AppError(known.status, code, known.message);
  if (error.status === 429) return new AppError(429, "rate_limited", AUTH_ERRORS.over_request_rate_limit.message);
  // Supabase reached the SMTP server and it refused (bad credentials, quota): no code, only this message.
  if (/error sending .*email/i.test(error.message)) {
    console.error("[auth] Supabase could not send the email (check SMTP settings and the auth logs)", error.message);
    return new AppError(503, "email_send_failed", "Nu am putut trimite emailul cu codul. Încearcă din nou peste câteva minute.");
  }
  console.error("[auth] unmapped Supabase error", code, error.message);
  return new AppError(error.status && error.status >= 400 && error.status < 500 ? error.status : 500, code, "Ceva n-a mers. Încearcă din nou.");
}

function unwrap<T>(result: AuthResult<T>): T {
  if (result.error) throw translate(result.error);
  return result.data;
}

function email(raw: string): string {
  const e = raw.trim().toLowerCase();
  if (!EMAIL_RE.test(e)) throw badRequest("invalid_email", "Scrie o adresă de email validă.");
  return e;
}

function pin(raw: string): string {
  const p = raw.replace(/\s+/g, "");
  if (!PIN_RE.test(p)) throw badRequest("invalid_pin", "Codul are doar cifre (6, de obicei).");
  return p;
}

/** No strength rules, on purpose: only that a password was given. Supabase itself still requires 6 characters. */
function password(raw: string): string {
  if (raw.length === 0) throw badRequest("missing_password", "Scrie o parolă.");
  return raw;
}

/** A phone number: digits with an optional leading +, spaces, dots and dashes allowed while typing. */
function phone(raw: string): string {
  const p = raw.replace(/[\s.()-]/g, "");
  if (!/^\+?\d{9,15}$/.test(p)) throw badRequest("invalid_phone", "Scrie un număr de telefon valid, de exemplu 0722 123 456.");
  return p;
}

function role(raw: string): AccountRole {
  if (!(ACCOUNT_ROLES as readonly string[]).includes(raw)) throw badRequest("invalid_role", "Alege tipul contului: pacient sau kinetoterapeut.");
  return raw as AccountRole;
}

/** Sign-up with an emailed PIN, sign-in, and password reset with an emailed PIN. */
export class AuthService {
  constructor(
    private readonly auth: AuthRepository,
    private readonly profiles: ProfileRepository,
    private readonly bodies: BodyProfileRepository,
    private readonly subs: SubscriptionRepository,
  ) {}

  /** Creates the account (unconfirmed) and has Supabase email the confirmation PIN. */
  async register(input: RegisterInput): Promise<{ email: string }> {
    const e = email(input.email);
    const r = role(input.role);
    const result = await this.auth.signUp(e, password(input.password), { full_name: input.fullName.trim().slice(0, 120), role: r, phone: phone(input.phone) });
    // Trainer accounts are invite-only: the sign-up trigger refuses emails missing from private.trainer_invites
    // (migration 20261206000000), which Supabase reports as a database error.
    if (result.error && r === "trainer" && /database error saving new user/i.test(result.error.message)) {
      throw new AppError(403, "trainer_not_invited", "Conturile de kinetoterapeut se fac doar pe invitație. Scrie-ne și te adăugăm.");
    }
    const { user } = unwrap(result);
    // With email confirmation on, Supabase answers a sign-up for an already confirmed email with a user that has no identities.
    if (user && user.identities?.length === 0) throw new AppError(409, "email_exists", AUTH_ERRORS.email_exists.message);
    return { email: e };
  }

  /** Confirms the account with the emailed PIN and signs the user in. */
  async confirmSignup(input: PinInput): Promise<Account> {
    const { user } = unwrap(await this.auth.verifyPin(email(input.email), pin(input.pin), "signup"));
    if (!user) throw unauthorized();
    return this.accountFor(user);
  }

  async resendSignupPin(rawEmail: string): Promise<void> {
    unwrap(await this.auth.resendSignupPin(email(rawEmail)));
  }

  async login(input: LoginInput): Promise<Account> {
    const { user } = unwrap(await this.auth.signIn(email(input.email), password(input.password)));
    return this.accountFor(user);
  }

  async logout(): Promise<void> {
    unwrap(await this.auth.signOut());
  }

  /** Emails a reset PIN. Answers the same whether or not the account exists, so emails can't be probed. */
  async requestPasswordReset(rawEmail: string): Promise<void> {
    unwrap(await this.auth.sendRecoveryPin(email(rawEmail)));
  }

  /** Checks the reset PIN. On success the user is signed in and may set a new password. Returns the user id. */
  async verifyPasswordResetPin(input: PinInput): Promise<string> {
    const { user } = unwrap(await this.auth.verifyPin(email(input.email), pin(input.pin), "recovery"));
    if (!user) throw unauthorized();
    return user.id;
  }

  /** Sets a new password for the user signed in by the reset PIN. */
  async resetPassword(userId: string, newPassword: string): Promise<Account> {
    const user = await this.auth.currentUser();
    if (!user || user.id !== userId) throw unauthorized("Sesiunea de resetare a expirat. Cere un cod nou.");
    unwrap(await this.auth.updatePassword(password(newPassword)));
    return this.accountFor(user);
  }

  /** The signed-in account, or null. */
  async currentAccount(): Promise<Account | null> {
    const user = await this.auth.currentUser();
    if (!user) return null;
    const profile = await this.profiles.findById(user.id);
    return profile ? this.toAccount(profile, user) : null;
  }

  private async accountFor(user: User): Promise<Account> {
    const profile = await this.profiles.findById(user.id);
    if (!profile) throw new AppError(500, "profile_missing", "Contul nu are profil. Scrie-ne și rezolvăm.");
    return this.toAccount(profile, user);
  }

  private async toAccount(p: Profile, user: User): Promise<Account> {
    if (p.role !== "user") return { ...p, needsBodyProfile: false, plan: null, redirectTo: HOME_BY_ROLE[p.role] };
    const [body, sub] = await Promise.all([this.bodies.findByUserId(p.id), this.subs.findByUserId(p.id)]);
    const plan = sub?.status === "active" ? sub.plan : null;
    // The body data counts as entered once the injured zone is set too (it lives in user_metadata, see BodyProfileService).
    const needsBodyProfile = !body || !isInjuryZone(user.user_metadata?.injury_zone);
    // Finishing /ce-te-doare is kept in user_metadata too; accounts made before it pass through it once.
    const redirectTo = needsBodyProfile ? BODY_PROFILE_PATH : !intakeDone(user) ? INTAKE_PATH : HOME_BY_ROLE.user;
    return { ...p, needsBodyProfile, plan, redirectTo };
  }
}
