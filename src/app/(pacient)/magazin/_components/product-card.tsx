"use client";

import { Check, ExternalLink } from "lucide-react";
import { Stars } from "@/components/shell/bits";
import { Toggle } from "@/components/ui/toggle";
import { exercitii } from "@/lib/data/catalog";
import type { Product } from "@/lib/data/products";
import { cn } from "@/lib/utils";
import { andList, type Unlock } from "./unlocks";

function UnlockLine({ u, owned }: { u: Unlock; owned: boolean }) {
  const n = u.exercises.length;
  const zones = u.zones.length ? ` pentru ${andList(u.zones)}` : "";
  if (n === 0) return <>Nu deblochează exerciții din Lobby.</>;
  if (u.scope === "toate")
    return (
      <>
        Nu e în programul tău. În total deblochează <b className="font-bold">{exercitii(n)}</b>
        {zones}.
      </>
    );
  if (owned)
    return (
      <>
        Ai deja: <b className="font-bold">{exercitii(n)}</b>
        {zones} din programul tău {n === 1 ? "e deblocat" : "sunt deblocate"}.
      </>
    );
  return (
    <>
      Deblochează <b className="font-bold">{exercitii(n)}</b>
      {zones} din programul tău.
    </>
  );
}

/** Decathlon-style card: photo, brand, name, stars, price, what it unlocks in the patient's program. */
export function ProductCard({ p, u, owned, onOwned }: { p: Product; u: Unlock; owned: boolean; onOwned: (owned: boolean) => void }) {
  const rating = p.rating.toFixed(1).replace(".", ",");
  return (
    <article className="flex flex-col rounded-3xl border border-hair bg-white p-3 sm:p-4" data-product={p.key}>
      <div className="aspect-square overflow-hidden rounded-2xl bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element -- Decathlon's CDN image as read on 2026-12-04, shown as is (no Next image proxy for a third-party shop). */}
        <img src={p.image} alt={p.name} loading="lazy" decoding="async" referrerPolicy="no-referrer" width={640} height={640} className="size-full object-cover" />
      </div>
      <div className="mt-3 text-[11px] font-bold tracking-[0.08em] text-ink-2 uppercase">{p.brand}</div>
      <h3 className="mt-0.5 line-clamp-2 min-h-[2.6em] text-[13.5px] leading-[1.3] font-semibold text-ink">{p.name}</h3>
      <div className="mt-1.5 flex items-center gap-1.5">
        <Stars rating={p.rating} />
        <span className="text-[12px] font-semibold text-ink-2 tnum">
          {rating} <span aria-hidden>({p.reviews})</span>
          <span className="sr-only">, {p.reviews} de recenzii</span>
        </span>
      </div>
      <div className="mt-2 text-[19px] font-bold tracking-[-0.02em] text-ink tnum">{p.priceLei} lei</div>
      <p className="mt-2 border-t border-hair pt-2.5 text-[12.5px] leading-snug text-ink" data-unlock>
        <UnlockLine u={u} owned={owned} />
      </p>
      <div className="mt-auto pt-3">
        <a
          href={p.url}
          target="_blank"
          rel="sponsored noopener"
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-brand px-3 text-[12.5px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-ink sm:text-[13px]"
        >
          Cumpără la Decathlon
          <ExternalLink className="hidden size-3.5 sm:block" aria-hidden />
          <span className="sr-only"> (se deschide într-o filă nouă)</span>
        </a>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-ink-2">link afiliat</span>
          <Toggle
            pressed={owned}
            onPressedChange={onOwned}
            aria-label={`Am deja ${p.name}`}
            className={cn(
              "h-10 rounded-full border px-3 text-[12.5px] font-semibold sm:h-9",
              owned ? "border-ink bg-ink text-white hover:bg-ink/85 hover:text-white aria-pressed:bg-ink" : "border-hair bg-white text-ink hover:bg-sunken",
            )}
          >
            {owned && <Check className="size-3.5" aria-hidden />}
            Am deja
          </Toggle>
        </div>
      </div>
    </article>
  );
}
