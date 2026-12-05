"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authApi } from "@/lib/auth-api";
import { profileApi, SEX_LABEL, type BodyProfileInput, type BodySex } from "@/lib/profile-api";
import { BASIC_ZONE_EXERCISES, INJURY_ZONES, injuryZone, isInjuryZone } from "@/lib/data/injury-zones";
import { setZoneState } from "@/lib/plan-access";
import { cn } from "@/lib/utils";
import { AuthHeading, Field, FormError, SubmitButton } from "./fields";

const SEXES: BodySex[] = ["female", "male"];
const EMPTY: BodyProfileInput = { sex: "", birthDate: "", weightKg: "", heightCm: "", injuryZone: "" };

/** Today as "YYYY-MM-DD" (local), the latest date the birth date picker allows. */
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Shown right after sign-up (and to any patient who skipped it): sex, birth date, height, weight and the injured zone.
 * Also edits saved data (from /profil). */
export function BodyProfileForm() {
  const router = useRouter();
  const [form, setForm] = useState<BodyProfileInput>(EMPTY);
  const [editing, setEditing] = useState(false);
  // Older accounts have a body row but no zone yet: after saving they continue the sign-up path, not back to /profil.
  const [complete, setComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    profileApi.getBody().then((r) => {
      if (!live) return;
      if (!r.ok) {
        if (r.error.code === "unauthorized") return router.replace("/autentificare");
        if (r.error.code === "patients_only") return router.replace("/terapeut");
        setError(r.error.message);
      } else if (r.data.body) {
        const b = r.data.body;
        setForm({ sex: b.sex, birthDate: b.birthDate ?? "", weightKg: String(b.weightKg), heightCm: String(b.heightCm), injuryZone: b.injuryZone ?? "" });
        setEditing(true);
        setComplete(!!b.birthDate && !!b.injuryZone);
      }
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [router]);

  const set = (k: keyof BodyProfileInput) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.sex) return setError("Alege sexul.");
    if (!form.injuryZone) return setError("Alege zona accidentată.");
    setBusy(true);
    setError(null);
    const r = await profileApi.saveBody(form);
    if (r.ok) {
      setZoneState(r.data.body.injuryZone);
      // First time: on to the app's Overview (Basic until a plan is bought). Editing later: back to the profile.
      const me = await authApi.me();
      router.replace(complete ? "/profil" : me.ok && me.data.account ? me.data.account.redirectTo : "/app");
      router.refresh();
      return;
    }
    setBusy(false);
    setError(r.error.message);
  }

  if (loading) return <p className="py-10 text-center text-[14px] text-ink-2">Un moment…</p>;

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <AuthHeading title={editing ? "Datele tale" : "Câteva date despre tine"}>
        {editing ? "Actualizează-le când se schimbă." : "Contul e gata. Ne ajută să potrivim exercițiile pentru tine; le poți schimba oricând."}
      </AuthHeading>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-[13px] font-semibold text-ink">Sex</legend>
        {SEXES.map((s) => (
          <label
            key={s}
            className={cn(
              "flex h-11 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-bold text-ink transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ink/15",
              form.sex === s ? "border-ink bg-sunken/60" : "border-hair hover:border-ink/25",
            )}
          >
            <input type="radio" name="sex" value={s} checked={form.sex === s} onChange={() => setForm((f) => ({ ...f, sex: s }))} className="sr-only" />
            {SEX_LABEL[s]}
          </label>
        ))}
      </fieldset>
      <Field label="Data nașterii" name="birth-date" type="date" autoComplete="bday" min="1916-01-01" max={todayIso()} required value={form.birthDate} onChange={set("birthDate")} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Înălțimea (cm)" name="height" inputMode="decimal" placeholder="175" required value={form.heightCm} onChange={set("heightCm")} />
        <Field label="Masa corporală (kg)" name="weight" inputMode="decimal" placeholder="72,5" required value={form.weightKg} onChange={set("weightKg")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="injury-zone" className="text-[13px] font-semibold text-ink">
          Zona accidentată
        </label>
        <select
          id="injury-zone"
          name="injury-zone"
          required
          value={form.injuryZone}
          onChange={(e) => setForm((f) => ({ ...f, injuryZone: isInjuryZone(e.target.value) ? e.target.value : "" }))}
          className="h-11 w-full rounded-xl border border-hair bg-page/40 px-3 text-[15px] text-ink outline-none transition-colors focus:border-ink/40 focus:bg-white focus:ring-3 focus:ring-ink/10"
        >
          <option value="" disabled>
            Alege zona
          </option>
          {INJURY_ZONES.map((z) => (
            <option key={z.key} value={z.key}>
              {z.name}
            </option>
          ))}
        </select>
      </div>
      <ZonePreview zone={form.injuryZone} />
      <FormError message={error} />
      <SubmitButton busy={busy}>{editing ? "Salvează" : "Continuă"}</SubmitButton>
    </form>
  );
}

/** The exercises the app gives for the picked zone: Basic sees the first few, Pro all of them. */
function ZonePreview({ zone }: { zone: BodyProfileInput["injuryZone"] }) {
  if (!zone) return null;
  const z = injuryZone(zone);
  return (
    <div className="rounded-2xl border border-hair bg-page/40 p-3.5" aria-live="polite">
      <p className="text-[13px] font-semibold text-ink">Exercițiile tale pentru {z.name.toLowerCase()}</p>
      <p className="mt-0.5 text-[12.5px] text-ink-2">{z.conditions}</p>
      <ol className="mt-2.5 flex flex-col gap-1">
        {z.exercises.map((ex, i) => (
          <li key={ex.id} className="flex items-baseline gap-2 text-[13.5px] text-ink">
            <span className="w-4 shrink-0 text-right text-[12px] tabular-nums text-ink-2">{i + 1}</span>
            <span className="min-w-0 flex-1">{ex.name}</span>
            {i >= BASIC_ZONE_EXERCISES && <span className="shrink-0 rounded-full bg-brand px-2 py-px text-[11px] font-bold text-ink">Pro</span>}
          </li>
        ))}
      </ol>
      <p className="mt-2.5 text-[12.5px] text-ink-2">
        Planul Basic îți arată primele {BASIC_ZONE_EXERCISES}; Pro le deblochează pe toate, cu corectarea mișcării prin cameră.
      </p>
    </div>
  );
}
