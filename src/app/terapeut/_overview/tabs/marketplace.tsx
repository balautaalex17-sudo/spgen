"use client";

// Marketplace ("produsele"): the Decathlon products that unlock exercises in the patient's plan.
// Centre: the selected product, big, with the one primary action (its Decathlon page).
// Panel: product cards on the left, what the selected product unlocks and the whole plan's cost on the right.
import { ArrowUpRight, Check, ClipboardList, LockOpen, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { EQUIPMENT, exerciseBySlug, exercitii, type EquipmentKey, type Exercise } from "@/lib/data/catalog";
import { PRODUCTS, productByKey, type Product } from "@/lib/data/products";
import { THERAPIST } from "@/lib/data/sample";
import { setPatient, usePatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { AREA, C, Chips, ContactPill, HeadCard, MetaBoxes, PANEL_RIGHT, Panel, PillRow, SectionLabel, box } from "../frame";
import type { OverviewModel } from "../model";
import { cents, dmy, lei, nr, rating } from "./marketplace-format";

type Own = "toate" | "lipsa" | "am";

// Panel body (x 742-1888, y 340-865): product cards in two columns on the left, the selected
// product's details on the right from x 1102, the chips' and contact pill's left edge.
const B = AREA.body;
const GRID = { x: [B.x, B.x + 176], y: [368, 536, 704], w: 168, h: 160 };
const DETAIL = { x: 1102, w: PANEL_RIGHT - 1102 };
const UNLOCK = { y: 368, h: 206 };
const PLAN = { label: 596, y: 622, h: B.y + B.h - 622 };

export function MarketplaceTab({ m }: { m: OverviewModel }) {
  const s = usePatient();
  const owned = new Set<EquipmentKey>(["nimic", ...s.equipment]);
  const [kind, setKind] = useState<"toate" | EquipmentKey>("toate");
  const [own, setOwn] = useState<Own>("toate");
  const [sel, setSel] = useState<string>(m.product?.key ?? PRODUCTS[0].key);

  // The plan's exercises and the equipment each needs.
  const planEx = m.program.exercises.map((slug) => exerciseBySlug(slug)).filter((e): e is Exercise => !!e);
  const usesOf = (k: EquipmentKey) => planEx.filter((e) => e.equipment === k);
  const locked = planEx.filter((e) => !owned.has(e.equipment));

  // Only equipment the shop sells, the kind the plan uses most first.
  const kinds = EQUIPMENT.filter((e) => PRODUCTS.some((p) => p.equipment === e.key)).sort((a, b) => usesOf(b.key).length - usesOf(a.key).length);

  // Every product keeps its slot (most useful first); the filters dim the ones they leave out,
  // so a filtered list never leaves holes in the grid.
  const ordered = PRODUCTS.map((p, i) => ({ p, i }))
    .sort((a, b) => usesOf(b.p.equipment).length - usesOf(a.p.equipment).length || a.i - b.i)
    .map(({ p }) => p);
  const inKind = PRODUCTS.filter((p) => kind === "toate" || p.equipment === kind);
  const matches = (p: Product) => (kind === "toate" || p.equipment === kind) && (own === "toate" || (own === "am") === owned.has(p.equipment));
  const rows = ordered.filter(matches);
  const current: Product = rows.find((p) => p.key === sel) ?? rows[0] ?? productByKey(sel) ?? PRODUCTS[0];
  const missingN = inKind.filter((p) => !owned.has(p.equipment)).length;
  const ownedN = inKind.length - missingN;
  const eq = EQUIPMENT.find((e) => e.key === current.equipment)!;
  const has = owned.has(current.equipment);
  const unlocks = usesOf(current.equipment);

  // Every kind of equipment the plan needs, with the product the catalog recommends for it.
  const planKinds = EQUIPMENT.filter((e) => e.key !== "nimic" && usesOf(e.key).length > 0)
    .sort((a, b) => usesOf(b.key).length - usesOf(a.key).length)
    .map((e) => ({ e, n: usesOf(e.key).length, product: e.product ? productByKey(e.product) : undefined, have: owned.has(e.key) }));
  const missingKinds = planKinds.filter((k) => !k.have);
  const missingTotal = missingKinds.reduce((a, k) => a + (k.product ? cents(k.product.priceLei) : 0), 0);

  const toggleOwned = () => {
    const key = current.equipment;
    // Keep this product in the centre: an ownership filter would otherwise drop it (and its note) at once.
    setSel(current.key);
    setOwn("toate");
    setPatient((cur) => ({ equipment: cur.equipment.includes(key) ? cur.equipment.filter((k) => k !== key) : [...cur.equipment, key] }));
  };
  const pickKind = (k: "toate" | EquipmentKey) => {
    setKind(k);
    setOwn("toate");
  };

  const readAt = dmy(current.readAt);

  return (
    <>
      {/* ---- Centre: the selected product ---- */}
      <section data-mp="centre" aria-label="Produsul ales" className="flex flex-col" style={box(AREA.centre.x, AREA.centre.y, AREA.centre.w, AREA.centre.h)}>
        {/* The stage is a transformed layer, so the multiply blend needs the page grey inside the box. */}
        <div className="relative min-h-0 flex-1" style={{ background: C.page }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-mp="hero-img" src={current.image} alt={current.name} className="absolute inset-0 size-full object-contain mix-blend-multiply" style={{ filter: "brightness(1.08) contrast(1.06)" }} />
        </div>
        <div className="mt-4 text-[14px]" style={{ color: C.mute }}>
          {current.brand}
        </div>
        <h2 data-mp="hero-name" className="mt-1 line-clamp-3 text-[24px] leading-[29px] font-semibold tracking-[-0.01em]">
          {current.name}
        </h2>
        <div className="mt-2.5 flex items-center gap-1.5 text-[14px] tnum">
          <Star className="size-[15px]" strokeWidth={1.6} aria-hidden />
          <span>
            {rating(current.rating)} din 5, {nr(current.reviews, "o recenzie", "recenzii")}
          </span>
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-3">
          <span data-mp="hero-price" className="text-[38px] leading-none font-light tracking-[-0.01em] tnum">
            {current.priceLei} lei
          </span>
          <span className="text-right text-[13px] leading-tight" style={{ color: C.mute }}>
            preț citit pe decathlon.ro
            <br />
            pe {readAt}
          </span>
        </div>
        <div className="mt-5 flex gap-1.5">
          <a
            data-mp="buy"
            href={current.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[53px] flex-1 items-center justify-center gap-2 rounded-full text-[15px] font-medium"
            style={{ background: C.lime }}
          >
            Vezi pe decathlon.ro
            <ArrowUpRight className="size-[18px]" strokeWidth={1.6} aria-hidden />
          </a>
          <button
            type="button"
            data-mp="owned"
            aria-pressed={has}
            aria-label={`Am deja ${eq.short}`}
            onClick={toggleOwned}
            className="flex h-[53px] items-center justify-center gap-1.5 rounded-full px-5 text-[15px] font-medium transition-colors"
            style={{ background: has ? C.dark : C.row, color: has ? "#fff" : C.ink }}
          >
            {has && <Check className="size-4" strokeWidth={1.8} aria-hidden />}
            Am deja
          </button>
        </div>
        <p data-mp="owned-note" className="mt-3 text-[14px] leading-[20px]" style={{ color: C.body }} aria-live="polite">
          {has
            ? `Ai notat că ai ${eq.short}${unlocks.length ? (unlocks.length === 1 ? ", așa că un exercițiu din plan nu mai apare blocat" : `, așa că ${unlocks.length} exerciții din plan nu mai apar blocate`) : ""}. Nota rămâne pe acest dispozitiv.`
            : `Ai deja ${eq.short} acasă? Apasă „Am deja” și iese din ce îți lipsește.`}
        </p>
      </section>

      {/* ---- Right: the panel ---- */}
      <PillRow
        items={[
          { key: "toate", label: "Toate", on: kind === "toate", onClick: () => pickKind("toate") },
          ...kinds.map((e) => ({ key: e.key, label: e.name, on: kind === e.key, onClick: () => pickKind(e.key) })),
        ]}
      />
      <Panel label="Marketplace" />
      <HeadCard
        line={`prețuri din ${readAt}`}
        title={locked.length ? "De deblocat:" : "Ai tot ce"}
        sub={locked.length ? exercitii(locked.length) : "îți trebuie"}
        badge={{ icon: <ClipboardList className="size-5" strokeWidth={1.5} />, label: "Vezi planul tău", href: "#plan" }}
      />
      <ContactPill initials={THERAPIST.initials} line1="Recomandat de" line2={THERAPIST.name} msgHref="#help" msgLabel="Întreabă kinetoterapeutul despre echipament" />
      <MetaBoxes
        a={
          <span>
            {PRODUCTS.length} produse
            <br />
            Decathlon
          </span>
        }
      />
      <Chips
        items={[
          { label: "Produse", value: inKind.length, on: own === "toate", onClick: () => setOwn("toate") },
          // A filter with nothing in it stays a plain count.
          { label: "Îți lipsesc", value: missingN, on: own === "lipsa", onClick: missingN ? () => setOwn(own === "lipsa" ? "toate" : "lipsa") : undefined },
          { label: "Ai deja", value: ownedN, on: own === "am", onClick: ownedN ? () => setOwn(own === "am" ? "toate" : "am") : undefined },
        ]}
      />

      {/* Product cards, the sent-set card of the copy. Cards outside the filters fade but keep their slot. */}
      <SectionLabel x={GRID.x[0]} y={B.y}>
        Produse pentru planul tău
      </SectionLabel>
      {ordered.slice(0, 6).map((p, i) => {
        const on = p.key === current.key;
        const have = owned.has(p.equipment);
        const n = usesOf(p.equipment).length;
        const fit = matches(p);
        return (
          <button
            key={p.key}
            type="button"
            data-mp="card"
            data-key={p.key}
            data-match={fit ? "da" : "nu"}
            aria-pressed={on}
            aria-label={`${p.name}, ${p.priceLei} lei${have ? ", ai deja" : n ? `, deblochează ${exercitii(n)}` : ""}${fit ? "" : ", în afara filtrului"}`}
            onClick={() => {
              if (!fit) {
                setKind("toate");
                setOwn("toate");
              }
              setSel(p.key);
            }}
            className="rounded-[28px] text-left text-white transition-[background-color,opacity] duration-200"
            style={{ ...box(GRID.x[i % 2], GRID.y[Math.floor(i / 2)], GRID.w, GRID.h), background: on ? C.dark : have ? C.recOld : C.rec, opacity: fit ? 1 : 0.32 }}
          >
            <span className="absolute grid size-[54px] place-items-center overflow-hidden rounded-full bg-white" style={{ left: 12, top: 12 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.image} alt="" className="size-[44px] object-contain" />
            </span>
            <span className="absolute text-[13px] tnum" style={{ right: 16, top: 26 }}>
              {p.priceLei} lei
            </span>
            <span className="absolute line-clamp-2 text-[15px] leading-[19px] font-medium" style={{ left: 16, right: 14, bottom: 42 }}>
              {p.name}
            </span>
            <span className="absolute flex items-center gap-1 text-[13px]" style={{ left: 16, bottom: 16 }}>
              {have ? <Check className="size-3.5" strokeWidth={1.8} aria-hidden /> : <LockOpen className="size-3.5" strokeWidth={1.8} aria-hidden />}
              {have ? "ai deja" : n ? exercitii(n) : "nu e în plan"}
            </span>
          </button>
        );
      })}

      {/* What the selected product unlocks, the issue card of the copy. */}
      <SectionLabel x={DETAIL.x} y={B.y}>
        Ce deblochează în planul tău
      </SectionLabel>
      {unlocks.length === 0 ? (
        <article data-mp="unlock" className="rounded-[26px]" style={{ ...box(DETAIL.x, UNLOCK.y, DETAIL.w, UNLOCK.h), background: C.issue }}>
          <h3 className="absolute text-[20px] leading-[24px] font-medium" style={{ left: 22, top: 20 }}>
            Nu e în planul tău acum
          </h3>
          <p className="absolute text-[15px] leading-[22px]" style={{ left: 22, right: 22, top: 62, color: C.body }}>
            Niciun exercițiu din planul tău nu folosește {eq.short}.
          </p>
        </article>
      ) : (
        unlocks.slice(0, 3).map((e, i, list) => {
          // One exercise: half the column, with the exercise's own motion in the other half.
          const cols = list.length === 1 ? 2 : list.length;
          const w = Math.floor((DETAIL.w - 8 * (cols - 1)) / cols);
          return (
            <Link
              key={e.slug}
              href={`/exercitiu/${e.slug}`}
              data-mp="unlock"
              aria-label={`Vezi exercițiul: ${e.name}`}
              className="rounded-[26px]"
              style={{ ...box(DETAIL.x + i * (w + 8), UNLOCK.y, w, UNLOCK.h), background: C.issue }}
            >
              <h3 className="absolute line-clamp-2 text-[20px] leading-[24px] font-medium" style={{ left: 22, right: 22, top: 20 }}>
                {e.name}
              </h3>
              <p className="absolute line-clamp-3 text-[15px] leading-[22px]" style={{ left: 22, right: 22, top: 78, color: C.body }}>
                {e.short}. {e.dose}.
              </p>
              <span className="absolute text-[14px] font-medium underline underline-offset-2" style={{ left: 22, bottom: 20 }}>
                Vezi cum se face
              </span>
              <span className="absolute text-[13px]" style={{ right: 22, bottom: 21, color: C.mute }}>
                {has ? "îl poți face" : "blocat acum"}
              </span>
            </Link>
          );
        })
      )}
      {unlocks.length === 1 && (
        <Link
          href={`/exercitiu/${unlocks[0].slug}`}
          data-mp="unlock-motion"
          aria-label={`Cum arată: ${unlocks[0].name}`}
          className="overflow-hidden rounded-[26px]"
          style={{ ...box(DETAIL.x + Math.floor((DETAIL.w - 8) / 2) + 8, UNLOCK.y, DETAIL.w - Math.floor((DETAIL.w - 8) / 2) - 8, UNLOCK.h), background: C.issue }}
        >
          <h3 className="absolute text-[20px] leading-[24px] font-medium" style={{ left: 22, top: 20 }}>
            Cum arată
          </h3>
          <div className="absolute" style={{ left: 12, right: 12, top: 52, bottom: 40 }} aria-hidden>
            <MotionFigure exercise={unlocks[0].slug} tone="ink" weight={1.1} />
          </div>
          <span className="absolute text-[13px]" style={{ left: 22, bottom: 16, color: C.mute }}>
            mișcare demonstrativă
          </span>
        </Link>
      )}

      {/* The whole plan: every kind of equipment it needs and what the missing ones cost.
          Two columns: the total and its source on the left, one row per kind on the right. */}
      <SectionLabel x={DETAIL.x} y={PLAN.label}>
        Tot planul tău
      </SectionLabel>
      <article data-mp="plan" className="rounded-[26px]" style={{ ...box(DETAIL.x, PLAN.y, DETAIL.w, PLAN.h), background: C.issue }}>
        <h3 className="absolute text-[21px] leading-[27px] font-medium" style={{ left: 24, top: 22, width: 270 }}>
          {missingKinds.length === 0
            ? "Ai tot echipamentul planului"
            : missingKinds.length === 1
              ? `Îți lipsește un lucru, ${lei(missingTotal)} lei`
              : `Îți lipsesc ${nr(missingKinds.length, "un lucru", "lucruri")}, ${lei(missingTotal)} lei în total`}
        </h3>
        <span className="absolute text-[14px] tnum" style={{ left: 24, top: 108, color: C.mute }}>
          {planEx.length - locked.length} din {planEx.length} exerciții acum
        </span>
        <ul className="absolute" style={{ left: 330, right: 14, top: 12 }}>
          {planKinds.map((k) => {
            const on = k.e.key === current.equipment;
            return (
              <li key={k.e.key}>
                <button
                  type="button"
                  data-mp="plan-row"
                  data-kind={k.e.key}
                  disabled={!k.product}
                  onClick={() => {
                    if (!k.product) return;
                    setKind("toate");
                    setOwn("toate");
                    setSel(k.product.key);
                  }}
                  className={cn("flex h-[44px] w-full items-center gap-2.5 rounded-full px-4 text-left text-[15px] tnum", on && "font-semibold")}
                  style={{ background: on ? C.row : undefined }}
                >
                  {k.have ? <Check className="size-4 shrink-0" strokeWidth={1.8} aria-hidden /> : <LockOpen className="size-4 shrink-0" strokeWidth={1.8} aria-hidden />}
                  <span>{k.e.name}</span>
                  <span className="text-[14px]" style={{ color: C.mute }}>
                    {exercitii(k.n)}
                  </span>
                  <span className="ml-auto" style={{ color: k.have ? C.mute : C.ink }}>
                    {k.have ? "ai deja" : k.product ? `${k.product.priceLei} lei` : "nu se vinde aici"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="absolute text-[13px] leading-[19px]" style={{ left: 24, bottom: 20, width: 270, color: C.mute }}>
          Prețul produsului recomandat de {THERAPIST.name} pentru fiecare, citit pe decathlon.ro pe {readAt}.
        </p>
      </article>
    </>
  );
}
