"use client";

// Demo build only (src/lib/demo.ts): switches between the two accounts' apps without signing in, and on the patient
// side between the Basic (free) and Pro plan. "bar" sits in the shared top bar (desktop stage); "float" is for phones,
// where the stage's own bar is too small to tap and /app has no top bar.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEMO } from "@/lib/demo";
import { setDemoTier, usePlanState, type DemoTier } from "@/lib/use-plan";
import { cn } from "@/lib/utils";

const ACCOUNTS = [
  { href: "/app", label: "Pacient", kineto: false },
  { href: "/terapeut", label: "Kinetoterapeut", kineto: true },
];
const PLANS: { tier: DemoTier; label: string }[] = [
  { tier: "basic", label: "Basic" },
  { tier: "pro", label: "Pro" },
];

export function DemoSwitch({ variant = "bar" }: { variant?: "bar" | "float" }) {
  const path = usePathname() ?? "/app";
  const plan = usePlanState();
  if (!DEMO) return null;
  const float = variant === "float";
  const kineto = path.startsWith("/terapeut");
  const tier: DemoTier = plan.status === "ready" && plan.subscription ? "pro" : "basic";

  const group = cn("flex shrink-0 items-center gap-1 rounded-full p-1", float ? "" : "border border-[color:var(--lb-hair)] bg-white");
  const item = (on: boolean) =>
    cn(
      "flex items-center rounded-full font-semibold whitespace-nowrap transition-colors",
      float ? "h-8 px-3.5 text-[13px]" : "lb-control lb-body h-9 px-4",
      float ? (on ? "bg-[#fcf23b] text-[#15191c]" : "text-white/80 hover:text-white") : on ? "lb-fill-open lb-ink" : "lb-fill-ghost lb-mute",
    );

  return (
    <div
      data-testid={`demo-switch-${variant}`}
      className={cn(
        "flex shrink-0 items-center",
        float
          ? "fixed left-1/2 z-[100] -translate-x-1/2 gap-1 rounded-full bg-[#15191c]/90 shadow-lg backdrop-blur md:hidden bottom-[calc(80px+env(safe-area-inset-bottom))]"
          : "gap-2",
      )}
    >
      <nav aria-label="Contul afișat" className={group}>
        {ACCOUNTS.map((a) => {
          const on = a.kineto === kineto;
          return (
            <Link key={a.href} href={a.href} aria-current={on ? "page" : undefined} className={item(on)}>
              {a.label}
            </Link>
          );
        })}
      </nav>
      {!kineto && (
        <>
          {float && <span aria-hidden className="h-5 w-px bg-white/25" />}
          <div role="group" aria-label="Planul afișat" data-testid="demo-plan" className={group}>
            {PLANS.map((p) => (
              <button key={p.tier} type="button" aria-pressed={tier === p.tier} onClick={() => setDemoTier(p.tier)} className={item(tier === p.tier)}>
                {p.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
