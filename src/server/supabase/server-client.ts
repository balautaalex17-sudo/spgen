import "server-only";
import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (see .env.example).");
  return { url, key };
}

/**
 * A Supabase client bound to this request's cookies. Use it in Route Handlers and Server Functions,
 * where it can also write the refreshed session cookies.
 */
export async function createSupabaseServerClient(): Promise<SupabaseClient> {
  // cookies() first: it marks GET handlers as dynamic, so the build never runs them without a request.
  const store = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Called from a Server Component, which cannot write cookies; the proxy refreshes them instead.
        }
      },
    },
  });
}
