import type { Metadata } from "next";
import { StartScreen } from "./_components/start-screen";

export const metadata: Metadata = { title: "Ce te doare? · Lobby" };

export default function Page() {
  return <StartScreen />;
}
