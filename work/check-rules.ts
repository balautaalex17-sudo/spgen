// Check that every analyzer counts the demonstrative reps and flags exactly the mistakes switched on.
// Run: npx tsx work/check-rules.ts
import { EXERCISES, type RuleKey } from "../src/lib/data/catalog";
import { ANALYZERS } from "../src/lib/pose/analyzers";
import { synthRecording } from "../src/lib/recording/recording";

const FLAW_FOR: Record<string, RuleKey | RuleKey[] | undefined> = {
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
  "ramat-cu-banda": "trunk",
  "ridicare-inainte": "trunk",
  "pasare-caine": "hipRock",
  "intindere-gamba-la-perete": "kneeBent",
  "fandare-inainte": ["trunk", "depth"],
  genuflexiune: ["valgus", "depth"],
};

let fail = 0;
for (const ex of EXERCISES) {
  const n = ex.hold ? 2 : 6;
  const clean = synthRecording({ id: "c", exercise: ex.slug, reps: n });
  const cleanBad = clean.reps.filter((r) => !r.ok);
  const line = [
    ex.slug.padEnd(28),
    `clean reps ${clean.reps.length}/${n}`,
    `clean errors ${cleanBad.length}${cleanBad.length ? " " + JSON.stringify(cleanBad.map((r) => r.errors)) : ""}`,
  ];
  const flaws = [FLAW_FOR[ex.slug] ?? []].flat();
  for (const flaw of flaws) {
    const bad = synthRecording({ id: "b", exercise: ex.slug, reps: n, flawsForRep: (k) => (k % 2 === 1 ? { [flaw]: 1 } : {}) });
    const marked = bad.reps.map((r) => (r.ok ? "." : r.errors.join("+")));
    line.push(`flaw ${flaw}: reps ${bad.reps.length} [${marked.join(" ")}]`);
    const wantBad = bad.reps.filter((_, i) => i % 2 === 1);
    const okBad = wantBad.every((r) => r.errors.includes(flaw));
    const okClean = bad.reps.filter((_, i) => i % 2 === 0).every((r) => !r.errors.includes(flaw));
    if (!okBad || !okClean) fail++;
  }
  // Timed exercises count no reps.
  if (ANALYZERS[ex.motion].kind !== "time" && (clean.reps.length !== n || cleanBad.length)) fail++;
  console.log(line.join(" | "));
}
console.log(fail ? `${fail} problem(s)` : "all good");
