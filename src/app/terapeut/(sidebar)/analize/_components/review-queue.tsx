"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { exerciseBySlug } from "@/lib/data/catalog";
import { REVIEWS } from "@/lib/data/sample";
import { errorCount } from "@/lib/recording/recording";
import { usePatient } from "@/lib/store";
import { cn } from "@/lib/utils";
import { initialsOf, sampleQueueItem, sentLabel, useToday, type QueueItem } from "./shared";

/** Sets waiting for review: the sample ones plus anything sent from this browser, unanswered first. */
export function useReviewQueue(): { items: QueueItem[]; open: number } {
  const s = usePatient();
  const today = useToday();
  const local: QueueItem[] = [...s.sent]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((st) => ({
      id: st.id,
      patientId: null,
      patientName: s.name,
      initials: initialsOf(s.name),
      exercise: st.exercise,
      exerciseName: exerciseBySlug(st.exercise)?.name ?? st.exercise,
      sent: sentLabel(st.createdAt, today),
      reps: st.reps.length,
      bad: errorCount(st.reps),
      sample: false,
      replied: Boolean(s.replies[st.id]),
    }));
  const items = [...local, ...REVIEWS.map((r) => sampleQueueItem(r, Boolean(s.replies[r.id])))];
  items.sort((a, b) => Number(a.replied) - Number(b.replied));
  return { items, open: items.filter((i) => !i.replied).length };
}

/** One row per set: who, which exercise, when, and how many reps the rules marked wrong. */
export function ReviewQueueList({ items, currentId, className }: { items: QueueItem[]; currentId?: string; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-1", className)}>
      {items.map((it) => {
        const on = it.id === currentId;
        return (
          <li key={it.id}>
            <Link
              href={`/terapeut/analize/${it.id}`}
              aria-current={on ? "page" : undefined}
              data-review={it.id}
              className={cn(
                "flex gap-3 rounded-2xl px-2.5 py-2.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                on ? "bg-sunken" : "hover:bg-sunken/70",
              )}
            >
              <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-bold", on ? "bg-ink text-white" : "border border-hair bg-white text-ink")}>
                {it.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold text-ink">{it.patientName}</span>
                  <span className="shrink-0 text-[12px] text-ink-2 tnum">{it.sent}</span>
                </span>
                <span className="block truncate text-[12.5px] text-ink-2">{it.exerciseName}</span>
                <span className="mt-1 block text-[12.5px] leading-snug">
                  {it.replied ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-ink-2">
                      <Check className="size-3.5" strokeWidth={2.4} aria-hidden />
                      Ai răspuns
                    </span>
                  ) : it.bad > 0 ? (
                    <>
                      <span className="mr-1.5 inline-block size-1.5 -translate-y-px rounded-full bg-brand align-middle" aria-hidden />
                      <span className="font-semibold whitespace-nowrap text-ink tnum">
                        {it.bad} din {it.reps}
                      </span>{" "}
                      <span className="text-ink-2">repetări cu greșeală</span>
                    </>
                  ) : (
                    <span className="font-semibold text-ink">Toate {it.reps} repetările corecte</span>
                  )}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
