import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Logo, SampleBadge } from "@/components/shell/bits";
import { Anatomy, AnatomyCredit } from "@/components/three/anatomy";
import { CUES, EXERCISES, SOURCES, exerciseBySlug, exercitii, type RuleKey } from "@/lib/data/catalog";
import { PRODUCTS } from "@/lib/data/products";
import { REVIEWS, patientById } from "@/lib/data/sample";
import { synthRecording } from "@/lib/recording/recording";
import { cn } from "@/lib/utils";
import { CueDemo } from "./_landing/cue-demo";
import { LiveGrid } from "./_landing/live-grid";

const STATS = [
  { value: "13", unit: "", label: "puncte pe corp: tot ce pleacă de pe telefon" },
  { value: "10", unit: "/s", label: "cadre pe secundă, destul pentru o genuflexiune" },
  { value: "2,6", unit: " KB/s", label: "pe pacient în ora live, față de 150 KB/s la un apel video 720p" },
  { value: "8", unit: "", label: "pacienți văzuți live de un singur kinetoterapeut" },
];

const STEPS = [
  {
    title: "Alegi ce te doare",
    text: "Atingi zona pe corp sau alegi diagnosticul, de exemplu „operație de ligament încrucișat, săptămâna 6”. Trei întrebări de siguranță îți spun dacă trebuie întâi la medic.",
  },
  {
    title: "Primești exercițiile pentru ce ai acasă",
    text: "Le vezi grupate după echipament: ce poți face acum și ce deblochezi cu o bandă elastică sau o saltea. Fiecare program are sursa scrisă.",
  },
  {
    title: "Camera te corectează",
    text: "Un schelet de 13 puncte îți urmărește corpul. Când genunchiul fuge spre interior, punctul se face roșu și auzi „Genunchiul spre exterior”.",
  },
  {
    title: "Kinetoterapeutul te vede",
    text: "Intri în ora live cu el și alți șapte pacienți. Seturile cu greșeli i le trimiți la analiză, iar el sare direct la repetările greșite și îți răspunde.",
  },
];

const REVIEW = REVIEWS[0];

/** The first sample review, marked by the same rules the camera uses. */
function RepStripCard() {
  const rec = synthRecording({ id: REVIEW.id, exercise: REVIEW.exercise, reps: REVIEW.reps, flawsForRep: REVIEW.flawsForRep, seed: 3 });
  const patient = patientById(REVIEW.patientId)!;
  const ex = exerciseBySlug(REVIEW.exercise)!;
  const bad = rec.reps.filter((r) => !r.ok);
  const valgus = rec.reps.filter((r) => r.errors.includes("valgus")).length;
  return (
    <div className="rounded-3xl border border-hair bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-[15px] font-bold text-ink">
            {patient.name}, {ex.name.toLowerCase()}
          </div>
          <div className="text-[13px] text-ink-2">
            Trimis {REVIEW.sentAt}, {rec.reps.length} repetări
          </div>
        </div>
        <SampleBadge />
      </div>
      <div className="mt-5 flex gap-1.5">
        {rec.reps.map((r) => (
          <div key={r.n} className={cn("flex h-11 flex-1 flex-col sm:h-14 items-center justify-center rounded-xl text-[13px] font-bold tnum", r.ok ? "bg-sunken text-ink" : "bg-brand text-white")}>
            {r.n}
            <span className={cn("mt-0.5 hidden text-[10px] font-semibold sm:block", r.ok ? "text-ink-2" : "text-white/90")}>{r.ok ? "corect" : RULE_SHORT[r.errors[0]] ?? "greșit"}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[14px] leading-relaxed text-ink">
        <span className="font-bold">
          {bad.length} din {rec.reps.length} repetări au o greșeală.
        </span>{" "}
        <span className="text-ink-2">
          La {valgus} dintre ele genunchiul fuge spre interior. Kinetoterapeutul le vede pe rând și îi răspunde cu „{CUES.valgus}”.
        </span>
      </p>
    </div>
  );
}

const RULE_SHORT: Partial<Record<RuleKey, string>> = { valgus: "genunchi", depth: "adâncime", pelvis: "bazin", trunk: "trunchi", hipRock: "șolduri", hipsLow: "șolduri", elbowDrop: "cot", kneeBent: "genunchi", footDown: "picior" };

const SHOP = ["band5", "mat", "cushion", "roller"].map((k) => PRODUCTS.find((p) => p.key === k)!);
const unlocks = (eq: string) => EXERCISES.filter((e) => e.equipment === eq).length;

function Header() {
  return (
    <header className="sticky top-0 z-40 bg-page/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
        <Logo />
        <nav aria-label="Secțiuni" className="hidden items-center gap-7 text-[14px] font-semibold text-ink-2 md:flex">
          <a href="#cum" className="hover:text-ink">
            Cum funcționează
          </a>
          <a href="#live" className="hover:text-ink">
            Ora live
          </a>
          <Link href="/app#marketplace" className="hover:text-ink">
            Magazin
          </Link>
          <Link href="/terapeut" className="hover:text-ink">
            Pentru kinetoterapeuți
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/autentificare" className="hidden px-2 text-[13.5px] font-semibold text-ink-2 hover:text-ink sm:inline-flex">
            Intră în cont
          </Link>
          <Link href="/live" className="hidden rounded-full border border-hair bg-white px-4 py-2 text-[13.5px] font-semibold text-ink hover:border-ink/25 sm:inline-flex">
            Intră în ora live
          </Link>
          <Link href="/app#plan" className="inline-flex rounded-full bg-brand px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(240,83,43,0.8)] hover:bg-brand-ink">
            Începe
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <Header />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 pb-16 sm:px-8">
        {/* Hero: Motus layout, the glass knee on the right. */}
        <section className="mt-2 overflow-hidden rounded-[32px] border border-hair bg-white">
          <div className="grid lg:grid-cols-[1.25fr_1fr]">
            <div className="flex flex-col justify-center px-6 pt-10 pb-8 sm:px-12 lg:py-14 xl:px-14">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-hair bg-page px-3 py-1 text-[12.5px] font-semibold text-ink-2">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden />
                Pleacă de pe telefon doar 13 puncte, niciodată imaginea
              </span>
              <h1 className="mt-6 text-[40px] leading-[1] font-extrabold tracking-[-0.045em] text-ink sm:text-[54px] xl:text-[60px]">
                <span className="block">Kinetoterapie acasă,</span>
                <span className="block text-balance text-brand">cu cineva care te vede.</span>
              </h1>
              <p className="mt-6 max-w-[34rem] text-[16.5px] leading-relaxed text-ink-2">
                Acasă, singur, nimeni nu vede când genunchiul fuge spre interior. Lobby îți dă exercițiile potrivite pentru ce te doare, camera telefonului te corectează la fiecare repetare, iar
                kinetoterapeutul te vede live, într-o oră cu alți șapte pacienți.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Link href="/app#plan" className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[15px] font-bold text-white shadow-[0_12px_28px_-12px_rgba(240,83,43,0.9)] hover:bg-brand-ink">
                  Alege ce te doare
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <div className="text-[13px] leading-snug">
                  <div className="font-bold text-ink">3 întrebări de siguranță</div>
                  <div className="text-ink-2">apoi programul tău, cu sursa scrisă</div>
                </div>
              </div>
            </div>
            <div className="relative min-h-[380px] bg-[#ece6de] sm:min-h-[460px] lg:min-h-[560px]">
              <Anatomy mode="genunchi" callout={{ title: "Ligament încrucișat anterior, dreapta", detail: "Săptămâna 6 după operație: revenire la sport" }} />
            </div>
          </div>
          <dl className="grid grid-cols-2 border-t border-hair lg:grid-cols-4">
            {STATS.map((s, i) => (
              <div key={s.label} className={cn("px-6 py-5 sm:px-8", i > 0 && "lg:border-l lg:border-hair", i % 2 === 1 && "border-l border-hair", i > 1 && "border-t border-hair lg:border-t-0")}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <div className="text-[30px] leading-none font-extrabold tracking-[-0.03em] text-ink tnum sm:text-[36px]">
                    {s.value}
                    <span className="text-brand">{s.unit}</span>
                  </div>
                  <p className="mt-2 text-[13px] leading-snug text-ink-2">{s.label}</p>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <AnatomyCredit className="mt-2 px-2" />

        {/* How it works, with the camera screen in miniature. */}
        <section id="cum" className="mt-20 grid scroll-mt-24 items-center gap-10 lg:grid-cols-[1fr_380px] lg:gap-16">
          <div>
            <h2 className="text-[32px] leading-tight font-extrabold tracking-[-0.035em] text-ink sm:text-[40px]">Cum funcționează</h2>
            <p className="mt-3 max-w-xl text-[16px] text-ink-2">De la „mă doare genunchiul” la o repetare făcută corect, în patru pași.</p>
            <ol className="mt-8 grid gap-3 sm:grid-cols-2">
              {STEPS.map((s, i) => (
                <li key={s.title} className="rounded-3xl border border-hair bg-white p-5">
                  <span className={cn("grid size-8 place-items-center rounded-full text-[13px] font-bold tnum", i === 2 ? "bg-brand text-white" : "bg-ink text-white")}>{i + 1}</span>
                  <h3 className="mt-4 text-[16px] font-bold tracking-[-0.01em] text-ink">{s.title}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="mx-auto w-full max-w-[340px]">
            <div className="rounded-[42px] bg-ink p-2.5 shadow-[0_30px_60px_-30px_rgba(26,24,20,0.6)]">
              <CueDemo className="aspect-[9/17]" />
            </div>
            <p className="mt-3 text-center text-[13px] text-ink-2">Așa arată ecranul cu camera pornită. Punctul se face roșu doar cât durează greșeala.</p>
          </div>
        </section>

        {/* The live hour: Motus's dark card. */}
        <section id="live" className="mt-20 scroll-mt-24 overflow-hidden rounded-[32px] bg-ink text-white">
          <div className="grid gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-14 lg:p-14">
            <div>
              <span className="text-[12px] font-bold tracking-[0.08em] text-brand uppercase">Ora live</span>
              <h2 className="mt-3 text-[32px] leading-[1.05] font-extrabold tracking-[-0.035em] sm:text-[44px]">O oră, opt pacienți, un kinetoterapeut.</h2>
              <p className="mt-5 max-w-lg text-[16px] leading-relaxed text-white/80">
                Fiecare pacient trimite doar scheletul. Cine iese din unghiul corect se face roșu și urcă primul în lista „Cine are nevoie de tine acum”. Kinetoterapeutul atinge figura, iar pacientul aude
                corectura în telefon.
              </p>
              <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-white/70">
                Un pacient trimite cam 2,6 KB pe secundă. Un apel video 720p are nevoie de 1,2 Mbit/s după Zoom, adică de aproape 60 de ori mai mult, așa că ora merge și pe o conexiune slabă.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/live" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-[14px] font-bold text-white hover:bg-brand-ink">
                  Intră ca pacient
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <Link href="/terapeut/live" className="inline-flex rounded-full bg-white/10 px-5 py-3 text-[14px] font-bold text-white hover:bg-white/15">
                  Vezi ce vede kinetoterapeutul
                </Link>
              </div>
            </div>
            <LiveGrid />
          </div>
        </section>

        {/* For clinics, with a real rep strip computed from a sample set. */}
        <section className="mt-20 grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-14">
          <div>
            <h2 className="text-[32px] leading-tight font-extrabold tracking-[-0.035em] text-ink sm:text-[40px]">Pentru cabinete de kinetoterapie</h2>
            <p className="mt-4 max-w-xl text-[16px] leading-relaxed text-ink-2">
              Între ședințe, pacientul lucrează singur și nimeni nu vede ce face greșit. Cu Lobby, un kinetoterapeut vede opt oameni într-o oră de grup și analizează seturile trimise de acasă sărind direct
              la repetările greșite, așa că o echipă mică urmărește mulți pacienți fără să-i scape cineva.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/terapeut" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-[14px] font-bold text-white hover:bg-ink/90">
                Panoul kinetoterapeutului
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href={`/terapeut/analize/${REVIEW.id}`} className="inline-flex rounded-full border border-hair bg-white px-5 py-3 text-[14px] font-bold text-ink hover:border-ink/25">
                Deschide analiza
              </Link>
            </div>
          </div>
          <RepStripCard />
        </section>

        {/* Shop strip. */}
        <section className="mt-16">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[20px] font-extrabold tracking-[-0.02em] text-ink">Echipamentul care deblochează exerciții</h2>
            <Link href="/app#marketplace" className="text-[14px] font-semibold text-ink-2 hover:text-ink">
              Vezi magazinul
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SHOP.map((p) => (
              <Link key={p.key} href="/app#marketplace" className="group flex gap-3 rounded-3xl border border-hair bg-white p-3 hover:border-ink/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.name} loading="lazy" className="size-20 shrink-0 rounded-2xl bg-white object-contain" />
                <div className="min-w-0">
                  <div className="line-clamp-2 text-[13.5px] leading-snug font-semibold text-ink">{p.name}</div>
                  <div className="mt-1 text-[14px] font-extrabold text-ink tnum">{p.priceLei} lei</div>
                  <div className="mt-0.5 text-[12.5px] text-ink-2">deblochează {exercitii(unlocks(p.equipment))}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-hair">
        <div className="mx-auto grid max-w-[1280px] gap-6 px-5 py-10 text-[12.5px] leading-relaxed text-ink-2 sm:px-8 lg:grid-cols-[200px_1fr]">
          <Logo />
          <div className="space-y-2">
            <p>
              Programele urmează ghidurile publice ale American Academy of Orthopaedic Surgeons:{" "}
              {Object.values(SOURCES).map((s, i, a) => (
                <span key={s.key}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-hair underline-offset-2 hover:text-ink">
                    {s.title}
                  </a>
                  {i < a.length - 1 ? ", " : "."}
                </span>
              ))}
            </p>
            <p>Detectarea scheletului: MediaPipe Pose (Apache-2.0), rulează în browser, pe telefon. Prețurile și notele din magazin sunt citite de pe decathlon.ro pe 4 decembrie 2026.</p>
            <p>Persoanele, ședințele și cifrele din aplicație sunt date demonstrative. Lobby nu înlocuiește consultul medical.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
