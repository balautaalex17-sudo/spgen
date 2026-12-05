"use client";

// The patient Marketplace tab as Alex's picture (2026-12-05, docs/refs/marketplace.webp,
// built from idea 902): what the plan needs on the left, the body in the middle with a ring on the spot the
// picked item works, the picked item big on the right with its Decathlon link. Prices, ratings and photos are
// the decathlon.ro pages read on 2026-12-04 (src/lib/data/products.ts); what Andrei already owns is sample data.
import NumberFlow from "@number-flow/react";
import { Activity, ArrowRight, Check, Dumbbell, Footprints, Layers, type LucideIcon, Move, RefreshCw, Shield, ShoppingCart, Star, Target, Waves, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { EQUIPMENT, exerciseBySlug, type EquipmentKey } from "@/lib/data/catalog";
import { productByKey, type Product } from "@/lib/data/products";
import { box } from "../frame";
import type { buildOverview } from "../model";
import { SH, T } from "./tokens";
import { BAR_H } from "./top-bar";
import { AREA, ZOOM } from "./today";

/** Moves from the picture's stage px (drawn for the old 87 px bar) to the Overview's area: up 50, and each column
 * sideways so the page edges are 44 and the body sits centred between the list and the product card. */
const DY = -50;
const DX = { left: -53, body: 44, product: 134 };
/** The front turntable frame, silver-grey like the Overview's body; its masks colour the items' zones. */
const BODY_SRC = "/renders/body-turn/body-01.webp";
const BODY_IMG = { x: 694, y: 103, h: 804, w: Math.round((804 * 537) / 1269) };
export const GREEN = "#4caf6a";

type Model = ReturnType<typeof buildOverview>;

/** Secondary text measured from the picture (a step darker than T.mute on white). */
const MUTE = "#55585c";
/** Selected card: the picture's warm wash and yellow edge. */
export const WASH = "#fdfae4";
export const EDGE = "#f1e463";
/** The picture's "ai deja" disc. */
export const OWN = "#e5f6e2";
/** The picture's button yellow, fuller than T.yellow. */
export const CTA = "#ffea19";
/** Thumbnail tile behind each product. */
export const TILE = "#f5f5f6";

/** Sample: what Andrei already has at home (the picture's state). */
export const OWNED_SAMPLE: EquipmentKey[] = ["banda", "saltea"];

type Item = {
  equipment: EquipmentKey;
  /** The product's name on the big card: short enough for one line. */
  title: string;
  /** The card's second line, as in the picture. */
  where: string;
  /** The callout on the body. */
  spot: string;
  /** Ring position on the body, stage px. */
  at: [number, number];
  /** The body mask (public/renders/body-turn/mask-<zone>-01.webp) coloured for this item, if one fits. */
  zone?: "quadriceps_r" | "calf_r" | "knee" | "gluteal_r" | "hamstrings_r";
  /** The exercise it is for, and how to use it in plain words. */
  slug: string;
  how: string;
  benefits: [LucideIcon, string, string][];
};

// Missing items first, then the ones he has, as in the picture.
export const ITEMS: Item[] = [
  {
    equipment: "rola",
    zone: "quadriceps_r",
    title: "Rulou de masaj neted",
    where: "coapsa din față",
    spot: "Coapsa din față",
    at: [838, 571],
    slug: "rulare-coapsa",
    how: "Rulare pe coapsă: culcat pe burtă, rola sub coapsă, rulezi încet de la șold la genunchi.",
    benefits: [
      [Layers, "Relaxează", "mușchii"],
      [RefreshCw, "Îmbunătățește", "mobilitatea"],
      [Zap, "Ajută la", "recuperare"],
    ],
  },
  {
    equipment: "disc",
    zone: "calf_r",
    title: "Disc de echilibru 100",
    where: "gleznă și genunchi",
    spot: "Glezna",
    at: [836, 790],
    slug: "echilibru-pe-perna",
    how: "Echilibru pe pernă: pui perna pe podea, urci pe ea cu un picior și ții 30 de secunde.",
    benefits: [
      [Footprints, "Lucrează", "echilibrul"],
      [Target, "Întărește", "glezna"],
      [Shield, "Mai multă", "stabilitate"],
    ],
  },
  {
    equipment: "banda",
    zone: "knee",
    title: "Bandă elastică 5 kg",
    where: "genunchi",
    spot: "Genunchiul",
    at: [838, 660],
    slug: "extensie-genunchi-cu-banda",
    how: "Extensie de genunchi: legi banda de un punct fix, o pui în spatele genunchiului și îl întinzi complet.",
    benefits: [
      [Dumbbell, "Crește forța", "treptat"],
      [Activity, "Lucrează", "genunchiul"],
      [Move, "O iei", "oriunde"],
    ],
  },
  {
    equipment: "saltea",
    title: "Saltea de fitness",
    where: "sub tine, la pod fesier",
    spot: "Sub tine",
    at: [842, 828],
    slug: "pod-fesier",
    how: "Pod fesier: întins pe spate, genunchii îndoiți, tălpile pe saltea, ridici șoldurile până faci o linie de la umeri la genunchi.",
    benefits: [
      [Waves, "Moale", "sub spate"],
      [Shield, "Nu alunecă", "pe podea"],
      [RefreshCw, "Se rulează", "ușor"],
    ],
  },
];

// Same rows as the Overview's exercise list (117 tall, 30 apart, 248 to 806 in the area).
const CARD_Y = [298, 445, 592, 739];

export function productOf(k: EquipmentKey): Product {
  return productByKey(EQUIPMENT.find((e) => e.key === k)!.product!)!;
}

export const lei = (s: string) => Number(s.replace(",", "."));

export function MarketScreen({ m }: { m: Model }) {
  const [sel, setSel] = useState(0);
  const owned = new Set(OWNED_SAMPLE);
  const missing = ITEMS.filter((i) => !owned.has(i.equipment)).length;
  const it = ITEMS[sel];
  const p = productOf(it.equipment);
  const eq = EQUIPMENT.find((e) => e.key === it.equipment)!;
  const has = owned.has(it.equipment);

  // Where the exercise sits in the plan, for the last sentence of "Cum o folosești".
  const plan = m.program.exercises;
  const idx = plan.indexOf(it.slug);
  const place = idx < 0 ? "" : idx === plan.length - 1 ? " E ultimul exercițiu din planul tău." : ` E exercițiul ${idx + 1} din ${plan.length} din planul tău.`;
  const exName = exerciseBySlug(it.slug)?.name ?? "";

  return (
    <main aria-label="Marketplace" data-ref="market-area" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      {/* The Overview's line grid, fading out from the body. */}
      <div
        aria-hidden
        data-ref="bg-grid"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          backgroundPosition: "-15.5px 0, -15.5px 0, 9.5px 0, 9.5px 0",
          maskImage: "radial-gradient(ellipse 900px 620px at 882px 420px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 900px 620px at 882px 420px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 [&>button]:pointer-events-auto [&>section]:pointer-events-auto" style={{ transform: `translate(${DX.left}px, ${DY}px)` }}>
      {/* ---- Lead ---- */}
      <h1 className="absolute text-[41px] leading-[45px] font-semibold tracking-[-0.025em]" style={{ left: 97, top: 94, color: T.ink }}>
        Ce îți trebuie,
        <span className="block font-medium tracking-[-0.01em]" style={{ color: "#64686d" }}>
          pe locul unde lucrează.
        </span>
      </h1>
      <p className="absolute text-[17px] leading-[24px]" style={{ left: 97, top: 196, color: "#45474b" }}>
        {missing} lucruri îți lipsesc, {ITEMS.length - missing} le ai deja · date demonstrative
      </p>

      {/* ---- What the plan needs ---- */}
      {ITEMS.map((item, i) => {
        const pr = productOf(item.equipment);
        const has = owned.has(item.equipment);
        const on = i === sel;
        const name = EQUIPMENT.find((e) => e.key === item.equipment)!.name;
        return (
          <button
            key={item.equipment}
            type="button"
            data-ref={`kit-${i + 1}`}
            aria-pressed={on}
            onClick={() => setSel(i)}
            className="absolute flex items-center rounded-[24px] text-left transition-[box-shadow,transform,background-color] duration-200 ease-out outline-none hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-[#15191c] focus-visible:ring-offset-2 active:translate-y-0"
            style={{
              ...box(97, CARD_Y[i], 488, 117),
              background: on ? WASH : T.card,
              boxShadow: on ? `inset 0 0 0 2px ${EDGE}, 0 1px 2px rgb(120 110 0 / 0.06), 0 14px 30px -16px rgb(170 150 0 / 0.30)` : SH.card,
            }}
          >
            <span className="absolute grid place-items-center overflow-hidden rounded-[16px]" style={{ ...box(21, 17, 90, 82), background: on ? "#fbf7e0" : TILE, boxShadow: on ? "inset 0 0 0 1px #f0e6a8" : undefined }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/products/${pr.key}.png`} alt="" className="max-h-[62px] max-w-[72px] object-contain" />
            </span>
            <span className="absolute" style={{ left: 132, top: 29 }}>
              <span className="block text-[20px] leading-[26px] font-semibold" style={{ color: T.ink }}>
                {name}
              </span>
              <span className="mt-[3px] block text-[17px] leading-[22px]" style={{ color: MUTE }}>
                {item.where}
                {has ? " · ai deja" : ""}
              </span>
            </span>
            {has ? (
              <span className="absolute grid size-[40px] place-items-center rounded-full" style={{ left: 419, top: 38, background: OWN, color: T.ink }} aria-label="ai deja">
                <Check className="size-[20px]" strokeWidth={2.2} />
              </span>
            ) : (
              <span className="absolute text-right text-[20px] leading-[26px] font-semibold tabular-nums" style={{ right: 25, top: 45, color: T.ink }}>
                {pr.priceLei} lei
              </span>
            )}
          </button>
        );
      })}

      </div>

      <div className="pointer-events-none absolute inset-0 [&>button]:pointer-events-auto [&>section]:pointer-events-auto" style={{ transform: `translate(${DX.body}px, ${DY}px)` }}>
      {/* ---- The body, with the picked item's spot ---- */}
      <span className="pointer-events-none absolute rounded-[50%]" style={{ ...box(752, 808, 220, 28), background: "radial-gradient(ellipse at center, rgb(20 24 28 / 0.16) 0%, rgb(20 24 28 / 0.06) 50%, rgb(20 24 28 / 0) 72%)" }} aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BODY_SRC} alt="Corpul, din față" className="pointer-events-none absolute select-none" style={{ left: BODY_IMG.x, top: BODY_IMG.y, width: BODY_IMG.w, height: BODY_IMG.h, filter: "grayscale(1) brightness(1.3) contrast(0.92)" }} />
      {/* Picked item's muscles in their own colour, owned items' zones washed green, missing ones yellow (idea 1301). */}
      {ITEMS.map((item, i) => {
        if (!item.zone) return null;
        const url = `url(/renders/body-turn/mask-${item.zone}-01.webp)`;
        const m = { maskImage: url, WebkitMaskImage: url, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" } as const;
        const at = { left: BODY_IMG.x, top: BODY_IMG.y, width: BODY_IMG.w, height: BODY_IMG.h };
        return i === sel ? (
          // eslint-disable-next-line @next/next/no-img-element -- the same frame, shown only inside the zone
          <img key={item.equipment} src={BODY_SRC} alt="" className="pointer-events-none absolute select-none" style={{ ...at, ...m, filter: "saturate(1.45) contrast(1.12) brightness(0.9)" }} />
        ) : (
          <span key={item.equipment} aria-hidden className={owned.has(item.equipment) ? "pointer-events-none absolute" : "lb-zone-pulse pointer-events-none absolute"} style={{ ...at, ...m, background: owned.has(item.equipment) ? GREEN : "#fcf23b", opacity: 0.55, mixBlendMode: "multiply" }} />
        );
      })}

      {/* Every list card wired to its place on the body (idea 1302): the picked one's line yellow and flowing. */}
      <svg aria-hidden className="pointer-events-none absolute overflow-visible" style={{ left: 0, top: 0 }} width={1} height={1} fill="none">
        {ITEMS.map((item, i) => {
          const x0 = 585 + DX.left - DX.body + 6, y0 = CARD_Y[i] + 58;
          const [x1, y1] = item.at;
          const mx = (x0 + x1) / 2;
          const on = i === sel;
          return (
            <path
              key={item.equipment}
              d={`M${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1 - 14} ${y1}`}
              stroke={on ? "#e9d70a" : owned.has(item.equipment) ? GREEN : T.ink}
              strokeOpacity={on ? 1 : 0.35}
              strokeWidth={on ? 3 : 2}
              strokeLinecap="round"
              strokeDasharray={on ? "6 6" : undefined}
              className={on ? "lb-wire-flow" : undefined}
            />
          );
        })}
      </svg>
      {ITEMS.map((item, i) => {
        const [x, y] = item.at;
        const on = i === sel;
        return (
          <span key={item.equipment} data-ref={on ? "spot" : undefined} aria-hidden className="pointer-events-none absolute" style={{ left: x - 11, top: y - 11, width: 22, height: 22 }}>
            <span className="absolute inset-0 rounded-full" style={{ background: on ? "#fcf23b" : owned.has(item.equipment) ? GREEN : T.ink, boxShadow: "0 0 0 4px #fff, 0 2px 6px rgb(0 0 0 / 0.25)" }} />
            {on && <span className="lb-spot-ring absolute inset-0 rounded-full" style={{ border: "3px solid #fcf23b" }} />}
          </span>
        );
      })}

      {/* Key for the colours, under the feet. */}
      <p className="absolute flex -translate-x-1/2 gap-[18px] text-[15px] whitespace-nowrap" style={{ left: BODY_IMG.x + BODY_IMG.w / 2, top: BODY_IMG.y + BODY_IMG.h - 44, color: "#3a3c40" }}>
        <span className="flex items-center gap-[7px]"><i className="size-[12px] rounded-full" style={{ background: "#c0392b" }} />lucrează {EQUIPMENT.find((e) => e.key === it.equipment)!.name.toLowerCase()}</span>
        <span className="flex items-center gap-[7px]"><i className="size-[12px] rounded-full" style={{ background: "#fcf23b", boxShadow: `inset 0 0 0 1.5px ${T.ink}` }} />îți lipsește</span>
        <span className="flex items-center gap-[7px]"><i className="size-[12px] rounded-full" style={{ background: GREEN }} />ai deja</span>
      </p>
      <style>{`
        @keyframes lb-zone-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.7; } }
        @keyframes lb-spot-ring { 0% { transform: scale(0.6); opacity: 0.9; } 100% { transform: scale(1.8); opacity: 0; } }
        @keyframes lb-wire-flow { to { stroke-dashoffset: -24; } }
        .lb-zone-pulse { animation: lb-zone-pulse 2.4s ease-in-out infinite; }
        .lb-spot-ring { animation: lb-spot-ring 1.8s cubic-bezier(0.23, 1, 0.32, 1) infinite; }
        .lb-wire-flow { animation: lb-wire-flow 0.8s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .lb-zone-pulse, .lb-spot-ring, .lb-wire-flow { animation: none; } .lb-spot-ring { opacity: 0; } }
      `}</style>

      </div>

      <div className="pointer-events-none absolute inset-0 [&>button]:pointer-events-auto [&>section]:pointer-events-auto" style={{ transform: `translate(${DX.product}px, ${DY}px)` }}>
      {/* ---- The picked item ---- */}
      <section data-ref="product" aria-label={eq.name} className="absolute rounded-[28px]" style={{ ...box(1098, 146, 767, 707), background: T.card, boxShadow: SH.card }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={p.key} className="absolute inset-0" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <div className="absolute text-[15px] tracking-[0.01em] uppercase" style={{ left: 46, top: 38, color: MUTE }}>
              {eq.name}
            </div>
            <h2 className="absolute text-[38px] leading-[44px] font-bold tracking-[-0.02em]" style={{ left: 46, top: 81, width: 420, color: T.ink, whiteSpace: "nowrap" }}>
              {it.title}
            </h2>
            <div className="absolute text-[18px] uppercase" style={{ left: 46, top: 132, color: MUTE }}>
              {p.brand}
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/products/${p.key}.png`}
              alt={p.name}
              className="absolute object-contain"
              style={{ ...box(452, 26, 300, 244), objectPosition: "right center" }}
            />
            <span className="absolute rounded-[50%]" style={{ ...box(492, 262, 220, 30), background: "radial-gradient(ellipse at center, rgb(0 0 0 / 0.18) 0%, rgb(0 0 0 / 0.08) 45%, rgb(0 0 0 / 0) 72%)" }} aria-hidden />
          </motion.div>
        </AnimatePresence>
        <div className="absolute text-[45px] leading-[54px] font-bold tracking-[-0.02em] tabular-nums" style={{ left: 46, top: 172, color: T.ink }}>
          <NumberFlow value={lei(p.priceLei)} locales="ro-RO" format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} suffix=" lei" />
        </div>
        <div className="absolute flex items-center gap-[8px] text-[19px]" style={{ left: 46, top: 243, color: MUTE }}>
          <Star className="size-[19px]" fill="#f7d417" stroke="#f7d417" aria-hidden />
          <b className="font-semibold" style={{ color: T.ink }}>
            {p.rating.toFixed(1).replace(".", ",")}
          </b>
          ({p.reviews.toLocaleString("ro-RO")} de cumpărători)
        </div>

        {/* Three things it does */}
        <div className="absolute flex" style={{ left: 46, top: 324, width: 679, height: 74 }}>
          {it.benefits.map(([Icon, a, b], i) => (
            <div key={a + b} className="flex items-center gap-[26px]" style={{ width: [199, 274, 206][i], paddingLeft: i === 0 ? 2 : 44, borderLeft: i ? "1px solid #ececed" : undefined }}>
              <Icon className="size-[38px] shrink-0" strokeWidth={1.9} style={{ color: "#000" }} aria-hidden />
              <span className="text-[19px] leading-[26px]" style={{ color: T.ink }}>
                {a}
                <br />
                {b}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute h-px" style={{ left: 46, top: 429, width: 679, background: "#e6e6e8" }} />

        <h3 className="absolute text-[20px] leading-[28px] font-bold" style={{ left: 46, top: 456, color: T.ink }}>
          Cum o folosești
        </h3>
        <p className="absolute text-[18px] leading-[26px] tracking-[0.01em]" style={{ left: 46, top: 492, width: 690, color: "#3a3b3f" }} title={exName}>
          {it.how}
          {place}
        </p>

        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          data-ref="buy"
          className="absolute flex items-center justify-center gap-[14px] rounded-full text-[24px] font-semibold outline-none transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-[#15191c] focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.99]"
          style={{ ...box(45, 600, 680, 61), background: has ? T.card : CTA, color: T.ink, boxShadow: has ? `inset 0 0 0 1.5px #e3e5e7, ${SH.control}` : SH.cta }}
        >
          {has ? <Check className="mr-[4px] size-[26px]" strokeWidth={2.2} aria-hidden /> : <ShoppingCart className="mr-[4px] size-[29px]" strokeWidth={1.8} aria-hidden />}
          {has ? "Ai deja. Vezi pe Decathlon" : "Vezi pe Decathlon"}
          <ArrowRight className="size-[24px]" strokeWidth={2} aria-hidden />
        </a>
      </section>
      </div>
    </main>
  );
}
