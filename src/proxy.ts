import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps the Supabase session fresh: when the access token is near expiry, Supabase rotates it and the
 * new cookies go out with this response. Visitors without a session cookie skip the network call.
 * Not an access check: route handlers verify the user themselves (AuthService.currentAccount).
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || !request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  // Pages and API routes; not build assets, images or files with an extension.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|models/|renders/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|glb|mp4|webm|y4m)$).*)"],
};
