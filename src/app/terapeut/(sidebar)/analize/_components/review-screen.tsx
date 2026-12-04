"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SampleBadge, SectionTitle } from "@/components/shell/bits";
import { Skeleton } from "@/components/ui/skeleton";
import { exerciseBySlug } from "@/lib/data/catalog";
import { REVIEWS, patientById } from "@/lib/data/sample";
import { errorCount, fromStored, recordingBytes, recordingSeconds, type Recording } from "@/lib/recording/recording";
import { usePatient } from "@/lib/store";
import { Player } from "./player";
import { ReplyPanel } from "./reply-panel";
import { ReviewQueueList, useReviewQueue } from "./review-queue";
import { count, sampleRecording, secunde, sentLabel, useToday } from "./shared";

const noSubscribe = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

const fromStoredCache = new Map<string, Recording>();

/** The review page: queue on the left, the replay in the middle, the reply on the right. */
export function ReviewScreen({ id }: { id: string }) {
  const s = usePatient();
  const today = useToday();
  const hydrated = useHydrated();
  const queue = useReviewQueue();

  const sample = REVIEWS.find((r) => r.id === id);
  const stored = sample ? undefined : s.sent.find((x) => x.id === id);
  let rec: Recording | null = null;
  if (sample) rec = sampleRecording(sample);
  else if (stored) {
    rec = fromStoredCache.get(stored.id) ?? fromStored(stored);
    fromStoredCache.set(stored.id, rec);
  }

  // Recordings sent from this browser exist only after the stored state is read.
  if (!rec) return hydrated ? <NotFound /> : <ReviewSkeleton />;

  const patient = sample ? patientById(sample.patientId) : undefined;
  const name = patient?.name ?? s.name;
  const ex = exerciseBySlug(rec.exercise);
  const bad = errorCount(rec.reps);
  const when = sample ? sample.sentAt : sentLabel(rec.createdAt, today);
  const seconds = Math.round(recordingSeconds(rec));
  const kb = Math.max(1, Math.round(recordingBytes(rec) / 1000));

  return (
    <div className="flex min-h-[660px] flex-col gap-3 lg:h-[calc(100dvh-24px)]">
      <header className="px-1 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink">Analiză: {name}</h1>
          <SampleBadge />
        </div>
        <p className="mt-0.5 text-[13.5px] text-ink-2">
          {ex?.name ?? rec.exercise}, trimis {when}.{" "}
          <span className="text-ink">
            {rec.reps.length
              ? bad
                ? `Regulile au marcat ${bad} din ${rec.reps.length} repetări cu greșeală.`
                : `Toate cele ${count(rec.reps.length, "o repetare", "repetări")} sunt corecte.`
              : "Nicio repetare completă."}
          </span>
        </p>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[228px_minmax(0,1fr)_300px] gap-3 2xl:grid-cols-[264px_minmax(0,1fr)_340px]">
        <aside className="no-scrollbar flex min-h-0 flex-col gap-3 overflow-y-auto rounded-3xl border border-hair bg-white p-3" aria-label="De analizat">
          <SectionTitle count={queue.open} className="px-1.5 pt-1">
            De analizat
          </SectionTitle>
          <ReviewQueueList items={queue.items} currentId={id} />
          <div className="mt-auto rounded-2xl bg-sunken px-3.5 py-3">
            <h2 className="text-[13px] font-bold text-ink">Înregistrarea</h2>
            <p className="mt-1 text-[12.5px] leading-snug text-ink">
              {secunde(seconds)}, {rec.fps} cadre pe secundă, 13 puncte pe corp. Ocupă {kb} KB: doar puncte, nicio imagine de la cameră.
            </p>
            <p className="mt-1.5 text-[12px] leading-snug text-ink-2">
              {rec.origin === "demonstrativ" ? "Mișcare demonstrativă, generată până înregistrează un terapeut una reală." : "Înregistrată cu camera telefonului."}
            </p>
          </div>
        </aside>

        <Player key={rec.id} rec={rec} />

        <ReplyPanel key={`reply-${rec.id}`} id={id} rec={rec} note={sample?.note ?? null} patientName={name} />
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="grid min-h-[70dvh] place-items-center">
      <div className="max-w-sm rounded-3xl border border-hair bg-white p-6 text-center">
        <h1 className="text-[20px] font-bold tracking-[-0.02em] text-ink">Nu găsim înregistrarea</h1>
        <p className="mt-1.5 text-[13.5px] text-ink-2">A fost trimisă din alt browser sau a fost ștearsă. Înregistrările trimise din acest browser apar în lista de analizat.</p>
        <Link href={`/terapeut/analize/${REVIEWS[0].id}`} className="mt-4 inline-flex h-10 items-center rounded-full bg-ink px-4 text-[13px] font-semibold text-white outline-none focus-visible:ring-3 focus-visible:ring-ring">
          Deschide prima analiză
        </Link>
      </div>
    </div>
  );
}

/** Same columns as the page, while the recording loads. */
export function ReviewSkeleton() {
  return (
    <div className="flex min-h-[660px] flex-col gap-3 lg:h-[calc(100dvh-24px)]" aria-busy="true" aria-label="Se încarcă analiza">
      <div className="px-1 pt-1">
        <Skeleton className="h-8 w-72 rounded-full bg-sunken" />
        <Skeleton className="mt-2 h-4 w-[28rem] rounded-full bg-sunken" />
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[228px_minmax(0,1fr)_300px] gap-3 2xl:grid-cols-[264px_minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-2 rounded-3xl border border-hair bg-white p-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl bg-sunken" />
          ))}
        </div>
        <div className="flex flex-col gap-3 rounded-3xl border border-hair bg-white p-3">
          <Skeleton className="min-h-[260px] flex-1 rounded-2xl bg-sunken" />
          <Skeleton className="h-6 rounded-full bg-sunken" />
          <Skeleton className="h-10 rounded-full bg-sunken" />
        </div>
        <div className="flex flex-col gap-3 rounded-3xl border border-hair bg-white p-4">
          <Skeleton className="h-16 rounded-2xl bg-sunken" />
          <Skeleton className="h-24 rounded-2xl bg-sunken" />
          <Skeleton className="h-32 rounded-2xl bg-sunken" />
        </div>
      </div>
    </div>
  );
}
