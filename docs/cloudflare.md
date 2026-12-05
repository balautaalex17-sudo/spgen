# Deploying to Cloudflare Workers (OpenNext)

The whole Next.js app runs as one Cloudflare Worker, built by `@opennextjs/cloudflare`. Live: **https://lobby-recuperare.savapass-alex.workers.dev** (Worker `lobby-recuperare`, Cloudflare account balautaalex17; renamed from `spgen` on 2026-12-05, whose old Worker at spgen.savapass-alex.workers.dev still serves an older build). A fixed HTTPS link, with no laptop or tunnel running. Supabase and LiveKit Cloud stay where they are.

## Files

| File | What |
| --- | --- |
| `wrangler.jsonc` | Worker `spgen`, `nodejs_compat` (required by OpenNext), static assets, self-reference binding |
| `open-next.config.ts` | No incremental cache: pages render per request (the app has no ISR / revalidation / `use cache`) |
| `next.config.ts` | `cacheComponents: false`, `partialPrefetching: false` (see below) |
| `public/_headers` | Long cache for `/_next/static/*` |
| `package.json` | `npm run preview` (local Worker), `npm run deploy` (build + publish), `npm run cf-typegen` |

## Why Cache Components is off

With `cacheComponents: true`, every page hangs in the Workers runtime (request canceled, then "promise was created by a request that has since ended"); OpenNext 1.20.20 prints "Cache Components are not fully supported on Cloudflare yet" (opennextjs-cloudflare PR 1318). Tried and ruled out: an older compatibility date, the static-assets cache, no cache. With it off, every page and API route worked in local workerd (checked 2026-12-05). When OpenNext supports it, it can be turned back on.

Also: `proxy.ts` on Workers is marked experimental by OpenNext. It worked in testing (sign-in cookies refresh).

## First deploy (once)

Workers Paid ($5) is not strictly needed: the Worker is ~2.5 MB gzipped (free limit 3 MB, paid 10 MB), but Paid leaves room to grow and has higher CPU limits.

1. `.env.local` must have the real values: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
2. Sign in to Cloudflare (opens the browser):
   ```bash
   npx wrangler login
   ```
3. Build and deploy:
   ```bash
   npm run deploy
   ```
   It prints the URL. Open `<url>/meeting/rehab-test-01`.
4. Supabase: nothing to change. Sign-in uses PINs typed into the app, not email links, so no redirect URL is needed.

Later deploys: `npm run deploy` again (from an up-to-date `main`).

## Environment variables and secrets

- `NEXT_PUBLIC_*` values are baked into the build from `.env.local` (normal Next.js).
- OpenNext also copies the other `.env.local` values into the Worker (`.open-next/cloudflare/next-env.mjs`), so `LIVEKIT_API_SECRET` travels inside the deployed code. It is never sent to browsers; it is readable by anyone with access to the Cloudflare account. Fine for the hackathon.
- Optional, stricter: set it as a Worker secret instead (`npx wrangler secret put LIVEKIT_API_SECRET`) and deploy from a machine whose `.env.local` lacks it. Not tested here.
- Whoever deploys needs the same values as the rest of the team; share them privately.

## Check it locally first

```bash
npm run preview
```

Builds the Worker and serves it in workerd on http://localhost:8787. It writes `.next`, so stop any `npm run start` you are using for a tunnel first, or build in another copy of the repo. Sign-in on `localhost` works; to try a call from other devices, use the deployed URL.

## Not verified

- Calls between devices through the deployed URL (deploy, pages, sign-in and token issue were checked live on 2026-12-05).
- Every interaction of every screen on Workers: all routes returned 200 and `/app`, `/meeting/rehab-test-01` rendered and hydrated without console errors.
