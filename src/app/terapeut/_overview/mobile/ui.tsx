"use client";

// Shared pieces of the phone layout (branch mobil-vlad): the Overview's tokens (today/tokens.ts) at phone sizes.
// Type scale 13 / 15 / 17 / 20 / 28, white bubbles with radius 24 and the Overview's y-only shadow, one yellow.
import { SH, T } from "../today/tokens";
import { cn } from "@/lib/utils";

/** Side margin of every screen. */
export const EDGE = 16;
/** Height of the bottom tab bar (without the phone's safe area). */
export const NAV_H = 64;
/** Height of the top header. */
export const HEAD_H = 56;

/** The Overview's line grid, fading out from the top of a screen. */
export const GRID_BG: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(rgb(21 25 28 / 0.08) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.08) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.035) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.035) 1px, transparent 1px)",
  backgroundSize: "64px 64px, 64px 64px, 16px 16px, 16px 16px",
  backgroundPosition: "center top",
};

/** White bubble. */
export function MCard({ children, className, label, style, as = "section", ...rest }: { children: React.ReactNode; className?: string; label?: string; style?: React.CSSProperties; as?: "section" | "div"; ref?: React.Ref<HTMLElement> } & React.HTMLAttributes<HTMLElement>) {
  const Tag = as as "section";
  return (
    <Tag aria-label={label} className={cn("rounded-[24px] bg-white", className)} style={{ boxShadow: SH.card, ...style }} {...rest}>
      {children}
    </Tag>
  );
}

/** Screen title: the Overview's 41/45 lead at phone size, second line medium grey. */
export function MTitle({ first, second, sub }: { first: React.ReactNode; second?: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="pt-5 pb-4">
      <h1 className="text-[28px] leading-[32px] font-semibold tracking-[-0.025em]" style={{ color: T.ink }}>
        {first}
        {second && (
          <span className="block font-medium" style={{ color: T.soft }}>
            {second}
          </span>
        )}
      </h1>
      {sub && (
        <p className="mt-2 text-[15px] leading-[20px]" style={{ color: T.mute }}>
          {sub}
        </p>
      )}
    </div>
  );
}

/** Section title inside or between cards. */
export function MHead({ children, right, className }: { children: React.ReactNode; right?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3", className)}>
      <h2 className="text-[17px] leading-[22px] font-bold" style={{ color: T.ink }}>
        {children}
      </h2>
      {right && (
        <span className="text-[13px] tnum" style={{ color: T.mute }}>
          {right}
        </span>
      )}
    </div>
  );
}

/** The one primary button: yellow, ink text. */
export const PRIMARY = "flex h-[52px] w-full items-center justify-center gap-3 rounded-full text-[17px] font-semibold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15191c]";
export const PRIMARY_STYLE: React.CSSProperties = { background: T.yellow, boxShadow: SH.cta, color: T.ink };

/** Round icon button on white. */
export const ROUND = "grid size-[44px] shrink-0 place-items-center rounded-full transition-transform active:scale-95";
export const ROUND_STYLE: React.CSSProperties = { background: T.card, boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink };
