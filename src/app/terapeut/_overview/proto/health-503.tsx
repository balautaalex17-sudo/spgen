"use client";

// 503 "Genunchiul tău": goal rings (the Apple Activity / Mantine Rings idea from the 401+ board's health
// section), recoloured to ink on sunken tracks with a lime cap where each ring stands now.
// Round 2 (critic round 1): the rings measure the knee (bend toward the target, thigh strength, reps without a
// mistake) instead of habits; three rings side by side with their number inside and their word under them,
// so there is no legend to decode; the week row (it repeated the left Recuperare card) is gone.
import { C } from "../frame";
import { LAYER } from "../bubble";
import type { ProtoProps } from "./shared";
import { HEALTH, Head, IN, IW, NowDot, PanelBubble, SetBlock, TOP, arc, polar } from "./health-shared";

const SET_TOP = 572;

function Ring({ pct, value, unit }: { pct: number; value: string; unit?: string }) {
  const r = 82;
  const w = 12;
  const c = r + w;
  const end = -90 + (Math.min(pct, 99.5) / 100) * 360;
  const [ex, ey] = polar(c, c, r, end);
  return (
    <svg width={c * 2} height={c * 2} className="overflow-visible" aria-hidden>
      <circle cx={c} cy={c} r={r} fill="none" stroke={LAYER.sunken} strokeWidth={w} />
      <path d={arc(c, c, r, -90, end)} fill="none" stroke={C.ink} strokeWidth={w} strokeLinecap="round" />
      <NowDot cx={ex} cy={ey} r={8} />
      <text x={c} y={c + 9} textAnchor="middle" className="tnum" style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.015em" }} fill={C.ink}>
        {value}
        {unit && <tspan style={{ fontSize: 15, fontWeight: 500 }}>{unit}</tspan>}
      </text>
    </svg>
  );
}

export function Health503(props: ProtoProps) {
  const n = HEALTH.week - 1;
  const b = HEALTH.bend[n];
  // Round 3 (critic round 2): one rule for every ring, a full ring is the goal (130°, 80 % of the left leg's
  // strength, no pain); pain replaces "reps without a mistake", which repeated the set result below.
  const pain = HEALTH.pain[n];
  const items = [
    { pct: (b / HEALTH.bendGoal) * 100, value: `${b}°`, word: `îndoirea genunchiului, ținta e ${HEALTH.bendGoal}°`, was: `${HEALTH.bend[0]}° în prima săptămână` },
    // Non-breaking spaces keep "80 %" and "din 10" on one line (a lone "%" wrapped under the second ring).
    { pct: (HEALTH.strength[n] / 80) * 100, value: `${HEALTH.strength[n]}`, unit: " %", word: "forța față de piciorul stâng, ținta e 80 %", was: `${HEALTH.strength[0]} % în prima săptămână` },
    { pct: ((10 - pain) / 10) * 100, value: `${pain}`, unit: " din 10", word: "durerea după exerciții, notată de tine", was: `${HEALTH.pain[0]} din 10 în prima săptămână` },
  ];
  const col = IW / 3;
  return (
    <>
      <PanelBubble label="Genunchiul tău și setul trimis" />
      <Head x={IN} y={TOP} title="Genunchiul tău" />
      <div className="absolute" style={{ left: IN, top: TOP + 40, width: IW }}>
        <h2 className="text-[30px] leading-[36px] font-light tracking-[-0.015em] whitespace-nowrap">
          <span className="font-semibold">Mai bine</span> decât în prima săptămână.
        </h2>
        <p className="mt-1 text-[15px] leading-[21px]" style={{ color: C.body }}>
          Un inel plin e ținta: {HEALTH.bendGoal}°, 80&nbsp;% din forța piciorului stâng, fără durere.
        </p>
      </div>
      <ul className="absolute flex" style={{ left: IN, top: TOP + 132, width: IW }} aria-label="Genunchiul tău în săptămâna 6">
        {items.map((it) => (
          <li key={it.word} className="flex flex-col items-start text-left" style={{ width: col }}>
            <Ring pct={it.pct} value={it.value} unit={it.unit} />
            <span className="mt-4 text-[15px] leading-[21px]" style={{ width: col - 24 }}>
              {it.word}
            </span>
            <span className="mt-1 text-[13px] tnum" style={{ color: C.mute }}>
              {it.was}
            </span>
          </li>
        ))}
      </ul>

      <SetBlock {...props} top={SET_TOP} />
    </>
  );
}
