"use client";

import { Lock } from "lucide-react";
import Link from "next/link";
import { usePlanState } from "@/lib/use-plan";

/** The full-screen camera check is part of Pro; Basic sees the way back to the animation and to Pro. */
export function ProOnly({ slug, children }: { slug: string; children: React.ReactNode }) {
  const plan = usePlanState();
  if (plan.status === "loading") return <div className="fixed inset-0 z-50 bg-[#12100e]" aria-busy />;
  const sub = plan.status === "ready" ? plan.subscription : null;
  if (sub?.status === "active" && sub.plan === "pro") return <>{children}</>;
  return (
    <div className="mx-auto max-w-md pt-16 text-center" data-testid="camera-doar-pro">
      <Lock className="mx-auto size-6 text-ink-2" aria-hidden />
      <h1 className="mt-3 text-[24px] font-bold tracking-[-0.02em] text-ink">Verificarea cu camera e în Pro</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">Cu Pro, camera îți urmărește mișcarea la fiecare exercițiu și îți spune pe loc ce să corectezi.</p>
      <div className="mt-5 flex justify-center gap-2">
        <Link href={`/exercitiu/${slug}`} className="inline-flex h-11 items-center rounded-full border border-hair bg-white px-4 text-[14px] font-semibold text-ink hover:border-ink/30">
          Înapoi la animație
        </Link>
        <Link href="/alege-plan" className="inline-flex h-11 items-center rounded-full bg-brand px-4 text-[14px] font-bold text-white hover:bg-brand-ink">
          Vezi Pro
        </Link>
      </div>
    </div>
  );
}
