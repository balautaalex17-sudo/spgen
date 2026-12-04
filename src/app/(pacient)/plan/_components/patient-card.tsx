import { SectionTitle } from "@/components/shell/bits";
import { cn } from "@/lib/utils";
import { exercitii } from "@/lib/data/catalog";
import { DEMO_ROOM, LIVE_SESSIONS, THERAPIST } from "@/lib/data/sample";
import { fromKey, longDay, type PatientCase } from "./numbers";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-3 first:pl-0 last:pr-0">
      <div className="text-[12px] font-semibold text-ink-2">{label}</div>
      <div className="mt-1 truncate text-[17px] font-bold tracking-[-0.01em] text-ink tnum">{value}</div>
    </div>
  );
}

/** KINETIC's patient information card: the case in three short fields, then the therapist. */
export function PatientCard({ c }: { c: PatientCase }) {
  const fields: { label: string; value: string }[] = [];
  if (c.week !== null) fields.push({ label: "Săptămâna", value: String(c.week) });
  fields.push(c.side ? { label: "Partea", value: c.side } : { label: "Zona", value: c.zoneName });
  fields.push({ label: "Program", value: exercitii(c.program.exercises.length) });
  // The stage is shown under the diagnosis when it is not a week number.
  const stage = c.diagnosis && c.week === null ? c.diagnosis.detail : null;

  const booked = LIVE_SESSIONS.find((l) => l.code === DEMO_ROOM);

  return (
    <section aria-labelledby="fisa-titlu" className="flex h-full flex-col rounded-3xl border border-hair bg-white p-5 sm:p-6">
      <SectionTitle>
        <span id="fisa-titlu">Fișa ta</span>
      </SectionTitle>

      <div className="mt-4">
        <div className="text-[12px] font-semibold text-ink-2">{c.diagnosis ? "Diagnostic" : "Program"}</div>
        <div className="mt-1 text-[15px] leading-snug font-bold text-ink">{c.diagnosis ? c.diagnosis.name : c.program.name}</div>
        {stage && <div className="mt-0.5 text-[13px] text-ink-2">{stage.charAt(0).toUpperCase() + stage.slice(1)}</div>}
      </div>

      <div className={cn("mt-4 grid divide-x divide-hair border-y border-hair py-3.5", fields.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {fields.map((f) => (
          <Field key={f.label} {...f} />
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-[14px] font-bold text-white" aria-hidden>
          {THERAPIST.initials}
        </span>
        <div className="min-w-0">
          <div className="text-[15px] font-bold text-ink">{THERAPIST.name}</div>
          <div className="truncate text-[12.5px] text-ink-2">
            {THERAPIST.role}, {THERAPIST.clinic}
          </div>
        </div>
      </div>
      {booked && (
        <p className="mt-3 text-[13px] leading-snug text-ink">
          Te vede live {longDay(fromKey(booked.date)).toLowerCase()}, la {booked.time}.
        </p>
      )}

      <p className="mt-auto pt-4 text-[12px] leading-snug text-ink-2">
        Programul urmează{" "}
        <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline decoration-hair underline-offset-2 hover:decoration-ink">
          {c.sourceTitle}
        </a>
        .
      </p>
    </section>
  );
}
