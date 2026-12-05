// The layering rules from DESIGN.md as components: every rounded surface on the stage is a Bubble,
// every small rounded thing inside one is a Pill. Light comes from above, so shadows fall straight
// down and stay very small (taken from Second Brain's elevation tokens, 2026-12-05).
import { cn } from "@/lib/utils";
import { box } from "./frame";

/** Fills by layer, not by element. L0 page, L1 bubble on the page, L2 inner on a bubble, sunken holds a value. */
export const LAYER = {
  page: "#dfdfd7",
  bubble: "#f0f0ec",
  inner: "#ffffff",
  sunken: "#e4e4de",
} as const;

/** y-only shadows, one light from above. */
export const ELEV = {
  /** A bubble on the page: barely lifted. */
  raised: "0 1px 1px rgb(18 24 24 / 0.04), 0 1px 3px -1px rgb(18 24 24 / 0.08)",
  /** A pill or control inside a bubble: one notch lower. */
  inner: "0 1px 2px rgb(18 24 24 / 0.07)",
  /** A track or field that holds a value. */
  sunken: "inset 0 1px 2px rgb(18 24 24 / 0.06)",
} as const;

/** Spacing between bubbles, and the inset of text inside one. */
export const GAP = 16;
export const PAD = 22;

type BubbleProps = Omit<React.HTMLAttributes<HTMLElement>, "style"> & {
  /** Stage box: x, y, w, h. */
  at: [number, number, number, number];
  as?: "section" | "div" | "article";
  /** Corner radius: 30 for cards, 26 for rows (see DESIGN.md Shapes). */
  radius?: number;
  /** The therapist's copied picture keeps its own flat fills: pass `flat` and its old fill. */
  flat?: boolean;
  fill?: string;
  style?: React.CSSProperties;
};

/** L1: a rounded surface that sits on the page. */
export function Bubble({ at, as: Tag = "section", radius = 30, flat, fill, className, style, ...rest }: BubbleProps) {
  return (
    <Tag
      className={cn("overflow-hidden", className)}
      style={{ ...box(...at), borderRadius: radius, background: fill ?? LAYER.bubble, boxShadow: flat ? undefined : ELEV.raised, ...style }}
      {...rest}
    />
  );
}

/** L2: a white pill inside a bubble, for a number with its word. */
export function Pill({ className, style, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("inline-flex items-center rounded-full font-semibold tnum", className)} style={{ background: LAYER.inner, boxShadow: ELEV.inner, ...style }} {...rest} />;
}
