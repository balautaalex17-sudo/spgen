"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authApi } from "@/lib/auth-api";
import { profileApi, SEX_LABEL, type BodyProfileInput, type BodySex } from "@/lib/profile-api";
import { cn } from "@/lib/utils";
import { AuthHeading, Field, FormError, SubmitButton } from "./fields";

const SEXES: BodySex[] = ["female", "male"];
const EMPTY: BodyProfileInput = { sex: "", ageYears: "", weightKg: "", heightCm: "" };

/** Shown right after sign-up (and to any patient who skipped it): sex, age, weight, height. Also edits saved data. */
export function BodyProfileForm() {
  const router = useRouter();
  const [form, setForm] = useState<BodyProfileInput>(EMPTY);
  const [editing, setEditing] = useState(false);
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
        setForm({ sex: b.sex, ageYears: String(b.ageYears), weightKg: String(b.weightKg), heightCm: String(b.heightCm) });
        setEditing(true);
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
    setBusy(true);
    setError(null);
    const r = await profileApi.saveBody(form);
    if (r.ok) {
      // First time: on to picking a plan. Editing later: wherever the account belongs.
      const me = await authApi.me();
      router.replace(editing ? "/profil" : me.ok && me.data.account ? me.data.account.redirectTo : "/program");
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
      <Field label="Vârsta (ani)" name="age" type="number" inputMode="numeric" min={10} max={110} step={1} required value={form.ageYears} onChange={set("ageYears")} />
      <div className="grid grid-cols-2 gap-3">
        <Field label="Masa corporală (kg)" name="weight" inputMode="decimal" placeholder="72,5" required value={form.weightKg} onChange={set("weightKg")} />
        <Field label="Înălțimea (cm)" name="height" inputMode="decimal" placeholder="175" required value={form.heightCm} onChange={set("heightCm")} />
      </div>
      <FormError message={error} />
      <SubmitButton busy={busy}>{editing ? "Salvează" : "Continuă"}</SubmitButton>
    </form>
  );
}
