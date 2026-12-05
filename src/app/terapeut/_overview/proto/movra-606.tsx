"use client";

// 606 "The muscles around the knee": four 466 morphing cards, one per muscle group, each with its strength
// against the healthy leg and its trend (412 Bklit line, compact). Pointing at a card turns the body to that muscle and colours
// it; opening it grows the card into its history as a 412 Bklit projection line toward Irina's 90% goal and
// the exercises that work it (information only: exercises run in the Plan tab). Sample data.
import NumberFlow from "@number-flow/react";
import { useState } from "react";
import { exerciseBySlug } from "@/lib/data/catalog";
import { Body, Connector, DAYS, KneeCard, Lead, bestFrame, trendVsMonday, useTurn } from "./movra-shared";
import { ProjectionChart } from "./movra-charts";
import { CheckInDialog } from "./movra-checkin";
import { MorphCard } from "./movra-morph";
import { IN, PanelBubble, TOP } from "./health-shared";
import type { ProtoProps } from "./shared";
import { C } from "../frame";

/** Strength of the operated leg as % of the healthy one, weeks 1-6 (sample, "measured by Irina"). */
const MUSCLES = [
  { mask: "quadriceps_r", name: "Coapsa din față", sub: "cvadricepsul, îndreaptă genunchiul", vals: [38, 42, 47, 52, 57, 62], ex: ["genuflexiune-pe-un-picior", "extensie-genunchi-cu-banda"] },
  { mask: "hamstrings_r", name: "Coapsa din spate", sub: "ischiogambierii, frânează genunchiul", vals: [55, 60, 64, 69, 74, 78], ex: ["pod-fesier"] },
  { mask: "gluteal_r", name: "Fesierii", sub: "țin genunchiul să nu cadă înăuntru", vals: [60, 65, 70, 75, 80, 84], ex: ["pod-fesier", "pasi-laterali-cu-banda"] },
  { mask: "calf_r", name: "Gamba", sub: "te ține în echilibru", vals: [70, 73, 77, 81, 85, 88], ex: ["echilibru-pe-un-picior", "ridicari-pe-varfuri"] },
].map((m) => ({ ...m, frame: bestFrame([m.mask]), exNames: m.ex.map((s) => exerciseBySlug(s)?.name ?? s) }));
const MASKS = MUSCLES.map((m) => m.mask);
const GOAL = 90;
const CW = (1098 - 12) / 2;
const CH = (576 - 12) / 2;

export function Movra606(_props: ProtoProps) {
  const [sel, setSel] = useState(0);
  const [sent, setSent] = useState(false);
  const { frame, set, turnTo } = useTurn(MUSCLES[0].frame);
  const m = MUSCLES[sel];
  const preview = (i: number) => {
    if (i === sel) return;
    setSel(i);
    turnTo(MUSCLES[i].frame);
  };
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      <Body frame={frame} set={set} pale reveal={MASKS.map((k) => ({ mask: k, strength: k === m.mask ? 1 : 0 }))} preload={MASKS} label={`Corpul tău: ${m.name.toLowerCase()} colorată, ${m.vals[5]}% din forța piciorului sănătos`} />
      <KneeCard pain={3} sub="După genuflexiuni · azi, 18:40" barsTitle="Ultimele 7 zile" bars={[...DAYS, { d: "Azi", v: 3 }]} trend={trendVsMonday(3)} footer={<CheckInDialog pain={3} sent={sent} onSend={() => setSent(true)} />} />
      <Connector fromX={332} frame={frame} />

      <div className="pointer-events-auto">
        <PanelBubble label="Mușchii din jurul genunchiului" />
        <Lead x={IN} y={TOP} lines={["Coapsa din față e cea mai slabă:", "62% din forța piciorului sănătos."]} note="date demonstrative · forța măsurată de Irina la ședințe, față de piciorul stâng" />

        {MUSCLES.map((mu, i) => {
          const now = mu.vals[mu.vals.length - 1];
          return (
            <MorphCard
              key={mu.mask}
              dataRef={`muscle-${i}`}
              at={[IN + (i % 2) * (CW + 12), 268 + Math.floor(i / 2) * (CH + 12), CW, CH]}
              title={mu.name}
              sub={mu.sub}
              active={i === sel}
              onPreview={() => preview(i)}
              detailWidth={680}
              detail={
                <>
                  <ProjectionChart values={mu.vals} goal={GOAL} unit="%" width={616} height={260} label={`Forța, ${mu.vals.join(", ")} la sută în săptămânile 1-6; ținta e ${GOAL} în săptămâna 12`} />
                  <p className="mt-5 text-[15px] leading-[22px]" style={{ color: C.body }}>
                    Ținta Irinei: {GOAL}% din piciorul sănătos în săptămâna 12. O lucrezi în: {mu.exNames.join(", ")}.
                  </p>
                </>
              }
            >
              <div className="flex items-end justify-between gap-4">
                <div className="shrink-0">
                  <p className="text-[30px] leading-[33px] font-semibold tnum">
                    <NumberFlow value={now} suffix="%" />
                  </p>
                  <p className="mt-1 text-[13px]" style={{ color: C.mute }}>
                    din forța piciorului sănătos
                  </p>
                  <p className="mt-3 text-[13px]" style={{ color: C.body }}>
                    de la {mu.vals[0]}% în săptămâna 1
                  </p>
                </div>
                <ProjectionChart compact values={mu.vals} goal={GOAL} unit="%" width={300} height={150} label={`${mu.name}: ${mu.vals.join(", ")} la sută în săptămânile 1-6, spre ${GOAL}`} />
              </div>
            </MorphCard>
          );
        })}
      </div>
    </div>
  );
}
