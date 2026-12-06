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
