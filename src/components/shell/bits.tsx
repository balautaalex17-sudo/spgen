import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 text-[19px] font-extrabold tracking-[-0.03em] text-ink", className)} aria-label="Lobby, prima pagină">
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden>
        <circle cx="12" cy="5.2" r="2.6" fill="currentColor" />
        <path d="M12 9.5v6.2M12 15.7l-4 5.3M12 15.7l4 5.3M6.2 11.6 12 10l5.8 1.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="16" cy="21" r="2.2" fill="#f0532b" />
      </svg>
      lobby
    </Link>
  );
}

/** Marks screens that show invented people and numbers. */
export function SampleBadge({ className, children = "Date demonstrative" }: { className?: string; children?: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border border-dashed border-ink/25 px-2.5 py-0.5 text-[11.5px] font-semibold text-ink-2", className)}>
      <span className="size-1.5 rounded-full bg-ink-2/60" aria-hidden />
      {children}
    </span>
  );
}

/** A ring that fills to `value` of `max`. */
export function Ring({ value, max, size = 64, stroke = 7, className, children, label }: { value: number; max: number; size?: number; stroke?: number; className?: string; children?: React.ReactNode; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, value / (max || 1)));
  return (
    <div className={cn("relative grid shrink-0 place-items-center", className)} style={{ width: size, height: size }} role="img" aria-label={label ?? `${value} din ${max}`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--sunken)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--brand)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Section heading with an optional count, Okara/Linear style. */
export function SectionTitle({ children, count, action, className }: { children: React.ReactNode; count?: number | string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-baseline justify-between gap-3", className)}>
      <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">
        {children}
        {count !== undefined && <span className="ml-2 font-semibold text-ink-2 tnum">{count}</span>}
      </h2>
      {action}
    </div>
  );
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${rating.toFixed(1).replace(".", ",")} din 5 stele`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, rating - i));
        return (
          <svg key={i} viewBox="0 0 20 20" className="size-3.5" aria-hidden>
            <defs>
              <linearGradient id={`s${i}-${Math.round(fill * 100)}`}>
                <stop offset={`${fill * 100}%`} stopColor="#1a1814" />
                <stop offset={`${fill * 100}%`} stopColor="#d8d3cb" />
              </linearGradient>
            </defs>
            <path d="m10 1.8 2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.8l-5.1 2.8L6 11.8l-4.3-4 5.8-.7z" fill={`url(#s${i}-${Math.round(fill * 100)})`} />
          </svg>
        );
      })}
    </span>
  );
}
