"use client";

import { CalendarDays, LayoutGrid, PlayCircle, Radio, Smartphone, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { REVIEWS, THERAPIST } from "@/lib/data/sample";
import { cn } from "@/lib/utils";
import { AccountMenu } from "./account-menu";
import { Logo } from "./bits";

const NAV = [
  { href: "/terapeut", label: "Azi", icon: LayoutGrid, exact: true },
  { href: "/terapeut/live", label: "Ora live", icon: Radio },
  { href: `/terapeut/analize/${REVIEWS[0].id}`, label: "Analize", icon: PlayCircle, match: "/terapeut/analize", count: REVIEWS.length },
  { href: "/terapeut#pacienti", label: "Pacienți", icon: Users, hash: true },
  { href: "/terapeut#calendar", label: "Calendar", icon: CalendarDays, hash: true },
];

function NavList({ path }: { path: string | null }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {NAV.map((it) => {
        const on = path !== null && !it.hash && (it.exact ? path === it.href : path.startsWith(it.match ?? it.href));
        const Icon = it.icon;
        return (
          <li key={it.label}>
            <Link
              href={it.href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors",
                on ? "bg-sunken font-semibold text-ink" : "text-ink-2 hover:bg-sunken/70 hover:text-ink",
              )}
            >
              <Icon className="size-4 shrink-0" strokeWidth={on ? 2.2 : 1.8} aria-hidden />
              <span className="flex-1">{it.label}</span>
              {it.count !== undefined && <span className="text-[12px] font-semibold text-ink-2 tnum">{it.count}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNav() {
  const path = usePathname();
  return <NavList path={path} />;
}

/** Therapist frame: a floating white sidebar (Azi, Ora live, Analize) beside the work area. */
export function TherapistShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh gap-3 p-3">
      <aside className="sticky top-3 hidden h-[calc(100dvh-24px)] w-[220px] shrink-0 flex-col rounded-3xl border border-hair bg-white p-3 lg:flex">
        <Logo href="/terapeut" className="px-2 pt-1 pb-5" />
        <div className="px-2.5 pb-1.5 text-[11px] font-semibold tracking-[0.06em] text-ink-2 uppercase">Lucru</div>
        <Suspense fallback={<NavList path={null} />}>
          <ActiveNav />
        </Suspense>
        <div className="mt-auto flex flex-col gap-2">
          <Link href="/program" className="flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-ink-2 hover:bg-sunken/70 hover:text-ink">
            <Smartphone className="size-4" strokeWidth={1.8} aria-hidden />
            Aplicația pacientului
          </Link>
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[12px] font-semibold text-ink-2">Contul tău</span>
            <AccountMenu align="start" side="top" />
          </div>
          <div className="flex items-center gap-2.5 rounded-2xl bg-sunken/70 p-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-ink text-[12px] font-bold text-white">{THERAPIST.initials}</span>
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-ink">{THERAPIST.name}</div>
              <div className="truncate text-[12px] text-ink-2">{THERAPIST.role}</div>
            </div>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="mb-3 flex items-center justify-between rounded-2xl border border-hair bg-white px-4 py-2 lg:hidden">
          <Logo href="/terapeut" />
          <div className="flex items-center gap-3 text-[13px] font-semibold text-ink-2">
            <Link href="/terapeut">Azi</Link>
            <Link href="/terapeut/live">Ora live</Link>
            <Link href={`/terapeut/analize/${REVIEWS[0].id}`}>Analize</Link>
            <AccountMenu />
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
