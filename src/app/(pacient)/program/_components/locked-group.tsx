"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Stars } from "@/components/shell/bits";
import { exercitii, type Equipment, type Exercise, type ZoneKey } from "@/lib/data/catalog";
import { productByKey } from "@/lib/data/products";
import { zoneLower } from "../../start/_components/choice";
import { LockedRow } from "./exercise-cards";

/** "Cu o bandă elastică deblochezi încă 2 exerciții pentru genunchi", the locked exercises, the product that unlocks them. */
export function LockedGroup({ equipment, exercises, zone, onHave }: { equipment: Equipment; exercises: Exercise[]; zone: ZoneKey; onHave: () => void }) {
  const product = equipment.product ? productByKey(equipment.product) : undefined;
  return (
    <article className="rounded-3xl border border-hair bg-white p-4 sm:p-5" data-testid={`grup-${equipment.key}`} aria-labelledby={`grup-${equipment.key}-titlu`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 id={`grup-${equipment.key}-titlu`} className="text-[15.5px] leading-snug font-bold tracking-[-0.01em] text-ink text-pretty">
          Cu {equipment.short} deblochezi încă {exercitii(exercises.length)} pentru {zoneLower(zone)}
        </h3>
        <button
          type="button"
          onClick={onHave}
          data-testid={`am-${equipment.key}`}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 self-start rounded-full border border-hair bg-white px-3.5 text-[13px] font-semibold text-ink transition-colors hover:bg-sunken focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:self-auto"
        >
          <Plus className="size-4" aria-hidden />
          Am {equipment.short}
        </button>
      </div>

      <ul className="mt-3 grid gap-2 sm:grid-cols-2 sm:[&>li:only-child]:col-span-2" aria-label="Exerciții blocate">
        {exercises.map((e) => (
          <LockedRow key={e.slug} e={e} />
        ))}
      </ul>

      {product ? (
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-hair pt-3" data-testid={`produs-${product.key}`}>
          {/* Decathlon's own product photo (remote, no image optimisation configured for this host). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={product.image} alt={product.name} width={52} height={52} loading="lazy" className="size-[52px] shrink-0 rounded-xl border border-hair bg-white object-contain p-0.5" />
          <div className="min-w-0 flex-1 basis-40">
            <div className="truncate text-[13px] leading-snug font-semibold text-ink">
              <span className="mr-1.5 text-[11.5px] font-bold tracking-[0.04em] text-ink-2">{product.brand}</span>
              {product.name}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-2">
              <Stars rating={product.rating} />
              <span className="tnum">
                {product.rating.toFixed(1).replace(".", ",")} ({product.reviews})
              </span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-[16px] font-bold text-ink tnum">{product.priceLei} lei</span>
            <Link
              href="/magazin"
              className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[13px] font-bold text-white transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              Vezi în magazin
            </Link>
          </div>
        </div>
      ) : (
        <p className="mt-3 border-t border-hair pt-3 text-[13px] leading-snug text-ink-2">Nu trebuie cumpărat nimic: merge orice scaun stabil, cu spătar.</p>
      )}
    </article>
  );
}
