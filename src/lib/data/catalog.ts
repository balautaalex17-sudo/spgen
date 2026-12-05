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
  aaosSpine: {
    key: "aaosSpine",
    title: "Spine Conditioning Program",
    publisher: "American Academy of Orthopaedic Surgeons (OrthoInfo)",
    url: "https://orthoinfo.aaos.org/en/recovery/spine-conditioning-program/",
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
  { key: "menisc", name: "Leziune de menisc, după tratament", detail: "a doua lună", zone: "genunchi", program: "genunchi-menisc" },
  { key: "entorsa-glezna", name: "Entorsă de gleznă", detail: "după primele 2 săptămâni", zone: "glezna", program: "glezna" },
  { key: "umar-inghetat", name: "Umăr înghețat", detail: "faza de dezghețare", zone: "umar", program: "umar" },
  { key: "impingement", name: "Sindrom de impingement al umărului", detail: "faza de întărire", zone: "umar", program: "umar-impingement" },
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
  | "foamRoll"
  | "lateralRaise"
  | "pendulum"
  | "bandRow"
  | "frontRaise"
  | "catCow"
  | "birdDog"
  | "deadBug"
  | "kneeToChest"
  | "hipHinge"
  | "childPose"
  | "calfStretch"
  | "stepUp"
  | "lunge"
  | "squat"
  | "hops";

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
  {
    slug: "ridicari-laterale",
    name: "Ridicări laterale ale brațelor",
    short: "Brațele întinse urcă lateral până la nivelul umerilor",
    zones: ["umar"],
    equipment: "nimic",
    view: "fata",
    dose: "3 serii × 10 repetări",
    measures: ["cât de sus urcă brațele", "ritmul"],
    targets: [{ label: "Brațele", value: "0° → 90°" }],
    steps: [
      "Stai drept, cu brațele pe lângă corp și palmele spre coapse.",
      "Ridică ambele brațe întinse lateral, până la nivelul umerilor.",
      "Nu ridica umerii spre urechi.",
      "Coboară-le încet înapoi.",
    ],
    rules: [],
    motion: "lateralRaise",
    repSeconds: 3,
    source: "aaosShoulder",
  },
  {
    slug: "pendul-codman",
    name: "Pendulul",
    short: "Aplecat în față, lași brațul să atârne și îl legeni în cercuri mici",
    zones: ["umar"],
    equipment: "scaun",
    view: "lateral",
    dose: "2 × 30 de secunde, în ambele sensuri",
    measures: ["timpul", "cât de aplecat stai"],
    targets: [{ label: "Durată", value: "30 s" }],
    steps: [
      "Sprijină mâna sănătoasă pe spătarul unui scaun.",
      "Apleacă-te din șolduri, cu spatele drept, și lasă brațul dureros să atârne liber.",
      "Leagănă ușor corpul, ca brațul să descrie cercuri mici.",
      "Schimbă sensul, apoi ridică-te încet.",
    ],
    rules: [],
    motion: "pendulum",
    repSeconds: 3,
    source: "aaosShoulder",
  },
  {
    slug: "ramat-cu-banda",
    name: "Ramat cu bandă elastică",
    short: "Tragi banda spre tine, cu coatele pe lângă corp",
    zones: ["umar", "spate"],
    equipment: "banda",
    view: "lateral",
    dose: "3 serii × 12 repetări",
    measures: ["cât de mult tragi coatele înapoi", "trunchiul drept"],
    targets: [
      { label: "Coatele", value: "trec de trunchi" },
      { label: "Trunchiul", value: "drept" },
    ],
    steps: [
      "Prinde banda de un punct fix, la nivelul pieptului, și ține capetele cu brațele întinse.",
      "Trage coatele înapoi, pe lângă corp, până trec de trunchi.",
      "Strânge omoplații unul spre altul, fără să te lași pe spate.",
      "Revino încet, până la brațele întinse.",
    ],
    rules: ["trunk"],
    motion: "bandRow",
    repSeconds: 2.6,
    source: "aaosShoulder",
  },
  {
    slug: "ridicare-inainte",
    name: "Ridicare a brațului în față",
    short: "Brațele întinse urcă prin față până deasupra capului",
    zones: ["umar"],
    equipment: "nimic",
    view: "lateral",
    dose: "3 serii × 10 repetări",
    measures: ["cât de sus urcă brațele", "spatele care se arcuiește"],
    targets: [
      { label: "Brațele", value: "0° → 150°" },
      { label: "Trunchiul", value: "drept" },
    ],
    steps: [
      "Stai drept, cu brațele pe lângă corp.",
      "Ridică brațele întinse prin față, cu degetul mare în sus.",
      "Urcă până deasupra capului cât poți fără durere, fără să arcuiești spatele.",
      "Coboară-le încet.",
    ],
    rules: ["trunk"],
    motion: "frontRaise",
    repSeconds: 3.4,
    source: "aaosShoulder",
  },
  {
    slug: "pisica-camila",
    name: "Pisica și cămila",
    short: "În patru labe, rotunjești spatele în sus, apoi îl lași să coboare",
    zones: ["spate"],
    equipment: "saltea",
    view: "lateral",
    dose: "2 serii × 10 repetări",
    measures: ["mișcarea spatelui și a capului", "ritmul"],
    targets: [{ label: "Mișcarea", value: "lentă, fără durere" }],
    steps: [
      "Pune-te în patru labe: palmele sub umeri, genunchii sub șolduri.",
      "Rotunjește spatele în sus și lasă capul în jos, ca o pisică.",
      "Apoi lasă spatele să coboare ușor și privește înainte.",
      "Mișcă-te încet, fără să forțezi capetele mișcării.",
    ],
    rules: [],
    motion: "catCow",
    repSeconds: 5,
    source: "aaosSpine",
  },
  {
    slug: "pasare-caine",
    name: "Pasăre-câine",
    short: "În patru labe, întinzi brațul și piciorul opus",
    zones: ["spate"],
    equipment: "saltea",
    view: "lateral",
    dose: "3 serii × 8 repetări pe fiecare parte",
    measures: ["cât întinzi brațul și piciorul", "șoldurile care se înclină"],
    targets: [
      { label: "Brațul și piciorul", value: "în linie cu spatele" },
      { label: "Șoldurile", value: "la nivel" },
    ],
    steps: [
      "În patru labe, palmele sub umeri, genunchii sub șolduri.",
      "Întinde un braț înainte și piciorul opus înapoi, până ajung în linie cu spatele.",
      "Ține 2 secunde, cu șoldurile la același nivel.",
      "Revino și schimbă partea.",
    ],
    rules: ["hipRock"],
    motion: "birdDog",
    repSeconds: 4,
    source: "aaosSpine",
  },
  {
    slug: "gandac-mort",
    name: "Gândacul mort",
    short: "Pe spate, cobori brațul și piciorul opus spre podea",
    zones: ["spate"],
    equipment: "saltea",
    view: "lateral",
    dose: "3 serii × 8 repetări pe fiecare parte",
    measures: ["cât întinzi piciorul", "ritmul"],
    targets: [
      { label: "Piciorul", value: "aproape întins" },
      { label: "Spatele", value: "lipit de saltea" },
    ],
    steps: [
      "Întins pe spate, cu brațele drepte spre tavan și genunchii îndoiți la 90° deasupra șoldurilor.",
      "Coboară încet un braț peste cap și întinde piciorul opus spre podea.",
      "Spatele rămâne lipit de saltea.",
      "Revino și schimbă partea.",
    ],
    rules: [],
    motion: "deadBug",
    repSeconds: 4,
    source: "aaosSpine",
  },
  {
    slug: "genunchi-la-piept",
    name: "Genunchi la piept",
    short: "Pe spate, tragi un genunchi spre piept cu ambele mâini",
    zones: ["spate"],
    equipment: "saltea",
    view: "lateral",
    dose: "2 serii × 6 repetări pe fiecare parte, 3 s sus",
    measures: ["cât de aproape vine genunchiul", "cât ții"],
    targets: [
      { label: "Genunchiul", value: "spre piept" },
      { label: "Sus", value: "3 s" },
    ],
    steps: [
      "Întins pe spate, genunchii îndoiți, tălpile pe saltea.",
      "Prinde un genunchi cu ambele mâini și trage-l încet spre piept.",
      "Ține 3 secunde, respirând normal.",
      "Coboară piciorul și schimbă.",
    ],
    rules: [],
    motion: "kneeToChest",
    repSeconds: 6,
    source: "aaosSpine",
  },
  {
    slug: "balans-din-sold",
    name: "Balans din șold",
    short: "Te apleci din șolduri cu spatele drept, apoi revii",
    zones: ["spate", "genunchi"],
    equipment: "nimic",
    view: "lateral",
    dose: "3 serii × 10 repetări",
    measures: ["cât te apleci", "ritmul"],
    targets: [
      { label: "Trunchiul", value: "0° → 50°" },
      { label: "Spatele", value: "drept" },
    ],
    steps: [
      "Stai cu picioarele la lățimea șoldurilor, mâinile pe șolduri.",
      "Împinge șoldurile înapoi și apleacă trunchiul, cu spatele drept și genunchii ușor îndoiți.",
      "Oprește-te când simți întinderea în spatele coapselor.",
      "Revino în picioare strângând fesierii.",
    ],
    rules: [],
    motion: "hipHinge",
    repSeconds: 3.4,
    source: "aaosSpine",
  },
  {
    slug: "pozitia-copilului",
    name: "Poziția copilului",
    short: "Din patru labe, te așezi pe călcâie cu brațele întinse înainte",
    zones: ["spate"],
    equipment: "saltea",
    view: "lateral",
    dose: "3 × 30 de secunde",
    measures: ["cât stai în poziție", "șoldurile spre călcâie"],
    targets: [{ label: "Menținere", value: "30 s" }],
    steps: [
      "Pornește din patru labe, cu palmele sub umeri.",
      "Împinge șoldurile înapoi și așază-te pe călcâie.",
      "Lasă brațele întinse înainte și fruntea spre saltea.",
      "Respiră adânc, apoi revino încet în patru labe.",
    ],
    rules: [],
    motion: "childPose",
    repSeconds: 6,
    hold: 30,
    source: "aaosSpine",
  },
  {
    slug: "intindere-gamba-la-perete",
    name: "Întinderea gambei la perete",
    short: "Palmele pe perete, piciorul din spate întins, te apleci spre perete",
    zones: ["glezna"],
    equipment: "nimic",
    view: "lateral",
    dose: "3 × 30 de secunde pe fiecare picior",
    measures: ["cât stai în poziție", "genunchiul din spate întins"],
    targets: [
      { label: "Menținere", value: "30 s" },
      { label: "Piciorul din spate", value: "întins, călcâiul jos" },
    ],
    steps: [
      "Stai cu fața la perete, cu palmele pe perete la nivelul ochilor.",
      "Du piciorul de lucru în spate, cu genunchiul întins și călcâiul pe podea.",
      "Îndoaie genunchiul din față și apleacă-te spre perete până simți întinderea în gambă.",
      "Ține 30 de secunde, apoi schimbă piciorul.",
    ],
    rules: ["kneeBent"],
    motion: "calfStretch",
    repSeconds: 6,
    hold: 30,
    source: "aaosAnkle",
  },
  {
    slug: "urcare-pe-treapta",
    name: "Urcare pe treaptă",
    short: "Urci pe o treaptă joasă cu un picior, apoi aduci și celălalt",
    zones: ["glezna", "genunchi"],
    equipment: "nimic",
    view: "lateral",
    dose: "3 serii × 10 repetări",
    measures: ["cât te ridici", "ritmul"],
    targets: [{ label: "Treapta", value: "aproximativ 20 cm" }],
    steps: [
      "Stai în fața unei trepte de aproximativ 20 cm.",
      "Pune piciorul de lucru pe treaptă și împinge-te în el până te ridici.",
      "Adu și celălalt picior pe treaptă.",
      "Coboară înapoi, un picior după altul.",
    ],
    rules: [],
    motion: "stepUp",
    repSeconds: 3.6,
    source: "aaosKnee",
  },
  {
    slug: "fandare-inainte",
    name: "Fandare înainte",
    short: "Pas mare înainte, cobori până la 90° în ambii genunchi",
    zones: ["glezna", "genunchi"],
    equipment: "nimic",
    view: "lateral",
    dose: "3 serii × 8 repetări pe fiecare picior",
    measures: ["cât cobori", "trunchiul drept"],
    targets: [
      { label: "Genunchii", value: "90°" },
      { label: "Trunchiul", value: "drept" },
    ],
    steps: [
      "Stai drept, cu picioarele la lățimea șoldurilor.",
      "Fă un pas mare înainte și coboară până ce ambii genunchi sunt îndoiți la 90°.",
      "Genunchiul din față rămâne deasupra gleznei, trunchiul drept.",
      "Împinge-te înapoi în picioare și schimbă piciorul.",
    ],
    rules: ["trunk", "depth"],
    motion: "lunge",
    repSeconds: 3.6,
    source: "aaosKnee",
  },
  {
    slug: "genuflexiune",
    name: "Genuflexiune",
    short: "Pe ambele picioare, cobori ca și cum te-ai așeza pe un scaun",
    zones: ["genunchi", "glezna"],
    equipment: "nimic",
    view: "fata",
    dose: "3 serii × 10 repetări",
    measures: ["cât cobori", "genunchii care cad spre interior"],
    targets: [
      { label: "Genunchi", value: "0° → 90°" },
      { label: "Genunchii", value: "deasupra degetelor" },
    ],
    steps: [
      "Stai cu picioarele la lățimea umerilor, vârfurile ușor spre exterior.",
      "Împinge șoldurile înapoi și coboară, cu brațele întinse în față.",
      "Genunchii merg în direcția degetelor, nu spre interior.",
      "Coboară până la 90° în genunchi, apoi ridică-te.",
    ],
    rules: ["valgus", "depth"],
    motion: "squat",
    repSeconds: 3.2,
    source: "aaosKnee",
  },
  {
    slug: "sarituri-pe-loc",
    name: "Sărituri mici pe loc",
    short: "Sărituri joase pe ambele picioare, cu aterizare moale",
    zones: ["glezna"],
    equipment: "nimic",
    view: "fata",
    dose: "3 serii × 20 de sărituri",
    measures: ["cât de sus sari", "ritmul"],
    targets: [
      { label: "Înălțime", value: "5–8 cm" },
      { label: "Aterizare", value: "pe genunchi moi" },
    ],
    steps: [
      "Stai cu picioarele la lățimea șoldurilor.",
      "Sari ușor pe loc, împingând din glezne.",
      "Aterizează pe vârfuri, cu genunchii ușor îndoiți.",
      "Continuă într-un ritm constant.",
    ],
    rules: [],
    motion: "hops",
    repSeconds: 1,
    source: "aaosAnkle",
  },
];

export type ProgramKey =
  | "genunchi-lia"
  | "genunchi-menisc"
  | "glezna"
  | "umar"
  | "umar-impingement"
  | "spate"
  | "prevenire-genunchi"
  | "prevenire-umar"
  | "prevenire-spate"
  | "prevenire-glezna";

export type Program = { key: ProgramKey; name: string; zone: ZoneKey; exercises: string[]; source: keyof typeof SOURCES };

// Pro: one program of 8 exercises per diagnosis. Basic: one program of 6 per zone (see src/lib/plans.ts).
export const PROGRAMS: Record<ProgramKey, Program> = {
  "genunchi-lia": {
    key: "genunchi-lia",
    name: "Genunchi: revenire după operația de ligament",
    zone: "genunchi",
    exercises: ["genuflexiune-pe-un-picior", "echilibru-pe-un-picior", "pod-fesier", "extensie-genunchi-cu-banda", "pasi-laterali-cu-banda", "echilibru-pe-perna", "rulare-coapsa", "urcare-pe-treapta"],
    source: "aaosKnee",
  },
  "genunchi-menisc": {
    key: "genunchi-menisc",
    name: "Genunchi: după leziunea de menisc",
    zone: "genunchi",
    exercises: ["extensie-genunchi-cu-banda", "pod-fesier", "genuflexiune", "pasi-laterali-cu-banda", "echilibru-pe-un-picior", "urcare-pe-treapta", "ridicari-pe-varfuri", "rulare-coapsa"],
    source: "aaosKnee",
  },
  glezna: {
    key: "glezna",
    name: "Gleznă: după entorsă",
    zone: "glezna",
    exercises: ["ridicari-pe-varfuri", "echilibru-pe-un-picior", "echilibru-pe-perna", "intindere-gamba-la-perete", "urcare-pe-treapta", "fandare-inainte", "genuflexiune", "sarituri-pe-loc"],
    source: "aaosAnkle",
  },
  umar: {
    key: "umar",
    name: "Umăr: mobilitate după umărul înghețat",
    zone: "umar",
    exercises: ["pendul-codman", "ridicare-inainte", "mana-pe-spate", "rotatie-in-poarta", "ridicari-laterale", "rotatie-externa-cu-banda", "ramat-cu-banda", "atingeri-de-umar-in-plank"],
    source: "aaosShoulder",
  },
  "umar-impingement": {
    key: "umar-impingement",
    name: "Umăr: întărire după impingement",
    zone: "umar",
    exercises: ["rotatie-externa-cu-banda", "ramat-cu-banda", "rotatie-in-poarta", "ridicari-laterale", "ridicare-inainte", "atingeri-de-umar-in-plank", "mana-pe-spate", "pendul-codman"],
    source: "aaosShoulder",
  },
  spate: {
    key: "spate",
    name: "Spate: control și forță",
    zone: "spate",
    exercises: ["pisica-camila", "pozitia-copilului", "genunchi-la-piept", "pod-fesier", "pasare-caine", "gandac-mort", "balans-din-sold", "atingeri-de-umar-in-plank"],
    source: "aaosSpine",
  },
  "prevenire-genunchi": {
    key: "prevenire-genunchi",
    name: "Genunchi: exerciții de bază",
    zone: "genunchi",
    exercises: ["genuflexiune", "pod-fesier", "echilibru-pe-un-picior", "pasi-laterali-cu-banda", "extensie-genunchi-cu-banda", "urcare-pe-treapta"],
    source: "aaosKnee",
  },
  "prevenire-umar": {
    key: "prevenire-umar",
    name: "Umăr: exerciții de bază",
    zone: "umar",
    exercises: ["rotatie-in-poarta", "ridicari-laterale", "ridicare-inainte", "pendul-codman", "rotatie-externa-cu-banda", "ramat-cu-banda"],
    source: "aaosShoulder",
  },
  "prevenire-spate": {
    key: "prevenire-spate",
    name: "Spate: exerciții de bază",
    zone: "spate",
    exercises: ["pisica-camila", "pozitia-copilului", "genunchi-la-piept", "pod-fesier", "pasare-caine", "balans-din-sold"],
    source: "aaosSpine",
  },
  "prevenire-glezna": {
    key: "prevenire-glezna",
    name: "Gleznă: exerciții de bază",
    zone: "glezna",
    exercises: ["ridicari-pe-varfuri", "echilibru-pe-un-picior", "intindere-gamba-la-perete", "fandare-inainte", "genuflexiune", "urcare-pe-treapta"],
    source: "aaosAnkle",
  },
};

export const PREVENTION_PROGRAM: Record<ZoneKey, ProgramKey> = {
  genunchi: "prevenire-genunchi",
  umar: "prevenire-umar",
  spate: "prevenire-spate",
  glezna: "prevenire-glezna",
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
