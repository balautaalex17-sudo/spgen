// Ban list for the Kineto Overview refs board (1801+) and components board (1851+).
// Scans every earlier board Alex has seen (spgen-archive/reviews/*, docs/reviews/kineto-2026-12-05,
// docs/reviews/polish-2026-12-05) for Dribbble shot ids, Dribbble upload ids, Pinterest image paths,
// App Store ids and page hosts, and adds the product / library names by hand.
// Usage:
//   node ban.mjs                      -> writes ban.json, runs the self-test
//   import { isBanned } from "./ban.mjs"
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOTS = [
  "C:/Users/cycla/Documents/Bussines/projects/spgen-archive/reviews",
  "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/kineto-2026-12-05",
  "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/docs/reviews/polish-2026-12-05",
  "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/polish",
];
// work/kineto: only its own top-level scripts (board.mjs, mocks*.mjs); its subfolders belong to other sessions.
const KINETO = "C:/Users/cycla/Documents/Bussines/projects/spgen-lobby/work/kineto";
const SKIP = /refs-overview/; // our own folder

// Products and shots shown before (boards 601-633, 1601-1621, mocks 801-1703, inspo pictures).
export const NAMES = [
  "movra", "kinetra", "movexa", "lumen", "healthypenguin", "lably", "kinroot", "mediva", "rxflow", "wellnest",
  "meditalk", "followthru", "relay", "everfit", "physitrack", "truecoach", "healthie", "cliniko",
  "alveo", "runna", "prehab", "bend", "marco polo", "marcopolo", "sword", "physiapp", "physitec",
  "clyhealth", "novahealth", "silv", "aroe", "lull", "surge", "athlytic", "ultrahuman", "bevel", "gentler streak", "oura",
  "motus", "kinetic", "kemtai", "exer health", "exerhealth", "hinge health", "kaia", "whoop", "strava", "tonal", "peloton",
  "neu", "fitbod", "freeletics", "18gym", "world class", "decathlon", "planet fitness", "somakine",
];
// Components shown on boards 201-235, 301-3xx and 401-486 (library + component).
export const COMPONENTS = [
  "animate ui tabs", "motion primitives animated background", "react bits pill nav", "numberflow", "number flow",
  "magic ui number ticker", "animate ui sliding number", "animate ui counting number", "shadcn area chart",
  "tremor sparkareachart", "mantine sparkline", "mantine areachart", "shadcn radial chart", "magic ui animated circular progress",
  "mantine ringprogress", "tremor progresscircle", "kibo mini calendar", "kibo gantt", "mantine timeline", "kibo avatar stack",
  "animate ui avatar group", "magic ui avatar circles", "shadcn avatar", "tremor tracker", "magic ui animated list",
  "react bits stepper", "kibo video player", "ark file upload", "shadcn calendar", "kibo calendar", "heroui calendar",
  "heroui rangecalendar", "shadcn tabs",
  "bklit gauge", "dumbbell", "slope chart", "waffle", "beeswarm", "fan chart", "ridgeline", "nivo radialbar", "nivo calendar",
  "react-activity-calendar", "nivo bullet", "nivo radar", "mui x gauge", "react-body-highlighter", "paper shaders",
  "bklit projection", "bklit ring", "bklit notched gauge", "bklit radar", "heatmap dots", "ruler picker", "wheel picker",
  "bklit sunburst", "mantine rollingnumber", "coinbase cds rollingnumber", "react bits count up", "variable proximity",
  "hyper text", "awards big numbers", "drei html", "model-viewer", "bento grid", "cult ui expandable", "kokonut uptime card",
  "card stack", "kokonut metric card", "kokonut notification stack", "momentum rail", "kokonut account card", "throw deck",
  "spending ring", "kokonut widget grid", "trophy ui", "apple cards carousel", "skiper minimal card expand",
  "cult ui expandable screen", "flick card", "bklit profit/loss", "bklit projection line", "bklit band", "bklit deadline",
  "bklit trend line", "bklit sparkline kpi", "evilcharts composed", "bklit markers", "visx threshold", "unovis plot bands",
  "evilcharts calendar heatmap", "direction aware tabs", "family drawer", "smoothui contribution graph",
  "smoothui animated stepper", "cult ui analytics chart", "smoothui scrubber", "dynamic island", "popover form",
  "time machine stack", "morph icon", "react-compare-slider", "choice poll", "kibo choicebox", "wizard expandable",
  "kibo comparison", "elevenlabs waveform", "morphing dialog", "transition panel", "magic ui lens", "react bits stack",
  "animate ui questionnaire", "gizmohelper", "clip trimmer", "ai voice", "receipt printer", "detent dial",
  "synced transcript", "liquid slider", "kibo contribution graph", "slot picker", "booking slot calendar",
  "deploy timeline", "project timeline", "road trip milestone",
];

function walk(dir, out = []) {
  let entries = [];
  try { entries = readdirSync(dir); } catch { return out; }
  for (const e of entries) {
    const p = join(dir, e);
    if (SKIP.test(p)) continue;
    let s; try { s = statSync(p); } catch { continue; }
    if (s.isDirectory()) walk(p, out);
    else if (/\.(html|json|jsonl|md|js|mjs|txt)$/i.test(e) && s.size < 5e6) out.push(p);
  }
  return out;
}

export function build() {
  const shots = new Set(), uploads = new Set(), pins = new Set(), apps = new Set(), hosts = new Set();
  const kinetoFiles = readdirSync(KINETO).map((e) => join(KINETO, e)).filter((p) => /\.(mjs|js|json|md)$/.test(p) && statSync(p).isFile());
  for (const f of [...ROOTS.flatMap((r) => walk(r)), ...kinetoFiles]) {
    const t = readFileSync(f, "utf8");
    for (const m of t.matchAll(/dribbble\.com\/shots\/(\d+)/g)) shots.add(m[1]);
    for (const m of t.matchAll(/userupload\/(\d+)/g)) uploads.add(m[1]);
    for (const m of t.matchAll(/pinimg\.com\/[^"'\s)]*?([0-9a-f]{32})/g)) pins.add(m[1]);
    for (const m of t.matchAll(/apps\.apple\.com\/[^"'\s]*?id(\d{6,})/g)) apps.add(m[1]);
    for (const m of t.matchAll(/https?:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi)) hosts.add(m[1].toLowerCase().replace(/^www\./, ""));
  }
  return { shots: [...shots], uploads: [...uploads], pins: [...pins], apps: [...apps], hosts: [...hosts].sort(), names: NAMES, components: COMPONENTS };
}

let BAN = null;
const norm = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N} /.-]/gu, " ").replace(/\s+/g, " ");
// Hosts that are shared platforms, not products: banned only through ids, never by host.
const PLATFORM = /(dribbble|pinterest|pinimg|apple|mzstatic|github|youtube|google|cloudfront|intercom|amazonaws|unsplash|picsum|jsdelivr|npmjs|vercel\.app)/;

export function isBanned({ name = "", page_url = "", image_url = "", text = "", kind = "ref" } = {}) {
  BAN ??= build();
  const all = `${page_url} ${image_url}`;
  for (const m of all.matchAll(/dribbble\.com\/shots\/(\d+)/g)) if (BAN.shots.includes(m[1])) return `dribbble shot ${m[1]}`;
  for (const m of all.matchAll(/userupload\/(\d+)/g)) if (BAN.uploads.includes(m[1])) return `dribbble upload ${m[1]}`;
  for (const m of all.matchAll(/([0-9a-f]{32})/g)) if (BAN.pins.includes(m[1])) return `pin ${m[1]}`;
  for (const m of all.matchAll(/id(\d{6,})/g)) if (BAN.apps.includes(m[1])) return `app ${m[1]}`;
  try {
    const h = new URL(page_url).host.replace(/^www\./, "");
    if (kind !== "component" && !PLATFORM.test(h) && BAN.hosts.includes(h)) return `host ${h}`;
  } catch {}
  const n = ` ${norm(name)} ${norm(text)} `;
  for (const b of NAMES) if (new RegExp(`(^|[^a-z])${b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`).test(n)) return `name ${b}`;
  for (const c of COMPONENTS) if (n.includes(` ${c} `) || n.includes(c)) return `component ${c}`;
  return null;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const b = build();
  writeFileSync(join(HERE, "ban.json"), JSON.stringify(b, null, 1));
  console.log(`shots ${b.shots.length}, uploads ${b.uploads.length}, pins ${b.pins.length}, apps ${b.apps.length}, hosts ${b.hosts.length}`);
  const tests = [
    [{ page_url: "https://dribbble.com/shots/27751798-Movra-Physiotherapy-Dashboard-WIP" }, true],
    [{ image_url: "https://cdn.dribbble.com/userupload/49098322/file/x.png" }, true],
    [{ page_url: "https://apps.apple.com/us/app/oura/id1043837948" }, true],
    [{ name: "Everfit Check-in Dashboard" }, true],
    [{ name: "Tremor Tracker" }, true],
    [{ page_url: "https://help.gethealthie.com/article/535-your-provider-dashboard" }, true],
    [{ name: "Some new coach app", page_url: "https://example-coach.app/help" }, false],
  ];
  let ok = true;
  for (const [t, want] of tests) {
    const r = isBanned(t);
    const pass = !!r === want;
    ok &&= pass;
    console.log(pass ? "ok  " : "FAIL", JSON.stringify(t), "->", r);
  }
  process.exit(ok ? 0 : 1);
}
