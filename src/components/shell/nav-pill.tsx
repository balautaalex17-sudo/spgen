"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; match?: string[] };

/** Pill navigation with an ink indicator that slides to the current page. */
export function NavPill({ items, className }: { items: NavItem[]; className?: string }) {
  const path = usePathname();
  const isOn = (it: NavItem) => [it.href, ...(it.match ?? [])].some((m) => path === m || path.startsWith(m + "/"));
  const activeIndex = items.findIndex(isOn);
  const wrap = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const el = refs.current[activeIndex];
    const w = wrap.current;
    if (!el || !w) {
      setBox(null);
      return;
    }
    const measure = () => setBox({ left: el.offsetLeft, width: el.offsetWidth });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(w);
    return () => ro.disconnect();
  }, [activeIndex]);

  return (
    <nav aria-label="Navigare" className={cn("relative", className)}>
      <div ref={wrap} className="relative flex items-center gap-0.5 rounded-full border border-hair bg-white p-1 shadow-[0_1px_0_rgba(26,24,20,0.03)]">
        {box && (
          <span
            aria-hidden
            className="absolute top-1 bottom-1 rounded-full bg-ink transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ left: box.left, width: box.width }}
          />
        )}
        {items.map((it, i) => {
          const on = i === activeIndex;
          return (
            <Link
              key={it.href}
              href={it.href}
              ref={(el) => {
                refs.current[i] = el;
              }}
              aria-current={on ? "page" : undefined}
              className={cn(
                "relative z-10 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors duration-200",
                on ? "text-white" : "text-ink-2 hover:text-ink",
              )}
            >
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Same items without the current-page indicator, for the prerendered shell. */
export function NavPillStatic({ items, className }: { items: NavItem[]; className?: string }) {
  return (
    <nav aria-label="Navigare" className={cn("relative", className)}>
      <div className="flex items-center gap-0.5 rounded-full border border-hair bg-white p-1">
        {items.map((it) => (
          <Link key={it.href} href={it.href} className="rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold whitespace-nowrap text-ink-2">
            {it.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
