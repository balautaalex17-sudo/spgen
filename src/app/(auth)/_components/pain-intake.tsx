"use client";

// Sign-up step after the body data (Alex, 2026-12-05/06: "/start before alege plan", "daca nu e un diagnostic e un
// middle question zona avariata", "arata rau si e legat de sign up", then "combina asta cu cea mai noua varianta de
// pe main"): /date-corporale already asks the injured zone (Vlad's sign-up), so this card asks only for a doctor's
// diagnosis, shows the recommended exercises (the same list the Overview shows: src/lib/data/exercise-plan.ts; on
// Basic the Pro part is blurred) and the 3 safety questions, then saves to the account and opens /app.
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SAFETY_WHY } from "@/app/(pacient)/start/_components/safety-drawer";
import { SourceLine } from "@/app/(pacient)/start/_components/source-line";
import { DIAGNOSES, PROGRAMS, SAFETY_QUESTIONS, exercitii, type ZoneKey } from "@/lib/data/catalog";
import { diagnosisZone, exercisePlan, openCount } from "@/lib/data/exercise-plan";
import { injuryZone, type InjuryZoneKey } from "@/lib/data/injury-zones";
import { matchDiagnosis } from "@/lib/data/diagnosis-match";
import { setIntakeState, usePlanTier } from "@/lib/plan-access";
import { profileApi } from "@/lib/profile-api";
import { setPatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AuthHeading, FormError, TextButton } from "./fields";

type Path = "diagnostic" | "zona";
type Step = "intrebare" | "alegere" | "program" | "siguranta";

/** A choice row, the same look as the sex picker on /date-corporale. */
const choice = (on: boolean) =>
  cn(
    "flex w-full cursor-pointer flex-col rounded-xl border px-3.5 py-3 text-left transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ink/15",
    on ? "border-ink bg-sunken/60" : "border-hair hover:border-ink/25",
  );
const primary =
  "inline-flex h-11 w-full items-center justify-center rounded-full bg-brand text-[15px] font-bold text-ink shadow-[0_10px_24px_-12px_rgba(190,170,0,0.55)] transition-colors hover:bg-brand-ink disabled:opacity-50";
const answerBtn = "h-11 rounded-full border border-hair bg-white text-[15px] font-bold text-ink transition-colors hover:border-ink/40 hover:bg-sunken focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ink/15";
const lower = (s: string) => s.toLocaleLowerCase("ro");
const CATALOG_ZONES: readonly string[] = ["genunchi", "umar", "spate", "glezna"];

export function PainIntake() {
  const router = useRouter();
  const tier = usePlanTier();
  // The injured zone from /date-corporale; undefined while it loads.
  const [zone, setZone] = useState<InjuryZoneKey | null | undefined>(undefined);
  const [step, setStep] = useState<Step>("intrebare");
  const [path, setPath] = useState<Path | null>(null);
  const [dx, setDx] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [q, setQ] = useState(0);
  const [stop, setStop] = useState<(typeof SAFETY_QUESTIONS)[number] | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Signed out → sign in; trainers → their app; no body data or zone yet → that step first.
  useEffect(() => {
    let live = true;
    profileApi.getBody().then((r) => {
      if (!live) return;
      if (!r.ok) return router.replace(r.error.code === "patients_only" ? "/terapeut" : "/autentificare");
      if (!r.data.body?.injuryZone) return router.replace("/date-corporale");
      setZone(r.data.body.injuryZone);
    });
    return () => {
      live = false;
    };
  }, [router]);

  if (!zone) return <p className="py-10 text-center text-[14px] text-ink-2">Un moment…</p>;

  const useDx = path === "diagnostic" ? dx : null;
  const plan = exercisePlan(zone, useDx);
  const open = openCount(tier === "pro", plan.all.length);
  const zoneName = lower(injuryZone(zone).name);
  const back = (to: Step) => (
    <TextButton onClick={() => setStep(to)} className="mb-4 inline-flex items-center gap-1 no-underline">
      <ArrowLeft className="size-3.5" aria-hidden />
      Înapoi
    </TextButton>
  );

  function find() {
    const { match, redFlag } = matchDiagnosis(text);
    if (redFlag) return setMsg("Diagnosticul cere încă îngrijirea medicului. Întreabă-l când poți începe exercițiile acasă.");
    if (!match) return setMsg("Nu am recunoscut diagnosticul. Alege din listă afecțiunea care i se potrivește.");
    setMsg(null);
    setDx(match.key);
  }

  async function answer(yes: boolean) {
    if (yes) return setStop(SAFETY_QUESTIONS[q]);
    if (q + 1 < SAFETY_QUESTIONS.length) return setQ(q + 1);
    // All three "Nu": save to the account (a diagnosis moves the zone to its own), then the app.
    setBusy(true);
    setSaveError(null);
    const r = await profileApi.saveIntake({ diagnosisKey: useDx, diagnosisText: useDx ? text.trim() || null : null });
    setBusy(false);
    if (!r.ok) return setSaveError(r.error.message);
    setIntakeState(r.data.body.injuryZone, r.data.body.diagnosisKey);
    // The older screens (/start, the exercise pages) still read this device's choice.
    const z = r.data.body.injuryZone;
    setPatient({
      mode: plan.diagnosis ? "recuperare" : "preventie",
      diagnosis: plan.diagnosis?.key ?? null,
      ...(z && CATALOG_ZONES.includes(z) ? { zone: z as ZoneKey } : {}),
      safety: { durere: false, amorteala: false, umflatura: false },
    });
    router.replace("/app");
    router.refresh();
  }

  if (step === "intrebare") {
    return (
      <div data-testid="intrebare-diagnostic">
        <AuthHeading title="Ce te doare?">Ultimul pas: ne spui de unde pornim și îți arătăm exercițiile.</AuthHeading>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-[15px] font-bold text-ink">Ai primit un diagnostic de la medic?</legend>
          {(
            [
              ["diagnostic", "Da, am un diagnostic", "Îl scrii sau îl alegi din listă, iar exercițiile sunt pentru el."],
              ["zona", "Nu", `Pornim de la zona aleasă: ${zoneName}.`],
            ] as const
          ).map(([v, title, sub]) => (
            <label key={v} className={choice(path === v)} data-testid={`raspuns-${v}`}>
              <input type="radio" name="cale" value={v} checked={path === v} onChange={() => setPath(v)} className="sr-only" />
              <span className="text-[14.5px] font-bold text-ink">{title}</span>
              <span className="mt-0.5 text-[13px] leading-snug text-ink-2">{sub}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" disabled={!path} onClick={() => setStep(path === "diagnostic" ? "alegere" : "program")} className={cn(primary, "mt-6")} data-testid="continua">
          Continuă
        </button>
      </div>
    );
  }

  if (step === "alegere") {
    return (
      <div>
        {back("intrebare")}
        <AuthHeading title="Diagnosticul tău">Copiază-l din scrisoarea medicală sau alege-l din listă.</AuthHeading>
        <label className="text-[13px] font-semibold text-ink" htmlFor="diag-text">
          Ce a scris medicul
        </label>
        <textarea
          id="diag-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder="ex.: Entorsă de gleznă dreaptă gradul II"
          className="mt-1.5 w-full resize-none rounded-xl border border-hair bg-page/40 px-3.5 py-2.5 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-2/60 focus:border-ink/40 focus:bg-white focus:ring-3 focus:ring-ink/10"
          data-testid="diagnostic-text"
        />
        <TextButton onClick={find} disabled={!text.trim()} className="mt-2" data-testid="diagnostic-cauta">
          Caută în listă
        </TextButton>
        {msg && (
          <div className="mt-3">
            <FormError message={msg} />
          </div>
        )}
        <fieldset className="mt-5 flex flex-col gap-2">
          <legend className="mb-2 text-[13px] font-semibold text-ink">Diagnosticele pentru care avem program</legend>
          {DIAGNOSES.map((x) => (
            <label key={x.key} className={choice(dx === x.key)} data-testid={`diag-${x.key}`}>
              <input type="radio" name="diag" value={x.key} checked={dx === x.key} onChange={() => setDx(x.key)} className="sr-only" />
              <span className="text-[14px] leading-snug font-bold text-ink">{x.name}</span>
              <span className="text-[13px] text-ink-2">{x.detail}</span>
            </label>
          ))}
        </fieldset>
        <p className="mt-3 text-[13px] text-ink-2">
          Nu e în listă?{" "}
          <TextButton
            onClick={() => {
              setPath("zona");
              setStep("program");
            }}
            className="text-[13px]"
            data-testid="fara-diagnostic"
          >
            Continuă cu zona ta ({zoneName})
          </TextButton>
        </p>
        <button type="button" disabled={!dx} onClick={() => setStep("program")} className={cn(primary, "mt-6")} data-testid="continua">
          Continuă
        </button>
      </div>
    );
  }

  if (step === "program") {
    const d = plan.diagnosis;
    const moved = d && diagnosisZone(d) !== zone;
    return (
      <div data-testid="program-recomandat">
        {back(path === "diagnostic" ? "alegere" : "intrebare")}
        <AuthHeading title="Exercițiile recomandate">
          {d ? `Pentru „${d.name}” îți recomandăm aceste ${exercitii(plan.all.length)}.` : `Pentru ${zoneName} îți recomandăm aceste ${exercitii(plan.all.length)}.`}
          {moved ? ` Zona ta devine ${lower(injuryZone(diagnosisZone(d)).name)}.` : ""}
        </AuthHeading>
        <ol className="divide-y divide-hair border-y border-hair">
          {plan.all.map((e, i) => {
            const pro = i >= open;
            return (
              <li key={e.key} className="flex items-center gap-3 py-2.5 text-[14px]" data-pro={pro || undefined}>
                <span className="w-4 shrink-0 text-[13px] font-semibold text-ink-2 tnum">{i + 1}</span>
                <span className="min-w-0 flex-1" aria-hidden={pro || undefined} style={pro ? { filter: "blur(4px)" } : undefined}>
                  <span className="block leading-snug font-semibold text-ink">{e.name}</span>
                  <span className="block text-[12.5px] leading-snug text-ink-2">
                    {e.works} · {e.dose}
                  </span>
                </span>
                {pro && (
                  <span className="shrink-0 rounded-full bg-brand px-2 py-px text-[11px] font-bold text-ink">
                    Pro<span className="sr-only">: exercițiu inclus în Pro</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {open < plan.all.length && (
          <p className="mt-3 text-[13px] leading-snug text-ink-2" data-testid="program-pro">
            Planul Basic îți deschide primele {open}. Pe celelalte {plan.all.length - open} și corectarea cu camera le deblochezi cu Pro, din aplicație.
          </p>
        )}
        {d && <SourceLine source={PROGRAMS[d.program].source} className="mt-3" />}
        <button
          type="button"
          onClick={() => {
            setQ(0);
            setStop(null);
            setStep("siguranta");
          }}
          className={cn(primary, "mt-6")}
          data-testid="continua"
        >
          Continuă
        </button>
      </div>
    );
  }

  // Safety: one question at a time; any "Da" ends on the doctor message and saves nothing.
  if (stop) {
    return (
      <div data-testid="ecran-medic">
        <AuthHeading title="Mergi întâi la un medic">{SAFETY_WHY[stop.key]}</AuthHeading>
        <p className="text-[13.5px] leading-relaxed text-ink-2">Nu am salvat nimic. Când medicul îți spune că poți face mișcare, revino aici.</p>
        <button
          type="button"
          onClick={() => {
            setStop(null);
            setQ(0);
          }}
          className={cn(answerBtn, "mt-6 w-full")}
        >
          Răspunde din nou
        </button>
      </div>
    );
  }
  return (
    <div data-testid={`intrebare-${q + 1}`}>
      {back("program")}
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ink-2">Trei întrebări de siguranță</p>
        <p className="text-[13px] font-semibold text-ink-2 tnum">
          {q + 1} din {SAFETY_QUESTIONS.length}
        </p>
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden>
        {SAFETY_QUESTIONS.map((x, i) => (
          <span key={x.key} className={cn("h-1 flex-1 rounded-full transition-colors duration-300", i <= q ? "bg-ink" : "bg-sunken")} />
        ))}
      </div>
      <p className="mt-5 text-[20px] leading-[1.25] font-bold tracking-[-0.02em] text-ink text-balance" aria-live="polite">
        {SAFETY_QUESTIONS[q].question}
      </p>
      <p className="mt-2 text-[13.5px] text-ink-2">Un „Da” te trimite întâi la un medic.</p>
      {saveError && (
        <div className="mt-4">
          <FormError message={saveError} />
        </div>
      )}
      <div className="mt-6 grid grid-cols-2 gap-2">
        <button type="button" disabled={busy} onClick={() => answer(false)} className={cn(answerBtn, "disabled:opacity-60")} data-testid="raspuns-nu">
          {busy ? "Un moment…" : "Nu"}
        </button>
        <button type="button" disabled={busy} onClick={() => answer(true)} className={cn(answerBtn, "disabled:opacity-60")} data-testid="raspuns-da">
          Da
        </button>
      </div>
    </div>
  );
}
