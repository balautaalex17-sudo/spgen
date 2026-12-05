"use client";

// The patient app's top bar from Alex's picture (2026-12-05): a white bar across the stage with a hairline,
// the yellow logo, six plain tabs with the open one in a pale yellow pill, and the account on the right.
// Shared by all six tabs so the nav never jumps when you switch.
import { ChevronDown, CircleHelp, ClipboardList, LayoutGrid, PersonStanding, ShieldCheck, ShoppingBag, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppLink, PW, box, type View } from "../frame";
import { SH, T } from "./tokens";

const TABS: { view: View; label: string; icon: typeof LayoutGrid; cx: number }[] = [
  { view: "overview", label: "Overview", icon: LayoutGrid, cx: 512 },
  { view: "plan", label: "Plan", icon: ClipboardList, cx: 693 },
  { view: "marketplace", label: "Marketplace", icon: ShoppingBag, cx: 870 },
  { view: "prevention", label: "Prevention", icon: ShieldCheck, cx: 1071 },
  { view: "help", label: "Help", icon: CircleHelp, cx: 1243 },
  { view: "meet", label: "Meet", icon: Video, cx: 1396 },
];

export const BAR_H = 87;

export function TopBar({ view, initials, name }: { view: View; initials: string; name: string }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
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
    <header data-ref="top-bar" style={{ ...box(0, 0, PW, BAR_H), background: T.bar, borderBottom: `1px solid ${T.hair}`, boxShadow: "0 6px 18px -12px rgb(20 24 28 / 0.10)", zIndex: 30 }}>
      <AppLink href="#overview" data-ref="logo" aria-label="Lobby, Overview" className="flex items-center gap-[18px] rounded-full" style={box(60, 21, 170, 44)}>
        <span className="grid size-[44px] place-items-center rounded-full" style={{ background: T.yellow, boxShadow: SH.control }}>
          <PersonStanding className="size-[24px]" strokeWidth={1.9} color={T.ink} aria-hidden />
        </span>
        <span className="text-[27px] font-semibold tracking-[-0.02em]" style={{ color: T.ink }}>
          lobby
        </span>
      </AppLink>

      <nav aria-label="Secțiuni" data-ref="nav">
        {TABS.map((t) => {
          const on = t.view === view;
          const Icon = t.icon;
          return (
            <AppLink
              key={t.view}
              href={`#${t.view}`}
              aria-current={on ? "page" : undefined}
              data-ref={on ? "nav-on" : `nav-${t.view}`}
              className="absolute flex h-[48px] -translate-x-1/2 items-center gap-2.5 rounded-full px-[20px] text-[18px] whitespace-nowrap transition-[background-color,color] duration-200 hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
              style={{ left: t.cx, top: 19, color: on ? T.ink : "#4a4f53", fontWeight: on ? 500 : 400, background: on ? T.navOn : undefined }}
            >
              <Icon className="size-[23px]" strokeWidth={1.6} aria-hidden />
              {t.label}
            </AppLink>
          );
        })}
      </nav>

      <div ref={menu} data-ref="account" style={box(1632, 17, 236, 52)}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Contul tău, ${name}`}
          onClick={() => setOpen((o) => !o)}
          className="flex h-[52px] w-full items-center rounded-full pr-2 text-left transition-colors hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
        >
          <span className="grid size-[52px] shrink-0 place-items-center rounded-full text-[18px] font-bold text-white" style={{ background: T.dark, boxShadow: SH.dark }}>
            {initials}
          </span>
          <span className="ml-[19px] leading-tight">
            <span className="block text-[15px]" style={{ color: T.mute }}>
              Bună ziua,
            </span>
            <span className="block text-[20px] font-semibold" style={{ color: T.ink }}>
              {name}
            </span>
          </span>
          <ChevronDown className="ml-auto size-[24px]" strokeWidth={2.1} color={T.ink} aria-hidden />
        </button>
        {open && (
          <div role="menu" className="absolute right-0 mt-2 w-[230px] rounded-[18px] bg-white p-1.5 text-[15px]" style={{ boxShadow: SH.card, border: `1px solid ${T.hair}` }}>
            <Link role="menuitem" href="/profil" className="block rounded-[12px] px-3.5 py-2.5 hover:bg-[#f4f4f2]">
              Profilul și planul
            </Link>
            <Link role="menuitem" href="/date-corporale" className="block rounded-[12px] px-3.5 py-2.5 hover:bg-[#f4f4f2]">
              Datele tale corporale
            </Link>
            <Link role="menuitem" href="/autentificare" className="block rounded-[12px] px-3.5 py-2.5 hover:bg-[#f4f4f2]">
              Schimbă contul
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
