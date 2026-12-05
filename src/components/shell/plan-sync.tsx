"use client";

import { useEffect } from "react";
import { setPatient, usePatient } from "@/lib/store";
import { usePlanState } from "@/lib/use-plan";

/**
 * Keeps this device's program choice in line with the plan: without Pro the program goes by zone
 * (Basic), and a Pro diagnosis saved on the account opens its program here too.
 */
export function PlanSync() {
  const plan = usePlanState();
  const s = usePatient();

  useEffect(() => {
    if (plan.status === "loading") return;
    const sub = plan.status === "ready" ? plan.subscription : null;
    const pro = sub?.status === "active" && sub.plan === "pro";
    if (!pro && s.mode === "recuperare") setPatient({ mode: "preventie", diagnosis: null });
    else if (pro && sub.diagnosisKey && s.diagnosis !== sub.diagnosisKey && s.safety === null) setPatient({ mode: "recuperare", diagnosis: sub.diagnosisKey });
  }, [plan, s.mode, s.diagnosis, s.safety]);

  return null;
}
