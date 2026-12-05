import type { Metadata } from "next";
import { Logo } from "@/components/shell/bits";
import { ChoosePlan } from "./choose-plan";

export const metadata: Metadata = { title: "Alege planul · Lobby" };

/** Third step after sign-up (account → body data → plan). */
export default function Page() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6">
        <Logo />
      </header>
      <main className="mx-auto w-full max-w-[880px] flex-1 px-4 pt-4 pb-16 sm:pt-10">
        <ChoosePlan />
      </main>
    </div>
  );
}
