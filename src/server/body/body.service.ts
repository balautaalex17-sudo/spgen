import "server-only";
import type { AuthRepository } from "@/server/auth/auth.repository";
import { AppError, badRequest, unauthorized } from "@/server/http/errors";
import type { ProfileRepository } from "@/server/profiles/profile.repository";
import type { BodyProfileRepository } from "./body.repository";
import type { User } from "@supabase/supabase-js";
import { diagnosisByKey, diagnosisZone } from "@/lib/data/exercise-plan";
import { isInjuryZone, type InjuryZoneKey } from "@/lib/data/injury-zones";
import { BODY_LIMITS, BODY_SEXES, INTAKE_META, type BodyDetails, type BodyProfile, type BodyProfileInput, type BodySex, type IntakeInput } from "./body.types";

/** Accepts numbers and strings like "72,5"; anything else is NaN. */
function toNumber(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string" && v.trim() !== "") return Number(v.trim().replace(",", "."));
  return NaN;
}

function inRange(v: unknown, limits: { min: number; max: number }, code: string, message: string, decimals: number): number {
  const n = toNumber(v);
  if (!Number.isFinite(n) || n < limits.min || n > limits.max) throw badRequest(code, message);
  const f = 10 ** decimals;
  return Math.round(n * f) / f;
}

function sex(v: unknown): BodySex {
  if (typeof v !== "string" || !(BODY_SEXES as readonly string[]).includes(v)) throw badRequest("invalid_sex", "Alege sexul.");
  return v as BodySex;
}

/** "YYYY-MM-DD" → that date and the age it gives today, inside the age limits. */
function birth(v: unknown, today = new Date()): { birthDate: string; ageYears: number } {
  const m = typeof v === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(v.trim()) : null;
  const d = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null;
  if (!m || !d || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) throw badRequest("invalid_birth_date", "Alege data nașterii.");
  let age = today.getUTCFullYear() - d.getUTCFullYear();
  if (today.getUTCMonth() < d.getUTCMonth() || (today.getUTCMonth() === d.getUTCMonth() && today.getUTCDate() < d.getUTCDate())) age -= 1;
  const a = BODY_LIMITS.ageYears;
  if (age < a.min || age > a.max) throw badRequest("invalid_birth_date", `Vârsta trebuie să fie între ${a.min} și ${a.max} de ani: verifică data nașterii.`);
  return { birthDate: m[0], ageYears: age };
}

function zone(v: unknown): InjuryZoneKey {
  if (!isInjuryZone(v)) throw badRequest("invalid_injury_zone", "Alege zona accidentată.");
  return v;
}

function details(body: BodyProfile, user: User): BodyDetails {
  const meta = user.user_metadata ?? {};
  return {
    ...body,
    birthDate: typeof meta.birth_date === "string" ? meta.birth_date : null,
    injuryZone: isInjuryZone(meta.injury_zone) ? meta.injury_zone : null,
    diagnosisKey: diagnosisByKey(meta[INTAKE_META.diagnosisKey])?.key ?? null,
    intakeAt: typeof meta[INTAKE_META.at] === "string" ? meta[INTAKE_META.at] : null,
  };
}

/** Whether the account finished /ce-te-doare (read by AuthService to pick the next sign-up step). */
export const intakeDone = (user: User) => typeof user.user_metadata?.[INTAKE_META.at] === "string";

function validate(input: BodyProfileInput): Omit<BodyProfile, "updatedAt"> & { birthDate: string; injuryZone: InjuryZoneKey } {
  const { weightKg: w, heightCm: h } = BODY_LIMITS;
  const b = birth(input.birthDate);
  return {
    sex: sex(input.sex),
    ...b,
    injuryZone: zone(input.injuryZone),
    weightKg: inRange(input.weightKg, w, "invalid_weight", `Masa corporală trebuie să fie între ${w.min} și ${w.max} kg.`, 1),
    heightCm: inRange(input.heightCm, h, "invalid_height", `Înălțimea trebuie să fie între ${h.min} și ${h.max} cm.`, 1),
  };
}

/** The patient's body data (sex, age, weight, height), entered after sign-up. Patients only. */
export class BodyProfileService {
  constructor(
    private readonly auth: AuthRepository,
    private readonly profiles: ProfileRepository,
    private readonly bodies: BodyProfileRepository,
  ) {}

  /** The signed-in patient's data, or null if not entered yet. */
  async get(): Promise<BodyDetails | null> {
    const user = await this.patient();
    const body = await this.bodies.findByUserId(user.id);
    return body ? details(body, user) : null;
  }

  /** Saves (creates or replaces) the signed-in patient's data; birth date and injured zone go to user_metadata. */
  async save(input: BodyProfileInput): Promise<BodyDetails> {
    const user = await this.patient();
    const { birthDate, injuryZone, ...row } = validate(input);
    const body = await this.bodies.upsert(user.id, row);
    // A diagnosis from /ce-te-doare belongs to one zone: picking another zone later (on /profil) drops it.
    const dx = diagnosisByKey(user.user_metadata?.[INTAKE_META.diagnosisKey]);
    const dropDx = dx && diagnosisZone(dx) !== injuryZone ? { [INTAKE_META.diagnosisKey]: null, [INTAKE_META.diagnosisText]: null } : {};
    const r = await this.auth.updateMetadata({ birth_date: birthDate, injury_zone: injuryZone, ...dropDx });
    if (r.error) throw new AppError(500, "metadata_failed", "Nu am putut salva zona accidentată. Încearcă din nou.");
    return details(body, r.data.user);
  }

  /** Saves the sign-up step /ce-te-doare: the diagnosis (or none) and that the step is done. A diagnosis moves the
   * injured zone to its own zone, so the Overview and the profile agree. Needs the body data first. */
  async saveIntake(input: IntakeInput): Promise<BodyDetails> {
    const user = await this.patient();
    const body = await this.bodies.findByUserId(user.id);
    if (!body) throw new AppError(409, "body_profile_missing", "Completează întâi datele corporale.");
    const key = typeof input.diagnosisKey === "string" ? input.diagnosisKey : null;
    if ((input.diagnosisKey != null && key === null) || (key !== null && !diagnosisByKey(key))) throw badRequest("invalid_diagnosis", "Alege diagnosticul din listă.");
    const d = diagnosisByKey(key);
    const text = d && typeof input.diagnosisText === "string" ? input.diagnosisText.trim().slice(0, 500) || null : null;
    const r = await this.auth.updateMetadata({
      [INTAKE_META.diagnosisKey]: d?.key ?? null,
      [INTAKE_META.diagnosisText]: text,
      [INTAKE_META.at]: new Date().toISOString(),
      ...(d ? { injury_zone: diagnosisZone(d) } : {}),
    });
    if (r.error) throw new AppError(500, "metadata_failed", "Nu am putut salva răspunsurile. Încearcă din nou.");
    return details(body, r.data.user);
  }

  private async patient(): Promise<User> {
    const user = await this.auth.currentUser();
    if (!user) throw unauthorized();
    const profile = await this.profiles.findById(user.id);
    if (!profile) throw new AppError(500, "profile_missing", "Contul nu are profil. Scrie-ne și rezolvăm.");
    if (profile.role !== "user") throw new AppError(403, "patients_only", "Datele corporale se completează doar în contul de pacient.");
    return user;
  }
}
