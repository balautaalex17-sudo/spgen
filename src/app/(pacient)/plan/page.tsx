import type { Metadata } from "next";
import { PlanScreen } from "./_components/plan-screen";

export const metadata: Metadata = { title: "Abonamentul și progresul · Lobby" };

export default function Page() {
  return <PlanScreen />;
}
