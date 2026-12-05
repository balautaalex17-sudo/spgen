"use client";

// 501 "Semnele genunchiului": the hGraph idea (a radial health score, board 401+, health section): six signs of
// the knee's recovery around a band that marks what is normal for week 6; the patient's values form one shape,
// the signs outside the band get the lime mark. Sample data, labelled on screen.
// Round 2 (critic round 1): six knee signs only (sleep, steps and exercises done repeated the left card or were
// not about the knee), the centre counts signs instead of an unexplained score, no repeated values.
import { C } from "../frame";
import { LAYER } from "../bubble";
import type { ProtoProps } from "./shared";
import { HEALTH, Head, IN, IN_R, NowDot, PanelBubble, SetBlock, TOP, polar } from "./health-shared";

/** pos: 0 = centre disc edge, 1 = outer edge; the normal range for week 6 is BAND. */
const BAND: [number, number] = [0.45, 0.82];
const SIGNS = [
  { k: "Îndoire", v: "118°", pos: 0.74 },
  { k: "Întindere", v: "lipsesc 2°", pos: 0.62 },
  { k: "Durere", v: "3 din 10", pos: 0.6 },
  { k: "Umflătură", v: "+1,2 cm", pos: 0.3 },
  { k: "Forță", v: "78 %", pos: 0.36 },
  { k: "Echilibru", v: "24 s pe un picior", pos: 0.66 },
].map((s) => ({ ...s, off: s.pos < BAND[0] || s.pos > BAND[1] }));

const SET_TOP = 572;
const CY = 214; // ring centre, from the panel content top

function SignRing({ cx, cy }: { cx: number; cy: number }) {
  const rIn = 58;
  const R = 136;
  const rr = (p: number) => rIn + p * (R - rIn);
  const step = 360 / SIGNS.length;
  const ang = (i: number) => -60 + i * step; // no sign straight up or down: labels stay clear of the heading and the tabs
  const pts = SIGNS.map((s, i) => polar(cx, cy, rr(s.pos), ang(i)));
  const ok = SIGNS.filter((s) => !s.off).length;
  const bandMid = (rr(BAND[0]) + rr(BAND[1])) / 2;
  // Round 3: the band's name sits just outside it at the top, clear of the patient's shape.
  const [zx, zy] = polar(cx, cy, rr(BAND[1]) + 10, -90);
  return (
    <svg className="absolute inset-0 overflow-visible" width="100%" height="100%" role="img" aria-label={`${ok} din ${SIGNS.length} semne ale genunchiului sunt în zona normală pentru săptămâna ${HEALTH.week}.`}>
      <circle cx={cx} cy={cy} r={bandMid} fill="none" stroke={LAYER.sunken} strokeWidth={rr(BAND[1]) - rr(BAND[0])} />
      {SIGNS.map((_, i) => {
        const [x0, y0] = polar(cx, cy, rIn, ang(i));
        const [x1, y1] = polar(cx, cy, R, ang(i));
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#d6d7d1" strokeWidth={1} />;
      })}
      <text x={zx} y={zy} textAnchor="middle" style={{ fontSize: 13 }} fill={C.mute}>
        zona normală
      </text>
      {/* Outline only: a filled shape made the band and its inside read as one grey disc. */}
      <polygon points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={C.ink} strokeWidth={1.75} strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={rIn} fill={LAYER.inner} style={{ filter: "drop-shadow(0 1px 2px rgb(18 24 24 / 0.07))" }} />
      <text x={cx} y={cy + 4} textAnchor="middle" className="tnum" style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.015em" }} fill={C.ink}>
        {ok} din {SIGNS.length}
      </text>
      <text x={cx} y={cy + 24} textAnchor="middle" style={{ fontSize: 13 }} fill={C.mute}>
        în zonă
      </text>
      {pts.map(([x, y], i) => (SIGNS[i].off ? <NowDot key={i} cx={x} cy={y} r={6.5} /> : <circle key={i} cx={x} cy={y} r={4.5} fill={C.ink} />))}
      {SIGNS.map((s, i) => {
        const a = ang(i);
        const [x, y] = polar(cx, cy, R + 22, a);
        const c = Math.cos((a * Math.PI) / 180);
        const sn = Math.sin((a * Math.PI) / 180);
        const anchor = Math.abs(c) < 0.25 ? "middle" : c > 0 ? "start" : "end";
        const y0 = sn < -0.3 ? y - 16 : sn > 0.3 ? y + 6 : y - 6;
        return (
          <text key={s.k} x={x} y={y0} textAnchor={anchor}>
            <tspan x={x} style={{ fontSize: 13 }} fill={C.mute}>
              {s.k}
            </tspan>
            <tspan x={x} dy={18} className="tnum" style={{ fontSize: 15 }} fill={C.ink} fontWeight={600}>
              {s.v}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}

export function Health501(props: ProtoProps) {
  const x2 = IN + 480;
  return (
    <>
      <PanelBubble label="Semnele genunchiului și setul trimis" />
      <Head x={IN} y={TOP} title="Semnele genunchiului" />
      {/* Round 3: the ring's leftmost label starts on the content edge (x 750), the lead top-aligns with its first label row. */}
      <div className="absolute" style={{ left: IN, top: TOP, width: 460, height: SET_TOP - TOP - 56 }}>
        <SignRing cx={200} cy={CY} />
      </div>

      <div className="absolute" style={{ left: x2, top: TOP + 46, width: IN_R - x2 }}>
        <h2 className="text-[30px] leading-[36px] font-light tracking-[-0.015em]">
          <span className="font-semibold">Forța și umflătura</span> mai au de lucru.
        </h2>
        <p className="mt-4 max-w-[54ch] text-[15px] leading-[22px]" style={{ color: C.body }}>
          Ținta pentru forță e 80&nbsp;% din cea a piciorului stâng. Umflătura ar trebui să scadă sub 1&nbsp;cm față de genunchiul stâng. Zona gri e ce e normal în săptămâna {HEALTH.week} după operație.
        </p>
      </div>

      <SetBlock {...props} top={SET_TOP} />
    </>
  );
}
