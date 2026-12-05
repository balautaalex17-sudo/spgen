"use client";

// 502 "Cât îndoi genunchiul": a goniometer drawn from the knee bend the camera measures (no React library has
// one: built in SVG from the gauge and arc demos on the 401+ board), plus range tracks (Tremor Category Bar idea)
// for pain and thigh strength. Sample data, labelled on screen.
// Round 2 (critic round 1): smaller dial, one plain track instead of a three-grey ramp, one heading system.
// Round 3 (critic round 2): the number on the type scale (30), the dial cut to its four meaningful marks
// (0°, week 1, now, target), groups farther apart than their parts, a target tick on the strength track.
import { C } from "../frame";
import { LAYER } from "../bubble";
import type { ProtoProps } from "./shared";
import { HEALTH, IN, IN_R, NowDot, PanelBubble, SetBlock, TOP, arc, polar } from "./health-shared";

const SET_TOP = 572;
const MAX = 150; // the scale runs from a straight leg (0°) to 150°

function Goniometer({ kx, ky, rs }: { kx: number; ky: number; rs: number }) {
  const now = HEALTH.bend[HEALTH.bend.length - 1];
  const first = HEALTH.bend[0];
  const goal = HEALTH.bendGoal;
  const [nx, ny] = polar(kx, ky, rs - 26, now);
  const [fx, fy] = polar(kx, ky, rs - 26, first);
  const [kbx, kby] = polar(kx, ky, rs, now);
  const [g0x, g0y] = polar(kx, ky, rs - 16, goal);
  const [g1x, g1y] = polar(kx, ky, rs + 22, goal);
  const [glx, gly] = polar(kx, ky, rs + 30, goal);
  return (
    <svg className="absolute inset-0 overflow-visible" width="100%" height="100%" role="img" aria-label={`Genunchiul se îndoaie ${now} de grade, ținta e ${goal}. În prima săptămână: ${first}.`}>
      <path d={arc(kx, ky, rs, 0, MAX)} fill="none" stroke={LAYER.sunken} strokeWidth={10} strokeLinecap="round" />
      <path d={arc(kx, ky, rs, 0, now)} fill="none" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
      <text x={kx + rs + 18} y={ky + 5} className="tnum" style={{ fontSize: 13 }} fill={C.mute}>
        0°
      </text>
      <line x1={g0x} y1={g0y} x2={g1x} y2={g1y} stroke={C.ink} strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={glx - 4} y={gly + 12} textAnchor="end" className="tnum" style={{ fontSize: 13 }} fill={C.ink} fontWeight={600}>
        ținta {goal}°
      </text>
      <line x1={kx} y1={ky} x2={kx - rs + 8} y2={ky} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <line x1={kx} y1={ky} x2={fx} y2={fy} stroke={C.mute} strokeWidth={2} strokeDasharray="5 4" strokeLinecap="round" />
      <text x={(kx + fx) / 2 + 10} y={(ky + fy) / 2 + 26} style={{ fontSize: 13 }} fill={C.mute}>
        săpt. 1
      </text>
      <line x1={kx} y1={ky} x2={nx} y2={ny} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      <circle cx={kx} cy={ky} r={10} fill={LAYER.inner} stroke={C.ink} strokeWidth={3} />
      <NowDot cx={kbx} cy={kby} r={8.5} />
    </svg>
  );
}

/** One sunken track: lime dot = now, a short mute tick = week 1, an ink tick = the target; labels sit in one row under it. */
function Track({ value, first, max, target, ends }: { value: number; first: number; max: number; target?: number; ends: [string, string?] }) {
  const pct = (v: number) => `${(v / max) * 100}%`;
  return (
    <div className="relative" style={{ height: 40 }}>
      <div className="rounded-full" style={{ height: 10, background: LAYER.sunken, boxShadow: "inset 0 1px 2px rgb(18 24 24 / 0.06)" }} />
      <span className="absolute w-[2px] rounded-full" style={{ left: `calc(${pct(first)} - 1px)`, top: -4, height: 18, background: C.mute }} aria-hidden />
      {target !== undefined && <span className="absolute w-[2px] rounded-full" style={{ left: `calc(${pct(target)} - 1px)`, top: -4, height: 18, background: C.ink }} aria-hidden />}
      <svg className="absolute overflow-visible" style={{ left: `calc(${pct(value)} - 10px)`, top: -5 }} width="20" height="20" aria-hidden>
        <NowDot cx={10} cy={10} r={8} />
      </svg>
      <span className="absolute left-0 text-[13px]" style={{ top: 20, color: C.mute }}>
        {ends[0]}
      </span>
      <span className="absolute text-[13px] whitespace-nowrap" style={{ top: 20, left: `calc(${pct(first)} - 22px)`, color: C.mute }}>
        săpt. 1
      </span>
      {target !== undefined && (
        <span className="absolute text-[13px] whitespace-nowrap" style={{ top: 20, left: `calc(${pct(target)} - 20px)`, color: C.ink }}>
          ținta {target} %
        </span>
      )}
      {ends[1] && (
        <span className="absolute right-0 text-[13px] whitespace-nowrap" style={{ top: 20, color: C.mute }}>
          {ends[1]}
        </span>
      )}
    </div>
  );
}

function Measure({ y, x, w, title, note, value, word, takeaway, bar }: { y: number; x: number; w: number; title: string; note?: string; value: string; word: string; takeaway: string; bar: React.ReactNode }) {
  return (
    <section className="absolute" style={{ left: x, top: y, width: w }}>
      <div className="flex items-baseline gap-3 whitespace-nowrap">
        <h3 className="text-[15px] leading-[23px] font-semibold">{title}</h3>
        {note && (
          <span className="text-[13px]" style={{ color: C.mute }}>
            {note}
          </span>
        )}
      </div>
      <p className="mt-[17px] flex items-baseline gap-2">
        <span className="text-[30px] leading-[33px] font-semibold tnum">{value}</span>
        <span className="text-[13px]" style={{ color: C.mute }}>
          {word}
        </span>
      </p>
      {bar && <div className="mt-5">{bar}</div>}
      <p className="mt-1 text-[15px] leading-[21px]" style={{ color: C.body }}>
        {takeaway}
      </p>
    </section>
  );
}

export function Health502(props: ProtoProps) {
  const b = HEALTH.bend;
  const p = HEALTH.pain;
  const s = HEALTH.strength;
  const x2 = IN + 640;
  const w2 = IN_R - x2;
  return (
    <>
      <PanelBubble label="Unghiul genunchiului și setul trimis" />
      <Measure
        x={IN}
        y={TOP}
        w={560}
        title="Cât îndoi genunchiul"
        note="date demonstrative"
        value={`${b[b.length - 1]}°`}
        word="acum"
        takeaway={`Cu ${b[b.length - 1] - b[0]}° mai mult decât în prima săptămână.`}
        bar={null}
      />
      <div className="absolute" style={{ left: IN, top: TOP, width: 600, height: SET_TOP - TOP - 56 }}>
        <Goniometer kx={320} ky={190} rs={176} />
      </div>

      <Measure
        x={x2}
        y={TOP}
        w={w2}
        title="Durerea după exerciții"
        value={`${p[p.length - 1]} din 10`}
        word="notată de tine"
        takeaway="Jumătate față de prima săptămână."
        bar={<Track max={10} value={p[p.length - 1]} first={p[0]} ends={["fără durere", "foarte puternică"]} />}
      />
      <Measure
        x={x2}
        y={TOP + 206}
        w={w2}
        title="Forța piciorului drept"
        value={`${s[s.length - 1]} %`}
        word="din forța piciorului stâng"
        takeaway="Încă 2 % până la țintă."
        bar={<Track max={100} value={s[s.length - 1]} first={s[0]} target={80} ends={["0 %"]} />}
      />

      <SetBlock {...props} top={SET_TOP} />
    </>
  );
}
