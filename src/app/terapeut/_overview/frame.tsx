"use client";

// The copied screen's frame, shared by every tab: the stage, its colours, and the pieces the right side
// is built from (pill row, head card, contact pill, meta boxes, chips, panel).
// /terapeut keeps the picture's 1536 x 921 stage (docs/plan/inspo/goal-patient-dashboard.png).
// The tabs only exist in the patient app, so the pieces below are in patient-stage px (1920 x 900).
import { House, MessageCircle, Phone, Plus } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export const W = 1536;
export const H = 921;
/**
 * The patient app's stage: 1920 x 900, Alex's screen in device px. Scaled to a 1536 px window (1920 at 125%)
 * it is 0.8, so a 15 px label shows at 15 device px, as at 100% Windows scaling (his pick, 2026-12-05).
 */
export const PW = 1920;
export const PH = 900;
/** How far the centre column moved right from the 1536 picture (305 -> 352). */
export const PATIENT_DX = 47;

export const C = {
  page: "#dfdfd7",
  card: "#eaeae5",
  row: "#edede9",
  panel: "#eeeeea",
  surface: "#f5f5f3",
  issue: "#f6f6f4",
  dark: "#272d2d",
  lime: "#f3ff47",
  ink: "#121818",
  grey: "#787b78",
  /** Patient app's one secondary grey: 5.4:1 on the row grey (#787b78 is 3.6:1). */
  mute: "#5c605d",
  body: "#3f4443",
  rec: "#8a8d8b",
  recOld: "#c9cac7",
  avatar: "#c9c9c1",
};

/** Absolute box in stage px. */
export function box(x: number, y: number, w: number, h: number): React.CSSProperties {
  return { position: "absolute", left: x, top: y, width: w, height: h };
}

/**
 * The region a tab owns on the 1920 x 900 patient stage, besides the top bar and the left column.
 * The panel runs from x 710 to the right edge and down to the contact row's foot (y 889).
 */
export const AREA = {
  centre: { x: 352, y: 88, w: 342, h: 801 },
  panel: { x: 710, y: 168, w: 1210, h: 721 },
  /** Free space inside the panel under the head card and chips (32 px inset on both sides). */
  body: { x: 742, y: 340, w: 1146, h: 525 },
};
/** Right edge of the panel's content (the panel itself runs to the window edge). */
export const PANEL_RIGHT = PW - 32;

/**
 * Link that also works for tab hashes: next/link changes "#plan" with pushState and fires no
 * hashchange, so `useView` would never see it. Hash links are plain anchors; the rest stay next/link.
 */
export function AppLink({ href, ...rest }: React.ComponentProps<typeof Link> & { href: string }) {
  if (href.startsWith("#")) {
    const { prefetch, replace, scroll, ...a } = rest as typeof rest & { prefetch?: unknown; replace?: unknown; scroll?: unknown };
    void prefetch;
    void replace;
    void scroll;
    return <a href={href} {...(a as React.AnchorHTMLAttributes<HTMLAnchorElement>)} />;
  }
  return <Link href={href} {...rest} />;
}

// ---- The patient app's tabs ----
// Prevention is hidden for now (Alex, 2026-12-05): #prevention opens Overview. Its code stays in tabs/prevention.tsx.
export const VIEWS = ["overview", "plan", "marketplace", "help", "meet"] as const;
export type View = (typeof VIEWS)[number];

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
/** The open tab lives in the URL hash (#plan), so links, reloads and the back button work. */
export function useView(): View {
  const h = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash.slice(1),
    () => "",
  );
  return (VIEWS as readonly string[]).includes(h) ? (h as View) : "overview";
}

// ---- Right-side pieces, in patient-stage px (same places as the Overview's sent set) ----

export type PillItem = { key: string; label: string; icon?: React.ReactNode; on?: boolean; onClick?: () => void; href?: string };

/** Home circle at 708, then pills from 768, then a lime plus. */
export function PillRow({ items, homeHref = "#overview", add }: { items: PillItem[]; homeHref?: string; add?: { href: string; label: string } }) {
  return (
    <>
      <AppLink href={homeHref} aria-label="Înapoi la Overview" className="grid place-items-center rounded-full bg-white" style={box(708, 102, 56, 56)}>
        <House className="size-[19px]" strokeWidth={1.5} />
      </AppLink>
      <div className="absolute flex items-center gap-1.5" style={{ left: 770, top: 102, height: 56 }}>
        {items.map((it) => {
          const cls = cn("flex h-[56px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[15px] whitespace-nowrap transition-colors", it.on ? "font-medium" : "hover:bg-white");
          const style = { background: it.on ? C.dark : C.row, color: it.on ? "#fff" : C.ink };
          const inner = (
            <>
              {it.icon}
              {it.label}
            </>
          );
          return it.href ? (
            <AppLink key={it.key} href={it.href} aria-current={it.on ? "true" : undefined} className={cls} style={style}>
              {inner}
            </AppLink>
          ) : (
            <button key={it.key} type="button" aria-pressed={!!it.on} onClick={it.onClick} className={cls} style={style}>
              {inner}
            </button>
          );
        })}
        {add && (
          <AppLink href={add.href} aria-label={add.label} className="ml-1.5 grid size-[56px] shrink-0 place-items-center rounded-full" style={{ background: C.lime }}>
            <Plus className="size-5" strokeWidth={1.6} />
          </AppLink>
        )}
      </div>
    </>
  );
}

/** The grey right panel (rounded on the left, runs to the window edge and down to y 889). */
export function Panel({ label }: { label: string }) {
  const p = AREA.panel;
  return <section aria-label={label} className="rounded-l-[34px]" style={{ ...box(p.x, p.y, p.w, p.h), background: C.panel }} />;
}

/** The card at the top of the panel: a small line, then a two-line light title. The lime circle overlaps its corner. */
export function HeadCard({ line, title, sub, badge }: { line: React.ReactNode; title: React.ReactNode; sub: React.ReactNode; badge: { icon: React.ReactNode; label: string; onClick?: () => void; href?: string } }) {
  const badgeStyle = { ...box(705, 165, 58, 58), background: C.lime, zIndex: 12 };
  return (
    <>
      <div className="rounded-[30px]" style={{ ...box(710, 171, 360, 141), background: C.surface }}>
        <div className="absolute text-[14px] tnum" style={{ left: 76, top: 24, color: C.mute }}>
          {line}
        </div>
        <h2 className="absolute text-[34px] leading-[38px] font-light tracking-[-0.015em] whitespace-nowrap" style={{ left: 75, top: 50 }}>
          {title}
          <br />
          <span className="font-normal">{sub}</span>
        </h2>
      </div>
      {badge.href ? (
        <AppLink href={badge.href} aria-label={badge.label} className="grid place-items-center rounded-full" style={badgeStyle}>
          {badge.icon}
        </AppLink>
      ) : (
        <button type="button" aria-label={badge.label} onClick={badge.onClick} className="grid place-items-center rounded-full" style={badgeStyle}>
          {badge.icon}
        </button>
      )}
    </>
  );
}

/** Person pill at 1102 (32 px right of the head card) with call and message circles beside it. */
export function ContactPill({ initials, line1, line2, callHref = "tel:", msgHref, msgLabel }: { initials: string; line1: string; line2: string; callHref?: string; msgHref: string; msgLabel: string }) {
  return (
    <>
      <div className="rounded-full" style={{ ...box(1102, 186, 214, 58), background: C.surface }}>
        <span className="absolute grid size-[42px] place-items-center rounded-full text-[13px] font-bold" style={{ left: 8, top: 8, background: C.avatar }}>
          {initials}
        </span>
        <div className="absolute leading-tight whitespace-nowrap" style={{ left: 60, top: 9 }}>
          <div className="text-[13px]" style={{ color: C.mute }}>
            {line1}
          </div>
          <div className="text-[15px] font-semibold">{line2}</div>
        </div>
      </div>
      <a href={callHref} aria-label={`Sună: ${line2}`} className="grid place-items-center rounded-full" style={{ ...box(1320, 186, 58, 58), background: C.surface }}>
        <Phone className="size-[18px]" strokeWidth={1.5} />
      </a>
      <AppLink href={msgHref} aria-label={msgLabel} className="grid place-items-center rounded-full" style={{ ...box(1382, 186, 58, 58), background: C.surface }}>
        <MessageCircle className="size-[18px]" strokeWidth={1.5} />
      </AppLink>
    </>
  );
}

/** The two small boxes hanging from the panel's top edge, at its right end. */
export function MetaBoxes({ a, b = "Date\ndemonstrative" }: { a: React.ReactNode; b?: React.ReactNode }) {
  return (
    <>
      <div className="grid place-items-center rounded-b-[18px] px-2 text-center text-[14px] leading-tight tnum" style={{ ...box(PANEL_RIGHT - 228, 172, 112, 68), background: C.issue }}>
        {a}
      </div>
      <div className="grid place-items-center rounded-b-[18px] px-2 text-center text-[13px] leading-tight whitespace-pre-line" style={{ ...box(PANEL_RIGHT - 112, 172, 112, 68), background: C.issue, color: C.mute }}>
        {b}
      </div>
    </>
  );
}

export type Chip = { label: string; value: string | number; on?: boolean; onClick?: () => void };

/** Count chips at 1102, y 258: a label and a small round count (lime when on). */
export function Chips({ items }: { items: Chip[] }) {
  return (
    <div className="absolute flex gap-1" style={{ left: 1102, top: 258, height: 54 }}>
      {items.map((c) => {
        const Tag = c.onClick ? "button" : "div";
        return (
          <Tag
            key={c.label}
            {...(c.onClick ? { type: "button" as const, onClick: c.onClick, "aria-pressed": !!c.on } : {})}
            className="flex h-[54px] min-w-[120px] items-center justify-center gap-2.5 rounded-full px-5 text-[15px] font-medium whitespace-nowrap"
            style={{ background: c.on ? "#fefefe" : "#f5f5f2" }}
          >
            {c.label}
            <span className="grid size-[26px] place-items-center rounded-full text-[12px] font-semibold tnum" style={{ background: c.on ? C.lime : "#e6e6e2", color: c.on ? C.ink : C.mute }}>
              {typeof c.value === "number" ? String(c.value).padStart(2, "0") : c.value}
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

/** Section title in the panel, as "Greșeli în set". */
export function SectionLabel({ x, y, children, className }: { x: number; y: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("absolute text-[15px] font-semibold", className)} style={{ left: x, top: y }}>
      {children}
    </div>
  );
}

/** Scrolls inside a fixed box with the scrollbar hidden. */
export function ScrollBox({ x, y, w, h, children, className }: { x: number; y: number; w: number; h: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)} style={box(x, y, w, h)}>
      {children}
    </div>
  );
}
