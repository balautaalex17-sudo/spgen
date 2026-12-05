import "server-only";
import type { AuthRepository } from "@/server/auth/auth.repository";
import { AppError, badRequest, unauthorized } from "@/server/http/errors";
import type { ProfileRepository } from "@/server/profiles/profile.repository";
import type { BodyProfileRepository } from "./body.repository";
import { BODY_LIMITS, BODY_SEXES, type BodyProfile, type BodyProfileInput, type BodySex } from "./body.types";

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

function validate(input: BodyProfileInput): Omit<BodyProfile, "updatedAt"> {
  const { ageYears: a, weightKg: w, heightCm: h } = BODY_LIMITS;
  return {
    sex: sex(input.sex),
    ageYears: inRange(input.ageYears, a, "invalid_age", `Vârsta trebuie să fie între ${a.min} și ${a.max} de ani.`, 0),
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
  async get(): Promise<BodyProfile | null> {
    const userId = await this.patientId();
    return this.bodies.findByUserId(userId);
  }

  /** Saves (creates or replaces) the signed-in patient's data. */
  async save(input: BodyProfileInput): Promise<BodyProfile> {
    const userId = await this.patientId();
    return this.bodies.upsert(userId, validate(input));
  }

  private async patientId(): Promise<string> {
    const user = await this.auth.currentUser();
    if (!user) throw unauthorized();
    const profile = await this.profiles.findById(user.id);
    if (!profile) throw new AppError(500, "profile_missing", "Contul nu are profil. Scrie-ne și rezolvăm.");
    if (profile.role !== "user") throw new AppError(403, "patients_only", "Datele corporale se completează doar în contul de pacient.");
    return user.id;
  }
}
