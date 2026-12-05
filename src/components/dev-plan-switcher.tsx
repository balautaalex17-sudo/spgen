"use client";

// Development only (next dev): a small pill in the corner that forces Basic or Pro, the injured zone and the
// diagnosis from /ce-te-doare, because local checkouts have no Supabase keys and can't sign in. Production builds
// render nothing.
import { DIAGNOSES } from "@/lib/data/catalog";
import { INJURY_ZONES } from "@/lib/data/injury-zones";
import { setDevOverride, useDevOverride } from "@/lib/plan-access";

export function DevPlanSwitcher() {
  const plan = useDevOverride("plan");
  const zone = useDevOverride("zone");
  const dx = useDevOverride("dx");
  if (process.env.NODE_ENV !== "development") return null;
  const sel = "h-7 rounded-full border border-white/25 bg-white/10 px-2 text-[12px] text-white outline-none";
  return (
    <div data-testid="dev-plan-switcher" className="fixed bottom-3 left-3 z-[100] flex items-center gap-1.5 rounded-full bg-[#15191c]/90 py-1 pr-1.5 pl-3 text-[12px] text-white shadow-lg backdrop-blur max-md:bottom-[calc(72px+env(safe-area-inset-bottom))]">
      <span className="font-semibold opacity-70">dev</span>
      <select aria-label="dev: planul" value={plan ?? ""} onChange={(e) => setDevOverride("plan", e.target.value || null)} className={sel} data-testid="dev-plan">
        <option value="">plan din cont</option>
        <option value="basic">Basic</option>
        <option value="pro">Pro</option>
      </select>
      <select aria-label="dev: zona" value={zone ?? ""} onChange={(e) => setDevOverride("zone", e.target.value || null)} className={sel} data-testid="dev-zone">
        <option value="">zona din cont</option>
        {INJURY_ZONES.map((z) => (
          <option key={z.key} value={z.key}>
            {z.name}
          </option>
        ))}
      </select>
      <select aria-label="dev: diagnosticul" value={dx ?? ""} onChange={(e) => setDevOverride("dx", e.target.value || null)} className={sel} data-testid="dev-dx">
        <option value="">diagnostic din cont</option>
        <option value="none">fără diagnostic</option>
        {DIAGNOSES.map((d) => (
          <option key={d.key} value={d.key}>
            {d.name}
          </option>
        ))}
      </select>
    </div>
  );
}
