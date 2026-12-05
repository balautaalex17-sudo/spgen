"use client";

// Button, ButtonLink and IconButton on the Lobby scale (DESIGN.md "Controls"): heights 36 / 44 / 52, icon buttons
// 40 / 44 round. Every one has hover (fill step), press (scale 0.97, 120 ms), focus-visible and disabled states
// from the `lb-control` class in tokens.css. React 19: `ref` is a plain prop.
import { Button as BaseButton } from "@base-ui/react/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "dark" | "outline" | "ghost";
export type ButtonSize = 36 | 44 | 52;

const FILL: Record<ButtonVariant, string> = {
  primary: "lb-fill-primary",
  dark: "lb-fill-dark",
  outline: "lb-fill-outline",
  ghost: "lb-fill-ghost",
};
const SIZE: Record<ButtonSize, string> = {
  36: "h-9 gap-2 px-4 lb-label font-medium",
  44: "h-11 gap-2 px-6 lb-body font-medium",
  52: "h-13 gap-3 px-8 lb-title",
};

export function buttonClass(variant: ButtonVariant = "outline", size: ButtonSize = 44, className?: string) {
  return cn("lb-control inline-flex shrink-0 items-center justify-center rounded-full whitespace-nowrap select-none", FILL[variant], SIZE[size], className);
}

type Common = { variant?: ButtonVariant; size?: ButtonSize };

export function Button({ variant, size, className, type = "button", ...rest }: Common & Omit<React.ComponentProps<typeof BaseButton>, "className"> & { className?: string }) {
  return <BaseButton type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

/** A link that looks like a button. Hash links stay plain anchors (next/link fires no hashchange). */
export function ButtonLink({ variant, size, className, href, ...rest }: Common & Omit<React.ComponentProps<"a">, "href"> & { href: string }) {
  const cls = buttonClass(variant, size, className);
  if (href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:")) return <a href={href} className={cls} {...rest} />;
  return <Link href={href} className={cls} {...rest} />;
}

export type IconButtonSize = 40 | 44;
type IconCommon = { variant?: Exclude<ButtonVariant, "primary"> | "primary"; size?: IconButtonSize; label: string };

function iconClass(variant: ButtonVariant = "outline", size: IconButtonSize = 44, className?: string) {
  return cn("lb-control inline-grid shrink-0 place-items-center rounded-full select-none", FILL[variant], size === 40 ? "size-10" : "size-11", className);
}

/** Round icon-only control. `label` is its accessible name; pass `href` to make it a link. */
export function IconButton({ variant, size, label, className, href, children, ...rest }: IconCommon & Omit<React.ComponentProps<"button">, "aria-label"> & { href?: string }) {
  const cls = iconClass(variant, size, className);
  if (href !== undefined) {
    const a = rest as React.ComponentProps<"a">;
    if (href.startsWith("#") || href.startsWith("tel:") || href.startsWith("mailto:"))
      return (
        <a href={href} aria-label={label} className={cls} {...a}>
          {children}
        </a>
      );
    return (
      <Link href={href} aria-label={label} className={cls} {...a}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} className={cls} {...rest}>
      {children}
    </button>
  );
}
