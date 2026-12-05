import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BodyProfile, BodySex } from "./body.types";

type BodyRow = { sex: BodySex; age_years: number; weight_kg: number | string; height_cm: number | string; updated_at: string };

const COLUMNS = "sex, age_years, weight_kg, height_cm, updated_at";

// numeric columns may come back as strings.
const toBody = (r: BodyRow): BodyProfile => ({ sex: r.sex, ageYears: r.age_years, weightKg: Number(r.weight_kg), heightCm: Number(r.height_cm), updatedAt: r.updated_at });

/** Data access for public.body_profiles. Row level security limits every call to the signed-in user's row. */
export class BodyProfileRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findByUserId(userId: string): Promise<BodyProfile | null> {
    const { data, error } = await this.db.from("body_profiles").select(COLUMNS).eq("user_id", userId).maybeSingle<BodyRow>();
    if (error) throw error;
    return data ? toBody(data) : null;
  }

  async upsert(userId: string, b: Omit<BodyProfile, "updatedAt">): Promise<BodyProfile> {
    const { data, error } = await this.db
      .from("body_profiles")
      .upsert({ user_id: userId, sex: b.sex, age_years: b.ageYears, weight_kg: b.weightKg, height_cm: b.heightCm }, { onConflict: "user_id" })
      .select(COLUMNS)
      .single<BodyRow>();
    if (error) throw error;
    return toBody(data);
  }
}
