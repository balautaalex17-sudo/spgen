// Writes the 3D joints of each motion (one rep, 30 fps) for blender/body-anim/animate.py.
// npx -y tsx work/body-anim/export-motions.ts [motion,motion...]   (default: all 27)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EXERCISES } from "../../src/lib/data/catalog";
import { synthPoints } from "../../src/lib/recording/synth";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "motions");
mkdirSync(OUT, { recursive: true });
const FPS = 30;
const want = process.argv[2]?.split(",");

for (const ex of EXERCISES) {
  if (want && !want.includes(ex.motion)) continue;
  const rep = ex.repSeconds ?? 3;
  const seconds = ex.hold ? 4 : rep;
  const n = Math.round(seconds * FPS);
  const frames = Array.from({ length: n }, (_, i) => synthPoints(ex.motion, i / FPS, { repSeconds: rep }).map((p) => p.map((v) => +v.toFixed(4))));
  writeFileSync(join(OUT, `${ex.motion}.json`), JSON.stringify({ motion: ex.motion, slug: ex.slug, view: ex.view, equipment: ex.equipment, fps: FPS, frames }));
  console.log(ex.motion, n, "frames");
}
