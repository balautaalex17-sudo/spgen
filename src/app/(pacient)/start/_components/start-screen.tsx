"use client";

import { ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Anatomy, AnatomyCredit } from "@/components/three/anatomy";
import { SectionTitle } from "@/components/shell/bits";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DIAGNOSES, ZONES, exercitii, type ZoneKey } from "@/lib/data/catalog";
import { PRO_EXERCISE_COUNT } from "@/lib/plans";
import { planApi } from "@/lib/profile-api";
import { setPatient, usePatient } from "@/lib/store";
import { setPlanState, usePlanState } from "@/lib/use-plan";
import { cn } from "@/lib/utils";
import { programExercises, programFor, type Mode } from "./choice";
import { DiagnosisInput } from "./diagnosis-input";
import { ProgramSummary } from "./program-summary";
import { SAFETY_START, SafetyDrawer, type SafetyState } from "./safety-drawer";

const BADGES = ZONES.map((z) => ({ zone: z.key, label: z.name }));

const PAIN_LINE = (p: number) =>
  p === 0
    ? "Nu te doare deloc: programul începe cu mișcări ușoare."
    : p <= 3
      ? "Durere mică: poți începe programul."
      : p <= 6
        ? "Durere medie: lucrează încet și oprește-te dacă durerea crește."
        : "Durere mare: la întrebările care urmează, răspunde cu grijă.";

/** Screen 2: pick a zone (prevention) or an injury, see the program it opens, answer 3 safety questions. */
export function StartScreen() {
  const saved = usePatient();
  const router = useRouter();
  const planState = usePlanState();
  const sub = planState.status === "ready" ? planState.subscription : null;
  const isPro = sub?.status === "active" && sub.plan === "pro";

  // Local picks stay null until the person picks; until then the saved choice shows.
  const [tabPick, setTabPick] = useState<Mode | null>(null);
  const [zonePick, setZonePick] = useState<ZoneKey | null>(null);
  const [dxPick, setDxPick] = useState<string | null>(null);
  const [pain, setPain] = useState(2);
  const [open, setOpen] = useState(false);
  const [safety, setSafety] = useState<SafetyState>(SAFETY_START);

  // Someone who never answered the safety questions starts on the body.
  // Pro opens on the diagnosis; Basic (and visitors) work by zone, the diagnosis tab only shows what Pro adds.
  const tab: Mode = tabPick ?? (isPro && (saved.mode === "recuperare" || saved.safety === null) ? "recuperare" : "preventie");
  const locked = tab === "recuperare" && !isPro;
  const zone = zonePick ?? saved.zone;
  const dx = DIAGNOSES.find((d) => d.key === (dxPick ?? saved.diagnosis)) ?? DIAGNOSES[0];
  const bodyZone = tab === "preventie" ? zone : dx.zone;
  const program = tab === "preventie" ? programFor("preventie", zone, null) : programFor("recuperare", dx.zone, dx.key);
  const count = programExercises(program).length;

  const pickZone = (z: ZoneKey) => {
    if (tab === "preventie") return setZonePick(z);
    // On the injury tab the body picks the first injury of that zone, unless one there is already picked.
    if (dx.zone !== z) setDxPick(DIAGNOSES.find((d) => d.zone === z)?.key ?? dx.key);
  };

  const start = () => {
    setSafety(SAFETY_START);
    setOpen(true);
  };

  const save = () => {
    // Pro: the diagnosis also goes to the account, so the program follows the patient to other devices.
    if (isPro && tab === "recuperare" && sub?.diagnosisKey !== dx.key) {
      void planApi.setDiagnosis({ text: sub?.diagnosisText ?? "", diagnosisKey: dx.key }).then((r) => r.ok && setPlanState(r.data.subscription));
    }
    setPatient({
      mode: tab,
      zone: bodyZone,
      diagnosis: tab === "recuperare" ? dx.key : null,
      safety: { durere: false, amorteala: false, umflatura: false },
    });
    setOpen(false);
    // Signed-in patients continue in /app; visitors keep the older program screen.
    router.push(planState.status === "ready" && sub?.status === "active" ? "/app#plan" : "/program");
  };


  return (
    <Tabs value={tab} onValueChange={(v) => setTabPick(v as Mode)} className="gap-0 pt-5 sm:pt-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-[30px] leading-[1.05] font-bold tracking-[-0.03em] text-ink sm:text-[34px]">Ce te doare?</h1>
          <p className="mt-2 max-w-[62ch] text-[14.5px] leading-snug text-ink-2">
            Alege zona sau accidentarea, iar noi îți arătăm programul potrivit și de unde vine.
          </p>
        </div>
        <TabsList className="h-11 w-full rounded-full bg-sunken p-1 group-data-horizontal/tabs:h-11 sm:w-fit">
          {(
            [
              ["preventie", "Prevenție"],
              ["recuperare", "După accidentare"],
            ] as const
          ).map(([v, label]) => (
            <TabsTrigger
              key={v}
              value={v}
              data-testid={`tab-${v}`}
              className="h-full rounded-full px-5 text-[14px] font-semibold text-ink-2 hover:text-ink data-active:bg-white data-active:text-ink data-active:shadow-[0_1px_2px_rgba(26,24,20,0.08),0_0_0_1px_var(--hair)]"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </header>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-5">
        {/* One 3D body for both tabs. On phones the injury tab hides it (kept mounted: unmounting drei's Html badges mid-render throws). */}
        <div className={cn("min-w-0 lg:sticky lg:top-20", tab === "recuperare" && "max-lg:hidden")} data-testid="corp-coloana">
          <div
            className="relative h-[460px] overflow-hidden rounded-3xl border border-hair bg-white lg:h-[600px] [&_canvas]:touch-pan-y! [&_div]:touch-pan-y!"
            data-testid="corp-3d"
          >
            <Anatomy mode="corp" rotate badges={BADGES} selected={bodyZone} onPick={pickZone} />
            <p className="pointer-events-none absolute top-3.5 left-4 rounded-full bg-white/90 px-2.5 py-1 text-[12px] font-semibold text-ink-2">
              {tab === "preventie" ? "Atinge o zonă. Trage în lateral ca să rotești corpul." : "Zona accidentării tale"}
            </p>
          </div>
          <AnatomyCredit className="mt-2 px-1" />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <TabsContent value="preventie" className="flex flex-col gap-2.5">
            <SectionTitle count={ZONES.length}>Unde vrei să previi o accidentare?</SectionTitle>
            <div className="grid grid-cols-2 gap-2" role="group" aria-label="Zone">
              {ZONES.map((z, i) => {
                const on = zone === z.key;
                const n = programExercises(programFor("preventie", z.key, null)).length;
                return (
                  <button
                    key={z.key}
                    type="button"
                    data-testid={`zona-${z.key}`}
                    aria-pressed={on}
                    onClick={() => setZonePick(z.key)}
                    className={cn(
                      "flex min-h-14 items-center gap-3 rounded-2xl border bg-white px-3 py-2.5 text-left transition-[border-color,box-shadow] duration-150",
                      on ? "border-ink shadow-[0_0_0_1px_var(--ink)]" : "border-hair hover:border-ink/30",
                    )}
                  >
                    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[12.5px] font-bold text-white tnum transition-colors", on ? "bg-brand" : "bg-ink")}>
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[14.5px] leading-tight font-bold text-ink">{z.name}</span>
                      <span className="block text-[12.5px] text-ink-2">{exercitii(n)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="recuperare" className="flex flex-col gap-2.5">
            {locked ? (
              <ProLocked />
            ) : (
            <>
            <DiagnosisInput savedText={sub?.diagnosisText ?? ""} onMatched={(key) => setDxPick(key)} />
            <SectionTitle count={DIAGNOSES.length}>Sau alege din listă</SectionTitle>
            <div className="flex flex-col gap-3">
              {ZONES.map((z) => {
                const list = DIAGNOSES.filter((d) => d.zone === z.key);
                if (!list.length) return null;
                return (
                  <div key={z.key} role="group" aria-label={z.name}>
                    <div className="px-1 pb-1.5 text-[12.5px] font-semibold text-ink-2">{z.name}</div>
                    <div className="overflow-hidden rounded-2xl border border-hair bg-white">
                      {list.map((d, i) => {
                        const on = dx.key === d.key;
                        return (
                          <button
                            key={d.key}
                            type="button"
                            data-testid={`diag-${d.key}`}
                            aria-pressed={on}
                            onClick={() => setDxPick(d.key)}
                            className={cn(
                              "flex min-h-14 w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors",
                              i > 0 && "border-t border-hair",
                              on ? "bg-page" : "hover:bg-page",
                            )}
                          >
                            <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-full border-2 transition-colors", on ? "border-brand" : "border-hair")} aria-hidden>
                              <span className={cn("size-2 rounded-full transition-transform duration-150", on ? "scale-100 bg-brand" : "scale-0")} />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[14px] leading-snug font-bold text-ink">{d.name}</span>
                              <span className="block text-[13px] text-ink-2">{d.detail}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
            </>
            )}
          </TabsContent>

          {!locked && <ProgramSummary program={program} />}

          {!locked && (
          <>
          <section className="rounded-3xl border border-hair bg-white px-4 pt-4 pb-3.5 sm:px-5" aria-labelledby="durere-acum">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 id="durere-acum" className="text-[14.5px] font-bold text-ink">
                  Cât te doare acum, de la 0 la 10?
                </h2>
                <span className="text-[24px] leading-none font-bold text-ink tnum" aria-hidden>
                  {pain}
                </span>
              </div>
              <Slider
                value={[pain]}
                min={0}
                max={10}
                step={1}
                aria-labelledby="durere-acum"
                onValueChange={(v) => setPain(Array.isArray(v) ? v[0] : (v as number))}
                className="mt-3.5 [&_[data-slot=slider-range]]:bg-ink [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:border-ink [&_[data-slot=slider-thumb]]:after:-inset-3 [&_[data-slot=slider-track]]:h-1.5"
              />
              <p className="mt-2.5 text-[12.5px] text-ink-2">{PAIN_LINE(pain)}</p>
            </div>
          </section>

          {/* Only this slim bar floats on desktop, so it never hides a whole card. */}
          <div data-testid="continua-bara" className="z-20 flex items-center gap-3 rounded-3xl border border-hair bg-white/95 py-2.5 pr-2.5 pl-4 shadow-[0_14px_30px_-20px_rgba(26,24,20,0.4)] backdrop-blur sm:pl-5 lg:sticky lg:bottom-4">
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-bold text-ink">{program.name}</div>
              <div className="truncate text-[12.5px] text-ink-2">
                {exercitii(count)}, întâi 3 întrebări
              </div>
            </div>
            <button
              type="button"
              data-testid="continua"
              onClick={start}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-brand px-5 text-[14.5px] font-bold text-white transition-colors hover:bg-brand-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px"
            >
              Continuă
              <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
          </>
          )}
        </div>
      </div>

      <SafetyDrawer open={open} onOpenChange={setOpen} state={safety} onState={setSafety} onClear={save} programName={program.name} />
    </Tabs>
  );
}

/** The diagnosis tab for Basic: what Pro adds, and the way there. */
function ProLocked() {
  return (
    <section className="rounded-3xl border border-hair bg-white p-5" data-testid="diagnostic-blocat">
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
        <Lock className="size-4" aria-hidden />
        Inclus în Pro
      </div>
      <h2 className="mt-2 text-[18px] font-bold tracking-[-0.02em] text-ink">Program după diagnosticul medicului</h2>
      <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">
        Scrii diagnosticul primit la consult și primești {PRO_EXERCISE_COUNT} exerciții țintite pentru recuperare, fiecare cu animație și verificare cu camera.
        Cu Basic alegi zona din tabul „Prevenție”.
      </p>
      <Link href="/alege-plan" className="mt-4 inline-flex h-10 items-center rounded-full bg-brand px-4 text-[14px] font-bold text-white hover:bg-brand-ink">
        Vezi planul Pro
      </Link>
    </section>
  );
}
