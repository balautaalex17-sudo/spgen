import "server-only";
import type { AuthError, SupabaseClient, User } from "@supabase/supabase-js";
import type { AccountRole } from "./auth.types";

/** Result of a Supabase Auth call: the data, or Supabase's error for the service to translate. */
export type AuthResult<T> = { data: T; error: null } | { data: null; error: AuthError };

const ok = <T>(data: T): AuthResult<T> => ({ data, error: null });
const fail = <T>(error: AuthError): AuthResult<T> => ({ data: null, error });

/** Data access for Supabase Auth. No rules here: only calls and their raw results. */
export class AuthRepository {
  constructor(private readonly db: SupabaseClient) {}

  /** Creates an unconfirmed user and makes Supabase email the confirmation PIN. */
  async signUp(email: string, password: string, meta: { full_name: string; role: AccountRole; phone: string }): Promise<AuthResult<{ user: User | null }>> {
    const { data, error } = await this.db.auth.signUp({ email, password, options: { data: meta } });
    return error ? fail(error) : ok({ user: data.user });
  }

  /** Checks a PIN. 'signup' confirms the account, 'recovery' proves the user for a password reset. Both sign the user in. */
  async verifyPin(email: string, pin: string, type: "signup" | "recovery"): Promise<AuthResult<{ user: User | null }>> {
    const { data, error } = await this.db.auth.verifyOtp({ email, token: pin, type });
    return error ? fail(error) : ok({ user: data.user });
  }

  async resendSignupPin(email: string): Promise<AuthResult<null>> {
    const { error } = await this.db.auth.resend({ email, type: "signup" });
    return error ? fail(error) : ok(null);
  }

  async sendRecoveryPin(email: string): Promise<AuthResult<null>> {
    const { error } = await this.db.auth.resetPasswordForEmail(email);
    return error ? fail(error) : ok(null);
  }

  async signIn(email: string, password: string): Promise<AuthResult<{ user: User }>> {
    const { data, error } = await this.db.auth.signInWithPassword({ email, password });
    return error ? fail(error) : ok({ user: data.user });
  }

  async updatePassword(password: string): Promise<AuthResult<null>> {
    const { error } = await this.db.auth.updateUser({ password });
    return error ? fail(error) : ok(null);
  }

  /** Merges keys into the signed-in user's user_metadata (patient details kept beside the profile row). */
  async updateMetadata(data: Record<string, unknown>): Promise<AuthResult<{ user: User }>> {
    const { data: d, error } = await this.db.auth.updateUser({ data });
    return error ? fail(error) : ok({ user: d.user });
  }

  async signOut(): Promise<AuthResult<null>> {
    const { error } = await this.db.auth.signOut();
    return error ? fail(error) : ok(null);
  }

  /** The signed-in user, checked against Supabase Auth (not just read from the cookie). */
  async currentUser(): Promise<User | null> {
    const { data, error } = await this.db.auth.getUser();
    return error ? null : data.user;
  }
}
