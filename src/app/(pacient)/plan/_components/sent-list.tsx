"use client";

import Link from "next/link";
import { SectionTitle } from "@/components/shell/bits";
import { exerciseBySlug } from "@/lib/data/catalog";
import { THERAPIST } from "@/lib/data/sample";
import { errorCount } from "@/lib/recording/recording";
import { usePatient } from "@/lib/store";
import { nr, planLeft } from "./numbers";

const fmt = new Intl.DateTimeFormat("ro-RO", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

/** ISO dates become "4 decembrie, 08:24"; anything else is shown as written. */
function when(v: string) {
  const d = new Date(v);
  return /^\d{4}-\d{2}-\d{2}/.test(v) && !Number.isNaN(d.getTime()) ? fmt.format(d) : v;
}

const seconds = (n: number) => `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, "0")}`;

/** Recordings this phone sent to the therapist, with the mistakes counted and the reply, if any. */
export function SentList() {
  const s = usePatient();
  const sent = [...s.sent].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const left = planLeft(s).reviews;

  return (
    <section aria-labelledby="trimise-titlu" className="rounded-3xl border border-hair bg-white p-5 sm:p-6">
      <SectionTitle count={sent.length}>
        <span id="trimise-titlu">Trimise la analiză</span>
      </SectionTitle>

      {sent.length === 0 ? (
        <div className="mt-3 flex flex-col gap-4 rounded-2xl bg-sunken px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="max-w-2xl text-[13.5px] leading-snug text-ink">
            <div className="font-bold">Nu ai trimis încă nicio înregistrare.</div>
            <p className="mt-1 text-ink-2">
              Fă un set cu camera pornită și apasă „Trimite terapeutului” la final. {THERAPIST.name} vede scheletul mișcării tale, nu imaginea camerei, și îți răspunde aici.
              {left > 0 ? ` Mai ai ${nr(left, "o analiză", "analize")} luna asta.` : " Analizele de luna asta s-au terminat."}
            </p>
          </div>
          <Link
            href="/program"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-ink px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-ink/85"
          >
            Alege un exercițiu
          </Link>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-hair">
          {sent.map((r) => {
            const ex = exerciseBySlug(r.exercise);
            const bad = errorCount(r.reps);
            const total = r.reps.length;
            const reply = s.replies[r.id];
            return (
              <li key={r.id} className="grid gap-3 py-3.5 first:pt-1 last:pb-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-6" data-sent={r.id}>
                <div className="min-w-0">
                  <div className="text-[14px] font-bold text-ink">{ex?.name ?? r.exercise}</div>
                  <div className="mt-0.5 text-[12.5px] text-ink-2">
                    Trimisă {when(r.createdAt)}
                    {r.origin === "demonstrativ" ? ", mișcare demonstrativă" : ""}
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink">
                    {total === 0 ? (
                      "Nicio repetare numărată."
                    ) : bad === 0 ? (
                      <>Toate cele {nr(total, "o repetare", "repetări")} fără greșeli.</>
                    ) : (
                      <>
                        <span className="size-2 rounded-full bg-brand" aria-hidden />
                        <span>
                          <span className="font-bold tnum">{bad}</span> din {nr(total, "o repetare", "repetări")} cu greșeli
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {reply ? (
                  <div className="flex gap-2.5 rounded-2xl bg-sunken px-3.5 py-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[11.5px] font-bold text-white" aria-hidden>
                      {THERAPIST.initials}
                    </span>
                    <div className="min-w-0 text-[13px] leading-snug">
                      <div className="text-ink-2">
                        <span className="font-semibold text-ink">{THERAPIST.name}</span>, {when(reply.at)}
                      </div>
                      <p className="mt-0.5 text-ink">{reply.text}</p>
                      {reply.voiceSeconds ? <div className="mt-1 text-[12px] font-semibold text-ink-2">Mesaj vocal, {seconds(reply.voiceSeconds)}</div> : null}
                    </div>
                  </div>
                ) : (
                  <div className="self-center text-[13px] text-ink-2">Fără răspuns încă. Primești răspunsul aici.</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
