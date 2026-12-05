import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/shell/bits";
import { DevPlanSwitcher } from "@/components/dev-plan-switcher";
import { Upgrade } from "./upgrade";

export const metadata: Metadata = { title: "Fă upgrade la Pro · Lobby" };

/** Where every locked part of the patient app leads a Basic patient: the Pro plan and extra live sessions. */
export default function Page() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo href="/app" />
        <Link href="/app" className="text-[13.5px] font-semibold text-ink-2 underline decoration-hair underline-offset-4 hover:text-ink">
          Înapoi la aplicație
        </Link>
      </header>
      <main className="mx-auto w-full max-w-[920px] flex-1 px-4 pt-4 pb-16 sm:pt-10">
        <Upgrade />
      </main>
      <DevPlanSwitcher />
    </div>
  );
}
