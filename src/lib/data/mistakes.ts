// What each exercise rule means as a mistake, for the therapist's screens: a full name and a short chip label.
// (Moved here from the removed /terapeut/analize screen, 2026-12-05.)
import type { RuleKey } from "./catalog";

export const MISTAKES: Record<RuleKey, { name: string; short: string }> = {
  valgus: { name: "Genunchiul cade spre interior", short: "genunchi înăuntru" },
  depth: { name: "Nu coboară destul", short: "prea sus" },
  pelvis: { name: "Bazinul coboară pe o parte", short: "bazin" },
  trunk: { name: "Trunchiul se înclină", short: "trunchi" },
  footDown: { name: "Piciorul atinge podeaua", short: "picior jos" },
  hipsLow: { name: "Șoldurile rămân prea jos", short: "șolduri jos" },
  hipRock: { name: "Șoldurile se leagănă", short: "legănare" },
  elbowDrop: { name: "Cotul coboară sub umăr", short: "cot jos" },
  kneeBent: { name: "Genunchiul nu se întinde complet", short: "genunchi îndoit" },
};
