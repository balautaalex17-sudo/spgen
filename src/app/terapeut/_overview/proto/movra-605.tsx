"use client";

// 605 "Week by week": the big card's hero is the 415 visx threshold chart, the operated knee against the
// healthy one with the gap filled. Scrub weeks 1-6 (470 Scrubber) or press play (shadcn Button): the marker
// walks the weeks, the gap number and the lead change, and on the body only the knee keeps its colour,
// as strong as that week's pain. The 407 check-in opens from the knee card.
import NumberFlow from "@number-flow/react";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Scrubber } from "@/components/scrubber";
import { Button } from "@/components/ui/button";
import { Body, Connector, KneeCard, Lead, WEEKS, useTurn } from "./movra-shared";
import { KneeGapChart } from "./movra-charts";
import { CheckInDialog } from "./movra-checkin";
import { HEALTHY } from "./movra-604";
import { IN, PanelBubble, TOP } from "./health-shared";
import type { ProtoProps } from "./shared";
import { C, box } from "../frame";

function leadForWeek(w: number): [string, string] {
  const gap = HEALTHY - WEEKS[w - 1].bend;
  if (w === 6) return ["Diferența față de stângul", "a scăzut de la 40° la 17°."];
  if (w === 1) return ["În prima săptămână", `îndoiai cu ${gap}° mai puțin.`];
  return [`În săptămâna ${w}`, `îndoiai cu ${gap}° mai puțin.`];
}

export function Movra605(_props: ProtoProps) {
  const [week, setWeek] = useState(6);
  const [playing, setPlaying] = useState(false);
  const [sent, setSent] = useState(false);
  const { frame, set } = useTurn();
  const wk = WEEKS[week - 1];
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const pick = (w: number) => {
    clearInterval(timer.current);
    setPlaying(false);
    setWeek(w);
  };
  /** Plays weeks 1 to 6, one every 750 ms; pressing again stops. */
  const play = () => {
    if (playing) return pick(week);
    let w = 1;
    setWeek(1);
    setPlaying(true);
    timer.current = setInterval(() => {
      w += 1;
      setWeek(w);
      if (w >= 6) pick(6);
    }, 750);
  };

  const stats = [
    { label: "Dreptul se îndoaie", v: wk.bend, unit: "°" },
    { label: "Stângul, sănătos", v: HEALTHY, unit: "°" },
    { label: "Diferența", v: HEALTHY - wk.bend, unit: "°" },
    { label: "Durerea", v: wk.pain, unit: " din 10" },
  ];
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      <Body frame={frame} set={set} pale reveal={[{ mask: "knee", strength: 0.35 + (wk.pain / 6) * 0.65 }]} preload={["knee"]} label={`Corpul tău; genunchiul drept are culoare, cât de tare durea în săptămâna ${week}`} />
      <KneeCard
        pain={wk.pain}
        sub={`Săptămâna ${week} din 12, media zilelor`}
        barsTitle="Pe săptămâni"
        bars={WEEKS.map((w) => ({ d: `S${w.w}`, v: w.pain }))}
        now={week - 1}
        trend={week === 1 ? "prima săptămână" : `${WEEKS[0].pain - wk.pain} mai puțin decât în S1`}
        footer={<CheckInDialog pain={3} sent={sent} onSend={() => setSent(true)} />}
      />
      <Connector fromX={332} frame={frame} />

      <div className="pointer-events-auto">
        <PanelBubble label="Genunchiul, săptămână cu săptămână" />
        <Lead x={IN} y={TOP} lines={leadForWeek(week)} note="date demonstrative · săptămânile 1-6 din 12 · măsurat de Irina la ședințe" />

        <Button
          data-ref="play"
          aria-label={playing ? "Oprește" : "Arată săptămânile pe rând"}
          onClick={play}
          className="absolute size-12 rounded-full"
          style={{ ...box(IN, 268, 48, 48), background: C.ink, color: "#fff" }}
        >
          {playing ? <Pause className="size-[18px]" strokeWidth={2} /> : <Play className="size-[18px] translate-x-px" strokeWidth={2} />}
        </Button>
        <div className="absolute" style={{ left: IN + 60, top: 270, width: 1098 - 60 }}>
          <Scrubber data-ref="week-scrubber" label="Săptămâna" min={1} max={6} step={1} ticks={4} value={week} onValueChange={pick} valueText={`${week} din 12`} />
        </div>

        <div className="absolute" style={{ left: IN, top: 348 }}>
          <KneeGapChart operated={WEEKS.map((w) => w.bend)} healthy={HEALTHY} week={week} width={1098} height={400} />
        </div>

        <dl data-ref="week-stats" className="absolute grid grid-cols-4" style={box(IN, 772, 1098, 72)}>
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-[13px]" style={{ color: C.mute }}>
                {s.label}
              </dt>
              <dd className="mt-1 text-[27px] leading-[30px] font-semibold tnum">
                <NumberFlow value={s.v} suffix={s.unit} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
