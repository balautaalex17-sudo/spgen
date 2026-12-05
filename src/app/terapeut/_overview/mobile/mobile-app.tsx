"use client";

// The patient app on a phone (branch mobil-vlad). /app draws the 1920 x 900 desktop stage scaled to the window, which
// on a phone shrinks 15 px text to 3 px; under 768 px wide /app shows this instead: a slim header with the account,
// the tab as a scrolling column, and the five sections as a bottom tab bar. The open tab is still the URL hash
// (useView), so links like #plan and #help work the same on both.
import { CircleHelp, ClipboardList, LayoutGrid, Lock, ShoppingBag, Video } from "lucide-react";
import { useLockedViews } from "@/lib/plan-access";
import { ProLockColumn } from "../today/pro-lock";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppLink, useView, type View } from "../frame";
import { buildOverview } from "../model";
import { MENU, useSignedInName } from "../today/top-bar";
import { SH, T } from "../today/tokens";
import { MHelp } from "./m-help";
import { MMarket } from "./m-market";
import { MMeet } from "./m-meet";
import { MOverview } from "./m-overview";
import { MPlan } from "./m-plan";
import { EDGE, HEAD_H, NAV_H } from "./ui";

const TABS: { view: View; label: string; icon: typeof LayoutGrid }[] = [
  { view: "overview", label: "Overview", icon: LayoutGrid },
  { view: "plan", label: "Plan", icon: ClipboardList },
  { view: "marketplace", label: "Marketplace", icon: ShoppingBag },
  { view: "meet", label: "Meet", icon: Video },
  { view: "help", label: "Help", icon: CircleHelp },
];

export function MobileApp() {
  const view = useView();
  // Basic: Plan, Help and Meet open blurred behind a lock that leads to the upgrade page.
  const locked = useLockedViews();
  const m = useMemo(() => buildOverview("andrei"), []);
  const signedIn = useSignedInName();
  const name = signedIn?.name ?? m.patient.name;
  const initials = signedIn?.initials ?? m.patient.initials;
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  // A new tab starts at the top (the account menu closes itself on the tap outside).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [view]);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div data-lobby="" data-ref="mobile-app" className="min-h-dvh font-sans" style={{ background: T.page, color: T.ink }}>
      {/* ---- Header ---- */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-white/95 backdrop-blur" style={{ height: `calc(${HEAD_H}px + env(safe-area-inset-top))`, paddingTop: "env(safe-area-inset-top)", paddingInline: EDGE, borderColor: T.hair }}>
        <AppLink href="#overview" aria-label="Lobby, Overview" className="flex h-10 items-center gap-2">
          <Image src="/brand/lobby-mark-yellow.svg" alt="" width={42} height={28} aria-hidden style={{ filter: "drop-shadow(0 1px 1.5px rgba(21, 25, 28, 0.5))" }} />
          <span className="text-[20px] font-semibold tracking-[-0.02em]">lobby</span>
        </AppLink>
        <div ref={menu} className="relative">
          <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`Contul tău, ${name}`} onClick={() => setOpen((o) => !o)} className="flex h-10 items-center gap-2 rounded-full pr-1 pl-3">
            <span className="max-w-[140px] truncate text-[14px] font-medium">{name}</span>
            <span className="grid size-[34px] place-items-center rounded-full text-[13px] font-semibold" style={{ background: T.navOn, boxShadow: `inset 0 0 0 1px ${T.yellowEdge}` }} aria-hidden>
              {initials}
            </span>
          </button>
          {open && (
            <div role="menu" className="absolute top-full right-0 mt-2 flex w-56 flex-col rounded-[18px] bg-white p-1.5" style={{ boxShadow: SH.cardHover }}>
              {MENU.map((it) => (
                <Link key={it.href} role="menuitem" href={it.href} className="flex h-11 items-center rounded-[12px] px-3 text-[15px] active:bg-[#f4f4f2]">
                  {it.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* ---- The open tab ---- */}
      <main className="mx-auto w-full max-w-[560px]" style={{ paddingInline: EDGE, paddingBottom: `calc(${NAV_H + 28}px + env(safe-area-inset-bottom))` }}>
        {locked.includes(view) ? (
          <ProLockColumn view={view}>{view === "plan" ? <MPlan m={m} /> : view === "meet" ? <MMeet m={m} /> : <MHelp />}</ProLockColumn>
        ) : view === "plan" ? (
          <MPlan m={m} />
        ) : view === "marketplace" ? (
          <MMarket m={m} />
        ) : view === "meet" ? (
          <MMeet m={m} />
        ) : view === "help" ? (
          <MHelp />
        ) : (
          <MOverview m={m} />
        )}
      </main>

      {/* ---- Bottom tab bar ---- */}
      <nav aria-label="Secțiuni" className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 backdrop-blur" style={{ paddingBottom: "env(safe-area-inset-bottom)", borderColor: T.hair }}>
        <ul className="mx-auto grid max-w-[560px] grid-cols-5" style={{ height: NAV_H }}>
          {TABS.map((t) => {
            const on = t.view === view;
            const Icon = t.icon;
            const lock = locked.includes(t.view);
            return (
              <li key={t.view}>
                <AppLink href={`#${t.view}`} aria-current={on ? "page" : undefined} data-ref={on ? "m-nav-on" : `m-nav-${t.view}`} className="flex h-full flex-col items-center justify-center gap-1">
                  <span className="relative grid h-[30px] w-[56px] place-items-center rounded-full transition-colors duration-200" style={{ background: on ? T.navOn : "transparent", boxShadow: on ? `inset 0 0 0 1px ${T.yellowEdge}` : undefined }}>
                    <Icon className="size-[20px]" strokeWidth={on ? 2 : 1.75} aria-hidden style={lock ? { opacity: 0.45 } : undefined} />
                    {lock && <Lock className="absolute top-0 right-[10px] size-[12px]" strokeWidth={2.25} aria-label="(Pro)" />}
                  </span>
                  <span className={on ? "text-[12px] font-semibold" : "text-[12px]"} style={{ color: on ? T.ink : T.mute }}>
                    {t.label}
                  </span>
                </AppLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
