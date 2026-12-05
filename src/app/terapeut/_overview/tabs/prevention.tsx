"use client";

// Prevention: exercises for a pain in one place, without a diagnosis. The body shows one marker per
// zone (count = exercises in that zone's prevention program); the patient picks a zone, answers the
// three safety questions, and only three "Nu" open the exercises. Any "Da" sends them to a doctor first.
// Nothing here asks for or names a diagnosis: no program names, no exercise blurbs written for patients
// after surgery, no guesses at causes.
import { ArrowUpDown, ArrowUpRight, Bone, Check, Footprints, Lock, PersonStanding, PlayCircle, ShoppingBag, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { MuscleFigure, type FigureMarker } from "@/components/three/muscle-figure";
import { PREVENTION_PROGRAM, PROGRAMS, SAFETY_QUESTIONS, SOURCES, ZONES, equipmentByKey, exerciseBySlug, exercitii, zoneByKey, type ZoneKey } from "@/lib/data/catalog";
import { THERAPIST } from "@/lib/data/sample";
import { setPatient } from "@/lib/store";
import { useActivePlan } from "@/lib/use-plan";
import { AREA, C, Chips, ContactPill, HeadCard, MetaBoxes, PH, PW, Panel, PillRow, SectionLabel, box } from "../frame";
import type { OverviewModel } from "../model";
import { ExerciseCard, sourcePublisher, sourceShort } from "./plan-cards";

type QKey = (typeof SAFETY_QUESTIONS)[number]["key"];
type Answers = Partial<Record<QKey, boolean>>;

const ZONE_ICON: Record<ZoneKey, React.ReactNode> = {
  genunchi: <Bone strokeWidth={1.6} />,
  umar: <PersonStanding strokeWidth={1.6} />,
  spate: <ArrowUpDown strokeWidth={1.6} />,
  glezna: <Footprints strokeWidth={1.6} />,
};
/** How the patient says it: "Te doare: Genunchiul". */
const ZONE_THE: Record<ZoneKey, string> = { genunchi: "Genunchiul", umar: "Umărul", spate: "Spatele", glezna: "Glezna" };

/** The body, placed as on Overview's patient stage: it runs to the stage's foot. */
const FIG = { x: 352, y: 75, w: 358, h: PH - 75 };
/** The head card's lime badge (705,165, 58 wide): the connector ends on its left edge. */
const BADGE = { x: 733, y: 194 };
/** Panel body columns: three equal columns of 374 with 12 px gaps fill x 742-1888. */
const COL = 374;
const GAP = 12;
const ROW1 = { label: 340, y: 368, h: 200 };
const ROW2 = { label: 592, y: 620, h: AREA.body.y + AREA.body.h - 620 };
const r2 = (v: number) => Math.round(v * 100) / 100;

/** The exercises in a zone's prevention program. */
const zoneExercises = (z: ZoneKey) => PROGRAMS[PREVENTION_PROGRAM[z]].exercises.map((s) => exerciseBySlug(s)!).filter(Boolean);

export function PreventionTab({ m }: { m: OverviewModel }) {
  // A new pain: start on the first zone that is not already in the patient's own plan.
  const [zone, setZone] = useState<ZoneKey>(() => (ZONES.find((z) => z.key !== m.program.zone) ?? ZONES[0]).key);
  const [answers, setAnswers] = useState<Partial<Record<ZoneKey, Answers>>>({});
  const [showLink, setShowLink] = useState(true);
  const [anchor, setAnchor] = useState<[number, number] | null>(null);
  const onExpandedMove = useCallback((x: number, y: number) => setAnchor([x, y]), []);

  const z = zoneByKey(zone);
  const program = PROGRAMS[PREVENTION_PROGRAM[zone]];
  const exercises = zoneExercises(zone);
  const a = answers[zone] ?? {};
  const answered = SAFETY_QUESTIONS.filter((q) => a[q.key] !== undefined).length;
  const yes = SAFETY_QUESTIONS.filter((q) => a[q.key] === true);
  const state: "intrebari" | "liber" | "medic" = yes.length ? "medic" : answered === SAFETY_QUESTIONS.length ? "liber" : "intrebari";
  const source = SOURCES[program.source];

  // Basic: the zone whose questions were all answered "Nu" becomes the plan (the Plan tab shows its 6).
  const plan = useActivePlan();
  useEffect(() => {
    if (state === "liber" && plan === "basic") setPatient({ mode: "preventie", zone, diagnosis: null, safety: { durere: false, amorteala: false, umflatura: false } });
  }, [state, plan, zone]);

  const pick = (k: ZoneKey) => {
    setZone(k);
    setShowLink(true);
  };
  const answer = (q: QKey, v: boolean) => setAnswers((prev) => ({ ...prev, [zone]: { ...prev[zone], [q]: v } }));
  const reset = () => setAnswers((prev) => ({ ...prev, [zone]: {} }));

  const markers: FigureMarker[] = ZONES.map((zz) => {
    const n = zoneExercises(zz.key).length;
    return { key: zz.key, anchor: zz.anchor, count: n, label: `${zz.name}: ${exercitii(n)} de prevenție`, icon: ZONE_ICON[zz.key], expanded: zz.key === zone };
  });

  // Connector from the picked marker (canvas px) to the badge, the same curve as Overview's.
  const connector =
    showLink && anchor
      ? (() => {
          const ax = FIG.x + anchor[0];
          const ay = FIG.y + anchor[1];
          return `M${r2(ax)},${r2(ay)} C${r2(ax + 150)},${r2(ay - 30)} ${BADGE.x - 70},${BADGE.y + 150} ${BADGE.x - 28},${BADGE.y}`;
        })()
      : null;

  // Second row: the exercise cards share the first two columns; the source card sits in the third.
  const body = AREA.body;
  const srcX = body.x + 2 * (COL + GAP);
  const exW = srcX - GAP - body.x;

  return (
    <>
      {/* ---- Centre: the body with one marker per zone ---- */}
      {/* Clipped at the stage's foot, so the page never scrolls. */}
      <div data-ref="prev-figure" className="overflow-hidden" style={box(FIG.x, FIG.y, FIG.w, PH - FIG.y)}>
        <div style={box(0, 0, FIG.w, FIG.h)}>
          <MuscleFigure markers={markers} onPick={(k) => pick(k as ZoneKey)} onExpandedMove={onExpandedMove} />
        </div>
      </div>
      {/* Lower legs fade into a frosted band, as on Overview. */}
      <div
        aria-hidden
        className="pointer-events-none absolute"
        style={{ left: 427, top: 738, width: 210, height: 74, backdropFilter: "blur(6px)", background: "linear-gradient(180deg, rgba(236,236,232,0) 0%, rgba(236,236,232,0.75) 35%, rgba(236,236,232,0.75) 70%, rgba(236,236,232,0) 100%)" }}
      />
      {connector && (
        <svg aria-hidden className="pointer-events-none absolute top-0 left-0" width={PW} height={PH} style={{ zIndex: 10 }}>
          <path data-connector d={connector} fill="none" stroke="#ffffff" strokeWidth={1.6} />
        </svg>
      )}

      {/* ---- Right: the zone ---- */}
      <PillRow
        items={ZONES.map((zz) => ({
          key: zz.key,
          label: zz.name,
          icon: <span className="grid place-items-center [&_svg]:size-4">{ZONE_ICON[zz.key]}</span>,
          on: zz.key === zone,
          onClick: () => pick(zz.key),
        }))}
        add={{ href: "#help", label: "Te doare altundeva? Scrie-i kinetoterapeutului" }}
      />
      <Panel label="Prevenție" />
      <HeadCard
        line="Fără diagnostic"
        title="Te doare:"
        sub={ZONE_THE[zone]}
        badge={{ icon: <X className="size-5" strokeWidth={1.5} />, label: showLink ? "Ascunde legătura cu corpul" : "Arată pe corp", onClick: () => setShowLink((s) => !s) }}
      />
      <ContactPill initials={THERAPIST.initials} line1="Ai o întrebare?" line2={THERAPIST.name} msgHref="#help" msgLabel="Scrie-i kinetoterapeutului" />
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
          { label: "Exerciții", value: exercises.length, on: true },
          { label: "Răspunsuri", value: `${answered}/${SAFETY_QUESTIONS.length}`, on: state === "liber" },
          { label: "Zone", value: ZONES.length },
        ]}
      />

      {/* First row: the three safety questions. */}
      <SectionLabel x={body.x} y={ROW1.label}>
        Întâi, trei întrebări
      </SectionLabel>
      {SAFETY_QUESTIONS.map((q, i) => (
        <article key={q.key} data-ref={`prev-q-${i + 1}`} className="rounded-[26px]" style={{ ...box(body.x + i * (COL + GAP), ROW1.y, COL, ROW1.h), background: C.issue }}>
          <h3 className="absolute w-[280px] text-[20px] leading-[25px] font-medium" style={{ left: 22, top: 20 }}>
            {q.question}
          </h3>
          <span className="absolute text-[13px] tnum" style={{ right: 20, top: 25, color: C.mute }}>
            {i + 1} / {SAFETY_QUESTIONS.length}
          </span>
          <div role="group" aria-label={q.question} className="absolute flex gap-1.5" style={{ left: 16, bottom: 16 }}>
            {[false, true].map((v) => {
              const on = a[q.key] === v;
              return (
                <button
                  key={String(v)}
                  type="button"
                  data-ref={`prev-q-${i + 1}-${v ? "da" : "nu"}`}
                  aria-pressed={on}
                  onClick={() => answer(q.key, v)}
                  className="h-[48px] min-w-[88px] rounded-full px-5 text-[15px] font-medium"
                  style={{ background: on ? C.dark : C.card, color: on ? "#fff" : C.ink }}
                >
                  {v ? "Da" : "Nu"}
                </button>
              );
            })}
          </div>
        </article>
      ))}

      {/* Second row: the exercises (open only after three "Nu"), or the doctor first. */}
      <SectionLabel x={body.x} y={ROW2.label}>
        {state === "medic" ? "Întâi la medic" : `Exerciții pentru ${z.name.toLocaleLowerCase("ro")}`}
      </SectionLabel>
      {state === "medic" ? (
        <article data-ref="prev-doctor" className="rounded-[26px]" style={{ ...box(body.x, ROW2.y, body.w, ROW2.h), background: C.issue }}>
          <h3 className="absolute text-[21px] leading-[26px] font-medium" style={{ left: 22, top: 20 }}>
            Mergi întâi la un medic
          </h3>
          <span className="absolute text-[13px]" style={{ right: 20, top: 25, color: C.mute }}>
            {yes.length} din {SAFETY_QUESTIONS.length} cu „Da”
          </span>
          <p className="absolute w-[720px] text-[15px] leading-[23px]" style={{ left: 22, top: 62, color: C.body }}>
            Ai răspuns „Da” la: {yes.map((q) => q.short.toLocaleLowerCase("ro")).join(", ")}. Cu un „Da”, e mai bine să te vadă întâi un medic, așa că nu îți arătăm exercițiile acum. Când
            medicul îți spune că poți face mișcare, revino aici.
          </p>
          <button
            type="button"
            data-ref="prev-reset"
            onClick={reset}
            className="absolute h-[48px] rounded-full px-6 text-[15px] font-medium"
            style={{ left: 16, bottom: 16, background: C.card }}
          >
            Răspunde din nou
          </button>
        </article>
      ) : (
        <>
          {/* ExerciseCard is 146 wide (shared with Plan); here the cards share the two columns evenly. */}
          <div
            className="absolute flex [&>*]:min-w-0 [&>*]:flex-1 [&>*]:!w-auto [&>*>span:nth-child(3)]:right-[14px] [&>*>span:nth-child(3)]:!w-auto"
            style={{ ...box(body.x, ROW2.y, exW, ROW2.h), gap: GAP }}
          >
            {exercises.map((e, i) => {
              const eq = equipmentByKey(e.equipment);
              const open = state === "liber";
              // Until three "Nu", the cards keep their place but show no exercise: names come after the questions.
              return open ? (
                <ExerciseCard
                  key={e.slug}
                  e={e}
                  tone="rec"
                  height={ROW2.h}
                  dataRef={`prev-ex-${e.slug}`}
                  href={`/exercitiu/${e.slug}`}
                  label={`${e.name}: vezi cum se face`}
                  mark={<PlayCircle className="size-[17px]" strokeWidth={1.5} />}
                  foot={
                    <>
                      {e.equipment === "nimic" ? <Check className="size-3.5" strokeWidth={1.8} aria-hidden /> : <ShoppingBag className="size-3.5" strokeWidth={1.8} aria-hidden />}
                      {e.equipment === "nimic" ? "fără echipament" : eq.name}
                    </>
                  }
                />
              ) : (
                <ExerciseCard
                  key={e.slug}
                  e={e}
                  tone="old"
                  height={ROW2.h}
                  dataRef={`prev-ex-${i + 1}`}
                  title={`Exercițiul ${i + 1}`}
                  corner=""
                  mark={<Lock className="size-[16px]" strokeWidth={1.5} />}
                  foot="după întrebări"
                />
              );
            })}
          </div>
          <article data-ref="prev-source" className="flex flex-col rounded-[26px]" style={{ ...box(srcX, ROW2.y, COL, ROW2.h), background: C.issue, padding: "22px 22px 22px 22px" }}>
            <div className="text-[13px]" style={{ color: C.mute }}>
              Program după
            </div>
            <a href={source.url} target="_blank" rel="noopener noreferrer" data-ref="prev-source-link" className="mt-1.5 text-[20px] leading-[25px] font-medium underline decoration-[#c9cac7] decoration-1 underline-offset-[3px]">
              {source.title}
              <ArrowUpRight className="ml-0.5 inline size-[18px] -translate-y-px" strokeWidth={1.6} aria-hidden />
              <span className="sr-only"> (se deschide într-o filă nouă)</span>
            </a>
            <div className="mt-1.5 text-[14px] leading-[20px]" style={{ color: C.mute }}>
              {sourcePublisher(program.source)}
            </div>
            <p className="mt-auto text-[15px] leading-[23px]" style={{ color: C.body }}>
              {state === "liber"
                ? "Pentru prevenție, nu tratament. Dacă te doare mai tare, oprește-te."
                : "Răspunde întâi la cele trei întrebări. Apoi poți deschide exercițiile."}
            </p>
          </article>
        </>
      )}
    </>
  );
}
