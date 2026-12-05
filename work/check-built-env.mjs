// Prints set/MISSING per key name from the OpenNext build's env module. Never prints a value.
// Run from the repo root after `npx opennextjs-cloudflare build`: node work/check-built-env.mjs
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const mod = await import(pathToFileURL(resolve(".open-next/cloudflare/next-env.mjs")).href);
const NAMES = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET"];
const has = (name) => Object.values(mod).some((env) => env && typeof env === "object" && typeof env[name] === "string" && env[name].length > 0);
for (const name of NAMES) console.log(name, has(name) ? "set" : "MISSING");
