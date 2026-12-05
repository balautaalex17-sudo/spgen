"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SectionTitle } from "@/components/shell/bits";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { authApi, type Account } from "@/lib/auth-api";
import { DIAGNOSES } from "@/lib/data/catalog";
import { INJURY_ZONES, isInjuryZone, type InjuryZoneKey } from "@/lib/data/injury-zones";
import { UPGRADE_PATH, setZoneState } from "@/lib/plan-access";
import { PLAN_INFO, SESSION_PRICE_RON, priceLine } from "@/lib/plans";
import { planApi, profileApi, SEX_LABEL, type BodyProfile } from "@/lib/profile-api";
import { setPlanState, usePlanState } from "@/lib/use-plan";
import { cn } from "@/lib/utils";

const card = "rounded-3xl border border-hair bg-white p-5 sm:p-6";
const fmtDate = (iso: string) => new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Bucharest" }).format(new Date(iso));
const num = (n: number) => String(n).replace(".", ",");
const linkBtn = "inline-flex h-10 items-center rounded-full border border-hair bg-white px-4 text-[13.5px] font-semibold text-ink transition-colors hover:border-ink/30";

/** The patient's account, body data and plan, with plan change and cancel. */
export function Profile() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [body, setBody] = useState<BodyProfile | null | undefined>(undefined);

  useEffect(() => {
    let live = true;
    authApi.me().then((r) => {
      if (!live) return;
      const a = r.ok ? r.data.account : null;
      if (!a) return router.replace("/autentificare");
      if (a.role !== "user") return router.replace("/terapeut");
      setAccount(a);
    });
    profileApi.getBody().then((r) => live && setBody(r.ok ? r.data.body : null));
    return () => {
      live = false;
    };
  }, [router]);

  if (!account) return <p className="py-16 text-center text-[14px] text-ink-2">Un moment…</p>;

  return (
    <div className="pt-3 sm:pt-6">
      <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink sm:text-[32px]">Profilul tău</h1>
      <p className="mt-1 text-[14px] text-ink-2">
        {account.fullName || "Fără nume"} · {account.email}
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <PlanCard />
        <section className={card} aria-labelledby="date-titlu">
          <SectionTitle action={<Link href="/date-corporale" className="text-[13px] font-semibold text-ink-2 underline decoration-hair underline-offset-4 hover:text-ink">Modifică</Link>}>
            <span id="date-titlu">Datele tale</span>
          </SectionTitle>
          {body === undefined ? (
            <p className="mt-3 text-[14px] text-ink-2">Un moment…</p>
          ) : body === null ? (
            <p className="mt-3 text-[14px] text-ink-2">
              Nu le-ai completat încă.{" "}
              <Link href="/date-corporale" className="font-semibold text-ink underline decoration-hair underline-offset-4">
                Completează-le
              </Link>
            </p>
          ) : (
            <dl className="mt-3 grid grid-cols-2 gap-3">
              {[
                ["Sex", SEX_LABEL[body.sex]],
                ["Vârsta", body.birthDate ? `${body.ageYears} ani · ${fmtDate(body.birthDate)}` : `${body.ageYears} ani`],
                ["Masa corporală", `${num(body.weightKg)} kg`],
                ["Înălțimea", `${num(body.heightCm)} cm`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-page px-3.5 py-2.5">
                  <dt className="text-[12.5px] font-semibold text-ink-2">{k}</dt>
                  <dd className="mt-0.5 text-[17px] font-bold text-ink tnum">{v}</dd>
                </div>
              ))}
              <ZonePicker body={body} onSaved={setBody} />
            </dl>
          )}
        </section>
      </div>
    </div>
  );
}

function PlanCard() {
  const router = useRouter();
  const plan = usePlanState();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (plan.status !== "ready") return <section className={card}>Un moment…</section>;
  const sub = plan.subscription;
  const active = sub?.status === "active" ? sub : null;
  const dx = active?.plan === "pro" && active.diagnosisKey ? DIAGNOSES.find((d) => d.key === active.diagnosisKey) : undefined;

  async function cancel() {
    setBusy(true);
    const r = await planApi.cancel();
    setBusy(false);
    setConfirming(false);
    if (!r.ok) return toast(r.error.message);
    setPlanState(r.data.subscription);
    toast(`Planul ${PLAN_INFO[r.data.subscription.plan].name} a fost anulat`);
  }

  return (
    <section id="plan" className={cn(card, "scroll-mt-24")} aria-labelledby="plan-titlu" data-testid="profil-plan">
      <SectionTitle>
        <span id="plan-titlu">Planul tău</span>
      </SectionTitle>

      {active ? (
        <>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-[26px] font-extrabold tracking-[-0.03em] text-ink">{PLAN_INFO[active.plan].name}</p>
            <p className="text-[15px] font-semibold text-ink-2">{priceLine(active.plan)}</p>
          </div>
          <p className="mt-1 text-[13px] text-ink-2">Activ din {fmtDate(active.startedAt)}</p>
          <ul className="mt-4 flex flex-col gap-1.5">
            {PLAN_INFO[active.plan].features.map((f) => (
              <li key={f} className="text-[13.5px] text-ink">
                · {f}
              </li>
            ))}
          </ul>

          {active.plan === "pro" && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-page p-3.5">
                <p className="text-[12.5px] font-semibold text-ink-2">Diagnosticul</p>
                <p className="mt-0.5 text-[14px] font-bold text-ink">{dx ? dx.name : "Nu l-ai introdus încă"}</p>
                {active.diagnosisText && <p className="mt-1 line-clamp-2 text-[12.5px] text-ink-2">„{active.diagnosisText}”</p>}
                <Link href="/start" className="mt-2 inline-block text-[13px] font-semibold text-ink underline decoration-hair underline-offset-4">
                  {dx ? "Schimbă diagnosticul" : "Introdu diagnosticul"}
                </Link>
              </div>
              <div className="rounded-2xl bg-page p-3.5">
                <p className="text-[12.5px] font-semibold text-ink-2">Ședințe live</p>
                <p className="mt-0.5 text-[14px] font-bold text-ink">{SESSION_PRICE_RON} lei ședința</p>
                <Link href="/programari" className="mt-2 inline-block text-[13px] font-semibold text-ink underline decoration-hair underline-offset-4">
                  Programează-te
                </Link>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-hair pt-4">
            {active.plan === "basic" && (
              <Link href={UPGRADE_PATH} className={cn(linkBtn, "border-0 bg-brand text-ink hover:bg-brand-ink")} data-testid="upgrade-pro">
                Fă upgrade la Pro
              </Link>
            )}
            <Link href="/alege-plan" className={cn(linkBtn, "bg-ink text-white hover:bg-ink/85")} data-testid="schimba-planul">
              Schimbă planul
            </Link>
            <button type="button" onClick={() => setConfirming(true)} className={linkBtn} data-testid="anuleaza-planul">
              Anulează planul
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-3 text-[15px] text-ink">{sub ? `Planul ${PLAN_INFO[sub.plan].name} e anulat din ${fmtDate(sub.canceledAt ?? sub.startedAt)}.` : "Nu ai ales încă un plan."}</p>
          <p className="mt-1 text-[13px] text-ink-2">Până alegi, folosești planul Basic.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => router.push(UPGRADE_PATH)} className={cn(linkBtn, "border-0 bg-brand text-ink hover:bg-brand-ink")}>
              Fă upgrade la Pro
            </button>
            <button type="button" onClick={() => router.push("/alege-plan")} className={linkBtn}>
              Vezi planurile
            </button>
          </div>
        </>
      )}

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Anulezi planul {active ? PLAN_INFO[active.plan].name : ""}?</DialogTitle>
            <DialogDescription>
              {active?.plan === "pro"
                ? "Pierzi verificarea cu camera, programul după diagnostic și ședințele live programate, care se anulează. Poți alege din nou un plan oricând."
                : "Nu vei mai avea un plan activ. Poți alege din nou un plan oricând."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button type="button" onClick={() => setConfirming(false)} className={linkBtn}>
              Păstrez planul
            </button>
            <button type="button" onClick={cancel} disabled={busy} className={cn(linkBtn, "border-0 bg-brand text-ink hover:bg-brand-ink disabled:opacity-60")} data-testid="confirma-anularea">
              {busy ? "Un moment…" : "Da, anulează"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

/** The injured zone as a dropdown inside "Datele tale": picking one saves it at once (with the other saved data). */
function ZonePicker({ body, onSaved }: { body: BodyProfile; onSaved: (b: BodyProfile) => void }) {
  const [busy, setBusy] = useState(false);

  async function pick(zone: InjuryZoneKey) {
    if (!body.birthDate) return; // older rows: the full form asks for the birth date first
    setBusy(true);
    const r = await profileApi.saveBody({ sex: body.sex, birthDate: body.birthDate, weightKg: String(body.weightKg), heightCm: String(body.heightCm), injuryZone: zone });
    setBusy(false);
    if (!r.ok) return toast(r.error.message);
    if (r.data.body) onSaved(r.data.body);
    setZoneState(zone);
    toast("Zona accidentată a fost salvată. Exercițiile din Overview s-au schimbat.");
  }

  return (
    <div className="col-span-2 rounded-2xl bg-page px-3.5 py-2.5">
      <label htmlFor="profil-zona" className="text-[12.5px] font-semibold text-ink-2">
        Zona accidentată
      </label>
      {body.birthDate ? (
        <select
          id="profil-zona"
          value={body.injuryZone ?? ""}
          disabled={busy}
          onChange={(e) => isInjuryZone(e.target.value) && pick(e.target.value)}
          className="mt-1 h-10 w-full rounded-xl border border-hair bg-white px-2.5 text-[15px] font-bold text-ink outline-none focus:border-ink/40 focus:ring-3 focus:ring-ink/10 disabled:opacity-60"
          data-testid="profil-zona"
        >
          {!body.injuryZone && (
            <option value="" disabled>
              Alege zona
            </option>
          )}
          {INJURY_ZONES.map((z) => (
            <option key={z.key} value={z.key}>
              {z.name}
            </option>
          ))}
        </select>
      ) : (
        <p className="mt-0.5 text-[14px] text-ink">
          <Link href="/date-corporale" className="font-semibold underline decoration-hair underline-offset-4">
            Completează data nașterii și zona
          </Link>
        </p>
      )}
    </div>
  );
}
