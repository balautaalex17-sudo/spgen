import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { LiveSession, PlanKind, Subscription } from "@/lib/plans";

type SubscriptionRow = {
  plan: PlanKind;
  status: Subscription["status"];
  started_at: string;
  canceled_at: string | null;
  diagnosis_text: string | null;
  diagnosis_key: string | null;
};

type SessionRow = { id: string; starts_at: string; status: LiveSession["status"]; price_ron: number; note: string | null };

const SUB_COLUMNS = "plan, status, started_at, canceled_at, diagnosis_text, diagnosis_key";
const SESSION_COLUMNS = "id, starts_at, status, price_ron, note";

const toSubscription = (r: SubscriptionRow): Subscription => ({
  plan: r.plan,
  status: r.status,
  startedAt: r.started_at,
  canceledAt: r.canceled_at,
  diagnosisText: r.diagnosis_text,
  diagnosisKey: r.diagnosis_key,
});

const toSession = (r: SessionRow): LiveSession => ({ id: r.id, startsAt: r.starts_at, status: r.status, priceRon: r.price_ron, note: r.note });

/** Data access for public.subscriptions. Row level security limits every call to the signed-in user's row. */
export class SubscriptionRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findByUserId(userId: string): Promise<Subscription | null> {
    const { data, error } = await this.db.from("subscriptions").select(SUB_COLUMNS).eq("user_id", userId).maybeSingle<SubscriptionRow>();
    if (error) throw error;
    return data ? toSubscription(data) : null;
  }

  /** Writes the given columns, creating the row if needed. */
  async upsert(userId: string, values: Partial<Omit<SubscriptionRow, "plan">> & { plan: PlanKind }): Promise<Subscription> {
    const { data, error } = await this.db
      .from("subscriptions")
      .upsert({ user_id: userId, ...values }, { onConflict: "user_id" })
      .select(SUB_COLUMNS)
      .single<SubscriptionRow>();
    if (error) throw error;
    return toSubscription(data);
  }

  async update(userId: string, values: Partial<SubscriptionRow>): Promise<Subscription | null> {
    const { data, error } = await this.db.from("subscriptions").update(values).eq("user_id", userId).select(SUB_COLUMNS).maybeSingle<SubscriptionRow>();
    if (error) throw error;
    return data ? toSubscription(data) : null;
  }
}

/** Data access for public.live_sessions. */
export class LiveSessionRepository {
  constructor(private readonly db: SupabaseClient) {}

  /** The user's sessions from `fromIso` on, soonest first. */
  async listFrom(userId: string, fromIso: string): Promise<LiveSession[]> {
    const { data, error } = await this.db.from("live_sessions").select(SESSION_COLUMNS).eq("user_id", userId).gte("starts_at", fromIso).order("starts_at").returns<SessionRow[]>();
    if (error) throw error;
    return (data ?? []).map(toSession);
  }

  /** Returns null when the user already holds that hour (unique index). */
  async request(userId: string, startsAt: string, note: string | null): Promise<LiveSession | null> {
    const { data, error } = await this.db.from("live_sessions").insert({ user_id: userId, starts_at: startsAt, note }).select(SESSION_COLUMNS).single<SessionRow>();
    if (error?.code === "23505") return null;
    if (error) throw error;
    return toSession(data);
  }

  async cancel(userId: string, id: string): Promise<LiveSession | null> {
    const { data, error } = await this.db.from("live_sessions").update({ status: "canceled" }).eq("user_id", userId).eq("id", id).select(SESSION_COLUMNS).maybeSingle<SessionRow>();
    if (error) throw error;
    return data ? toSession(data) : null;
  }

  /** Cancels every upcoming session, e.g. when Pro ends. */
  async cancelUpcoming(userId: string, fromIso: string): Promise<void> {
    const { error } = await this.db.from("live_sessions").update({ status: "canceled" }).eq("user_id", userId).gte("starts_at", fromIso).neq("status", "canceled");
    if (error) throw error;
  }
}
