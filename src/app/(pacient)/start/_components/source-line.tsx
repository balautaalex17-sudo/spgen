import { ArrowUpRight } from "lucide-react";
import { SOURCES } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

/** "Program după: Knee Conditioning Program, American Academy of Orthopaedic Surgeons", the title linking to the guide. */
export function SourceLine({ source, className }: { source: keyof typeof SOURCES; className?: string }) {
  const s = SOURCES[source];
  // The publisher is stored with the site name in brackets; the line shows the organisation only.
  const publisher = s.publisher.replace(/\s*\([^)]*\)\s*$/, "");
  return (
    <p className={cn("text-[13px] leading-snug text-ink-2", className)}>
      Program după:{" "}
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-baseline gap-0.5 font-semibold text-ink underline decoration-hair decoration-2 underline-offset-[3px] hover:decoration-ink"
      >
        {s.title}
        <ArrowUpRight className="-mr-0.5 size-3.5 translate-y-0.5 self-start" aria-hidden />
        <span className="sr-only">(se deschide într-o filă nouă)</span>
      </a>
      , {publisher}
    </p>
  );
}
