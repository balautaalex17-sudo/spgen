"use client";

import { useState } from "react";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { Anatomy, AnatomyCredit } from "@/components/three/anatomy";
import { EXERCISES, type RuleKey, type ZoneKey } from "@/lib/data/catalog";

// Internal check page for the shared pieces (not linked from the app).
const FLAW: Record<string, RuleKey> = {
  "genuflexiune-pe-un-picior": "valgus",
  "echilibru-pe-un-picior": "footDown",
  "pod-fesier": "hipsLow",
  "atingeri-de-umar-in-plank": "hipRock",
  "rotatie-in-poarta": "elbowDrop",
  "mana-pe-spate": "trunk",
  "extensie-genunchi-cu-banda": "kneeBent",
  "pasi-laterali-cu-banda": "valgus",
  "rotatie-externa-cu-banda": "trunk",
  "ridicari-pe-varfuri": "trunk",
  "echilibru-pe-perna": "footDown",
};

export default function Kit() {
  const [zone, setZone] = useState<ZoneKey | null>("genunchi");
  return (
    <div className="space-y-8 p-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="h-[560px] rounded-3xl border border-hair bg-white" data-testid="body">
          <Anatomy
            mode="corp"
            selected={zone}
            onPick={setZone}
            rotate
            badges={[
              { zone: "genunchi", label: "Genunchi" },
              { zone: "umar", label: "Umăr" },
              { zone: "spate", label: "Spate" },
              { zone: "glezna", label: "Gleznă" },
            ]}
          />
        </div>
        <div className="h-[560px] rounded-3xl border border-hair bg-white" data-testid="knee">
          <Anatomy mode="genunchi" callout={{ title: "Ligament încrucișat anterior, dreapta", detail: "Săptămâna 6 după operație" }} />
        </div>
      </div>
      <AnatomyCredit />
      <div className="grid grid-cols-6 gap-3">
        {EXERCISES.map((e) => (
          <div key={e.slug} className="rounded-2xl border border-hair bg-white p-2">
            <div className="text-[12px] font-semibold">{e.name}</div>
            <div className="grid grid-cols-2 gap-1">
              <div className="h-40">
                <MotionFigure exercise={e.slug} showErrors />
              </div>
              <div className="h-40">
                <MotionFigure exercise={e.slug} flaws={FLAW[e.slug] ? { [FLAW[e.slug]]: 1 } : {}} showErrors />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
