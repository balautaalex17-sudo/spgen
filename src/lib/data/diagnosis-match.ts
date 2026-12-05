// Reads the diagnosis a doctor wrote (free text) and finds the catalog diagnosis it describes.
// Plain keyword matching: if nothing matches clearly, the patient picks from the list.
import { DIAGNOSES } from "./catalog";

/** Lowercase, no diacritics, single spaces. */
export const normalize = (s: string) =>
  s
    .toLocaleLowerCase("ro")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Words that point to each diagnosis, already normalized. Longer phrases weigh more. */
const KEYWORDS: Record<string, string[]> = {
  "lia-s6": ["lia", "lca", "acl", "ligament incrucisat", "ligamentoplastie", "reconstructie ligament", "ruptura de ligament"],
  menisc: ["menisc", "meniscal", "meniscectomie", "meniscului"],
  "entorsa-glezna": ["entorsa", "glezna", "ligament peroneo", "ligamentul talofibular", "talofibular", "instabilitate glezna"],
  "umar-inghetat": ["umar inghetat", "capsulita", "capsulita adeziva", "periartrita scapulohumerala", "frozen shoulder"],
  impingement: ["impingement", "conflict subacromial", "subacromial", "tendinita supraspinos", "supraspinos", "coafa rotatorilor", "manseta rotatorilor", "bursita subacromiala"],
  lombar: ["lombalgie", "lombar", "lombosacrat", "durere de spate", "lombosciatica", "discopatie", "spondiloza"],
};

/** Signs that need a doctor again before exercising: the app does not pick a program for them. */
const RED_FLAGS = ["fractura", "sindrom de coada", "coada de cal", "pareza", "paralizie", "tumora", "infectie", "deficit motor"];

export type DiagnosisMatch = { key: string; score: number } | null;

export function matchDiagnosis(text: string): { match: DiagnosisMatch; redFlag: boolean } {
  const t = ` ${normalize(text)} `;
  if (!t.trim()) return { match: null, redFlag: false };
  const redFlag = RED_FLAGS.some((w) => t.includes(` ${w}`));
  let best: DiagnosisMatch = null;
  for (const d of DIAGNOSES) {
    const score = (KEYWORDS[d.key] ?? []).reduce((n, w) => (t.includes(` ${w} `) || t.includes(` ${w}`) ? n + w.split(" ").length : n), 0);
    if (score > 0 && (!best || score > best.score)) best = { key: d.key, score };
  }
  return { match: best, redFlag };
}
