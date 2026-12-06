import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Off so the app runs on Cloudflare Workers (OpenNext): with Cache Components on, every page
  // hangs in workerd ("not fully supported on Cloudflare yet", opennextjs-cloudflare#1318).
  // partialPrefetching needs Cache Components, so it goes too. See docs/cloudflare.md.
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
  // Demo build (NEXT_PUBLIC_DEMO=1, src/lib/demo.ts): no landing and no account pages, straight to the apps.
  async redirects() {
    if (process.env.NEXT_PUBLIC_DEMO !== "1") return [];
    return ["/", "/autentificare", "/inregistrare", "/parola-uitata", "/date-corporale", "/ce-te-doare", "/alege-plan", "/start", "/profil"].map(
      (source) => ({ source, destination: "/app", permanent: false }),
    );
  },
  // Security headers on every response. No script CSP: the app loads MediaPipe from jsDelivr and Google storage,
  // YouTube embeds and LiveKit, so the CSP only stops framing, plugins and base/form hijacking.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), display-capture=(self), geolocation=(), payment=(), usb=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
