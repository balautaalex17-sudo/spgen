// The 8 injured zones a patient picks after sign-up, each with its 8 exercises in order of progression.
// Source: docs/research/probleme+ex.md ("Listă completă de exerciții pentru recuperare medicală").
// Doses are not in that document: they are common starting doses, shown as "orientativ" until the therapist sets them.
// `slug` links an exercise to the catalog (src/lib/data/catalog.ts), which has its exercise page and camera check.
// `masks` are the body regions coloured on the turntable body (only the right leg has masks: public/renders/body-turn).

export const INJURY_ZONE_KEYS = ["gat", "umar", "cot", "incheietura", "spate", "sold", "genunchi", "glezna"] as const;
export type InjuryZoneKey = (typeof INJURY_ZONE_KEYS)[number];

export type ZoneExercise = {
  /** "7.3": zone and position in the document. */
  id: string;
  name: string;
  /** How it is done, from the document. */
  how: string;
  dose: string;
  /** What it works, in plain words. */
  works: string;
  slug?: string;
};

export type InjuryZone = {
  key: InjuryZoneKey;
  /** As the dropdown shows it. */
  name: string;
  /** The conditions the document lists for it. */
  conditions: string;
  masks: string[];
  exercises: ZoneExercise[];
};

const REPS = "2 serii × 10 repetări";
const HOLD = "5 × 5 secunde";
const STRETCH = "3 × 30 de secunde";

export const INJURY_ZONES: InjuryZone[] = [
  {
    key: "gat",
    name: "Gât și zona cervicală",
    conditions: "torticolis, spondiloză, dureri posturale",
    masks: [],
    exercises: [
      { id: "1.1", name: "Înclinări laterale ale capului", how: "Lent, urechea spre umăr, fără să ridici umerii.", dose: REPS, works: "Mușchii laterali ai gâtului" },
      { id: "1.2", name: "Rotații cervicale controlate", how: "Stânga-dreapta, privirea peste umăr.", dose: REPS, works: "Mobilitatea gâtului" },
      { id: "1.3", name: "Retracții cervicale", how: "Exercițiul „bărbia dublă”, din șezând sau culcat.", dose: REPS, works: "Flexorii profunzi ai gâtului" },
      { id: "1.4", name: "Flexia și extensia gâtului", how: "Bărbia în piept, apoi privirea ușor spre tavan.", dose: REPS, works: "Mobilitatea gâtului" },
      { id: "1.5", name: "Izometrie frontală", how: "Împingi fruntea în palmă fără mișcare, 5 secunde.", dose: HOLD, works: "Flexorii gâtului" },
      { id: "1.6", name: "Izometrie laterală", how: "Împingi tâmpla în palmă, 5 secunde pe fiecare parte.", dose: HOLD, works: "Mușchii laterali ai gâtului" },
      { id: "1.7", name: "Întinderea trapezului superior", how: "Înclinare laterală cu o mână la spate.", dose: STRETCH, works: "Trapezul superior" },
      { id: "1.8", name: "Rotiri ale umerilor spre înapoi", how: "Ridici și rotești lent umerii spre înapoi, ca să detensionezi gâtul.", dose: REPS, works: "Trapezul și omoplații" },
    ],
  },
  {
    key: "umar",
    name: "Umăr",
    conditions: "luxație, tendinită de coafă rotatorie, bursită, umăr înghețat",
    masks: [],
    exercises: [
      { id: "2.1", name: "Pendulul Codman", how: "Aplecat în față, balansezi relaxat brațul în cercuri mici.", dose: "2 serii × 30 de secunde", works: "Mobilitatea umărului", slug: "pendul-codman" },
      { id: "2.2", name: "Alunecări cu palmele pe perete", how: "Urci palmele treptat pe perete, până la pragul de durere.", dose: REPS, works: "Umărul și omoplații" },
      { id: "2.3", name: "Abducția brațului în plan scapular", how: "Ridicări laterale la 30°, fără greutate sau cu bandă ușoară.", dose: REPS, works: "Deltoidul și coafa rotatorie", slug: "ridicari-laterale" },
      { id: "2.4", name: "Flexia anterioară a brațului", how: "Ridici brațul întins în față până la nivelul umărului.", dose: REPS, works: "Deltoidul anterior", slug: "ridicare-inainte" },
      { id: "2.5", name: "Rotație externă cu bandă", how: "Cotul lipit de corp la 90°, tragi banda spre exterior.", dose: REPS, works: "Coafa rotatorie", slug: "rotatie-externa-cu-banda" },
      { id: "2.6", name: "Rotație internă cu bandă", how: "Cotul lipit de corp la 90°, tragi banda spre abdomen.", dose: REPS, works: "Coafa rotatorie" },
      { id: "2.7", name: "Retracții scapulare", how: "Apropii omoplații din șezând sau stând, brațele pe lângă corp.", dose: REPS, works: "Mușchii dintre omoplați" },
      { id: "2.8", name: "Mersul cu degetele pe perete", how: "Urci cu degetele pe perete, lateral și frontal, ca să crești amplitudinea.", dose: REPS, works: "Mobilitatea umărului" },
    ],
  },
  {
    key: "cot",
    name: "Cot și antebraț",
    conditions: "epicondilită laterală („cotul tenismenului”), epicondilită medială",
    masks: [],
    exercises: [
      { id: "3.1", name: "Flexia și extensia cotului", how: "Îndoi și întinzi complet brațul.", dose: REPS, works: "Mobilitatea cotului" },
      { id: "3.2", name: "Pronația și supinația antebrațului", how: "Răsucești palma în sus și în jos, cu cotul la 90°.", dose: REPS, works: "Mușchii antebrațului" },
      { id: "3.3", name: "Extensia excentrică a încheieturii", how: "Cobori lent pumnul cu o greutate foarte mică (o sticlă de 0,5 l).", dose: "3 serii × 10 repetări", works: "Extensorii antebrațului" },
      { id: "3.4", name: "Flexia excentrică a încheieturii", how: "Cu palma în sus, cobori controlat greutatea.", dose: "3 serii × 10 repetări", works: "Flexorii antebrațului" },
      { id: "3.5", name: "Întinderea extensorilor antebrațului", how: "Brațul întins în față, tragi blând degetele în jos.", dose: STRETCH, works: "Extensorii antebrațului" },
      { id: "3.6", name: "Întinderea flexorilor antebrațului", how: "Brațul întins în față, tragi blând degetele în sus.", dose: STRETCH, works: "Flexorii antebrațului" },
      { id: "3.7", name: "Strângerea unei mingi moi", how: "Strângi o minge antistres 5 secunde, pentru priză.", dose: "10 × 5 secunde", works: "Priza mâinii" },
      { id: "3.8", name: "Deviația radială și ulnară", how: "Miști lent încheietura sus-jos, ca la folosirea unui ciocan.", dose: REPS, works: "Încheietura și antebrațul" },
    ],
  },
  {
    key: "incheietura",
    name: "Încheietura mâinii și degete",
    conditions: "entorsă, sindrom de tunel carpian, după imobilizare",
    masks: [],
    exercises: [
      { id: "4.1", name: "Flexia și extensia încheieturii", how: "Mișcări lente sus-jos, cu antebrațul sprijinit pe masă.", dose: REPS, works: "Mobilitatea încheieturii" },
      { id: "4.2", name: "Circumducții ale pumnului", how: "Rotiri lente în ambele sensuri.", dose: REPS, works: "Mobilitatea încheieturii" },
      { id: "4.3", name: "Alunecarea tendoanelor", how: "Degetele drepte, apoi în „cârlig”, apoi pumn complet.", dose: REPS, works: "Tendoanele degetelor" },
      { id: "4.4", name: "Opoziția policelui", how: "Atingi pe rând vârful fiecărui deget cu degetul mare, formând un „O”.", dose: REPS, works: "Degetul mare" },
      { id: "4.5", name: "Depărtarea și apropierea degetelor", how: "Evantai, cu sau fără o bandă elastică mică în jurul lor.", dose: REPS, works: "Mușchii mici ai mâinii" },
      { id: "4.6", name: "Poziția de rugăciune", how: "Palmele lipite în fața pieptului, le cobori ușor pentru întindere.", dose: STRETCH, works: "Flexorii încheieturii" },
      { id: "4.7", name: "Ridicări ale degetelor de pe masă", how: "Palma plat pe masă, ridici fiecare deget pe rând.", dose: REPS, works: "Extensorii degetelor" },
      { id: "4.8", name: "Răsucirea unui prosop mic", how: "Stoarci blând un prosop, pentru forță în viața de zi cu zi.", dose: REPS, works: "Antebrațul și priza" },
    ],
  },
  {
    key: "spate",
    name: "Spate (coloana toracală și lombară)",
    conditions: "lombalgie, hernie de disc în remisie, contracturi",
    masks: ["gluteal_r"],
    exercises: [
      { id: "5.1", name: "Pisică-vacă", how: "Din sprijin pe palme și genunchi, mobilizezi blând coloana.", dose: REPS, works: "Mobilitatea coloanei", slug: "pisica-camila" },
      { id: "5.2", name: "Bascularea bazinului", how: "Culcat pe spate, lipești zona lombară de saltea.", dose: REPS, works: "Abdomenul profund" },
      { id: "5.3", name: "Pod fesier", how: "Culcat, cu genunchii îndoiți, ridici bazinul.", dose: "3 serii × 10 repetări, 2 s sus", works: "Fesierii și coapsa din spate", slug: "pod-fesier" },
      { id: "5.4", name: "Bird-dog", how: "Din sprijin pe palme și genunchi, întinzi brațul și piciorul opus.", dose: REPS, works: "Stabilizatorii spatelui", slug: "pasare-caine" },
      { id: "5.5", name: "Dead bug", how: "Culcat pe spate, cobori alternativ brațul și piciorul opus, cu spatele lipit.", dose: REPS, works: "Abdomenul profund", slug: "gandac-mort" },
      { id: "5.6", name: "Genunchii la piept", how: "Tragi blând un genunchi, apoi pe amândoi spre piept, din culcat.", dose: STRETCH, works: "Zona lombară", slug: "genunchi-la-piept" },
      { id: "5.7", name: "Răsuciri lombare din culcat", how: "Genunchii îndoiți coboară lent stânga-dreapta, umerii pe sol.", dose: REPS, works: "Mobilitatea lombară" },
      { id: "5.8", name: "Extensii McKenzie", how: "Pe burtă, te sprijini pe antebrațe, ca să decomprimi zona lombară.", dose: REPS, works: "Extensorii spatelui" },
    ],
  },
  {
    key: "sold",
    name: "Șold și bazin",
    conditions: "coxartroză, tendinită fesieră, întindere inghinală, după proteză",
    masks: ["gluteal_r"],
    exercises: [
      { id: "6.1", name: "Ridicări laterale ale piciorului", how: "Culcat pe o parte, ridici piciorul de sus.", dose: REPS, works: "Fesierul mijlociu" },
      { id: "6.2", name: "Scoica (clamshells)", how: "Culcat pe o parte, genunchii îndoiți, depărtezi genunchiul de sus.", dose: REPS, works: "Fesierul mijlociu" },
      { id: "6.3", name: "Ridicarea piciorului întins", how: "Culcat pe spate, ridici piciorul cu genunchiul blocat.", dose: REPS, works: "Flexorii șoldului" },
      { id: "6.4", name: "Extensia șoldului din stând", how: "Duci piciorul întins spre înapoi, cu sprijin pe spătarul scaunului.", dose: REPS, works: "Fesierii" },
      { id: "6.5", name: "Alunecarea călcâiului", how: "Pe saltea, îndoi controlat genunchiul și șoldul.", dose: REPS, works: "Mobilitatea șoldului" },
      { id: "6.6", name: "Pod fesier pe un picior", how: "Progresie a podului, pentru stabilitatea bazinului.", dose: REPS, works: "Fesierii și coapsa din spate" },
      { id: "6.7", name: "Întinderea flexorilor șoldului", how: "Fandare joasă cu un genunchi pe saltea, împingi bazinul în față.", dose: STRETCH, works: "Flexorii șoldului" },
      { id: "6.8", name: "Mers lateral cu bandă", how: "Banda deasupra genunchilor, pași adăugați într-o parte.", dose: "2 serii × 10 pași", works: "Fesierul mijlociu", slug: "pasi-laterali-cu-banda" },
    ],
  },
  {
    key: "genunchi",
    name: "Genunchi",
    conditions: "tendinită rotuliană, leziune de menisc, ligament încrucișat (LIA)",
    masks: ["quadriceps_r", "knee"],
    exercises: [
      { id: "7.1", name: "Izometria cvadricepsului", how: "Culcat pe spate, apeși spatele genunchiului în saltea 5 secunde.", dose: "10 × 5 secunde", works: "Coapsa din față" },
      { id: "7.2", name: "Ridicări de picior întins", how: "Culcat pe spate, celălalt genunchi îndoit, ridici piciorul întins.", dose: REPS, works: "Coapsa din față" },
      { id: "7.3", name: "Extensia genunchiului cu bandă", how: "Îndrepți gamba din șezând, cu sau fără bandă elastică.", dose: "3 serii × 12 repetări", works: "Coapsa din față", slug: "extensie-genunchi-cu-banda" },
      { id: "7.4", name: "Flexia genunchiului din stând", how: "Duci călcâiul spre șezut, cu sprijin pe un scaun.", dose: REPS, works: "Coapsa din spate" },
      { id: "7.5", name: "Izometrie la perete", how: "Wall sit: ții poziția de genuflexiune la 45°–60°.", dose: "3 × 20 de secunde", works: "Coapsa din față și fesierii" },
      { id: "7.6", name: "Genuflexiuni parțiale", how: "Mini-genuflexiuni până la 45°, cu genunchii peste vârfuri.", dose: REPS, works: "Coapsa din față și fesierii", slug: "genuflexiune" },
      { id: "7.7", name: "Coborâri lente de pe treaptă", how: "Step-down excentric de pe o treaptă joasă, pentru controlul rotulei.", dose: REPS, works: "Coapsa din față" },
      { id: "7.8", name: "Întinderea ischiogambierilor", how: "Pe marginea scaunului, un picior întins, te apleci ușor.", dose: STRETCH, works: "Coapsa din spate" },
    ],
  },
  {
    key: "glezna",
    name: "Gleznă și laba piciorului",
    conditions: "entorsă, tendinită ahileană, fasceită plantară",
    masks: ["calf_r"],
    exercises: [
      { id: "8.1", name: "Alfabetul cu vârful piciorului", how: "Desenezi literele în aer, fără sprijin pe sol.", dose: "o dată tot alfabetul", works: "Mobilitatea gleznei" },
      { id: "8.2", name: "Flexie plantară și dorsiflexie cu bandă", how: "Împingi și tragi vârful piciorului contra benzii.", dose: REPS, works: "Gamba și tibia" },
      { id: "8.3", name: "Inversie și eversie cu bandă", how: "Miști talpa spre interior și exterior contra rezistenței.", dose: REPS, works: "Stabilizatorii gleznei" },
      { id: "8.4", name: "Ridicări pe vârfuri", how: "Pe două picioare, apoi pe unul, cu sprijin de perete sau scaun.", dose: REPS, works: "Gamba", slug: "ridicari-pe-varfuri" },
      { id: "8.5", name: "Coborâri excentrice pe treaptă", how: "Călcâiele coboară lent sub nivelul treptei, pentru tendonul lui Ahile.", dose: "3 serii × 10 repetări", works: "Gamba și tendonul lui Ahile" },
      { id: "8.6", name: "Echilibru pe un picior", how: "Pe podea, apoi pe pernă de echilibru sau cu ochii închiși.", dose: "3 × 30 de secunde pe fiecare picior", works: "Gamba și fesierii", slug: "echilibru-pe-un-picior" },
      { id: "8.7", name: "Mototolirea prosopului cu degetele", how: "Din șezând, strângi un prosop cu degetele de la picioare.", dose: REPS, works: "Mușchii tălpii" },
      { id: "8.8", name: "Masajul tălpii cu o minge", how: "Rulezi talpa pe o minge de tenis sau rolă, 2 minute.", dose: "2 minute", works: "Fascia plantară" },
    ],
  },
];

export const isInjuryZone = (v: unknown): v is InjuryZoneKey => typeof v === "string" && (INJURY_ZONE_KEYS as readonly string[]).includes(v);
export const injuryZone = (k: InjuryZoneKey) => INJURY_ZONES.find((z) => z.key === k)!;

/** Basic shows this many exercises per zone; Pro shows all of them. */
export const BASIC_ZONE_EXERCISES = 4;
export const exercisesFor = (zone: InjuryZoneKey, pro: boolean) => injuryZone(zone).exercises.slice(0, pro ? undefined : BASIC_ZONE_EXERCISES);
