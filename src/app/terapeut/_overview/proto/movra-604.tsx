"use client";

// 604 "Progress": the big card tells the patient where the knee is. Hero: 412 Bklit projection line (knee
// bend weeks 1-6, dotted on to the week-12 goal). Under it three 466 morphing cards that grow into the
// detail (pain by week, the gap to the healthy knee as the 415 threshold chart, what comes next). The daily
// check-in (407) opens from the knee card. One body: the body-hd Blender body, pale, the knee in colour.
import { Check } from "lucide-react";
import { useState } from "react";
import { Body, Connector, DAYS, KneeCard, Lead, WEEKS, trendVsMonday, useTurn } from "./movra-shared";
import { KneeGapChart, PainBars, ProjectionChart } from "./movra-charts";
import { CheckInDialog } from "./movra-checkin";
import { MorphCard } from "./movra-morph";
import { IN, PanelBubble, TOP } from "./health-shared";
import type { ProtoProps } from "./shared";
import { C, box } from "../frame";

export const HEALTHY = 135;
const W = 1098;
const CARD_Y = 640;
const CARD_W = (W - 24) / 3;

export function Movra604(_props: ProtoProps) {
  const [pain, setPain] = useState(3);
  const [sent, setSent] = useState(false);
  const { frame, set } = useTurn();
  const bends = WEEKS.map((w) => w.bend);
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      <Body frame={frame} set={set} pale reveal={[{ mask: "knee", strength: 0.5 + pain / 14 }]} preload={["knee"]} label="Corpul tău; genunchiul drept are culoare" />
      <KneeCard
        pain={pain}
        sub={sent ? "Check-in de azi, trimis" : "După genuflexiuni · azi, 18:40"}
        barsTitle="Ultimele 7 zile"
        bars={[...DAYS, { d: "Azi", v: pain }]}
        trend={trendVsMonday(pain)}
        footer={<CheckInDialog pain={pain} sent={sent} onSend={(v) => (setPain(v), setSent(true))} />}
      />
      <Connector fromX={332} frame={frame} />

      <div className="pointer-events-auto">
        <PanelBubble label="Progresul genunchiului" />
        <Lead x={IN} y={TOP} lines={["Îndoi genunchiul la 118°,", "mai ai 12° până la țintă."]} note="date demonstrative · săptămâna 6 din 12 · ținta Irinei: 130° în săptămâna 12" />

        <div className="absolute" style={box(IN, 262, W, 360)}>
          <div className="flex items-baseline justify-between">
            <h5 className="text-[17px] leading-[23px] font-semibold">Cât îndoi genunchiul, pe săptămâni</h5>
            <span className="text-[13px]" style={{ color: C.body }}>
              Punctat: unde ajungi dacă ții ritmul
            </span>
          </div>
          <ProjectionChart values={bends} goal={130} unit="°" width={W} height={326} label="Îndoirea genunchiului: 95, 102, 108, 111, 115 și 118 de grade în săptămânile 1-6; ținta e 130 în săptămâna 12" />
        </div>

        <MorphCard
          dataRef="card-pain"
          at={[IN, CARD_Y, CARD_W, 204]}
          title="Durerea"
          sub="media zilelor, pe săptămâni"
          detail={
            <>
              <PainBars items={WEEKS.map((w) => ({ d: `S${w.w}`, v: w.pain }))} width={616} height={190} label="Durerea pe săptămâni" />
              <p className="mt-5 text-[15px] leading-[22px]" style={{ color: C.body }}>
                A scăzut de la 6 la 3 din 10. În săptămâna 3, când ai lăsat cârjele, a stat pe loc o săptămână.
              </p>
            </>
          }
        >
          <p className="flex items-baseline gap-1">
            <span className="text-[30px] leading-[33px] font-semibold tnum">3</span>
            <span className="text-[13px]" style={{ color: C.mute }}>
              din 10
            </span>
          </p>
          <p className="mt-1 text-[13px]" style={{ color: C.body }}>
            de la 6 în prima săptămână
          </p>
        </MorphCard>

        <MorphCard
          dataRef="card-gap"
          at={[IN + CARD_W + 12, CARD_Y, CARD_W, 204]}
          title="Față de genunchiul sănătos"
          sub="cât îndoi dreptul față de stângul"
          detail={
            <>
              <KneeGapChart operated={bends} healthy={HEALTHY} week={6} width={616} height={300} />
              <p className="mt-5 text-[15px] leading-[22px]" style={{ color: C.body }}>
                Stângul se îndoaie la {HEALTHY}°. Diferența s-a micșorat de la 40° la 17°.
              </p>
            </>
          }
          detailWidth={680}
        >
          <p className="flex items-baseline gap-1">
            <span className="text-[30px] leading-[33px] font-semibold tnum">17°</span>
            <span className="text-[13px]" style={{ color: C.mute }}>
              diferență
            </span>
          </p>
          <p className="mt-1 text-[13px]" style={{ color: C.body }}>
            de la 40° în prima săptămână
          </p>
        </MorphCard>

        <MorphCard
          dataRef="card-next"
          at={[IN + 2 * (CARD_W + 12), CARD_Y, CARD_W, 204]}
          title="Următorul pas"
          sub="din planul Irinei"
          detailWidth={560}
          detail={
            <ol className="flex flex-col gap-4 text-[15px] leading-[22px]">
              {[
                { w: 3, t: "Mers fără cârje", done: true },
                { w: 8, t: "Urci scările fără să te ții" },
                { w: 10, t: "Genuflexiune pe un picior, fără durere" },
                { w: 12, t: "Testul de forță cu Irina, finalul planului" },
              ].map((s) => (
                <li key={s.w} className="flex items-baseline gap-4">
                  <span className="w-[112px] shrink-0" style={{ color: C.mute }}>
                    Săptămâna {s.w}
                  </span>
                  <span className={s.done ? "flex items-center gap-1.5" : "font-semibold"} style={{ color: s.done ? C.body : C.ink }}>
                    {s.done && <Check className="size-4" strokeWidth={2} aria-hidden />}
                    {s.t}
                    {s.done && ", făcut"}
                  </span>
                </li>
              ))}
            </ol>
          }
        >
          <p className="text-[22px] leading-[27px] font-semibold">Scări fără sprijin</p>
          <p className="mt-1 text-[13px]" style={{ color: C.body }}>
            în săptămâna 8, peste două săptămâni
          </p>
        </MorphCard>
      </div>
    </div>
  );
}
