"use client";

// Row: a pressable list item with a leading number (or icon) slot and a selected state.
// RowStack: equal-height rows on white plates with one yellow highlight that slides to the open row in 200 ms
// (transform only). Rows inside a RowStack are transparent; the stack draws the plates and the highlight.
import { cn } from "@/lib/utils";

type RowProps = Omit<React.ComponentProps<"button">, "title"> & {
  selected?: boolean;
  /** Number in the leading circle. */
  number?: number;
  /** Icon in the leading circle, instead of a number. */
  icon?: React.ReactNode;
  title: React.ReactNode;
  /** "card": the row draws its own white plate and selected fill. "none": transparent, inside a RowStack. */
  surface?: "card" | "none";
};

export function Row({ selected = false, number, icon, title, surface = "card", className, children, ...rest }: RowProps) {
  return (
    <button
      type="button"
      data-selected={selected || undefined}
      className={cn(
        "lb-control relative flex w-full min-w-0 items-center gap-6 rounded-[16px] p-4 text-left",
        surface === "card" ? (selected ? "lb-selected" : "lb-card") : "lb-fill-row",
        className,
      )}
      {...rest}
    >
      {(number !== undefined || icon) && (
        <span aria-hidden className={cn("lb-body lb-num lb-ink grid size-11 shrink-0 place-items-center rounded-full font-semibold", selected ? "lb-fill-primary" : "lb-well")} style={selected ? { boxShadow: "var(--lb-sh-control)" } : undefined}>
          {icon ?? number}
        </span>
      )}
      <span className="flex min-w-0 flex-col gap-1">
        <span className="lb-title lb-ink">{title}</span>
        {children}
      </span>
    </button>
  );
}

export function RowStack({ count, selected, gap = 16, rowHeight, className, style, children, ...rest }: React.ComponentProps<"div"> & {
  count: number;
  selected: number;
  gap?: 12 | 16;
  /** Fixed row height in px; without it the rows share the stack's height equally. */
  rowHeight?: number;
}) {
  const rows = rowHeight ? `repeat(${count}, ${rowHeight}px)` : `repeat(${count}, minmax(0, 1fr))`;
  return (
    <div className={cn("relative grid min-h-0", className)} style={{ gridTemplateRows: rows, rowGap: gap, ...style }} {...rest}>
      <div aria-hidden className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateRows: rows, rowGap: gap }}>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className="lb-card" />
        ))}
      </div>
      <span
        aria-hidden
        data-ref="row-highlight"
        className="lb-selected lb-slide pointer-events-none absolute inset-x-0 top-0 rounded-[24px]"
        style={{ height: rowHeight ?? `calc((100% - ${(count - 1) * gap}px) / ${count})`, transform: `translateY(calc(${selected} * (100% + ${gap}px)))` }}
      />
      {children}
    </div>
  );
}
