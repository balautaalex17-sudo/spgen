"use client";

import Link from "next/link";
import { toast } from "sonner";
import { Ring, SampleBadge, SectionTitle } from "@/components/shell/bits";
import { Skeleton } from "@/components/ui/skeleton";
import { equipmentByKey, exercitii, groupByEquipment, type EquipmentKey } from "@/lib/data/catalog";
import { remainingLine, setPatient, usePatient } from "@/lib/store";
import { choiceLabel, programExercises, programFor } from "../../start/_components/choice";
import { useHydrated } from "../../start/_components/client-flags";
import { SourceLine } from "../../start/_components/source-line";
import { ExerciseCard } from "./exercise-cards";
import { LockedGroup } from "./locked-group";
import { EquipmentCard, RepliesCard } from "./side-cards";

/** Screen 3: the saved program, split into what you can do now and what each missing object unlocks. */
export function ProgramScreen() {
  const s = usePatient();
  const ready = useHydrated();
  if (!ready) return <ProgramSkeleton />;

  const program = programFor(s.mode, s.zone, s.diagnosis);
  const total = programExercises(program).length;
  const { now, locked } = groupByEquipment(program, s.equipment);
  const choice = choiceLabel(s);
  const lockedCount = locked.reduce((n, g) => n + g.exercises.length, 0);

  const toggle = (key: EquipmentKey, on: boolean) => {
    setPatient((cur) => ({ equipment: on ? [...new Set([...cur.equipment, key])] : cur.equipment.filter((k) => k !== key) }));
    if (!on) return;
    const n = programExercises(program).filter((e) => e.equipment === key).length;
    if (n) toast(`${equipmentByKey(key).name}: ${n === 1 ? "un exercițiu trece" : `${exercitii(n)} trec`} la „Poți face acum”`);
  };

  return (
    <div className="pt-5 sm:pt-6">
      <header>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-ink-2">
          <span>
            <span className="font-semibold text-ink">{choice.kind}:</span> {choice.what}
          </span>
          <Link
            href="/start"
            data-testid="schimba"
            className="inline-flex h-8 items-center rounded-full border border-hair bg-white px-3 text-[12.5px] font-semibold text-ink transition-colors hover:bg-sunken focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            Schimbă
          </Link>
        </div>

        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h1 className="text-[28px] leading-[1.08] font-bold tracking-[-0.03em] text-ink text-balance sm:text-[32px]" data-testid="program-titlu">
                {program.name}
              </h1>
              <SampleBadge />
            </div>
            <SourceLine source={program.source} className="mt-2 text-[14px]" />
            <p className="mt-1 text-[12.5px] font-semibold text-ink-2 lg:hidden">{remainingLine(s)}</p>
          </div>

          <div className="flex shrink-0 items-center gap-3 rounded-3xl border border-hair bg-white py-2.5 pr-5 pl-2.5">
            <Ring value={now.length} max={total} size={54} stroke={6} label={`${now.length} din ${total} exerciții le poți face acum`}>
              <span className="text-[16px] font-bold text-ink tnum">{now.length}</span>
            </Ring>
            <div>
              <div className="text-[15px] font-bold text-ink tnum" data-testid="acum-numar">
                {now.length} din {total} exerciții
              </div>
              <div className="text-[12.5px] text-ink-2">le poți face acum, cu ce ai acasă</div>
            </div>
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-6">
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:order-2">
          <EquipmentCard owned={s.equipment} onToggle={toggle} />
          <RepliesCard replies={s.replies} sent={s.sent} />
        </aside>

        <div className="flex min-w-0 flex-col gap-8 lg:order-1">
          <section aria-labelledby="acum-titlu" data-testid="poti-acum">
            <SectionTitle count={now.length} action={<span className="text-[12px] font-semibold text-ink-2">Figurile: mișcare demonstrativă</span>}>
              <span id="acum-titlu">Poți face acum</span>
            </SectionTitle>
            {now.length ? (
              <div className="mt-3 flex flex-col gap-2.5">
                {now.map((e) => (
                  <ExerciseCard key={e.slug} e={e} />
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-3xl border border-dashed border-hair bg-white p-4 text-[13.5px] text-ink-2">
                Fiecare exercițiu din program cere un obiect. Bifează ce ai acasă sau vezi mai jos ce îți trebuie.
              </p>
            )}
          </section>

          <section aria-labelledby="blocat-titlu">
            <SectionTitle count={lockedCount}>
              <span id="blocat-titlu">Cu un obiect în plus</span>
            </SectionTitle>
            {locked.length ? (
              <div className="mt-3 flex flex-col gap-3">
                {locked.map((g) => (
                  <LockedGroup key={g.equipment.key} equipment={g.equipment} exercises={g.exercises} zone={program.zone} onHave={() => toggle(g.equipment.key, true)} />
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-3xl border border-hair bg-white p-4 text-[13.5px] text-ink-2">
                Ai tot ce îți trebuie: toate cele {exercitii(total)} din program sunt la „Poți face acum”.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

/** Until this device's choice is read: the page's own shape, never an empty area. */
function ProgramSkeleton() {
  return (
    <div className="pt-5 sm:pt-6" aria-busy="true" aria-label="Se încarcă programul">
      <Skeleton className="h-5 w-72 max-w-full rounded-full bg-sunken" />
      <Skeleton className="mt-4 h-9 w-[28rem] max-w-full rounded-2xl bg-sunken" />
      <Skeleton className="mt-3 h-4 w-[34rem] max-w-full rounded-full bg-sunken" />
      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-6">
        <Skeleton className="h-40 rounded-3xl bg-white lg:order-2" />
        <div className="flex flex-col gap-3 lg:order-1">
          <Skeleton className="h-5 w-40 rounded-full bg-sunken" />
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-[118px] rounded-3xl bg-white" />
            <Skeleton className="h-[118px] rounded-3xl bg-white" />
          </div>
          <Skeleton className="h-56 rounded-3xl bg-white" />
        </div>
      </div>
    </div>
  );
}
