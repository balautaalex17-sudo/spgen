import "server-only";
import type { AuthRepository } from "@/server/auth/auth.repository";
import { AppError, badRequest, unauthorized } from "@/server/http/errors";
import type { ProfileRepository } from "@/server/profiles/profile.repository";
import { DIAGNOSES } from "@/lib/data/catalog";
import { matchDiagnosis } from "@/lib/data/diagnosis-match";
import { PLAN_KINDS, type LiveSession, type PlanKind, type Subscription } from "@/lib/plans";
import type { LiveSessionRepository, SubscriptionRepository } from "./plan.repository";
import { sessionSlots } from "./slots";

const proOnly = () => new AppError(403, "pro_only", "Ai nevoie de planul Pro pentru asta.");

function planKind(raw: unknown): PlanKind {
  if (typeof raw !== "string" || !(PLAN_KINDS as readonly string[]).includes(raw)) throw badRequest("invalid_plan", "Alege planul Basic sau Pro.");
  return raw as PlanKind;
}

const isActive = (s: Subscription | null): s is Subscription => s?.status === "active";

/** The patient's plan (Basic or Pro), the Pro diagnosis and the live sessions Pro can book. */
export class PlanService {
  constructor(
    private readonly auth: AuthRepository,
    private readonly profiles: ProfileRepository,
    private readonly subs: SubscriptionRepository,
    private readonly sessions: LiveSessionRepository,
  ) {}

  /** The current subscription, active or canceled, or null if none was ever picked. */
  async current(): Promise<Subscription | null> {
    return this.subs.findByUserId(await this.patientId());
  }

  /** Picks a plan, or switches to the other one. Leaving Pro cancels the sessions booked ahead. */
  async choose(rawPlan: unknown): Promise<Subscription> {
    const userId = await this.patientId();
    const plan = planKind(rawPlan);
    const cur = await this.subs.findByUserId(userId);
    if (isActive(cur) && cur.plan === plan) return cur;
    if (isActive(cur) && cur.plan === "pro") await this.sessions.cancelUpcoming(userId, new Date().toISOString());
    return this.subs.upsert(userId, { plan, status: "active", started_at: new Date().toISOString(), canceled_at: null });
  }

  /** Ends the plan. The patient picks a plan again at the next sign-in. */
  async cancel(): Promise<Subscription> {
    const userId = await this.patientId();
    const cur = await this.subs.findByUserId(userId);
    if (!isActive(cur)) throw new AppError(409, "no_active_plan", "Nu ai un plan activ.");
    const now = new Date().toISOString();
    if (cur.plan === "pro") await this.sessions.cancelUpcoming(userId, now);
    return (await this.subs.update(userId, { status: "canceled", canceled_at: now }))!;
  }

  /**
   * Pro: saves the diagnosis the doctor wrote and finds the matching program.
   * `rawKey` (a catalog diagnosis) wins over the text; otherwise the text is matched by keywords.
   */
  async setDiagnosis(rawText: unknown, rawKey: unknown): Promise<Subscription> {
    const userId = await this.patientId();
    const cur = await this.subs.findByUserId(userId);
    if (!isActive(cur) || cur.plan !== "pro") throw proOnly();
    const text = typeof rawText === "string" ? rawText.trim().slice(0, 1000) : "";
    let key = typeof rawKey === "string" && DIAGNOSES.some((d) => d.key === rawKey) ? rawKey : null;
    if (!key) {
      if (!text) throw badRequest("missing_diagnosis", "Scrie diagnosticul primit de la medic.");
      const { match, redFlag } = matchDiagnosis(text);
      if (redFlag) throw new AppError(422, "diagnosis_needs_doctor", "Diagnosticul cere încă îngrijirea medicului. Întreabă-l când poți începe exercițiile acasă.");
      if (!match) throw new AppError(422, "diagnosis_unmatched", "Nu am recunoscut diagnosticul. Alege din listă afecțiunea care i se potrivește.");
      key = match.key;
    }
    return (await this.subs.update(userId, { diagnosis_text: text || null, diagnosis_key: key }))!;
  }

  /** Pro: the patient's upcoming sessions and the hours still free to book. */
  async sessionsOverview(): Promise<{ sessions: LiveSession[]; slots: string[] }> {
    const userId = await this.proPatientId();
    const now = new Date();
    const sessions = await this.sessions.listFrom(userId, now.toISOString());
    const taken = new Set(sessions.filter((s) => s.status !== "canceled").map((s) => new Date(s.startsAt).toISOString()));
    return { sessions, slots: sessionSlots(now).filter((s) => !taken.has(s)) };
  }

  /** Pro: asks for a session at one of the free hours. */
  async book(rawStartsAt: unknown, rawNote: unknown): Promise<LiveSession> {
    const userId = await this.proPatientId();
    const at = typeof rawStartsAt === "string" ? new Date(rawStartsAt) : new Date(NaN);
    if (Number.isNaN(at.getTime()) || !sessionSlots(new Date()).includes(at.toISOString())) throw badRequest("invalid_slot", "Ora aleasă nu mai e disponibilă. Alege alta.");
    const note = typeof rawNote === "string" && rawNote.trim() ? rawNote.trim().slice(0, 500) : null;
    const session = await this.sessions.request(userId, at.toISOString(), note);
    if (!session) throw new AppError(409, "slot_taken", "Ai deja o ședință la ora asta.");
    return session;
  }

  async cancelSession(rawId: unknown): Promise<LiveSession> {
    const userId = await this.proPatientId();
    if (typeof rawId !== "string" || !rawId) throw badRequest("invalid_session", "Ședința nu există.");
    const s = await this.sessions.cancel(userId, rawId);
    if (!s) throw new AppError(404, "session_not_found", "Ședința nu există.");
    return s;
  }

  private async proPatientId(): Promise<string> {
    const userId = await this.patientId();
    const cur = await this.subs.findByUserId(userId);
    if (!isActive(cur) || cur.plan !== "pro") throw proOnly();
    return userId;
  }

  private async patientId(): Promise<string> {
    const user = await this.auth.currentUser();
    if (!user) throw unauthorized();
    const profile = await this.profiles.findById(user.id);
    if (!profile) throw new AppError(500, "profile_missing", "Contul nu are profil. Scrie-ne și rezolvăm.");
    if (profile.role !== "user") throw new AppError(403, "patients_only", "Planurile sunt doar pentru conturile de pacient.");
    return user.id;
  }
}
