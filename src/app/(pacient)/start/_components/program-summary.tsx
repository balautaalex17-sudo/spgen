import type { Program } from "@/lib/data/catalog";
import { exercitii } from "@/lib/data/catalog";
import { equipmentLabel, programExercises } from "./choice";
import { SourceLine } from "./source-line";

/** The program a pick opens: its name, its exercises with what each one needs, and where it comes from. */
export function ProgramSummary({ program }: { program: Program }) {
  const list = programExercises(program);
  const free = list.filter((e) => e.equipment === "nimic").length;
  return (
    <section className="rounded-3xl border border-hair bg-white p-4 sm:p-5" aria-labelledby="program-ales" data-testid="program-ales">
      <p className="text-[12.5px] font-semibold text-ink-2">Se deschide programul</p>
      <div className="mt-0.5 flex items-baseline justify-between gap-3">
        <h2 id="program-ales" className="text-[19px] leading-tight font-bold tracking-[-0.02em] text-ink">
          {program.name}
        </h2>
        <span className="shrink-0 text-[13px] font-semibold text-ink tnum">{exercitii(list.length)}</span>
      </div>
      <ol className="mt-3 divide-y divide-hair border-y border-hair" aria-label={`${exercitii(list.length)}, ${free} fără echipament`}>
        {list.map((e, i) => (
          <li key={e.slug} className="flex items-baseline gap-3 py-2 text-[13.5px]">
            <span className="w-4 shrink-0 text-[12.5px] font-semibold text-ink-2 tnum">{i + 1}</span>
            <span className="min-w-0 flex-1 leading-snug font-semibold text-ink">
              {e.name}
              {e.star && <span className="ml-2 inline-block translate-y-[-1px] rounded-full bg-brand-soft px-2 py-px align-middle text-[11.5px] font-bold text-brand-ink">recomandat</span>}
            </span>
            <span className="shrink-0 text-[12.5px] text-ink-2">{equipmentLabel(e.equipment)}</span>
          </li>
        ))}
      </ol>
      <SourceLine source={program.source} className="mt-3" />
    </section>
  );
}
