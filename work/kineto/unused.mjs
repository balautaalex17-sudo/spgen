// Lists src/ files no route reaches through imports (Next entry files are the roots), and public/ files whose name
// appears nowhere in src/. A rough static pass: regex imports, "@/" = src/. Usage: node work/kineto/unused.mjs
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve, relative, basename, extname } from "node:path";

const ROOT = resolve(".");
const SRC = join(ROOT, "src");
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(SRC).filter((f) => /\.(tsx?|jsx?|mjs|css)$/.test(f));
const ENTRY = /^(page|layout|route|template|loading|error|not-found|global-error|default|opengraph-image|icon|sitemap|robots|manifest)\.(tsx?|jsx?)$/;
const roots = files.filter((f) => ENTRY.test(basename(f)) || /src[\\/](proxy|middleware|instrumentation)\.ts$/.test(f) || /globals\.css$/.test(f));

const exts = ["", ".ts", ".tsx", ".js", ".jsx", ".mjs", ".css", "/index.ts", "/index.tsx", "/index.js"];
const resolveSpec = (from, spec) => {
  let base;
  if (spec.startsWith("@/")) base = join(SRC, spec.slice(2));
  else if (spec.startsWith(".")) base = resolve(dirname(from), spec);
  else return null;
  for (const e of exts) if (existsSync(base + e) && statSync(base + e).isFile()) return resolve(base + e);
  return null;
};
const seen = new Set();
const stack = [...roots];
while (stack.length) {
  const f = stack.pop();
  if (seen.has(f)) continue;
  seen.add(f);
  const text = readFileSync(f, "utf8");
  for (const m of text.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
    const r = resolveSpec(f, m[1]);
    if (r && !seen.has(r)) stack.push(r);
  }
}
const orphans = files.filter((f) => !seen.has(f)).map((f) => relative(ROOT, f).replaceAll("\\", "/"));
console.log(`src files: ${files.length}, reached: ${seen.size}, not reached: ${orphans.length}`);
for (const o of orphans) console.log("  " + o);

// public/: a file counts as used if its name (or its folder, for numbered frame sequences) appears in src/.
const srcText = files.map((f) => readFileSync(f, "utf8")).join("\n");
const pub = existsSync(join(ROOT, "public")) ? walk(join(ROOT, "public")) : [];
const unusedPub = pub.filter((p) => {
  const name = basename(p);
  const folder = relative(join(ROOT, "public"), dirname(p)).replaceAll("\\", "/");
  return !srcText.includes(name) && !srcText.includes(name.replace(extname(name), "")) && !(folder && srcText.includes(folder));
});
const size = (l) => (l.reduce((n, p) => n + statSync(p).size, 0) / 1e6).toFixed(1);
console.log(`\npublic files: ${pub.length}, name not found in src: ${unusedPub.length} (${size(unusedPub)} MB)`);
for (const p of unusedPub) console.log("  " + relative(ROOT, p).replaceAll("\\", "/") + `  ${(statSync(p).size / 1e3).toFixed(0)} KB`);
