"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { PlanPicker } from "@/components/plans/plan-picker";
import { setPatient } from "@/lib/store";
import { usePlanState } from "@/lib/use-plan";

export function ChoosePlan() {
  const router = useRouter();
  const plan = usePlanState();

  useEffect(() => {
    if (plan.status !== "none") return;
    router.replace(plan.reason === "not-patient" ? "/terapeut" : "/autentificare");
  }, [plan, router]);

  if (plan.status !== "ready") return <p className="py-16 text-center text-[14px] text-ink-2">Un moment…</p>;
  const current = plan.subscription?.status === "active" ? plan.subscription.plan : null;

  return (
    <>
      <div className="mb-6 text-center sm:mb-8">
        <h1 className="text-[28px] font-extrabold tracking-[-0.03em] text-ink sm:text-[32px]">{current ? "Schimbă planul" : "Cu ce plan mergi mai departe?"}</h1>
        <p className="mx-auto mt-2 max-w-[56ch] text-[14.5px] leading-relaxed text-ink-2">
          Basic îți dă exercițiile pentru zona care te deranjează. Pro adaugă verificarea cu camera, programul după diagnosticul medicului și ședințe live cu un fizioterapeut.
        </p>
      </div>
      <PlanPicker
        current={current}
        onChosen={(kind) => {
          // Basic picks its zone in /app's Prevention tab; Pro first types the doctor's diagnosis on /start.
          setPatient({ mode: kind === "pro" ? "recuperare" : "preventie", safety: null });
          router.replace(current ? "/profil" : kind === "pro" ? "/start" : "/app#prevention");
          router.refresh();
        }}
      />
    </>
  );
}
