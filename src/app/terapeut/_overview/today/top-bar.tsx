"use client";

// The patient app's top bar on the Lobby system (DESIGN.md "Top bar", 2026-12-05): 68 tall, white with a hairline,
// the yellow logo, four tabs that hug their labels (20 px padding, 8 px apart) with one pale yellow pill that slides
// and resizes to the open tab,
// Help apart on the right as an outlined pill, a hairline, then the account. Shared by every patient tab.
import { CircleHelp, ClipboardList, LayoutGrid, Lock, ShoppingBag, Video } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DemoSwitch } from "@/components/demo-switch";
import { Avatar } from "@/components/lobby";
import { DEMO } from "@/lib/demo";
import { authApi } from "@/lib/auth-api";
import { cn } from "@/lib/utils";
import { AppLink, PW, box } from "../frame";

/** A tab in the bar: its hash view, label and lucide icon. The kineto app passes its own (src/app/terapeut/_kineto). */
export type BarTab = { view: string; label: string; icon: typeof LayoutGrid };

const TABS: BarTab[] = [
  // Prevention is hidden for now.
  { view: "overview", label: "Overview", icon: LayoutGrid },
  { view: "plan", label: "Plan", icon: ClipboardList },
  { view: "marketplace", label: "Marketplace", icon: ShoppingBag },
  { view: "meet", label: "Meet", icon: Video },
];

const HELP: BarTab = { view: "help", label: "Help", icon: CircleHelp };
export const MENU = [
  { href: "/date-corporale", label: "Datele tale corporale" },
  { href: "/profil#plan", label: "Gestionează planul" },
  { href: "/autentificare", label: "Schimbă contul" },
];

export const BAR_H = 68;

/** "Ana Maria Pop" → "AP"; one word → its first letter. */
function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const pick = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return pick.map((w) => w[0]).join("").toUpperCase();
}

/** The signed-in account's name and initials; null while loading or signed out (the bar then keeps its sample name). */
export function useSignedInName() {
  const [who, setWho] = useState<{ name: string; initials: string } | null>(null);
  useEffect(() => {
    let live = true;
    authApi.me().then((r) => {
      if (!live || !r.ok) return;
      const a = r.data.account;
      if (!a) return;
      const name = a.fullName?.trim() || a.email.split("@")[0];
      setWho({ name, initials: initialsOf(name) });
    });
    return () => {
      live = false;
    };
  }, []);
  return who;
}

/** The defaults are the patient app's; the kineto app passes its tabs, Chat in Help's place, its menu and home tab. */
export function TopBar({
  view,
  initials: sampleInitials,
  name: sampleName,
  tabs = TABS,
  help = HELP,
  menuItems = MENU,
  home = "#overview",
  locked = [],
}: {
  view: string;
  initials: string;
  name: string;
  tabs?: BarTab[];
  help?: BarTab;
  menuItems?: { href: string; label: string }[];
  home?: string;
  /** Views the plan doesn't include: their tabs show a lock and open blurred (overview.tsx, today/pro-lock.tsx). */
  locked?: readonly string[];
}) {
  // The real account when signed in; the sample person (passed in) when not.
  const signedIn = useSignedInName();
  const name = signedIn?.name ?? sampleName;
  const initials = signedIn?.initials ?? sampleInitials;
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

  const at = tabs.findIndex((t) => t.view === view);
  const helpOn = view === help.view;
  const HelpIcon = help.icon;

  // Tabs hug their labels (same padding, same gap), so the pill takes the open tab's own box:
  // measured in the unscaled stage (offsetLeft/Width ignore the stage's CSS scale), re-measured when the font swaps in.
  const list = useRef<HTMLUListElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const ul = list.current;
    if (!ul) return;
    const place = () => {
      const li = ul.children[Math.max(at, 0)] as HTMLElement | undefined;
      if (li) setPill((p) => (p && p.x === li.offsetLeft && p.w === li.offsetWidth ? p : { x: li.offsetLeft, w: li.offsetWidth }));
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [at]);

  return (
    <header data-ref="top-bar" className="lb-ink flex items-center gap-6 border-b border-[color:var(--lb-hair)] bg-white px-8" style={{ ...box(0, 0, PW, BAR_H), zIndex: 30 }}>
      <AppLink href={home} data-ref="logo" aria-label={`Lobby, ${tabs.find((t) => `#${t.view}` === home)?.label ?? "Overview"}`}className="lb-control flex h-10 shrink-0 items-center gap-3 rounded-full">
        {/* Alex's runner (public/brand, traced from his picture 2026-12-05), straight on the white bar ("on white"),
            in the palette's yellow (--lb-yellow-edge #EADC1F, Alex: "still yellow ... match the colour palette"),
            without the floor line under the feet. */}
        <Image src="/brand/lobby-mark-yellow.svg" alt="" width={60} height={40} aria-hidden style={{ filter: "drop-shadow(0 1px 1.5px rgba(21, 25, 28, 0.5))" }} />

        <span className="lb-heading">lobby</span>
      </AppLink>

      <nav aria-label="Secțiuni" data-ref="nav-pill" className="flex min-w-0 flex-1 items-center">
        <div className="relative mx-auto">
        {pill && (
          <span
            aria-hidden
            data-ref="tab-pill"
            className="lb-fill-open lb-slide pointer-events-none absolute top-0 left-0 h-10 rounded-full"
            style={{ width: pill.w, transform: `translateX(${pill.x}px)`, transitionProperty: "transform, width, opacity", opacity: at < 0 ? 0 : 1 }}
          />
        )}
        <ul ref={list} className="relative flex items-center gap-2">
          {tabs.map((t, i) => {
            const on = i === at;
            const Icon = t.icon;
            return (
              <li key={t.view} className="relative">
                <AppLink
                  href={`#${t.view}`}
                  title={locked.includes(t.view) ? "Inclus în Pro" : undefined}
                  aria-current={on ? "page" : undefined}
                  data-ref={on ? "nav-on" : `nav-${t.view}`}
                  className={cn("lb-control lb-body flex h-10 items-center justify-center gap-2 rounded-full px-5 font-medium whitespace-nowrap", on ? "lb-ink" : "lb-fill-ghost")}
                >
                  <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                  {t.label}
                  {locked.includes(t.view) && <Lock className="size-3.5 opacity-60" strokeWidth={2} aria-label="(Pro)" />}
                </AppLink>
              </li>
            );
          })}
        </ul>
        </div>
        <AppLink
          href={`#${help.view}`}
          title={locked.includes(help.view) ? "Inclus în Pro" : undefined}
          aria-current={helpOn ? "page" : undefined}
          data-ref={helpOn ? "nav-on" : `nav-${help.view}`}
          className={cn("lb-control lb-body flex h-10 shrink-0 items-center gap-2 rounded-full px-5 font-medium whitespace-nowrap", helpOn ? "lb-fill-open" : "lb-fill-outline")}
        >
          <HelpIcon className="size-5" strokeWidth={1.75} aria-hidden />
          {help.label}
          {locked.includes(help.view) && <Lock className="size-3.5 opacity-60" strokeWidth={2} aria-label="(Pro)" />}
        </AppLink>
      </nav>

      <DemoSwitch />

      <span aria-hidden className="lb-hairline h-8 w-px shrink-0" />

      <div ref={menu} data-ref="account" className="relative shrink-0">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={`Contul tău, ${name}`}
          onClick={() => setOpen((o) => !o)}
          className="lb-control lb-fill-ghost flex h-11 items-center gap-3 rounded-full pr-4 text-left"
        >
          <Avatar initials={initials} aria-hidden />
          <span className="flex flex-col">
            <span className="lb-caption lb-mute">Bună ziua,</span>
            <span className="lb-body lb-ink font-semibold">{name}</span>
          </span>
        </button>
        {open && !DEMO && (
          <div role="menu" className="lb-card absolute top-full right-0 mt-2 flex w-60 flex-col p-2">
            {menuItems.map((it) => (
              <Link key={it.href} role="menuitem" href={it.href} className="lb-control lb-fill-ghost lb-body flex h-10 items-center rounded-[12px] px-4">
                {it.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
