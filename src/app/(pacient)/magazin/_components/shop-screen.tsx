"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { EQUIPMENT, ZONES, exerciseBySlug, exercitii, type EquipmentKey, type ZoneKey } from "@/lib/data/catalog";
import { PRODUCTS } from "@/lib/data/products";
import { setPatient, usePatient } from "@/lib/store";
import { ProductCard } from "./product-card";
import { andList, missing, patientProgram, unlocksFor } from "./unlocks";

const ALL = "toate";
/** Only equipment that the shop actually sells, in the catalog's order. */
const KINDS = EQUIPMENT.filter((e) => PRODUCTS.some((p) => p.equipment === e.key));
const SHOP_ZONES = ZONES.filter((z) => PRODUCTS.some((p) => p.zones.includes(z.key)));

const chip =
  "h-10 rounded-full border border-hair bg-white px-3.5 text-[13px] font-semibold text-ink-2 hover:bg-sunken hover:text-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white aria-pressed:hover:bg-ink aria-pressed:hover:text-white sm:h-9";

function Chips({ label, value, onChange, items }: { label: string; value: string; onChange: (v: string) => void; items: { key: string; name: string }[] }) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
      <ToggleGroup
        aria-label={label}
        value={[value]}
        onValueChange={(v) => onChange(v[0] ?? ALL)}
        spacing={1.5}
        className="w-max"
      >
        {items.map((it) => (
          <ToggleGroupItem key={it.key} value={it.key} className={chip}>
            {it.name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

const plural = (n: number) => (n === 1 ? "un produs" : n >= 20 ? `${n} de produse` : `${n} produse`);

/** "Magazinul": the equipment that unlocks exercises in the patient's program, bought at Decathlon. */
export function ShopScreen() {
  const s = usePatient();
  const router = useRouter();
  const program = patientProgram(s);
  const [kind, setKind] = useState<string>(ALL);
  const [zone, setZone] = useState<string>(ALL);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const owned = new Set<EquipmentKey>(s.equipment);

  const rows = PRODUCTS.map((p, i) => ({ p, i, u: unlocksFor(p, program) }))
    .filter(({ p }) => (kind === ALL || p.equipment === kind) && (zone === ALL || p.zones.includes(zone as ZoneKey)) && (!onlyMissing || !owned.has(p.equipment)))
    // Most useful first: products that unlock more of the patient's own program.
    .sort((a, b) => (b.u.scope === "program" ? b.u.exercises.length : 0) - (a.u.scope === "program" ? a.u.exercises.length : 0) || a.i - b.i);

  const need = missing(program, s.equipment);
  const lead =
    need.kinds === 0
      ? "Ai tot echipamentul pentru programul tău. Aici găsești ce mai poți adăuga."
      : `Acum îți ${need.kinds === 1 ? "lipsește un lucru" : `lipsesc ${need.kinds} lucruri`}, pentru încă ${exercitii(need.exercises)}.`;

  const setOwned = (key: EquipmentKey, has: boolean) => {
    const eq = EQUIPMENT.find((e) => e.key === key)!;
    setPatient((cur) => ({ equipment: has ? [...new Set([...cur.equipment, key])] : cur.equipment.filter((k) => k !== key) }));
    if (has) {
      // What really opens in /program: every program exercise that needs this equipment.
      const names = program.exercises.map((slug) => exerciseBySlug(slug)).flatMap((e) => (e && e.equipment === key ? [e.name] : []));
      toast.success(`Am notat că ai ${eq.short}`, {
        description: names.length ? `Ai deblocat ${exercitii(names.length)}: ${andList(names)}.` : "Nu schimbă nimic în programul tău de acum.",
        action: names.length ? { label: "Vezi programul", onClick: () => router.push("/program") } : undefined,
      });
    } else {
      toast(`Am scos ${eq.short} din echipamentul tău.`);
    }
  };

  const reset = () => {
    setKind(ALL);
    setZone(ALL);
    setOnlyMissing(false);
  };

  return (
    <div className="pt-3 sm:pt-6">
      <header className="mb-5">
        <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink sm:text-[32px]">Magazinul</h1>
        <p className="mt-1 max-w-3xl text-[14px] leading-snug text-pretty text-ink-2">Echipamentul care îți deblochează exerciții din program. {lead}</p>
      </header>

      <div className="space-y-2.5">
        <Chips label="Echipament" value={kind} onChange={setKind} items={[{ key: ALL, name: "Tot echipamentul" }, ...KINDS.map((e) => ({ key: e.key, name: e.name }))]} />
        <Chips label="Zona corpului" value={zone} onChange={setZone} items={[{ key: ALL, name: "Toate zonele" }, ...SHOP_ZONES.map((z) => ({ key: z.key, name: z.name }))]} />
        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="inline-flex h-10 cursor-pointer items-center gap-3 rounded-full border border-hair bg-white pr-3 pl-4 text-[13px] font-semibold text-ink select-none hover:bg-sunken">
            Doar ce îmi lipsește
            <Switch checked={onlyMissing} onCheckedChange={(v) => setOnlyMissing(v)} data-testid="doar-lipsa" />
          </label>
          <span className="text-[13px] font-semibold text-ink-2 tnum" aria-live="polite" data-count={rows.length}>
            {plural(rows.length)}
          </span>
        </div>
      </div>

      {rows.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {rows.map(({ p, u }) => (
            <li key={p.key} className="flex">
              <ProductCard p={p} u={u} owned={owned.has(p.equipment)} onOwned={(v) => setOwned(p.equipment, v)} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-4 flex flex-col items-start gap-3 rounded-3xl border border-hair bg-white px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] leading-snug text-ink">
            <span className="font-bold">Niciun produs pentru filtrele alese.</span>{" "}
            <span className="text-ink-2">{onlyMissing ? "Poate ai deja tot ce se potrivește." : "Încearcă altă zonă sau alt echipament."}</span>
          </p>
          <button type="button" onClick={reset} className="inline-flex h-10 shrink-0 items-center rounded-full bg-ink px-5 text-[13.5px] font-semibold text-white hover:bg-ink/85">
            Arată toate produsele
          </button>
        </div>
      )}

      <p className="mt-6 max-w-3xl text-[12.5px] leading-snug text-ink-2">
        Prețurile și notele sunt citite de pe decathlon.ro pe 4 decembrie 2026. Codul de afiliere 2Performant se adaugă după aprobare; până atunci, linkurile deschid direct pagina
        produsului.
      </p>
    </div>
  );
}
