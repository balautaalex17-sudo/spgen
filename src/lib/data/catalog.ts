// Lobby's content: body zones, diagnoses, safety questions, equipment, exercises and programs.
// Program sources are public guides (AAOS OrthoInfo conditioning programs, URLs checked 2026-12-04).
// Exercise choice follows the two sets agreed for the demo (knee after ACL surgery, shoulder later stage).

export type ZoneKey = "genunchi" | "umar" | "spate" | "glezna";
export type EquipmentKey = "nimic" | "scaun" | "saltea" | "banda" | "rola" | "disc";
export type View = "fata" | "lateral";

export type Zone = {
  key: ZoneKey;
  name: string;
  /** Where the badge sits on the anatomy model (metres, model space; the person's right is -x). */
  anchor: [number, number, number];
  /** Muscles that light up when the zone is picked. */
  meshes: string[];
};

export const ZONES: Zone[] = [
  { key: "genunchi", name: "Genunchi", anchor: [-0.074, 0.45, 0.03], meshes: ["quadriceps_r", "hamstrings_r", "patella_r", "quadriceps_l", "hamstrings_l", "patella_l"] },
  { key: "umar", name: "Umăr", anchor: [-0.175, 1.4, 0.02], meshes: ["deltoid_r", "rotator_cuff_r", "shoulder_muscles_r", "deltoid_l", "rotator_cuff_l", "shoulder_muscles_l"] },
  { key: "spate", name: "Spate", anchor: [0.0, 1.06, -0.09], meshes: ["back_muscles_l", "back_muscles_r", "gluteal_l", "gluteal_r"] },
  { key: "glezna", name: "Gleznă", anchor: [-0.087, 0.07, 0.0], meshes: ["calf_r", "shin_muscles_r", "foot_muscles_r", "calf_l", "shin_muscles_l", "foot_muscles_l"] },
];

export const zoneByKey = (k: ZoneKey) => ZONES.find((z) => z.key === k)!;

export type Source = { key: string; title: string; publisher: string; url: string };

export const SOURCES: Record<string, Source> = {
  aaosKnee: {
    key: "aaosKnee",
    title: "Knee Conditioning Program",
    publisher: "American Academy of Orthopaedic Surgeons (OrthoInfo)",
    url: "https://orthoinfo.aaos.org/en/recovery/knee-conditioning-program/",
  },
  aaosShoulder: {
    key: "aaosShoulder",
    title: "Rotator Cuff and Shoulder Conditioning Program",
    publisher: "American Academy of Orthopaedic Surgeons (OrthoInfo)",
    url: "https://orthoinfo.aaos.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/",
  },
  aaosAnkle: {
    key: "aaosAnkle",
    title: "Foot and Ankle Conditioning Program",
    publisher: "American Academy of Orthopaedic Surgeons (OrthoInfo)",
    url: "https://orthoinfo.aaos.org/en/recovery/foot-and-ankle-conditioning-program/",
  },
};

export type Diagnosis = {
  key: string;
  name: string;
  detail: string;
  zone: ZoneKey;
  program: ProgramKey;
};

export const DIAGNOSES: Diagnosis[] = [
  { key: "lia-s6", name: "Operație de ligament încrucișat anterior", detail: "săptămâna 6", zone: "genunchi", program: "genunchi-lia" },
  { key: "menisc", name: "Leziune de menisc, după tratament", detail: "a doua lună", zone: "genunchi", program: "genunchi-lia" },
  { key: "entorsa-glezna", name: "Entorsă de gleznă", detail: "după primele 2 săptămâni", zone: "glezna", program: "glezna" },
  { key: "umar-inghetat", name: "Umăr înghețat", detail: "faza de dezghețare", zone: "umar", program: "umar" },
  { key: "impingement", name: "Sindrom de impingement al umărului", detail: "faza de întărire", zone: "umar", program: "umar" },
  { key: "lombar", name: "Durere lombară nespecifică", detail: "fără iradiere în picior", zone: "spate", program: "spate" },
];

export const SAFETY_QUESTIONS = [
  { key: "durere", question: "Ai o durere foarte mare, care nu trece nici în repaus?", short: "Durere foarte mare" },
  { key: "amorteala", question: "Simți amorțeală sau furnicături în picior sau în braț?", short: "Amorțeală" },
  { key: "umflatura", question: "Zona e umflată, roșie sau caldă la atingere?", short: "Umflătură" },
] as const;

export type Equipment = { key: EquipmentKey; name: string; short: string; product?: string };

export const EQUIPMENT: Equipment[] = [
  { key: "nimic", name: "Nimic", short: "fără echipament" },
  { key: "scaun", name: "Scaun", short: "un scaun" },
  { key: "saltea", name: "Saltea", short: "o saltea", product: "mat" },
  { key: "banda", name: "Bandă elastică", short: "o bandă elastică", product: "band5" },
  { key: "rola", name: "Rolă de masaj", short: "o rolă de masaj", product: "roller" },
  { key: "disc", name: "Pernă de echilibru", short: "o pernă de echilibru", product: "cushion" },
];

/** Live checks a recording or the camera can run. Each maps to one short spoken cue. */
export type RuleKey =
  | "valgus"
  | "depth"
  | "pelvis"
  | "trunk"
  | "footDown"
  | "hipsLow"
  | "hipRock"
  | "elbowDrop"
  | "kneeBent";

export const CUES: Record<RuleKey, string> = {
  valgus: "Genunchiul spre exterior",
  depth: "Coboară puțin mai mult",
  pelvis: "Ține bazinul drept",
  trunk: "Ține trunchiul drept",
  footDown: "Ține piciorul ridicat",
  hipsLow: "Ridică șoldurile mai sus",
  hipRock: "Șoldurile nemișcate",
  elbowDrop: "Cotul la nivelul umărului",
  kneeBent: "Întinde genunchiul complet",
};

export type Exercise = {
  slug: string;
  name: string;
  short: string;
  zones: ZoneKey[];
  equipment: EquipmentKey;
  star?: boolean;
  view: View;
  dose: string;
  /** What the app measures, in plain words. */
  measures: string[];
  /** Target values shown on the demo screen. */
  targets: { label: string; value: string }[];
  steps: string[];
  rules: RuleKey[];
  /** Synthetic motion used for the demo until a therapist records one. */
  motion: MotionKey;
  repSeconds: number;
  hold?: number;
  source: keyof typeof SOURCES;
};

export type MotionKey =
  | "singleLegSquat"
  | "singleLegBalance"
  | "gluteBridge"
  | "shoulderTaps"
  | "goalpost"
  | "handUpBack"
  | "tke"
  | "lateralWalk"
  | "bandExternalRotation"
  | "heelRaise"
  | "discBalance"
  | "foamRoll";

export const EXERCISES: Exercise[] = [
  {
    slug: "genuflexiune-pe-un-picior",
    name: "Genuflexiune pe un picior",
    short: "Jumătate de genuflexiune pe piciorul operat",
    zones: ["genunchi"],
    equipment: "nimic",
    star: true,
    view: "fata",
    dose: "3 serii × 8 repetări",
    measures: ["cât cobori", "genunchiul care cade spre interior", "bazinul care coboară pe partea liberă", "trunchiul înclinat"],
    targets: [
      { label: "Genunchi", value: "0° → 60°" },
      { label: "Genunchiul", value: "deasupra degetelor" },
      { label: "Bazinul", value: "drept" },
    ],
    steps: [
      "Stai pe piciorul operat, celălalt ridicat puțin în față.",
      "Coboară încet, ca și cum te-ai așeza, până la jumătate.",
      "Genunchiul rămâne deasupra degetelor, nu cade spre interior.",
      "Urcă înapoi până la piciorul întins.",
    ],
    rules: ["valgus", "depth", "pelvis", "trunk"],
    motion: "singleLegSquat",
    repSeconds: 3.2,
    source: "aaosKnee",
  },
  {
    slug: "echilibru-pe-un-picior",
    name: "Echilibru pe un picior",
    short: "Stai pe un picior; aplicația îți desenează harta oscilațiilor",
    zones: ["genunchi", "glezna"],
    equipment: "nimic",
    view: "fata",
    dose: "3 × 30 de secunde pe fiecare picior",
    measures: ["cât oscilezi", "stânga față de dreapta", "dacă piciorul liber atinge podeaua"],
    targets: [
      { label: "Menținere", value: "30 s" },
      { label: "Oscilație", value: "sub 2 cm" },
    ],
    steps: [
      "Stai drept, cu mâinile pe șolduri.",
      "Ridică un picior, cu genunchiul ușor îndoit.",
      "Ține 30 de secunde fără să atingi podeaua.",
      "Schimbă piciorul.",
    ],
    rules: ["footDown", "trunk"],
    motion: "singleLegBalance",
    repSeconds: 6,
    hold: 30,
    source: "aaosAnkle",
  },
  {
    slug: "pod-fesier",
    name: "Pod fesier",
    short: "Ridici șoldurile din culcat, cu genunchii îndoiți",
    zones: ["genunchi", "spate"],
    equipment: "saltea",
    view: "lateral",
    dose: "3 serii × 10 repetări, 2 s sus",
    measures: ["cât de sus ridici șoldurile", "cât ții sus", "ritmul"],
    targets: [
      { label: "Șold", value: "întins complet" },
      { label: "Sus", value: "2 s" },
    ],
    steps: [
      "Întins pe spate, genunchii îndoiți, tălpile pe saltea.",
      "Strânge fesierii și ridică șoldurile până faci o linie de la umeri la genunchi.",
      "Ține 2 secunde sus.",
      "Coboară încet.",
    ],
    rules: ["hipsLow"],
    motion: "gluteBridge",
    repSeconds: 3.5,
    source: "aaosKnee",
  },
  {
    slug: "atingeri-de-umar-in-plank",
    name: "Atingeri de umăr în plank",
    short: "În plank pe palme, atingi umărul opus fără să legeni șoldurile",
    zones: ["umar", "spate"],
    equipment: "nimic",
    star: true,
    view: "lateral",
    dose: "3 serii × 10 atingeri",
    measures: ["atingeri curate", "șoldurile care se leagănă", "șoldurile lăsate sau ridicate", "timpul în plank"],
    targets: [
      { label: "Șoldurile", value: "la nivel" },
      { label: "Corpul", value: "linie dreaptă" },
    ],
    steps: [
      "Plank pe palme, mâinile sub umeri, picioarele depărtate.",
      "Ridică o mână și atinge umărul opus.",
      "Șoldurile nu se leagănă și nu coboară.",
      "Pune mâna jos și schimbă.",
    ],
    rules: ["hipRock", "hipsLow"],
    motion: "shoulderTaps",
    repSeconds: 1.6,
    source: "aaosShoulder",
  },
  {
    slug: "rotatie-in-poarta",
    name: "Rotație în poartă",
    short: "Brațul la 90°, rotești antebrațul în sus",
    zones: ["umar"],
    equipment: "nimic",
    view: "fata",
    dose: "3 serii × 10 repetări",
    measures: ["cât rotești în grade", "cotul la nivelul umărului"],
    targets: [
      { label: "Rotație", value: "0° → 90°" },
      { label: "Cotul", value: "la nivelul umărului" },
    ],
    steps: [
      "Ridică brațul lateral până la nivelul umărului, cotul îndoit la 90°.",
      "Antebrațul pornește orizontal, spre înainte.",
      "Rotește-l în sus până e vertical.",
      "Revino încet.",
    ],
    rules: ["elbowDrop"],
    motion: "goalpost",
    repSeconds: 3,
    source: "aaosShoulder",
  },
  {
    slug: "mana-pe-spate",
    name: "Mâna pe spate",
    short: "Urci mâna pe spate cât poți de sus",
    zones: ["umar"],
    equipment: "nimic",
    view: "fata",
    dose: "2 serii × 8 repetări",
    measures: ["cât de sus ajunge mâna pe coloană"],
    targets: [{ label: "Mâna", value: "spre omoplat" }],
    steps: [
      "Pune dosul palmei pe spate, la talie.",
      "Urc-o încet pe coloană cât poți de sus.",
      "Ține 3 secunde.",
      "Coboar-o înapoi.",
    ],
    rules: ["trunk"],
    motion: "handUpBack",
    repSeconds: 4,
    source: "aaosShoulder",
  },
  {
    slug: "extensie-genunchi-cu-banda",
    name: "Extensie de genunchi cu bandă",
    short: "Banda în spatele genunchiului, îl întinzi complet",
    zones: ["genunchi"],
    equipment: "banda",
    view: "lateral",
    dose: "3 serii × 12 repetări",
    measures: ["genunchiul întins complet la fiecare repetare"],
    targets: [{ label: "Genunchi", value: "30° → 0°" }],
    steps: [
      "Leagă banda de un punct fix și pune-o în spatele genunchiului.",
      "Pornește cu genunchiul puțin îndoit.",
      "Întinde-l complet, împingând înapoi în bandă.",
      "Revino încet.",
    ],
    rules: ["kneeBent"],
    motion: "tke",
    repSeconds: 2.4,
    source: "aaosKnee",
  },
  {
    slug: "pasi-laterali-cu-banda",
    name: "Pași laterali cu bandă",
    short: "Mini banda deasupra genunchilor, pași în lateral",
    zones: ["genunchi"],
    equipment: "banda",
    view: "fata",
    dose: "3 × 10 pași în fiecare parte",
    measures: ["genunchii care nu se apropie", "trunchiul drept"],
    targets: [{ label: "Genunchii", value: "depărtați" }],
    steps: [
      "Banda deasupra genunchilor, genunchii ușor îndoiți.",
      "Fă un pas lateral, apoi adu celălalt picior.",
      "Genunchii nu se apropie unul de altul.",
    ],
    rules: ["valgus", "trunk"],
    motion: "lateralWalk",
    repSeconds: 2,
    source: "aaosKnee",
  },
  {
    slug: "rotatie-externa-cu-banda",
    name: "Rotație externă cu bandă",
    short: "Cotul lipit de corp, tragi banda spre exterior",
    zones: ["umar"],
    equipment: "banda",
    view: "fata",
    dose: "3 serii × 12 repetări",
    measures: ["cât rotești spre exterior", "cotul lipit de corp"],
    targets: [{ label: "Rotație", value: "0° → 45°" }],
    steps: [
      "Cotul îndoit la 90°, lipit de talie, banda în mână.",
      "Rotește antebrațul spre exterior.",
      "Revino încet.",
    ],
    rules: ["trunk"],
    motion: "bandExternalRotation",
    repSeconds: 2.6,
    source: "aaosShoulder",
  },
  {
    slug: "ridicari-pe-varfuri",
    name: "Ridicări pe vârfuri",
    short: "Cu mâinile pe spătarul unui scaun",
    zones: ["glezna", "genunchi"],
    equipment: "scaun",
    view: "lateral",
    dose: "3 serii × 15 repetări",
    measures: ["cât te ridici", "ritmul"],
    targets: [{ label: "Călcâiele", value: "sus 1 s" }],
    steps: [
      "Stai în spatele unui scaun, cu mâinile pe spătar.",
      "Ridică-te pe vârfuri.",
      "Ține o secundă.",
      "Coboară încet.",
    ],
    rules: ["trunk"],
    motion: "heelRaise",
    repSeconds: 2.2,
    source: "aaosAnkle",
  },
  {
    slug: "echilibru-pe-perna",
    name: "Echilibru pe perna de echilibru",
    short: "Același echilibru, pe o suprafață instabilă",
    zones: ["glezna", "genunchi"],
    equipment: "disc",
    view: "fata",
    dose: "3 × 30 de secunde",
    measures: ["cât oscilezi"],
    targets: [{ label: "Menținere", value: "30 s" }],
    steps: ["Pune perna pe podea.", "Urcă pe ea cu un picior.", "Ține 30 de secunde."],
    rules: ["footDown", "trunk"],
    motion: "discBalance",
    repSeconds: 6,
    hold: 30,
    source: "aaosAnkle",
  },
  {
    slug: "rulare-coapsa",
    name: "Rulare pe coapsă",
    short: "Masaj cu rola pe partea din față a coapsei",
    zones: ["genunchi"],
    equipment: "rola",
    view: "lateral",
    dose: "2 × 45 de secunde",
    measures: ["timpul"],
    targets: [{ label: "Durată", value: "45 s" }],
    steps: ["Culcat pe burtă, rola sub coapsă.", "Rulează încet de la șold la genunchi.", "Respiră normal."],
    rules: [],
    motion: "foamRoll",
    repSeconds: 3,
    source: "aaosKnee",
  },
];

export type ProgramKey = "genunchi-lia" | "glezna" | "umar" | "spate" | "prevenire-genunchi" | "prevenire-umar";

export type Program = { key: ProgramKey; name: string; zone: ZoneKey; exercises: string[]; source: keyof typeof SOURCES };

export const PROGRAMS: Record<ProgramKey, Program> = {
  "genunchi-lia": {
    key: "genunchi-lia",
    name: "Genunchi: revenire după operația de ligament",
    zone: "genunchi",
    exercises: ["genuflexiune-pe-un-picior", "echilibru-pe-un-picior", "pod-fesier", "extensie-genunchi-cu-banda", "pasi-laterali-cu-banda", "echilibru-pe-perna", "rulare-coapsa"],
    source: "aaosKnee",
  },
  glezna: {
    key: "glezna",
    name: "Gleznă: după entorsă",
    zone: "glezna",
    exercises: ["echilibru-pe-un-picior", "ridicari-pe-varfuri", "echilibru-pe-perna"],
    source: "aaosAnkle",
  },
  umar: {
    key: "umar",
    name: "Umăr: mobilitate și stabilitate",
    zone: "umar",
    exercises: ["rotatie-in-poarta", "mana-pe-spate", "atingeri-de-umar-in-plank", "rotatie-externa-cu-banda"],
    source: "aaosShoulder",
  },
  spate: {
    key: "spate",
    name: "Spate: control și forță",
    zone: "spate",
    exercises: ["pod-fesier", "atingeri-de-umar-in-plank"],
    source: "aaosKnee",
  },
  "prevenire-genunchi": {
    key: "prevenire-genunchi",
    name: "Genunchi: prevenție",
    zone: "genunchi",
    exercises: ["genuflexiune-pe-un-picior", "echilibru-pe-un-picior", "pasi-laterali-cu-banda", "ridicari-pe-varfuri"],
    source: "aaosKnee",
  },
  "prevenire-umar": {
    key: "prevenire-umar",
    name: "Umăr: prevenție",
    zone: "umar",
    exercises: ["rotatie-in-poarta", "rotatie-externa-cu-banda", "atingeri-de-umar-in-plank"],
    source: "aaosShoulder",
  },
};

export const PREVENTION_PROGRAM: Record<ZoneKey, ProgramKey> = {
  genunchi: "prevenire-genunchi",
  umar: "prevenire-umar",
  spate: "spate",
  glezna: "glezna",
};

export const exerciseBySlug = (slug: string) => EXERCISES.find((e) => e.slug === slug);
export const equipmentByKey = (key: EquipmentKey) => EQUIPMENT.find((e) => e.key === key)!;

/** Split a program into "Poți face acum" and one locked group per missing piece of equipment. */
export function groupByEquipment(program: Program, owned: EquipmentKey[]) {
  const have = new Set<EquipmentKey>(["nimic", ...owned]);
  const list = program.exercises.map((s) => exerciseBySlug(s)!).filter(Boolean);
  const now = list.filter((e) => have.has(e.equipment));
  const locked = new Map<EquipmentKey, Exercise[]>();
  for (const e of list) if (!have.has(e.equipment)) locked.set(e.equipment, [...(locked.get(e.equipment) ?? []), e]);
  return { now, locked: [...locked.entries()].map(([key, exercises]) => ({ equipment: equipmentByKey(key), exercises })) };
}

/** "4 exerciții" / "un exercițiu" in correct Romanian. */
export function exercitii(n: number) {
  if (n === 1) return "un exercițiu";
  return n >= 20 ? `${n} de exerciții` : `${n} exerciții`;
}
