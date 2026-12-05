"use client";

// 606 "Today's plan on the body": the big card lists today's exercises; pick one and the body turns to show
// the muscles it works, in their real colour, with the rest of the body pale. The knee card stays on the
// left with its line to the knee (it fades when the body turns its back).
import { useState } from "react";
import { exerciseBySlug } from "@/lib/data/catalog";
import { Body, Connector, DAYS, KneeCard, Lead, PrimaryButton, bestFrame, trendVsMonday, useTurn } from "./movra-shared";
import { IN, PanelBubble, TOP } from "./health-shared";
import type { ProtoProps } from "./shared";
import { C, box } from "../frame";
import { ELEV, LAYER } from "../bubble";

const PLAN = [
  { slug: "genuflexiune-pe-un-picior", masks: ["quadriceps_r", "gluteal_r"], works: "Coapsa din față și fesierii" },
  { slug: "echilibru-pe-un-picior", masks: ["calf_r", "gluteal_r"], works: "Gamba și fesierii" },
  { slug: "pod-fesier", masks: ["gluteal_r", "hamstrings_r"], works: "Fesierii și coapsa din spate" },
  { slug: "extensie-genunchi-cu-banda", masks: ["quadriceps_r"], works: "Coapsa din față" },
].map((p) => ({ ...p, ex: exerciseBySlug(p.slug)!, frame: bestFrame(p.masks) }));
const ALL_MASKS = [...new Set(PLAN.flatMap((p) => p.masks))];

export function Movra606(_props: ProtoProps) {
  const [sel, setSel] = useState(0);
  const { frame, set, turnTo } = useTurn(PLAN[0].frame);
  const p = PLAN[sel];
  const pick = (i: number) => {
    setSel(i);
    turnTo(PLAN[i].frame);
  };
  return (
    <div className="pointer-events-none absolute inset-0" style={{ zIndex: 40 }}>
      <Body frame={frame} set={set} pale reveal={ALL_MASKS.map((m) => ({ mask: m, strength: p.masks.includes(m) ? 1 : 0 }))} preload={ALL_MASKS} label={`Corpul tău: ${p.ex.name} lucrează ${p.works.toLowerCase()}`} />
      <KneeCard pain={3} sub="După genuflexiuni · azi, 18:40" barsTitle="Ultimele 7 zile" bars={[...DAYS, { d: "Azi", v: 3 }]} trend={trendVsMonday(3)} />
      <Connector fromX={332} frame={frame} />

      <div className="pointer-events-auto">
        <PanelBubble label="Planul de azi" />
        <Lead x={IN} y={TOP} lines={["Azi ai 4 exerciții,", "cam 20 de minute."]} note="date demonstrative · planul de la Irina Pavel" />

        <div role="radiogroup" aria-label="Exercițiul de azi" className="absolute flex flex-col" style={{ left: IN, top: 268, width: 520, gap: 12 }}>
          {PLAN.map((it, i) => {
            const on = i === sel;
            return (
              <button
                key={it.slug}
                type="button"
                role="radio"
                aria-checked={on}
                data-ref={`plan-${i}`}
                onClick={() => pick(i)}
                className="flex items-center gap-4 rounded-[26px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121818]"
                style={{ height: 135, padding: "0 22px", background: LAYER.inner, boxShadow: on ? `inset 0 0 0 2px ${C.ink}, ${ELEV.inner}` : ELEV.inner }}
              >
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-full text-[15px] font-semibold tnum"
                  style={{ background: on ? C.lime : LAYER.sunken, boxShadow: on ? `0 0 0 2px ${C.ink}` : ELEV.sunken }}
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[17px] leading-[23px] font-semibold">{it.ex.name}</span>
                  <span className="block text-[13px]" style={{ color: C.mute }}>
                    {it.ex.dose}
                  </span>
                  <span className="mt-2 block text-[15px]" style={{ color: C.body }}>
                    {it.works}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div data-ref="plan-detail" className="absolute flex flex-col" style={box(IN + 520 + 48, 268, 1098 - 520 - 48, 576)}>
          <p className="text-[13px]" style={{ color: C.mute }}>
            Ce lucrează, colorat pe corp
          </p>
          <h4 className="mt-1 text-[30px] leading-[33px] font-light">{p.works}</h4>
          <h5 className="mt-8 text-[15px] font-semibold">Cum se face</h5>
          <ol className="mt-3 flex flex-col gap-3">
            {p.ex.steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-[21px]" style={{ color: C.body }}>
                <span className="w-4 shrink-0 font-semibold tnum" style={{ color: C.ink }}>
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
          <h5 className="mt-8 text-[15px] font-semibold">Ce urmărește camera</h5>
          <dl className="mt-3 flex flex-col gap-3">
            {p.ex.targets.map((t) => (
              <div key={t.label} className="flex items-baseline gap-3 text-[15px] leading-[21px]">
                <dt className="w-[120px] shrink-0" style={{ color: C.body }}>
                  {t.label}
                </dt>
                <dd className="font-semibold">{t.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-auto">
            <PrimaryButton idle={`Începe: ${p.ex.name}`} done="Pornit" after="În demo nu pornește camera." note={`${p.ex.dose}. Camera îți urmărește mișcarea.`} />
          </div>
        </div>
      </div>
    </div>
  );
}
