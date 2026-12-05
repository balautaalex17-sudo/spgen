"use client";

// Plan: the patient's exercise plan (Andrei, knee after ACL surgery). The plan is split by the equipment
// this device says the patient has: "Poți face acum" and the exercises that wait for a missing object.
// One exercise at a time moves in the centre column, with the camera start as the one lime action.
import { Camera, Check, ClipboardList, Lock, Pause, Play, PlayCircle, ShoppingBag, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { equipmentByKey, exercitii, groupByEquipment, zoneByKey, type Exercise } from "@/lib/data/catalog";
import { THERAPIST } from "@/lib/data/sample";
import { usePatient } from "@/lib/store";
import { usePlanProgram } from "@/lib/use-plan-program";
import { TrackingWindow } from "@/app/(pacient)/exercitiu/_components/tracking-window";
import { AREA, AppLink, C, Chips, ContactPill, HeadCard, MetaBoxes, Panel, PillRow, ScrollBox } from "../frame";
import type { OverviewModel } from "../model";
import { ExerciseCard, sourceShort } from "./plan-cards";
import { PlanFigure } from "./plan-figure";

/** The program runs 12 weeks (the left card's "săpt. 6 / 12"). */
const WEEKS = 12;

type Filter = "toate" | "acum" | "echipament";

/** Centre column (AREA.centre, x 352-694, y 88-889): caption, the moving figure, the actions. */
const FIG_AREA = { x: 352, y: 220, w: 342, h: 596 };
/** Actions sit on the contact row's line (y 829-889) in the left column. */
const ACT_Y = 831;

/** Panel body (AREA.body): the plan list on the left, the picked exercise on the right. */
const LIST = { x: 742, w: 454 }; // three 146 cards and two 8 px gaps
const DET = { x: 1228, w: 660 }; // to PANEL_RIGHT (1888)
const BODY_Y = 340;
const BODY_B = 865;

export function PlanTab({ m }: { m: OverviewModel }) {
  const owned = usePatient().equipment;
  // The account's plan picks the program (Pro: the diagnosis's 8, Basic: the zone's 6); visitors see the sample.
  const { program, plan, diagnosisName } = usePlanProgram(m.program);
  const [tracking, setTracking] = useState(false);
  const { now, locked } = groupByEquipment(program, owned);
  const lockedList = locked.flatMap((g) => g.exercises);
  const all = [...now, ...lockedList];
  const missing = new Map(locked.flatMap((g) => g.exercises.map((e) => [e.slug, g.equipment] as const)));

  const [filter, setFilter] = useState<Filter>("toate");
  const [picked, setPicked] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  // Derived every render: the stored equipment arrives after the first paint and can move exercises.
  const ex: Exercise = all.find((e) => e.slug === picked) ?? now[0] ?? all[0];
  const need = missing.get(ex.slug);
  const order = program.exercises.indexOf(ex.slug) + 1;
  const zone = zoneByKey(program.zone);

  const showNow = filter !== "echipament";
  const showLocked = filter !== "acum";
  // A filter that hides the picked exercise moves the centre to the first one it shows.
  const applyFilter = (f: Filter) => {
    setFilter(f);
    const group = f === "acum" ? now : f === "echipament" ? lockedList : all;
    if (group.length && !group.some((e) => e.slug === ex.slug)) setPicked(group[0].slug);
  };

  const card = (e: Exercise, isLocked: boolean) => {
    const on = e.slug === ex.slug;
    const eq = equipmentByKey(e.equipment);
    return (
      <ExerciseCard
        key={e.slug}
        e={e}
        tone={on ? "dark" : isLocked ? "old" : "rec"}
        dataRef={`plan-card-${e.slug}`}
        onClick={() => setPicked(e.slug)}
        pressed={on}
        label={`${e.name}${isLocked ? `, îți trebuie ${eq.short}` : ""}`}
        mark={isLocked ? <Lock className="size-[16px]" strokeWidth={1.5} /> : <PlayCircle className="size-[17px]" strokeWidth={1.5} />}
        foot={
          isLocked ? (
            <>
              <ShoppingBag className="size-3.5" strokeWidth={1.8} aria-hidden /> {eq.name}
            </>
          ) : (
            <>
              <Check className="size-3.5" strokeWidth={1.8} aria-hidden /> {e.equipment === "nimic" ? "fără echipament" : eq.name}
            </>
          )
        }
      />
    );
  };

  return (
    <>
      {/* ---- Centre: the picked exercise ---- */}
      <div data-ref="plan-caption" className="absolute" style={{ left: 364, top: 92, width: 318 }}>
        <div className="text-[14px] tnum" style={{ color: C.mute }}>
          {order} din {program.exercises.length} · {need ? `îți trebuie ${need.short}` : "poți face acum"}
        </div>
        <h3 className="mt-1.5 text-[28px] leading-[32px] font-normal tracking-[-0.01em] text-balance">{ex.name}</h3>
        <div className="mt-2 text-[15px]" style={{ color: C.body }}>
          {ex.dose}
        </div>
      </div>
      <PlanFigure ex={ex} area={FIG_AREA} paused={paused} />
      <div className="absolute flex items-center justify-center gap-1.5" style={{ left: AREA.centre.x, top: ACT_Y, width: AREA.centre.w, height: 56 }}>
        {need ? (
          <AppLink
            href="#marketplace"
            data-ref="plan-primary"
            aria-label={`Îți trebuie ${need.short}: vezi în Marketplace`}
            className="flex h-[56px] items-center gap-2 rounded-full px-5 text-[15px] font-medium whitespace-nowrap"
            style={{ background: C.lime }}
          >
            <ShoppingBag className="size-[18px]" strokeWidth={1.6} aria-hidden />
            Vezi în Marketplace
          </AppLink>
        ) : (
          plan === "pro" ? (
            <button
              type="button"
              onClick={() => setTracking(true)}
              data-ref="plan-primary"
              className="flex h-[56px] items-center gap-2 rounded-full px-5 text-[15px] font-medium whitespace-nowrap"
              style={{ background: C.lime }}
            >
              <Camera className="size-[18px]" strokeWidth={1.6} aria-hidden />
              Începe cu camera
            </button>
          ) : (
            <Link
              href="/alege-plan"
              data-ref="plan-primary"
              aria-label="Verificarea cu camera e în Pro: vezi planul Pro"
              className="flex h-[56px] items-center gap-2 rounded-full px-5 text-[15px] font-medium whitespace-nowrap"
              style={{ background: C.lime }}
            >
              <Lock className="size-[18px]" strokeWidth={1.6} aria-hidden />
              Camera e în Pro
            </Link>
          )
        )}
        <Link
          href={`/exercitiu/${ex.slug}`}
          data-ref="plan-demo"
          aria-label={`Cum se face: ${ex.name}`}
          className="flex h-[56px] items-center rounded-full px-5 text-[15px] font-medium whitespace-nowrap"
          style={{ background: C.row }}
        >
          Cum se face
        </Link>
      </div>

      {/* ---- Right: the plan ---- */}
      <PillRow
        items={[
          { key: "toate", label: "Tot planul", icon: <ClipboardList className="size-4" strokeWidth={1.5} aria-hidden />, on: filter === "toate", onClick: () => applyFilter("toate") },
          { key: "acum", label: "Poți face acum", icon: <Check className="size-4" strokeWidth={1.5} aria-hidden />, on: filter === "acum", onClick: () => applyFilter("acum") },
          { key: "echipament", label: "Cu echipament", icon: <ShoppingBag className="size-4" strokeWidth={1.5} aria-hidden />, on: filter === "echipament", onClick: () => applyFilter("echipament") },
          ...(plan === "pro"
            ? [{ key: "diagnostic", label: diagnosisName ? "Schimbă diagnosticul" : "Introdu diagnosticul", icon: <Stethoscope className="size-4" strokeWidth={1.5} aria-hidden />, href: "/start" }]
            : plan === "basic"
              ? [{ key: "pro", label: "Diagnostic și cameră: Pro", icon: <Lock className="size-4" strokeWidth={1.5} aria-hidden />, href: "/alege-plan" }]
              : []),
        ]}
        add={{ href: "#marketplace", label: "Adaugă echipament din Marketplace" }}
      />
      <Panel label="Planul tău" />
      <HeadCard
        line={`Săptămâna ${m.patient.week} din ${WEEKS}`}
        title={plan ? `Planul ${plan === "pro" ? "Pro" : "Basic"}:` : "Planul tău:"}
        sub={diagnosisName ?? zone.name}
        badge={{
          icon: paused ? <Play className="size-5" strokeWidth={1.5} /> : <Pause className="size-5" strokeWidth={1.5} />,
          label: paused ? "Pornește animația" : "Oprește animația",
          onClick: () => setPaused((p) => !p),
        }}
      />
      <ContactPill initials={THERAPIST.initials} line1="Plan făcut de" line2={THERAPIST.name} msgHref="#help" msgLabel="Scrie-i despre plan" />
      <MetaBoxes
        a={
          <>
            Program
            <br />
            după {sourceShort(program.source)}
          </>
        }
      />
      <Chips
        items={[
          { label: "Exerciții", value: all.length, on: true },
          { label: "Poți acum", value: now.length, on: true },
          { label: "Cu echipament", value: lockedList.length },
        ]}
      />

      {/* The plan, grouped: what you can do now, then what waits for an object. Three cards a row. */}
      <ScrollBox x={LIST.x} y={BODY_Y - 4} w={LIST.w} h={BODY_B - BODY_Y + 4} className="pb-2">
        <div data-ref="plan-list" className="flex flex-col">
          {showNow && (
            <>
              <div className="pt-1 pb-2.5 text-[15px] font-semibold">
                Poți face acum <span className="font-normal tnum" style={{ color: C.mute }}>{now.length}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {now.length ? (
                  now.map((e) => card(e, false))
                ) : (
                  <p className="w-full rounded-[28px] px-5 py-4 text-[15px] leading-[22px]" style={{ background: C.issue, color: C.body }}>
                    Fiecare exercițiu cere un obiect pe care nu îl ai încă.
                  </p>
                )}
              </div>
            </>
          )}
          {showLocked && (
            <>
              <div className={`${showNow ? "pt-5" : "pt-1"} pb-2.5 text-[15px] font-semibold`}>
                Cu echipament <span className="font-normal tnum" style={{ color: C.mute }}>{lockedList.length}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {lockedList.length ? (
                  lockedList.map((e) => card(e, true))
                ) : (
                  <p className="w-full rounded-[28px] px-5 py-4 text-[15px] leading-[22px]" style={{ background: C.issue, color: C.body }}>
                    Ai tot ce îți trebuie pentru plan.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </ScrollBox>

      {/* How the picked exercise is done, what the camera checks, the targets and the missing objects. */}
      <ScrollBox x={DET.x} y={BODY_Y - 4} w={DET.w} h={BODY_B - BODY_Y + 4}>
        <div className="flex flex-col">
          <div className="pt-1 pb-2.5 text-[15px] font-semibold">Exercițiul ales</div>
          <div className="flex gap-2">
            <article data-ref="plan-steps" className="relative min-w-0 flex-1 rounded-[26px] px-6 pt-5 pb-5" style={{ background: C.issue }}>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="text-[20px] leading-[24px] font-medium">Pașii</h3>
                <span className="text-[13px] tnum" style={{ color: C.mute }}>
                  {ex.steps.length} pași
                </span>
              </div>
              <ol className="mt-3 list-decimal pl-5 text-[15px] leading-[22px]" style={{ color: C.body }}>
                {ex.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </article>
            <article data-ref="plan-checks" className="relative w-[236px] shrink-0 rounded-[26px] px-6 pt-5 pb-5" style={{ background: C.issue }}>
              <h3 className="text-[20px] leading-[24px] font-medium">Ce verifică aplicația</h3>
              <ul className="mt-3 flex flex-col gap-1.5 text-[15px] leading-[21px]" style={{ color: C.body }}>
                {ex.measures.map((s) => (
                  <li key={s} className="first-letter:uppercase">
                    {s}
                  </li>
                ))}
              </ul>
            </article>
          </div>

          <div className="pt-6 pb-2.5 text-[15px] font-semibold">Ținte</div>
          <div data-ref="plan-targets" className="flex flex-wrap gap-1.5">
            {ex.targets.map((t) => (
              <div key={t.label} className="flex h-[54px] shrink-0 items-center gap-1.5 rounded-full px-5 text-[15px] whitespace-nowrap" style={{ background: C.issue }}>
                <span style={{ color: C.mute }}>{t.label}</span>
                <span className="font-medium tnum">{t.value}</span>
              </div>
            ))}
          </div>

          <div className="pt-6 pb-2.5 text-[15px] font-semibold">{locked.length ? "Îți trebuie echipament" : "Echipament"}</div>
          <div data-ref="plan-equipment" className="flex flex-wrap content-start gap-1.5">
            {locked.length ? (
              locked.map((g) => {
                const on = need?.key === g.equipment.key;
                return (
                  <AppLink
                    key={g.equipment.key}
                    href="#marketplace"
                    data-ref={`plan-need-${g.equipment.key}`}
                    aria-label={`${g.equipment.name}: ${exercitii(g.exercises.length)} în plan. Vezi în Marketplace`}
                    className="flex h-[54px] shrink-0 items-center gap-2.5 rounded-full pr-3 pl-5 text-[15px] whitespace-nowrap"
                    style={{ background: on ? "#fefefe" : C.issue }}
                  >
                    {g.equipment.name}
                    <span className="grid size-[28px] place-items-center rounded-full text-[12px] font-semibold tnum" style={{ background: on ? C.lime : "#e6e6e2", color: on ? C.ink : C.mute }}>
                      {String(g.exercises.length).padStart(2, "0")}
                    </span>
                  </AppLink>
                );
              })
            ) : (
              <div className="flex h-[54px] items-center rounded-full px-5 text-[15px]" style={{ background: C.issue }}>
                Ai tot ce îți trebuie: {exercitii(all.length)}, toate le poți face acum.
              </div>
            )}
          </div>
        </div>
      </ScrollBox>
      {tracking && plan === "pro" && <TrackingWindow ex={ex} onClose={() => setTracking(false)} />}
    </>
  );
}
