import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AccountRole, Profile } from "@/server/auth/auth.types";

type ProfileRow = { id: string; email: string; full_name: string; role: AccountRole; created_at: string };

const toProfile = (r: ProfileRow): Profile => ({ id: r.id, email: r.email, fullName: r.full_name, role: r.role, createdAt: r.created_at });

/** Data access for public.profiles. Row level security lets a user read only their own row. */
export class ProfileRepository {
  constructor(private readonly db: SupabaseClient) {}

  async findById(id: string): Promise<Profile | null> {
    const { data, error } = await this.db.from("profiles").select("id, email, full_name, role, created_at").eq("id", id).maybeSingle<ProfileRow>();
    if (error) throw error;
    return data ? toProfile(data) : null;
  }
}
