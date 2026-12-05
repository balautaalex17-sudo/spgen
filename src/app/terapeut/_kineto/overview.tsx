"use client";

// Kineto Overview (Alex picked prototype 1888 on 2026-12-05: 1884's plain bars after the impeccable critique, then
// "remove all the text except buna ziua and keep only cards", then "remove" on the greeting). Only cards, from 44
// below the bar, on one 5-column grid (col 371.8, gap 24): 01 how each patient worked (cols 1-3), 02 when they get it
// wrong (cols 4-5), 03 the five who need the therapist, in 01's order. Same geometry as the other tabs: a 2043 x 885
// area at ZOOM under the 68 bar, 44 edges, radius 28. Prototype: work/kineto/refs-overview/prototypes-graphs.mjs
// (m1886(2)); critique: docs/reviews/kineto-overview-refs-2026-12-05/prototypes/critique-1884.md.
// All of it is sample data, and card 02's caption says so. The per-day table below is its own sample: it does not
// match sample.ts's repsWeek / badRepsWeek (the patient file and Chat show those). Alex kept these numbers on
// 2026-12-05 ("Keep these numbers"): don't align them with sample.ts.
import { AppLink } from "../_overview/frame";
import { OVERVIEW_PATIENTS } from "../_overview/model";
import { BAR_H } from "../_overview/today/top-bar";
import { AREA, ZOOM } from "../_overview/today/today";
import { SH, T } from "../_overview/today/tokens";
import { PATIENTS } from "@/lib/data/sample";

// ---------- One table: reps and wrong reps per patient per day, Sun 29 Nov .. Sat 5 Dec (today, the groups' clock) ----------
type Row = { id: string; zone: string; reps: number[]; wrong: number[] };
const ROWS: Row[] = [
  { id: "andrei", zone: "genunchi", reps: [22, 20, 22, 0, 25, 26, 27], wrong: [6, 2, 2, 0, 2, 3, 6] },
  { id: "mihai", zone: "umăr", reps: [27, 25, 26, 25, 26, 25, 26], wrong: [7, 3, 4, 3, 6, 2, 6] },
  { id: "ana", zone: "spate", reps: [24, 0, 24, 0, 24, 0, 24], wrong: [3, 0, 2, 0, 2, 0, 2] },
  { id: "ioana", zone: "gleznă", reps: [20, 20, 0, 20, 0, 0, 0], wrong: [2, 2, 0, 1, 0, 0, 0] },
  { id: "elena", zone: "umăr", reps: [22, 22, 0, 22, 22, 0, 22], wrong: [2, 1, 0, 2, 1, 0, 2] },
  { id: "radu", zone: "genunchi", reps: [25, 25, 25, 25, 25, 0, 25], wrong: [2, 1, 1, 2, 1, 0, 2] },
  { id: "vlad", zone: "genunchi", reps: [18, 17, 17, 17, 17, 17, 17], wrong: [1, 1, 1, 1, 0, 1, 1] },
];
/** Wrong reps per two hours, 06-08 .. 22-24 (sums to every patient's wrong reps). */
const SLOTS = [3, 4, 2, 1, 3, 9, 15, 34, 18];
const DAY1 = ["D", "L", "Ma", "Mi", "J", "V", "Azi"];
const DAY3 = ["Dum", "Lun", "Mar", "Mie", "Joi", "Vin", "Azi"];
const DAY_NAME = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "azi"];

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
const tot = (r: Row) => sum(r.reps);
const bad = (r: Row) => sum(r.wrong);
const done = (r: Row) => r.reps.filter(Boolean).length;
const wrongPct = (r: Row) => Math.round((bad(r) / tot(r)) * 100);
/** A day with 1 in 5 reps wrong. */
const badDay = (r: Row, d: number) => r.reps[d] > 0 && r.wrong[d] / r.reps[d] >= 0.2;
const WRONG = sum(ROWS.map(bad));
const BYDAY = DAY1.map((_, d) => sum(ROWS.map((r) => r.wrong[d])));
const row = (id: string) => ROWS.find((r) => r.id === id)!;
const person = (id: string) => PATIENTS.find((p) => p.id === id)!;
/** Only these patients have a file at /terapeut/pacient/<id>. */
const fileOf = (id: string) => ((OVERVIEW_PATIENTS as readonly string[]).includes(id) ? `/terapeut/pacient/${id}` : undefined);
const BY_WRONG = [...ROWS].sort((a, b) => wrongPct(b) - wrongPct(a));

/** 03: the five who need the therapist, in 01's order, every reason on the card. Messages match Chat's threads. */
const NEED: { id: string; big?: (r: Row) => string; sub: string; why: (r: Row) => React.ReactNode[] }[] = [
  { id: "mihai", sub: "greșite", why: (r) => [<>Se leagănă din șolduri: <b>{bad(r)} din {tot(r)}</b></>, "Ți-a scris ieri: a trimis un video"] },
  { id: "andrei", sub: "greșite", why: (r) => [<>Genunchiul spre interior: <b>{bad(r)} din {tot(r)}</b></>, "Vine azi la ședința de la 18:00"] },
  { id: "ana", big: (r) => `${done(r)} din 7`, sub: "antrenamente", why: () => ["Ți-a scris: o doare după podul fesier"] },
  {
    id: "ioana",
    big: (r) => `${done(r)} din 7`,
    sub: "antrenamente",
    why: (r) => {
      const last = r.reps.findLastIndex(Boolean);
      return [<b key="b">Niciun antrenament de {6 - last} zile</b>, `Ultimul: ${DAY_NAME[last]}, ${r.reps[last]} de repetări`];
    },
  },
  { id: "elena", big: () => "08:12", sub: "ți-a scris", why: () => ["Te întreabă dacă se oprește când o trage umărul"] },
];

if (process.env.NODE_ENV !== "production") {
  const f: string[] = [];
  if (BY_WRONG.map((r) => r.id).filter((id) => NEED.some((n) => n.id === id)).join() !== NEED.map((n) => n.id).join()) f.push("03 order differs from 01");
  if (sum(SLOTS) !== WRONG) f.push(`slots ${sum(SLOTS)} vs wrong ${WRONG}`);
  if (Math.max(...BYDAY) !== BYDAY[0]) f.push("Sunday is not the worst day");
  if (ROWS.some((r) => r.reps.some((v, d) => !v && r.wrong[d]))) f.push("wrong reps on a rest day");
  if (row("ioana").reps.slice(4).some(Boolean)) f.push("Ioana trained in the last 3 days");
  if (ROWS.some((r) => !PATIENTS.some((p) => p.id === r.id))) f.push("a row has no sample patient");
  if (f.length) console.error("Kineto Overview sample data:", f);
}

// ---------- Geometry (area px) ----------
const G = 24;
const CW5 = (AREA.w - 88 - 4 * G) / 5;
const col = (i: number) => 44 + i * (CW5 + G);
const W1 = 3 * CW5 + 2 * G;
const X2 = col(3);
const W2 = 2 * CW5 + G;
const TOP = 44;
const H3 = 250;
const H1 = AREA.h - 44 - TOP - G - H3;
const TOP3 = TOP + H1 + G;
// 01: first row, row height, column-label top; day squares; wrong-share bar on 0-20% with the 10% line.
const R0 = 72, RH = 58, LT = 30, SQ = 262, STEP = 28, BX = 600, BW = 280, PX = BW / 20, LINE = BX + 10 * PX;
// 02: slot width, bar base, tallest bar.
const SW = (W2 - 56) / 9, BASE = H1 - 108, MAXH = 270, MAX = Math.max(1, ...SLOTS);
// 03: day column width, bar base, a 27-rep day's height.
const CW3 = (CW5 - 56) / 7, B3 = H3 - 40, MAXH3 = 56;

const yFill: React.CSSProperties = { background: T.yellow, boxShadow: `inset 0 0 0 1.5px ${T.ink}` };
const abs = (left: number, top: number, extra?: React.CSSProperties): React.CSSProperties => ({ position: "absolute", left, top, ...extra });
const lbl = (left: number, top: number, extra?: React.CSSProperties): React.CSSProperties => abs(left, top, { fontSize: 14, color: T.mute, whiteSpace: "nowrap", ...extra });
const box = (left: number, top: number, width: number, height: number): React.CSSProperties => ({ position: "absolute", left, top, width, height, background: "#fff", borderRadius: 28, overflow: "hidden" });
const slot = (i: number) => `${String(6 + i * 2).padStart(2, "0")}-${String(8 + i * 2).padStart(2, "0")}`;

/** Cards rest on SH.card; the ones that open a patient file lift on hover. */
const CSS = `
.ko-card{box-shadow:${SH.card};transition:box-shadow 200ms ease-out,transform 200ms ease-out}
a.ko-card:hover{box-shadow:${SH.cardHover};transform:translateY(-2px)}
@media (prefers-reduced-motion: reduce){.ko-card{transition:none}a.ko-card:hover{transform:none}}`;

function Name({ id }: { id: string }) {
  const p = person(id);
  const href = fileOf(id);
  return href ? (
    <AppLink href={href} className="lb-focus rounded-[4px] decoration-1 underline-offset-4 hover:underline" style={{ fontWeight: 600 }}>
      {p.name}
    </AppLink>
  ) : (
    <b style={{ fontWeight: 600 }}>{p.name}</b>
  );
}

/** 01: one row per patient, most mistakes on top. Squares = workouts per day, bar = wrong reps on 0-20%. */
function Patients() {
  return (
    <section aria-label="Cum a lucrat fiecare pacient, ultimele 7 zile" className="ko-card" style={box(44, TOP, W1, H1)}>
      <div role="table" aria-label="Cum a lucrat fiecare pacient, ultimele 7 zile" className="absolute inset-0">
        <div role="row" className="absolute inset-x-0 top-0" style={{ height: R0 }}>
          <span role="columnheader" style={lbl(28, LT)}>
            Pacient
          </span>
          <span role="columnheader" aria-label="Zile cu antrenament">
            {DAY1.map((d, i) => (
              <span key={d} aria-hidden style={lbl(SQ + i * STEP - 4, LT, { width: 28, textAlign: "center", ...(i === 6 && { fontWeight: 600, color: T.ink }) })}>
                {d}
              </span>
            ))}
          </span>
          <span role="columnheader" style={lbl(478, LT)}>
            Antrenamente
          </span>
          <span role="columnheader" style={lbl(BX, LT)}>
            Repetări greșite
          </span>
          <span aria-hidden style={lbl(LINE - 20, LT, { width: 40, textAlign: "center", fontWeight: 600, color: T.ink })}>
            10%
          </span>
          <span aria-hidden style={lbl(BX + BW - 40, LT, { width: 40, textAlign: "right" })}>
            20%
          </span>
        </div>
        {BY_WRONG.map((r, i) => {
          const over = wrongPct(r) > 10;
          const missed = r.reps.flatMap((v, d) => (v ? [] : [DAY1[d]]));
          return (
            <div key={r.id} role="row" className="absolute inset-x-0" style={{ top: R0 + i * RH, height: RH }}>
              {i > 0 && <div aria-hidden className="absolute" style={{ left: 28, right: 28, top: 0, borderTop: `1px solid ${T.hair}` }} />}
              <div role="cell" style={abs(28, 0, { width: 214, height: RH, lineHeight: `${RH}px`, fontSize: 15, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" })}>
                <Name id={r.id} />
                <span style={{ color: T.mute }}>, {r.zone}</span>
              </div>
              <div role="cell">
                {r.reps.map((v, d) => (
                  <span
                    key={d}
                    aria-hidden
                    style={abs(SQ + d * STEP, (RH - 20) / 2, { width: 20, height: 20, borderRadius: 6, ...(v ? { background: T.ink } : { boxShadow: `inset 0 0 0 1.5px ${T.soft}` }) })}
                  />
                ))}
                <span className="sr-only">{missed.length ? `fără antrenament: ${missed.join(", ")}` : "în fiecare zi"}</span>
              </div>
              <div role="cell" style={abs(478, 0, { height: RH, lineHeight: `${RH}px`, fontSize: 15 })}>
                {done(r)} din 7
              </div>
              <div role="cell">
                <div aria-hidden style={abs(BX, (RH - 14) / 2, { width: BW, height: 14, borderRadius: 7, background: T.well })} />
                <div aria-hidden style={abs(BX, (RH - 14) / 2, { width: (bad(r) / tot(r)) * 100 * PX, height: 14, borderRadius: 7, ...(over ? yFill : { background: T.ink }) })} />
                <div className="absolute" style={{ right: 28, top: 0, height: RH, lineHeight: `${RH}px`, fontSize: 15, whiteSpace: "nowrap" }}>
                  <b style={{ fontWeight: over ? 700 : 600 }}>{wrongPct(r)}% greșite</b>
                  <span style={{ color: T.mute }}>
                    , {bad(r)} din {tot(r)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div aria-hidden className="absolute" style={{ left: LINE - 0.75, top: R0 - 6, height: ROWS.length * RH + 6, borderLeft: `1.5px dashed ${T.ink}`, opacity: 0.55, zIndex: 1 }} />
    </section>
  );
}

/** 02: wrong reps per two hours with their numbers; the takeaway names the worst slot and day. */
function WhenWrong() {
  const evening = SLOTS.indexOf(MAX);
  const worstDay = BYDAY.indexOf(Math.max(...BYDAY));
  return (
    <section aria-label="Când greșesc pacienții" className="ko-card" style={box(X2, TOP, W2, H1)}>
      <p style={lbl(28, 20, { fontSize: 15, display: "flex", alignItems: "center" })}>
        Repetări greșite în fiecare două ore, ultimele 7 zile
        <span aria-hidden style={{ display: "inline-block", width: 4, height: 4, borderRadius: "50%", background: T.mute, margin: "0 10px" }} />
        date demonstrative
      </p>
      <div aria-hidden>
        {SLOTS.map((v, i) => {
          const h = Math.max(3, Math.round((v / MAX) * MAXH));
          const x = 28 + i * SW;
          const peak = v === MAX && v > 0;
          return (
            <div key={i}>
              <div style={abs(x, BASE - h - 24, { width: SW, textAlign: "center", fontSize: 15, fontWeight: peak ? 700 : 500 })}>{v}</div>
              <div style={abs(x + SW / 2 - 20, BASE - h, { width: 40, height: h, borderRadius: "8px 8px 3px 3px", ...(peak ? yFill : { background: T.ink }) })} />
              <div style={abs(x, BASE + 8, { width: SW, textAlign: "center", fontSize: 13, color: T.mute })}>{slot(i)}</div>
            </div>
          );
        })}
      </div>
      <ul className="sr-only">
        {SLOTS.map((v, i) => (
          <li key={i}>
            {slot(i)}: {v}
          </li>
        ))}
      </ul>
      <div className="absolute flex items-start gap-[12px]" style={{ left: 28, right: 28, bottom: 22 }}>
        <span aria-hidden className="inline-block shrink-0 rounded-full" style={{ width: 10, height: 10, marginTop: 6, background: T.yellow, boxShadow: `0 0 0 1.5px ${T.ink}` }} />
        <span style={{ fontSize: 16, lineHeight: "22px" }}>
          <b>
            Cele mai multe greșeli vin seara, între {slot(evening).replace("-", ":00 și ")}:00: {MAX} din {WRONG}.
          </b>{" "}
          Ziua cu cele mai multe a fost {DAY_NAME[worstDay]}: {BYDAY[worstDay]}.
        </span>
      </div>
    </section>
  );
}

/** 03: one card per patient who needs the therapist; one bar per day, yellow = a day with 1 in 5 reps wrong. */
function NeedCard({ need, i }: { need: (typeof NEED)[number]; i: number }) {
  const r = row(need.id);
  const p = person(need.id);
  const why = need.why(r);
  const href = fileOf(need.id);
  const inner = (
    <>
      <div style={{ padding: "20px 28px 0" }}>
        <div className="flex items-start gap-[12px]">
          <div className="min-w-0 flex-1">
            <div style={{ fontSize: 17, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
            <div style={{ marginTop: 2, fontSize: 14, color: T.mute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.diagnosis}</div>
          </div>
          <div className="flex-none text-right">
            <div style={{ fontSize: 24, lineHeight: "26px", fontWeight: 700, whiteSpace: "nowrap" }}>{need.big ? need.big(r) : `${wrongPct(r)}%`}</div>
            <div style={{ fontSize: 13, color: T.mute }}>{need.sub}</div>
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 15, lineHeight: "20px" }}>
          {why.length > 1 ? (
            why.map((w, k) => (
              <div key={k} style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {w}
              </div>
            ))
          ) : (
            <div style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{why[0]}</div>
          )}
        </div>
      </div>
      <div aria-hidden className="absolute" style={{ left: 28, right: 28, top: 0, bottom: 0 }}>
        {r.reps.map((v, d) => {
          const h = v ? Math.round((v / 27) * MAXH3) : 0;
          const x = CW3 * d;
          return (
            <div key={d}>
              {v ? (
                <div style={abs(x + CW3 / 2 - 12, B3 - h, { width: 24, height: h, borderRadius: "6px 6px 3px 3px", ...(badDay(r, d) ? yFill : { background: T.ink }) })} />
              ) : (
                <div style={abs(x + CW3 / 2 - 12, B3 - 10, { width: 24, height: 10, borderRadius: 4, boxShadow: `inset 0 0 0 1.5px ${T.soft}` })} />
              )}
              <div style={abs(x, B3 + 4, { width: CW3, textAlign: "center", fontSize: 13, ...(d === 6 ? { fontWeight: 600 } : { color: T.mute }) })}>{DAY3[d]}</div>
            </div>
          );
        })}
      </div>
    </>
  );
  const at = box(col(i), TOP3, CW5, H3);
  return (
    <div role="listitem">
      {href ? (
        <AppLink href={href} aria-label={`${p.name}: deschide fișa`} className="ko-card lb-focus block" style={{ ...at, color: T.ink }} data-ref={`need-${need.id}`}>
          {inner}
        </AppLink>
      ) : (
        <section className="ko-card" style={at} data-ref={`need-${need.id}`}>
          {inner}
        </section>
      )}
    </div>
  );
}

export function KinetoOverview() {
  return (
    <div data-ref="kineto-overview" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      <style>{CSS}</style>
      {/* The Overview's line grid, fading out from the patients card. */}
      <div
        aria-hidden
        data-ref="bg-grid"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          maskImage: "radial-gradient(ellipse 1100px 640px at 700px 420px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 1100px 640px at 700px 420px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />
      <h1 className="sr-only">Overview</h1>
      <Patients />
      <WhenWrong />
      <div role="list" aria-label="Au nevoie de tine">
        {NEED.map((n, i) => (
          <NeedCard key={n.id} need={n} i={i} />
        ))}
      </div>
    </div>
  );
}
