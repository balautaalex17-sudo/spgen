import type { PlanKind } from "./plans";

// Browser side of /api/auth/* and /api/profile/*. Every call returns { ok, data } or { ok: false, error } and never throws.
export type AccountRole = "user" | "trainer";
export type Account = { id: string; email: string; fullName: string; role: AccountRole; createdAt: string; needsBodyProfile: boolean; plan: PlanKind | null; redirectTo: string };
export type ApiError = { code: string; message: string };
export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export const ROLE_LABEL: Record<AccountRole, string> = { user: "Pacient", trainer: "Kinetoterapeut" };

export async function apiCall<T>(url: string, method: "GET" | "POST" | "PUT", body?: unknown): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: json.error ?? { code: "http_" + res.status, message: "Ceva n-a mers. Încearcă din nou." } };
    return { ok: true, data: json as T };
  } catch {
    return { ok: false, error: { code: "network", message: "Nu am putut ajunge la server. Verifică internetul." } };
  }
}

const call = <T>(path: string, body?: unknown) => apiCall<T>(`/api/auth/${path}`, body === undefined ? "GET" : "POST", body);

export const authApi = {
  register: (b: { email: string; password: string; fullName: string; role: AccountRole; phone: string }) => call<{ email: string }>("register", b),
  confirm: (b: { email: string; pin: string }) => call<{ account: Account }>("confirm", b),
  resend: (email: string) => call<{ ok: true }>("resend", { email }),
  login: (b: { email: string; password: string }) => call<{ account: Account }>("login", b),
  logout: () => call<{ ok: true }>("logout", {}),
  me: () => call<{ account: Account | null }>("me"),
  forgotPassword: (email: string) => call<{ ok: true }>("password/forgot", { email }),
  verifyResetPin: (b: { email: string; pin: string }) => call<{ ok: true }>("password/verify", b),
  resetPassword: (password: string) => call<{ account: Account }>("password/reset", { password }),
};
