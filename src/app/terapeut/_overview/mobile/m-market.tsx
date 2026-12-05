"use client";

// Marketplace on a phone: the desktop's body (grey, the picked item's muscles in colour, owned zones green, missing
// ones yellow) beside the list of what the plan needs, then the picked product with its Decathlon link.
// Same items, prices and sample "ai deja" as today/market.tsx.
/* eslint-disable @next/next/no-img-element -- product cutouts and body masks are plain layered images */
import NumberFlow from "@number-flow/react";
import { ArrowRight, Check, ShoppingCart, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { EQUIPMENT, exerciseBySlug } from "@/lib/data/catalog";
import type { buildOverview } from "../model";
import { CTA, EDGE, GREEN, ITEMS, OWN, OWNED_SAMPLE, TILE, WASH, lei, productOf } from "../today/market";
import { SH, T } from "../today/tokens";
import { MCard, MHead, MTitle, PRIMARY } from "./ui";

type Model = ReturnType<typeof buildOverview>;
const BODY_SRC = "/renders/body-turn/body-01.webp";
/** The desktop's ring positions are on an 804 px tall front frame at stage (694, 103); here the frame is BH tall. */
const BH = 300;
const BW = Math.round((BH * 537) / 1269);
const spot = ([x, y]: [number, number]) => [((x - 694) / ((804 * 537) / 1269)) * BW, ((y - 103) / 804) * BH] as const;

export function MMarket({ m }: { m: Model }) {
  const [sel, setSel] = useState(0);
  const card = useRef<HTMLElement>(null);
  const owned = new Set(OWNED_SAMPLE);
  const missing = ITEMS.filter((i) => !owned.has(i.equipment)).length;
  const it = ITEMS[sel];
  const p = productOf(it.equipment);
  const eq = EQUIPMENT.find((e) => e.key === it.equipment)!;
  const has = owned.has(it.equipment);
  const plan = m.program.exercises;
  const idx = plan.indexOf(it.slug);
  const place = idx < 0 ? "" : idx === plan.length - 1 ? " E ultimul exercițiu din planul tău." : ` E exercițiul ${idx + 1} din ${plan.length} din planul tău.`;

  const pick = (i: number) => {
    setSel(i);
    requestAnimationFrame(() => card.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div data-ref="m-market">
      <MTitle first="Ce îți trebuie," second="pe locul unde lucrează." sub={`${missing} lucruri îți lipsesc, ${ITEMS.length - missing} le ai deja · date demonstrative`} />

      <div className="flex gap-3">
        {/* The body with every item's zone */}
        <div className="relative shrink-0" style={{ width: BW, height: BH }} role="img" aria-label={`Corpul, din față: ${it.spot.toLowerCase()} e colorat`}>
          <img src={BODY_SRC} alt="" className="pointer-events-none absolute inset-0 size-full select-none" style={{ filter: "grayscale(1) brightness(1.3) contrast(0.92)" }} />
          {ITEMS.map((item, i) => {
            if (!item.zone) return null;
            const url = `url(/renders/body-turn/mask-${item.zone}-01.webp)`;
            const mk = { maskImage: url, WebkitMaskImage: url, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" } as const;
            return i === sel ? (
              <img key={item.equipment} src={BODY_SRC} alt="" className="pointer-events-none absolute inset-0 size-full select-none" style={{ ...mk, filter: "saturate(1.45) contrast(1.12) brightness(0.9)" }} />
            ) : (
              <span key={item.equipment} aria-hidden className={owned.has(item.equipment) ? "pointer-events-none absolute inset-0" : "lb-zone-pulse pointer-events-none absolute inset-0"} style={{ ...mk, background: owned.has(item.equipment) ? GREEN : T.yellow, opacity: 0.55, mixBlendMode: "multiply" }} />
            );
          })}
          {ITEMS.map((item, i) => {
            const [x, y] = spot(item.at);
            const on = i === sel;
            return (
              <span key={item.equipment} aria-hidden className="pointer-events-none absolute" style={{ left: x - 7, top: y - 7, width: 14, height: 14 }}>
                <span className="absolute inset-0 rounded-full" style={{ background: on ? T.yellow : owned.has(item.equipment) ? GREEN : T.ink, boxShadow: "0 0 0 3px #fff, 0 2px 5px rgb(0 0 0 / 0.25)" }} />
                {on && <span className="lb-spot-ring absolute inset-0 rounded-full" style={{ border: `2px solid ${T.yellow}` }} />}
              </span>
            );
          })}
        </div>

        {/* What the plan needs */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
          {ITEMS.map((item, i) => {
            const pr = productOf(item.equipment);
            const own = owned.has(item.equipment);
            const on = i === sel;
            const name = EQUIPMENT.find((e) => e.key === item.equipment)!.name;
            return (
              <button
                key={item.equipment}
                type="button"
                aria-pressed={on}
                data-ref={`m-kit-${i + 1}`}
                onClick={() => pick(i)}
                className="flex min-h-[66px] items-center gap-2.5 rounded-[18px] p-2 text-left transition-[box-shadow,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-[#15191c]"
                style={{ background: on ? WASH : T.card, boxShadow: on ? `inset 0 0 0 2px ${EDGE}, 0 10px 22px -14px rgb(170 150 0 / 0.30)` : SH.card }}
              >
                <span className="grid size-[48px] shrink-0 place-items-center overflow-hidden rounded-[12px]" style={{ background: on ? "#fbf7e0" : TILE }}>
                  <img src={`/products/${pr.key}.png`} alt="" className="max-h-[38px] max-w-[42px] object-contain" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] leading-[18px] font-semibold" style={{ color: T.ink }}>
                    {name}
                  </span>
                  <span className="block text-[13px] leading-[17px]" style={{ color: own ? T.ink : "#55585c" }}>
                    {own ? (
                      <span className="inline-flex items-center gap-1">
                        <span className="grid size-[14px] place-items-center rounded-full" style={{ background: OWN }}>
                          <Check className="size-[10px]" strokeWidth={3} aria-hidden />
                        </span>
                        ai deja
                      </span>
                    ) : (
                      <b className="font-semibold tnum">{pr.priceLei} lei</b>
                    )}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[13px]" style={{ color: "#3a3c40" }}>
        <span className="flex items-center gap-1.5"><i className="size-[10px] rounded-full" style={{ background: "#c0392b" }} />lucrează {eq.name.toLowerCase()}</span>
        <span className="flex items-center gap-1.5"><i className="size-[10px] rounded-full" style={{ background: T.yellow, boxShadow: `inset 0 0 0 1.5px ${T.ink}` }} />îți lipsește</span>
        <span className="flex items-center gap-1.5"><i className="size-[10px] rounded-full" style={{ background: GREEN }} />ai deja</span>
      </p>

      {/* The picked item */}
      <MCard label={eq.name} className="mt-5 scroll-mt-[72px] p-5" ref={card}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={p.key} className="flex items-start gap-3" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: "easeOut" }}>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] tracking-[0.01em] uppercase" style={{ color: "#55585c" }}>
                {eq.name}
              </div>
              <h2 className="mt-1 text-[22px] leading-[26px] font-bold tracking-[-0.02em]" style={{ color: T.ink }}>
                {it.title}
              </h2>
              <div className="mt-1 text-[13px] uppercase" style={{ color: "#55585c" }}>
                {p.brand}
              </div>
            </div>
            <img src={`/products/${p.key}.png`} alt={p.name} className="h-[96px] w-[110px] shrink-0 object-contain" />
          </motion.div>
        </AnimatePresence>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[28px] leading-[34px] font-bold tracking-[-0.02em] tabular-nums" style={{ color: T.ink }}>
            <NumberFlow value={lei(p.priceLei)} locales="ro-RO" format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} suffix=" lei" />
          </span>
          <span className="flex items-center gap-1.5 text-[14px]" style={{ color: "#55585c" }}>
            <Star className="size-[15px]" fill="#f7d417" stroke="#f7d417" aria-hidden />
            <b className="font-semibold" style={{ color: T.ink }}>
              {p.rating.toFixed(1).replace(".", ",")}
            </b>
            ({p.reviews.toLocaleString("ro-RO")})
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 border-y py-3" style={{ borderColor: "#ececed" }}>
          {it.benefits.map(([Icon, a, b], i) => (
            <div key={a + b} className="flex flex-col items-center gap-1.5 text-center" style={{ borderLeft: i ? "1px solid #ececed" : undefined }}>
              <Icon className="size-[24px]" strokeWidth={1.9} style={{ color: "#000" }} aria-hidden />
              <span className="text-[13px] leading-[17px]" style={{ color: T.ink }}>
                {a}
                <br />
                {b}
              </span>
            </div>
          ))}
        </div>

        <MHead className="mt-4">Cum o folosești</MHead>
        <p className="mt-1.5 text-[15px] leading-[22px]" style={{ color: "#3a3b3f" }} title={exerciseBySlug(it.slug)?.name}>
          {it.how}
          {place}
        </p>

        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          data-ref="m-buy"
          className={`${PRIMARY} mt-5`}
          style={{ background: has ? T.card : CTA, color: T.ink, boxShadow: has ? `inset 0 0 0 1.5px #e3e5e7, ${SH.control}` : SH.cta }}
        >
          {has ? <Check className="size-[20px]" strokeWidth={2.2} aria-hidden /> : <ShoppingCart className="size-[20px]" strokeWidth={1.8} aria-hidden />}
          {has ? "Ai deja. Vezi pe Decathlon" : "Vezi pe Decathlon"}
          <ArrowRight className="size-[18px]" strokeWidth={2} aria-hidden />
        </a>
      </MCard>

      <style>{`
        @keyframes lb-zone-pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 0.7; } }
        @keyframes lb-spot-ring { 0% { transform: scale(0.6); opacity: 0.9; } 100% { transform: scale(2); opacity: 0; } }
        .lb-zone-pulse { animation: lb-zone-pulse 2.4s ease-in-out infinite; }
        .lb-spot-ring { animation: lb-spot-ring 1.8s cubic-bezier(0.23, 1, 0.32, 1) infinite; }
        @media (prefers-reduced-motion: reduce) { .lb-zone-pulse, .lb-spot-ring { animation: none; } .lb-spot-ring { opacity: 0; } }
      `}</style>
    </div>
  );
}
