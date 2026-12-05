// Static building blocks on the Lobby scale (DESIGN.md "The system"): Card, Chip, Stat, SectionTitle, KeyValue,
// Steps, Avatar. Sizes come from the type roles in tokens.css (lb-display ... lb-caption), space from the 4-based scale.
import { cn } from "@/lib/utils";

/** White bubble: radius 24, `SH.card`. Never put a Card inside a Card. */
export function Card({ padding = 24, className, ...rest }: React.ComponentProps<"section"> & { padding?: 0 | 16 | 24 }) {
  return <section className={cn("lb-card", padding === 24 ? "p-6" : padding === 16 ? "p-4" : "p-0", className)} {...rest} />;
}

/** Quiet outlined pill holding a short fact (not interactive). */
export function Chip({ className, ...rest }: React.ComponentProps<"span">) {
  return <span className={cn("lb-fill-outline lb-label inline-flex h-9 items-center gap-1 rounded-full px-4 whitespace-nowrap", className)} {...rest} />;
}

const STAT_SIZE = { body: "lb-body", title: "lb-title", heading: "lb-heading", display: "lb-display" } as const;

/** A number with its word beside it. The number is ink and 600, the word is `mute`. */
export function Stat({ value, word, size = "body", wordSize = "body", className, ...rest }: Omit<React.ComponentProps<"span">, "children"> & {
  value: React.ReactNode;
  word?: React.ReactNode;
  size?: keyof typeof STAT_SIZE;
  wordSize?: "body" | "label";
}) {
  return (
    <span className={cn("lb-num inline-flex items-baseline gap-1", className)} {...rest}>
      <span className={cn(STAT_SIZE[size], "lb-ink font-semibold")}>{value}</span>
      {word !== undefined && <span className={cn(wordSize === "body" ? "lb-body" : "lb-label", "lb-mute")}>{word}</span>}
    </span>
  );
}

/** A heading with an optional `mute` line under it and an optional trailing note on the right. */
export function SectionTitle({ as: Tag = "h3", size = "title", sub, trailing, className, children, id }: {
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "heading" | "title" | "body";
  sub?: React.ReactNode;
  trailing?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
  id?: string;
}) {
  const cls = size === "heading" ? "lb-heading" : size === "title" ? "lb-title" : "lb-body font-medium";
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <Tag id={id} className={cn(cls, "lb-ink")}>
          {children}
        </Tag>
        {trailing !== undefined && <span className="lb-label lb-mute lb-num text-right whitespace-nowrap">{trailing}</span>}
      </div>
      {sub !== undefined && <p className={cn(size === "heading" ? "lb-body" : "lb-label", "lb-mute")}>{sub}</p>}
    </div>
  );
}

/** Label / value lines split by hairlines. */
export function KeyValue({ items, className, ...rest }: Omit<React.ComponentProps<"dl">, "children"> & { items: { label: React.ReactNode; value: React.ReactNode }[] }) {
  return (
    <dl className={cn("flex flex-col", className)} {...rest}>
      {items.map((it, i) => (
        <div key={i} className={cn("lb-body flex items-baseline gap-4 py-3", i > 0 && "border-t border-[color:var(--lb-hair)]")}>
          <dt className="lb-mute w-40 shrink-0">{it.label}</dt>
          <dd className="lb-ink lb-num font-semibold">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Numbered steps: a 32 number circle in a well, the step as a body sentence. */
export function Steps({ steps, className, ...rest }: Omit<React.ComponentProps<"ol">, "children"> & { steps: React.ReactNode[] }) {
  return (
    <ol className={cn("flex flex-col gap-3", className)} {...rest}>
      {steps.map((s, i) => (
        <li key={i} className="lb-body lb-ink flex items-start gap-4">
          <span aria-hidden className="lb-well lb-label lb-num grid size-8 shrink-0 place-items-center rounded-full font-semibold">
            {i + 1}
          </span>
          <span className="pt-1">{s}</span>
        </li>
      ))}
    </ol>
  );
}

/** Initials in a dark circle. Decorative when it sits next to the name (pass `aria-hidden`). */
export function Avatar({ initials, size = 40, className, ...rest }: Omit<React.ComponentProps<"span">, "children"> & { initials: string; size?: 40 | 44 }) {
  return (
    <span className={cn("lb-fill-dark lb-body inline-grid shrink-0 place-items-center rounded-full font-semibold", size === 40 ? "size-10" : "size-11", className)} style={{ boxShadow: "none" }} {...rest}>
      {initials}
    </span>
  );
}
