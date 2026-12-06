// Demo build (NEXT_PUBLIC_DEMO=1, baked in at build time): the two apps only, no landing, sign-in or sign-up.
// `/` and the account pages redirect to /app (next.config.ts), the plan reads as Pro (use-plan.ts) and a switch
// between the patient app (/app) and the kineto app (/terapeut) sits in the top bar (components/demo-switch.tsx).
export const DEMO = process.env.NEXT_PUBLIC_DEMO === "1";
