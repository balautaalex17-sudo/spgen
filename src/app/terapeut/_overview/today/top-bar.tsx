"use client";

// The patient app's top bar from Alex's picture (2026-12-05): a white bar across the stage with a hairline,
// the yellow logo, plain tabs with the open one in a pale yellow pill, and the account on the right.
// Help sits apart on the right as its own pill, then a divider, then the account (Alex's Help picture,
// docs/reviews/help-copy-2026-12-05/ref.webp). Shared by every tab so the nav never jumps when you switch.
import { ChevronDown, CircleHelp, ClipboardList, LayoutGrid, PersonStanding, ShoppingBag, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppLink, PW, box, type View } from "../frame";
import { SH, T } from "./tokens";

const TABS: { view: View; label: string; icon: typeof LayoutGrid; cx: number }[] = [
  // Prevention is hidden for now. Centres measured from the Help picture (ref px x 1.048).
  { view: "overview", label: "Overview", icon: LayoutGrid, cx: 566 },
  { view: "plan", label: "Plan", icon: ClipboardList, cx: 745 },
  { view: "marketplace", label: "Marketplace", icon: ShoppingBag, cx: 938 },
  { view: "meet", label: "Meet", icon: Video, cx: 1135 },
];
/** Help, apart on the right: a pill that always reads as a button. */
const HELP = { x: 1355, y: 17, w: 128, h: 52 };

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
    <header data-ref="top-bar" style={{ ...box(0, 0, PW, BAR_H), background: T.bar, borderBottom: `1px solid ${T.hair}`, boxShadow: "0 6px 18px -12px rgb(20 24 28 / 0.05)", zIndex: 30 }}>
      <AppLink href="#overview" data-ref="logo" aria-label="Lobby, Overview" className="flex items-center gap-[18px] rounded-full" style={box(58, 17, 190, 52)}>
        <span className="grid size-[52px] place-items-center rounded-full" style={{ background: T.yellow, boxShadow: SH.control }}>
          <PersonStanding className="size-[27px]" strokeWidth={2} color={T.ink} aria-hidden />
        </span>
        <span className="text-[33px] font-semibold tracking-[-0.025em]" style={{ color: T.ink }}>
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
              className="absolute flex h-[48px] -translate-x-1/2 items-center gap-3 rounded-full px-[20px] text-[20px] whitespace-nowrap transition-[background-color,color] duration-200 hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
              style={{ left: t.cx, top: 19, color: T.ink, fontWeight: 500, background: on ? T.navOn : undefined }}
            >
              <Icon className="size-[26px]" strokeWidth={1.8} aria-hidden />
              {t.label}
            </AppLink>
          );
        })}
        <AppLink
          href="#help"
          aria-current={view === "help" ? "page" : undefined}
          data-ref={view === "help" ? "nav-on" : "nav-help"}
          className="absolute flex items-center justify-center gap-2.5 rounded-full text-[20px] whitespace-nowrap transition-[background-color,box-shadow] duration-200 hover:bg-[#fcf9d2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
          style={{ ...box(HELP.x, HELP.y, HELP.w, HELP.h), color: T.ink, fontWeight: 500, background: view === "help" ? T.navOn : T.bar, boxShadow: view === "help" ? undefined : `inset 0 0 0 1px ${T.hair}, ${SH.control}` }}
        >
          <CircleHelp className="size-[25px]" strokeWidth={1.6} aria-hidden />
          Help
        </AppLink>
      </nav>
      <span aria-hidden className="absolute" style={{ ...box(1535, 22, 1, 42), background: T.hair }} />

      <div ref={menu} data-ref="account" style={box(1584, 17, 284, 52)}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Contul tău, ${name}`}
          onClick={() => setOpen((o) => !o)}
          className="flex h-[52px] w-full items-center rounded-full pr-2 text-left transition-colors hover:bg-[#f4f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15191c]"
        >
          <span className="grid size-[52px] shrink-0 place-items-center rounded-full text-[18px] font-bold text-white" style={{ background: T.dark }}>
            {initials}
          </span>
          <span className="ml-[22px] leading-tight">
            <span className="block text-[16px]" style={{ color: T.mute }}>
              Bună ziua,
            </span>
            <span className="block text-[21px] font-bold" style={{ color: T.ink }}>
              {name}
            </span>
          </span>
          <ChevronDown className="ml-auto size-[30px]" strokeWidth={2.1} color={T.ink} aria-hidden />
        </button>
        {open && (
          <div role="menu" className="absolute right-0 mt-2 w-[230px] rounded-[18px] bg-white p-1.5 text-[15px]" style={{ boxShadow: SH.card, border: `1px solid ${T.hair}` }}>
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
