// Browser side of /api/meeting/*. Same { ok, data } | { ok: false, error } shape as auth-api.
import type { ApiResult } from "@/lib/auth-api";

export type MeetingRole = "trainer" | "patient";
export type MeetingJoin = { serverUrl: string; token: string; room: string; identity: string; name: string; role: MeetingRole };

export async function requestMeetingToken(room: string): Promise<ApiResult<MeetingJoin>> {
  try {
    const res = await fetch("/api/meeting/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ room }),
      cache: "no-store",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: json.error ?? { code: "http_" + res.status, message: "Ceva n-a mers. Încearcă din nou." } };
    return { ok: true, data: json as MeetingJoin };
  } catch {
    return { ok: false, error: { code: "network", message: "Nu am putut ajunge la server. Verifică internetul." } };
  }
}
