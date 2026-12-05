"use client";

// What Basic doesn't include, shown blurred behind a lock (Alex, 2026-12-06: "blurează chestiile cu pro"), the way the
// Overview's camera section is: the Pro tab stays visible but can't be used, and one card leads to /upgrade. Used by
// the desktop stage (overview.tsx, under the top bar) and the phone layout (mobile/mobile-app.tsx).
import { Lock } from "lucide-react";
import Link from "next/link";
import { UPGRADE_PATH } from "@/lib/plan-access";
import { SH, T } from "./tokens";

/** What each locked tab gives, in one line. */
const WHAT: Record<string, { title: string; line: string }> = {
  plan: { title: "Planul săptămânii e inclus în Pro", line: "Vezi zilele tale de exerciții și cum te-ai simțit după fiecare." },
  help: { title: "Help e inclus în Pro", line: "Îi scrii terapeutului și îi trimiți un video cu exercițiul." },
  meet: { title: "Meet e inclus în Pro", line: "Ședințe live cu terapeutul, care te vede și te corectează." },
};

function LockCard({ view, size }: { view: string; size: "stage" | "phone" }) {
  const w = WHAT[view] ?? { title: "Inclus în Pro", line: "Fă upgrade ca să folosești și această parte." };
  const stage = size === "stage";
  return (
    <div
      data-ref="pro-lock"
      role="region"
      aria-label={w.title}
      className="flex flex-col items-center text-center"
      style={{ width: stage ? 560 : "100%", padding: stage ? "40px 44px" : "26px 22px", background: T.card, borderRadius: 28, boxShadow: SH.card }}
    >
      <span className="grid place-items-center rounded-full" style={{ width: stage ? 56 : 48, height: stage ? 56 : 48, background: T.dark, boxShadow: SH.dark }}>
        <Lock className="text-white" style={{ width: stage ? 24 : 20, height: stage ? 24 : 20 }} strokeWidth={2} aria-hidden />
      </span>
      <p className="mt-[14px] font-semibold text-balance" style={{ fontSize: stage ? 24 : 19, lineHeight: 1.25, color: T.ink }}>
        {w.title}
      </p>
      <p className="mt-[6px] text-balance" style={{ fontSize: stage ? 17 : 15, lineHeight: 1.4, color: "#3a3c40" }}>
        {w.line}
      </p>
      <Link
        href={UPGRADE_PATH}
        data-ref="pro-lock-upgrade"
        className="mt-[20px] flex items-center justify-center rounded-full font-semibold transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]"
        style={{ height: stage ? 56 : 50, paddingInline: stage ? 34 : 26, fontSize: stage ? 21 : 17, background: T.yellow, boxShadow: SH.cta, color: T.ink }}
      >
        Fă upgrade pentru a debloca
      </Link>
    </div>
  );
}

/** Desktop stage: the tab drawn blurred and inert, the lock card centred under the top bar (`top` = bar height). */
export function ProLockStage({ view, top, children }: { view: string; top: number; children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden inert className="pointer-events-none absolute inset-0 select-none" style={{ filter: "blur(8px)", opacity: 0.65 }}>
        {children}
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center" style={{ top }}>
        <LockCard view={view} size="stage" />
      </div>
    </>
  );
}

/** Phone column: the tab blurred and inert, the lock card held near the top while the page scrolls. */
export function ProLockColumn({ view, children }: { view: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="sticky z-10 pt-[18px]" style={{ top: "calc(56px + env(safe-area-inset-top))" }}>
        <LockCard view={view} size="phone" />
      </div>
      <div aria-hidden inert className="pointer-events-none -mt-[180px] select-none" style={{ filter: "blur(7px)", opacity: 0.6 }}>
        {children}
      </div>
    </div>
  );
}
