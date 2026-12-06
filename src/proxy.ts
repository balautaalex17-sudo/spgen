import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Runs before every page and API route (Next 16 "proxy", formerly middleware). In order:
 * 1. Cross-site writes to /api are refused (CSRF): a browser marks them `Sec-Fetch-Site: cross-site`.
 * 2. /dev/* tools exist only under `next dev`.
 * 3. The Supabase session is refreshed (rotated cookies go out with the response).
 * 4. Access: /api routes need a session (except /api/auth/*); account pages need a session, and the role
 *    (read from public.profiles under row level security, never from user_metadata) picks the app.
 *
 * This is a first gate only. The database enforces row level security on every table and each route
 * handler checks the account again (AuthService.currentAccount), so a request that slips past the proxy
 * still sees only its own rows.
 *
 * Skipped: the demo build (NEXT_PUBLIC_DEMO=1, no accounts), a build without Supabase keys (sample apps
 * only), and page locks under `next dev`, where the check scripts and the dev plan pill open the apps signed out.
 */

const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
const DEV = process.env.NODE_ENV === "development";

/** API routes anyone may call: sign-up, sign-in and password reset. */
const PUBLIC_API = /^\/api\/auth(\/|$)/;
/** Pages for patient accounts only. */
const PATIENT_PAGES = /^\/(app|date-corporale|ce-te-doare|profil|programari|start|alege-plan|upgrade|live|camera)(\/|$)/;
/** Pages for trainer (kineto) accounts only. */
const TRAINER_PAGES = /^\/terapeut(\/|$)/;
/** Pages for any signed-in account. */
const ACCOUNT_PAGES = /^\/(exercitiu|meeting)(\/|$)/;

const SIGN_IN = "/autentificare";
const HOME = { user: "/app", trainer: "/terapeut" } as const;

const apiError = (status: number, code: string, message: string) => NextResponse.json({ error: { code, message } }, { status });

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isApi = pathname.startsWith("/api/");

  if (isApi && request.method !== "GET" && request.method !== "HEAD" && request.headers.get("sec-fetch-site") === "cross-site") {
    return apiError(403, "cross_site", "Cererea vine de pe alt site.");
  }
  if (!DEV && pathname.startsWith("/dev/")) return new NextResponse(null, { status: 404 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (DEMO || !url || !key) return NextResponse.next();

  const needsApiSession = isApi && !PUBLIC_API.test(pathname);
  const lockPage = !isApi && !DEV && (PATIENT_PAGES.test(pathname) || TRAINER_PAGES.test(pathname) || ACCOUNT_PAGES.test(pathname));
  const hasSessionCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));

  // Signed out (no Supabase cookie): no network call needed to decide.
  if (!hasSessionCookie) {
    if (needsApiSession) return apiError(401, "unauthorized", "Trebuie să fii autentificat.");
    if (lockPage) return NextResponse.redirect(new URL(SIGN_IN, request.url));
    return NextResponse.next();
  }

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
  // Verifies the JWT (signature and expiry) and refreshes the session when it is near expiry.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  /** A redirect that keeps the refreshed session cookies. */
  const redirect = (to: string) => {
    const r = NextResponse.redirect(new URL(to, request.url));
    for (const c of response.cookies.getAll()) r.cookies.set(c);
    return r;
  };

  if (!userId) {
    if (needsApiSession) return apiError(401, "unauthorized", "Trebuie să fii autentificat.");
    if (lockPage) return redirect(SIGN_IN);
    return response;
  }
  if (!lockPage || ACCOUNT_PAGES.test(pathname)) return response;

  // Role from the profiles table (row level security lets an account read only its own row).
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
  const role = profile?.role === "trainer" ? "trainer" : profile?.role === "user" ? "user" : null;
  if (!role) return redirect(SIGN_IN);
  if (role === "trainer" && PATIENT_PAGES.test(pathname)) return redirect(HOME.trainer);
  if (role === "user" && TRAINER_PAGES.test(pathname)) return redirect(HOME.user);
  return response;
}

export const config = {
  // Pages and API routes; not build assets, images or files with an extension.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|models/|renders/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|glb|mp4|webm|y4m)$).*)"],
};
