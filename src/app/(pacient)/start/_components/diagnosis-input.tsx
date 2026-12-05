"use client";

import { useState } from "react";
import { DIAGNOSES } from "@/lib/data/catalog";
import { planApi } from "@/lib/profile-api";
import { setPlanState } from "@/lib/use-plan";
import { cn } from "@/lib/utils";

/** Pro: the patient types the diagnosis from the doctor's letter; the server finds the matching program. */
export function DiagnosisInput({ savedText, onMatched }: { savedText: string; onMatched: (key: string) => void }) {
  const [text, setText] = useState(savedText);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function find() {
    setBusy(true);
    setMsg(null);
    const r = await planApi.setDiagnosis({ text });
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error.message });
    setPlanState(r.data.subscription);
    const d = DIAGNOSES.find((x) => x.key === r.data.subscription.diagnosisKey);
    if (d) {
      onMatched(d.key);
      setMsg({ ok: true, text: `Am găsit: ${d.name}. Programul de mai jos e pentru acest diagnostic.` });
    }
  }

  return (
    <section className="rounded-3xl border border-hair bg-white p-4 sm:p-5" aria-labelledby="diag-medic">
      <h2 id="diag-medic" className="text-[15px] font-bold text-ink">
        Diagnosticul de la medic
      </h2>
      <p className="mt-1 text-[13px] text-ink-2">Copiază-l din scrisoarea medicală sau din biletul de la consult.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={1000}
        placeholder="ex.: Entorsă de gleznă dreaptă gradul II, tratată ortopedic"
        className="mt-3 w-full resize-y rounded-xl border border-hair bg-page/40 px-3.5 py-2.5 text-[14.5px] text-ink outline-none placeholder:text-ink-2/60 focus:border-ink/40 focus:bg-white focus:ring-3 focus:ring-ink/10"
        data-testid="diagnostic-text"
      />
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={find}
          disabled={busy || !text.trim()}
          data-testid="diagnostic-cauta"
          className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[14px] font-bold text-white transition-colors hover:bg-ink/85 disabled:opacity-50"
        >
          {busy ? "Caut…" : "Găsește exercițiile"}
        </button>
        {msg && (
          <p role={msg.ok ? "status" : "alert"} className={cn("text-[13px] font-semibold", msg.ok ? "text-ink" : "text-brand-ink")}>
            {msg.text}
          </p>
        )}
      </div>
    </section>
  );
}
