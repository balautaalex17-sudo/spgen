"use client";

// 604 "Check-in": Movra's phone becomes the big card on the right. The knee card on the left is tied to the
// body's right knee by a line; the knee wears a lime ring that grows with the pain you set. One body: the
// detailed Blender body in the centre column, in its own colours.
import { useState } from "react";
import { Body, CheckIn, Connector, DAYS, KneeCard, KneeRing, Lead, leadFor, trendVsMonday, useTurn } from "./movra-shared";
import { IN, PanelBubble, TOP } from "./health-shared";
import type { ProtoProps } from "./shared";

export function Movra604(_props: ProtoProps) {
  const [pain, setPain] = useState(3);
  const { frame, set } = useTurn();
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      <Body frame={frame} set={set} pale={false} label={`Corpul tău, genunchiul drept marcat: durere ${pain} din 10`} />
      <KneeRing frame={frame} pain={pain} />
      <KneeCard pain={pain} sub="După genuflexiuni · azi, 18:40" barsTitle="Ultimele 7 zile" bars={[...DAYS, { d: "Azi", v: pain }]} trend={trendVsMonday(pain)} />
      <Connector fromX={332} frame={frame} />
      <div className="pointer-events-auto">
        <PanelBubble label="Check-in de azi" />
        <Lead x={IN} y={TOP} lines={leadFor(pain)} note="date demonstrative · săpt. 6 din 12 · check-in de azi" />
        <CheckIn pain={pain} setPain={setPain} />
      </div>
    </div>
  );
}
