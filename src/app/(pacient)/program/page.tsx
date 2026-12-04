import type { Metadata } from "next";
import { ProgramScreen } from "./_components/program-screen";

export const metadata: Metadata = { title: "Programul tău · Lobby" };

export default function Page() {
  return <ProgramScreen />;
}
