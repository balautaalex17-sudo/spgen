"use client";

// The patient Marketplace tab as Alex's picture (2026-12-05, docs/reviews/marketplace-copy-2026-12-05/ref.webp,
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

type Model = ReturnType<typeof buildOverview>;

/** Secondary text measured from the picture (a step darker than T.mute on white). */
const MUTE = "#55585c";
/** Selected card: the picture's warm wash and yellow edge. */
const WASH = "#fdfae4";
const EDGE = "#f1e463";
/** The picture's "ai deja" disc. */
const OWN = "#e5f6e2";
/** The picture's button yellow, fuller than T.yellow. */
const CTA = "#ffea19";
/** Thumbnail tile behind each product. */
const TILE = "#f5f5f6";

/** Sample: what Andrei already has at home (the picture's state). */
const OWNED_SAMPLE: EquipmentKey[] = ["banda", "saltea"];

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
  /** The exercise it is for, and how to use it in plain words. */
  slug: string;
  how: string;
  benefits: [LucideIcon, string, string][];
};

// Missing items first, then the ones he has, as in the picture.
const ITEMS: Item[] = [
  {
    equipment: "rola",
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

const CARD_Y = [343, 472, 601, 729];

function productOf(k: EquipmentKey): Product {
  return productByKey(EQUIPMENT.find((e) => e.key === k)!.product!)!;
}

const lei = (s: string) => Number(s.replace(",", "."));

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
    <main aria-label="Marketplace">
      {/* ---- Lead ---- */}
      <h1 className="absolute text-[46px] leading-[57px] font-bold tracking-[0.005em]" style={{ left: 115, top: 133, color: T.ink }}>
        Ce îți trebuie,
        <span className="block font-medium tracking-[-0.01em]" style={{ color: "#64686d" }}>
          pe locul unde lucrează.
        </span>
      </h1>
      <p className="absolute text-[20px] leading-[24px]" style={{ left: 117, top: 263, color: "#45474b" }}>
        {missing} lucruri îți lipsesc, {ITEMS.length - missing} le ai deja <span className="text-[15px]">· date demonstrative</span>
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
              ...box(97, CARD_Y[i], 488, 108),
              background: on ? WASH : T.card,
              boxShadow: on ? `inset 0 0 0 2px ${EDGE}, 0 1px 2px rgb(120 110 0 / 0.06), 0 14px 30px -16px rgb(170 150 0 / 0.30)` : SH.card,
            }}
          >
            <span className="absolute grid place-items-center overflow-hidden rounded-[16px]" style={{ ...box(21, 13, 90, 82), background: on ? "#fbf7e0" : TILE, boxShadow: on ? "inset 0 0 0 1px #f0e6a8" : undefined }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/products/${pr.key}.png`} alt="" className="max-h-[62px] max-w-[72px] object-contain" />
            </span>
            <span className="absolute" style={{ left: 132, top: 25 }}>
              <span className="block text-[20px] leading-[26px] font-semibold" style={{ color: T.ink }}>
                {name}
              </span>
              <span className="mt-[3px] block text-[17px] leading-[22px]" style={{ color: MUTE }}>
                {item.where}
                {has ? " · ai deja" : ""}
              </span>
            </span>
            {has ? (
              <span className="absolute grid size-[40px] place-items-center rounded-full" style={{ left: 419, top: 34, background: OWN, color: T.ink }} aria-label="ai deja">
                <Check className="size-[20px]" strokeWidth={2.2} />
              </span>
            ) : (
              <span className="absolute text-right text-[20px] leading-[26px] font-semibold tabular-nums" style={{ right: 25, top: 41, color: T.ink }}>
                {pr.priceLei} lei
              </span>
            )}
          </button>
        );
      })}

      {/* ---- The body, with the picked item's spot ---- */}
      <span className="pointer-events-none absolute rounded-[50%]" style={{ ...box(752, 808, 220, 28), background: "radial-gradient(ellipse at center, rgb(20 24 28 / 0.16) 0%, rgb(20 24 28 / 0.06) 50%, rgb(20 24 28 / 0) 72%)" }} aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/renders/body-turn/body-01.webp" alt="Corpul, din față" className="pointer-events-none absolute select-none" style={{ left: 694, top: 103, height: 804 }} />
      <motion.div
        className="pointer-events-none absolute"
        data-ref="spot"
        initial={false}
        animate={{ left: it.at[0], top: it.at[1] }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        style={{ width: 0, height: 0 }}
      >
        {/* glow + ring */}
        <span className="absolute rounded-full" style={{ left: -52, top: -52, width: 104, height: 104, background: "radial-gradient(circle, rgb(255 230 0 / 0.5) 0%, rgb(255 230 0 / 0.3) 34%, rgb(255 230 0 / 0) 68%)" }} />
        <span className="absolute rounded-full" style={{ left: -12, top: -12, width: 24, height: 24, background: "#ffffff", boxShadow: "inset 0 0 0 4px #f5d90a, 0 1px 3px rgb(120 100 0 / 0.30)" }} />
        {/* connector from the callout to the ring */}
        <svg className="absolute overflow-visible" style={{ left: -80, top: 0 }} width="80" height="40" fill="none" aria-hidden>
          <path d="M-6 20 C 14 44, 46 42, 68 8" stroke="#f5d90a" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={it.spot}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute flex items-center gap-[7px] rounded-full bg-white pr-[15px] pl-[13px] text-[14px] font-semibold whitespace-nowrap"
            style={{ right: 69, top: -18, height: 37, color: T.ink, boxShadow: `inset 0 0 0 2px #f2dc4a, ${SH.control}` }}
            data-ref="spot-label"
          >
            <Target className="size-[17px]" strokeWidth={1.8} aria-hidden />
            {it.spot}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      {/* ---- The picked item ---- */}
      <section data-ref="product" aria-label={eq.name} className="absolute rounded-[32px]" style={{ ...box(1098, 147, 767, 700), background: T.card, boxShadow: SH.card }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={p.key} className="absolute inset-0" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <div className="absolute text-[16px] tracking-[0.01em] uppercase" style={{ left: 46, top: 38, color: MUTE }}>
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

        <h3 className="absolute text-[22px] leading-[28px] font-bold" style={{ left: 46, top: 456, color: T.ink }}>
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
          className="absolute flex items-center justify-center gap-[14px] rounded-full text-[21px] font-bold outline-none transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-[#15191c] focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.99]"
          style={{ ...box(45, 590, 680, 64), background: has ? T.card : CTA, color: T.ink, boxShadow: has ? `inset 0 0 0 1.5px #e3e5e7, ${SH.control}` : SH.cta }}
        >
          {has ? <Check className="mr-[4px] size-[26px]" strokeWidth={2.2} aria-hidden /> : <ShoppingCart className="mr-[4px] size-[29px]" strokeWidth={1.8} aria-hidden />}
          {has ? "Ai deja. Vezi pe Decathlon" : "Vezi pe Decathlon"}
          <ArrowRight className="size-[24px]" strokeWidth={2} aria-hidden />
        </a>
      </section>
    </main>
  );
}
