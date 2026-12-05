"use client";
// Which exercise program a screen shows, by plan: Pro with a diagnosis → that diagnosis's 8,
// Basic (or Pro before a diagnosis) → the 6 of the zone picked on this device. Without a plan
// (visitors) the screen keeps its own sample program.
import { DIAGNOSES, PREVENTION_PROGRAM, PROGRAMS, type Program } from "./data/catalog";
import type { PlanKind } from "./plans";
import { usePatient } from "./store";
import { usePlanState } from "./use-plan";

export type PlanProgram = { program: Program; plan: PlanKind | null; diagnosisName: string | null };

export function usePlanProgram(sample: Program): PlanProgram {
  const s = usePatient();
  const state = usePlanState();
  const sub = state.status === "ready" && state.subscription?.status === "active" ? state.subscription : null;
  if (!sub) return { program: sample, plan: null, diagnosisName: null };
  const dx = sub.plan === "pro" ? DIAGNOSES.find((d) => d.key === (sub.diagnosisKey ?? (s.mode === "recuperare" ? s.diagnosis : null))) : undefined;
  if (dx) return { program: PROGRAMS[dx.program], plan: sub.plan, diagnosisName: dx.name };
  return { program: PROGRAMS[PREVENTION_PROGRAM[s.zone]], plan: sub.plan, diagnosisName: null };
}
