import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Off so the app runs on Cloudflare Workers (OpenNext): with Cache Components on, every page
  // hangs in workerd ("not fully supported on Cloudflare yet", opennextjs-cloudflare#1318).
  // partialPrefetching needs Cache Components, so it goes too. See docs/cloudflare.md.
  cacheComponents: false,
  partialPrefetching: false,
  reactCompiler: true,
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
