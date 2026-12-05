"use client";

import type { ReactNode } from "react";

/**
 * Equal-width tab bar ported from HeroUI v3 Tabs (board 305, Apache-2.0; look copied, package not installed).
 * Measured on heroui.com 2026-12-05: grey track (#ebebec, radius 20, 4px inset), tabs 14px/500 with radius 24,
 * a white indicator with three soft shadows that slides 250ms on cubic-bezier(0.32, 0.72, 0, 1).
 * Links are plain <a> so hash hrefs fire `hashchange` (see AppLink in frame.tsx).
 */
export type SegmentTab = { href: string; label: string; icon?: ReactNode };

export default function SegmentTabs({
  items,
  activeHref,
  ariaLabel,
  height = 40,
  font = 14,
  mutedColor = "#71717a",
  inkColor = "#18181b",
}: {
  items: SegmentTab[];
  activeHref: string;
  ariaLabel: string;
  height?: number;
  font?: number;
  mutedColor?: string;
  inkColor?: string;
}) {
  const i = Math.max(0, items.findIndex((t) => t.href === activeHref));
  const pad = 4;
  return (
    <nav aria-label={ariaLabel} className="relative flex w-full" style={{ height, padding: pad, background: "#ebebec", borderRadius: height / 2 }}>
      <span
        aria-hidden
        className="pointer-events-none absolute bg-white"
        style={{
          top: pad,
          bottom: pad,
          left: pad,
          width: `calc((100% - ${2 * pad}px) / ${items.length})`,
          borderRadius: 24,
          transform: `translateX(${i * 100}%)`,
          transition: "transform 250ms cubic-bezier(0.32, 0.72, 0, 1)",
          boxShadow: "0 2px 4px 0 rgba(0,0,0,0.04), 0 1px 2px 0 rgba(0,0,0,0.06), 0 0 1px 0 rgba(0,0,0,0.06)",
        }}
      />
      {items.map((t, k) => {
        const on = k === i;
        return (
          <a
            key={t.href}
            href={t.href}
            aria-current={on ? "page" : undefined}
            className="relative z-[1] flex flex-1 items-center justify-center gap-2 font-medium whitespace-nowrap transition-colors duration-150 outline-none hover:!text-[var(--ink)] focus-visible:ring-2 focus-visible:ring-black/40 [&_svg]:size-[1.15em] [&_svg]:shrink-0"
            style={{ fontSize: font, borderRadius: 24, color: on ? inkColor : mutedColor, ["--ink" as string]: inkColor }}
          >
            {t.icon}
            {t.label}
          </a>
        );
      })}
    </nav>
  );
}
