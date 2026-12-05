"use client";

// 605 "Knee in focus, week by week": the body goes pale and only the right knee keeps its real colour, as
// strong as that week's pain. Scrub weeks 1-6 (470 Scrubber) or press play: the knee fades, the numbers
// roll, the bars fill in, the lead says what changed. The plan's 12 weeks run along the bottom.
import { Check, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Scrubber } from "@/components/scrubber";
import { Body, Connector, KneeCard, Lead, WEEKS, leadFor, useTurn } from "./movra-shared";
import { IN, PanelBubble, TOP } from "./health-shared";
import type { ProtoProps } from "./shared";
import { C, box } from "../frame";
import { ELEV, LAYER } from "../bubble";

const STOPS: Record<number, string> = { 3: "mers fără cârje", 8: "scări fără sprijin", 12: "finalul planului" };

function leadForWeek(w: number): [string, string] {
  const p = WEEKS[w - 1].pain;
  if (w === 6) return leadFor(3);
  if (w === 1) return ["În prima săptămână", `te durea ${p} din 10.`];
  return [`În săptămâna ${w}`, `te durea ${p} din 10.`];
}

export function Movra605(_props: ProtoProps) {
  const [week, setWeek] = useState(6);
  const [playing, setPlaying] = useState(false);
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

  const colW = (1098 - 5 * 12) / 6;
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      <Body frame={frame} set={set} pale reveal={[{ mask: "knee", strength: wk.pain / 6 }]} preload={["knee"]} label={`Corpul tău; doar genunchiul drept are culoare, cât de tare durea în săptămâna ${week}`} />
      <KneeCard
        pain={wk.pain}
        sub={`Săptămâna ${week} din 12, media zilelor`}
        barsTitle="Pe săptămâni"
        bars={WEEKS.map((w) => ({ d: `S${w.w}`, v: w.pain }))}
        now={week - 1}
        trend={week === 1 ? "prima săptămână" : `${WEEKS[0].pain - wk.pain} mai puțin decât în S1`}
        bend={wk.bend}
      />
      <Connector fromX={332} frame={frame} />

      <div className="pointer-events-auto">
        <PanelBubble label="Cum s-a schimbat genunchiul, săptămână cu săptămână" />
        <Lead x={IN} y={TOP} lines={leadForWeek(week)} note="date demonstrative · săptămânile 1-6 din 12" />

        {/* Week scrubber with play. */}
        <button
          type="button"
          data-ref="play"
          aria-label={playing ? "Oprește" : "Arată săptămânile pe rând"}
          onClick={play}
          className="grid place-items-center rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121818]"
          style={{ ...box(IN, 268, 48, 48), background: C.ink }}
        >
          {playing ? <Pause className="size-[18px]" strokeWidth={2} /> : <Play className="size-[18px] translate-x-px" strokeWidth={2} />}
        </button>
        <div className="absolute" style={{ left: IN + 60, top: 270, width: 1098 - 60 }}>
          <Scrubber data-ref="week-scrubber" label="Săptămâna" min={1} max={6} step={1} ticks={4} value={week} onValueChange={pick} valueText={`${week} din 12`} />
        </div>

        {/* One card per week; the chosen one is ringed. */}
        <div role="radiogroup" aria-label="Săptămâna" className="absolute flex" style={{ left: IN, top: 344, gap: 12 }}>
          {WEEKS.map((w) => {
            const on = w.w === week;
            return (
              <button
                key={w.w}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => pick(w.w)}
                className="flex flex-col rounded-[26px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121818]"
                style={{ width: colW, height: 270, padding: 18, background: LAYER.inner, boxShadow: on ? `inset 0 0 0 2px ${C.ink}, ${ELEV.inner}` : ELEV.inner, opacity: w.w > week ? 0.55 : 1, transition: "opacity 250ms" }}
              >
                <span className="flex items-center gap-2 text-[13px]" style={{ color: on ? C.ink : C.mute, fontWeight: on ? 600 : 400 }}>
                  {on && <span className="size-2.5 rounded-full" style={{ background: C.lime, boxShadow: `0 0 0 1.5px ${C.ink}` }} aria-hidden />}
                  Săptămâna {w.w}
                </span>
                <span className="mt-4 flex items-baseline gap-1">
                  <span className="text-[30px] leading-[33px] font-semibold tnum">{w.pain}</span>
                  <span className="text-[13px]" style={{ color: C.mute }}>
                    din 10 durere
                  </span>
                </span>
                <span className="mt-3 block h-2 rounded-full" style={{ background: LAYER.sunken, boxShadow: ELEV.sunken }} aria-hidden>
                  <span className="block h-full rounded-full" style={{ width: `${w.pain * 10}%`, background: C.dark }} />
                </span>
                <span className="mt-7 flex items-baseline gap-1">
                  <span className="text-[30px] leading-[33px] font-semibold tnum">{w.bend}°</span>
                  <span className="text-[13px]" style={{ color: C.mute }}>
                    îndoire
                  </span>
                </span>
                <span className="mt-3 block h-2 rounded-full" style={{ background: LAYER.sunken, boxShadow: ELEV.sunken }} aria-hidden>
                  <span className="block h-full rounded-full" style={{ width: `${(w.bend / 130) * 100}%`, background: C.dark }} />
                </span>
                {w.note && (
                  <span className="mt-auto flex items-center gap-1.5 text-[13px]" style={{ color: C.body }}>
                    <Check className="size-3.5" strokeWidth={2} aria-hidden /> {w.note}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* The whole plan: 12 weeks, done / now / to come, with its stops. */}
        <div data-ref="road" className="absolute" style={box(IN, 650, 1098, 194)}>
          <div className="flex items-baseline justify-between">
            <h5 className="text-[17px] leading-[23px] font-semibold">Drumul până la final</h5>
            <span className="text-[13px]" style={{ color: C.body }}>
              Următoarea oprire: scări fără sprijin, în săptămâna 8
            </span>
          </div>
          <div className="relative mt-8" style={{ height: 92 }}>
            <span className="absolute left-0 h-[3px] rounded-full" style={{ top: 13, width: "100%", background: LAYER.sunken }} aria-hidden />
            <span className="absolute left-0 h-[3px] rounded-full" style={{ top: 13, width: `${((week - 1) / 11) * 100}%`, background: C.ink, transition: "width 400ms cubic-bezier(0.23, 1, 0.32, 1)" }} aria-hidden />
            {Array.from({ length: 12 }, (_, i) => {
              const n = i + 1;
              const done = n < week;
              const now = n === week;
              return (
                <div key={n} className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: `${(i / 11) * 100}%`, top: 0 }}>
                  <span
                    className="grid size-[29px] place-items-center rounded-full text-[13px] font-semibold tnum"
                    style={{
                      background: now ? C.lime : done ? C.ink : LAYER.inner,
                      color: done ? "#fff" : C.ink,
                      boxShadow: now ? `0 0 0 2px ${C.ink}` : done ? undefined : `inset 0 0 0 1.5px ${n > 6 ? "#b9bab4" : C.mute}`,
                      borderStyle: "dashed",
                      transition: "background-color 250ms",
                    }}
                  >
                    {n}
                  </span>
                  {STOPS[n] && (
                    <span className="mt-2 max-w-[96px] text-center text-[13px] leading-[17px]" style={{ color: n <= 6 ? C.body : C.mute }}>
                      {STOPS[n]}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
