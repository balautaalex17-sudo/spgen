"use client";

import Link from "next/link";
import { Suspense } from "react";
import { remainingLine, usePatient } from "@/lib/store";
import { Logo } from "./bits";
import { NavPill, NavPillStatic, type NavItem } from "./nav-pill";

export const PATIENT_NAV: NavItem[] = [
  { href: "/program", label: "Program", match: ["/exercitiu", "/start"] },
  { href: "/plan", label: "Plan" },
  { href: "/magazin", label: "Magazin" },
  { href: "/live", label: "Ora live" },
];

function Remaining() {
  const s = usePatient();
  return (
    <Link href="/plan" className="hidden rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-ink-2 hover:bg-sunken hover:text-ink lg:inline-block">
      {remainingLine(s)}
    </Link>
  );
}

function Me() {
  const s = usePatient();
  return (
    <span className="grid size-9 place-items-center rounded-full bg-ink text-[13px] font-bold text-white" title={s.name} aria-label={`Cont: ${s.name}`}>
      {s.name.slice(0, 1)}
    </span>
  );
}

/** Patient app frame: logo, pill navigation, what is left this month. On phones the pill moves to the bottom. */
export function PatientShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 bg-page/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo href="/program" />
          <Suspense fallback={<NavPillStatic items={PATIENT_NAV} className="hidden md:block" />}>
            <NavPill items={PATIENT_NAV} className="hidden md:block" />
          </Suspense>
          <div className="flex items-center gap-2">
            <Remaining />
            <Me />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 sm:px-6 md:pb-14">{children}</main>
      <div className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 md:hidden">
        <Suspense fallback={<NavPillStatic items={PATIENT_NAV} />}>
          <NavPill items={PATIENT_NAV} className="shadow-[0_12px_30px_-12px_rgba(26,24,20,0.35)] rounded-full" />
        </Suspense>
      </div>
    </div>
  );
}
