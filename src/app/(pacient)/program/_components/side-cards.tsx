"use client";

import { Check, Plus } from "lucide-react";
import { SectionTitle } from "@/components/shell/bits";
import { Toggle } from "@/components/ui/toggle";
import { EQUIPMENT, exerciseBySlug, type EquipmentKey } from "@/lib/data/catalog";
import type { PatientState } from "@/lib/store";

const CHOOSABLE = EQUIPMENT.filter((e) => e.key !== "nimic");

/** "Ce ai acasă?": one toggle chip per piece of equipment, saved on this device. */
export function EquipmentCard({ owned, onToggle }: { owned: EquipmentKey[]; onToggle: (key: EquipmentKey, on: boolean) => void }) {
  const n = CHOOSABLE.filter((e) => owned.includes(e.key)).length;
  return (
    <section className="rounded-3xl border border-hair bg-white p-4 sm:p-5" aria-labelledby="echipament-titlu">
      <SectionTitle count={`${n} din ${CHOOSABLE.length}`}>
        <span id="echipament-titlu">Ce ai acasă?</span>
      </SectionTitle>
      <p className="mt-1 text-[13px] leading-snug text-ink-2">Bifează ce ai. Exercițiile cu acel obiect trec la „Poți face acum”.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {CHOOSABLE.map((e) => {
          const on = owned.includes(e.key);
          return (
            <Toggle
              key={e.key}
              pressed={on}
              onPressedChange={(p) => onToggle(e.key, p)}
              data-testid={`echipament-${e.key}`}
              className="h-10 gap-1.5 rounded-full border border-hair bg-white px-3.5 text-[13.5px] font-semibold text-ink hover:bg-sunken data-pressed:border-ink data-pressed:bg-ink data-pressed:text-white data-pressed:hover:bg-ink/90 data-pressed:hover:text-white aria-pressed:bg-ink"
            >
              {on ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
              {e.name}
            </Toggle>
          );
        })}
      </div>
    </section>
  );
}

function when(at: string) {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return at;
  return d.toLocaleString("ro-RO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

/** The therapist's answers to the sets sent from this device. */
export function RepliesCard({ replies, sent }: { replies: PatientState["replies"]; sent: PatientState["sent"] }) {
  const list = Object.entries(replies).sort((a, b) => (a[1].at < b[1].at ? 1 : -1));
  if (!list.length) return null;
  return (
    <section className="rounded-3xl border border-hair bg-white p-4 sm:p-5" aria-labelledby="raspunsuri-titlu" data-testid="raspunsuri">
      <SectionTitle count={list.length}>
        <span id="raspunsuri-titlu">Răspunsuri de la terapeut</span>
      </SectionTitle>
      <ul className="mt-3 flex flex-col gap-2">
        {list.map(([id, r]) => {
          const rec = sent.find((x) => x.id === id);
          const ex = rec ? exerciseBySlug(rec.exercise) : undefined;
          return (
            <li key={id} className="rounded-2xl bg-page p-3">
              <div className="text-[12.5px] font-semibold text-ink-2">
                {ex ? ex.name : "Setul trimis"}, {when(r.at)}
              </div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink">{r.text}</p>
              {r.voiceSeconds ? <p className="mt-1 text-[12.5px] font-semibold text-ink-2 tnum">Și un mesaj vocal de {r.voiceSeconds} s</p> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
