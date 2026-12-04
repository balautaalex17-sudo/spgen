"use client";

import { Send, X } from "lucide-react";
import { useState } from "react";
import { SkeletonCanvas } from "@/components/skeleton/skeleton-canvas";
import { SectionTitle } from "@/components/shell/bits";
import { Input } from "@/components/ui/input";
import { CUES, exerciseBySlug, type RuleKey } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";
import { MISTAKES, secunde, times } from "../../analize/_components/shared";
import type { FocusInfo, FrameSource, TileView } from "./types";

export type SentCue = { text: string; at: string };

/** One patient large: live numbers, their reps so far, and one-click cues to their phone. */
export function FocusPanel({
  v,
  info,
  src,
  sent,
  onSend,
  onClose,
}: {
  v: TileView;
  info: FocusInfo | null;
  src: FrameSource;
  sent: SentCue[];
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const ex = exerciseBySlug(v.exercise);
  const rules = ex?.rules ?? [];
  const wrong = v.trouble && !v.silent && v.rule;
  const reps = info?.reps ?? [];
  const tally = Object.entries(info?.tally ?? {}).filter(([, n]) => n) as [RuleKey, number][];
  tally.sort((a, b) => b[1] - a[1]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText("");
  };

  return (
    <section aria-label={`${v.name} în prim-plan`} data-focus={v.id} className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_300px] gap-3 2xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className={cn("relative flex min-h-0 flex-col overflow-hidden rounded-3xl bg-ink text-white", wrong && "ring-2 ring-brand ring-inset")}>
        <div className="flex items-start justify-between gap-3 px-5 pt-4">
          <div className="min-w-0">
            <div className="text-[20px] font-bold tracking-[-0.02em]">{v.name}</div>
            <div className="text-[13px] font-medium">
              {v.exerciseName}
              {v.silent ? ", deconectat" : v.troubleSeconds > 0 && wrong ? `, greșește de ${secunde(v.troubleSeconds)}` : ""}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Înapoi la toți pacienții"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-white outline-none hover:bg-white/20 focus-visible:ring-3 focus-visible:ring-ring"
          >
            <X className="size-4.5" aria-hidden />
          </button>
        </div>
        <div className={cn("relative min-h-0 flex-1 px-4 pb-4", v.silent && "opacity-30")}>
          <SkeletonCanvas tone="light" getFrame={src.getFrame} getRed={src.getRed} aspect={v.aspect} floor weight={1.15} label={`Scheletul lui ${v.name}, mărit`} />
        </div>
        {wrong ? (
          <div className="absolute bottom-4 left-5 rounded-full bg-brand px-3.5 py-1.5 text-[13.5px] font-semibold">{CUES[v.rule!]}</div>
        ) : v.silent ? (
          <div className="absolute bottom-4 left-5 rounded-full border border-white/40 px-3.5 py-1.5 text-[13px] font-semibold">deconectat</div>
        ) : null}
      </div>

      <div className="no-scrollbar flex min-h-0 flex-col gap-4 overflow-y-auto rounded-3xl border border-hair bg-white p-4">
        <div>
          <SectionTitle>Acum</SectionTitle>
          <dl className="mt-2 grid grid-cols-2 gap-2">
            {(info?.metrics.length ? info.metrics : [{ label: ex?.name ?? "Exercițiu", value: "se măsoară" }]).slice(0, 4).map((m) => (
              <div key={m.label} className="rounded-2xl bg-sunken px-3 py-2">
                <dt className="truncate text-[12px] text-ink-2">{m.label}</dt>
                <dd className="text-[20px] font-bold tracking-[-0.02em] text-ink tnum">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <SectionTitle count={reps.length}>{v.holds ? "Mențineri" : "Repetări"}</SectionTitle>
          {reps.length ? (
            <ol className="mt-2 flex flex-wrap gap-1.5" aria-label="Repetările din ora asta">
              {reps.slice(-14).map((r) => (
                <li
                  key={r.n}
                  title={r.ok ? `Repetarea ${r.n}: corectă` : `Repetarea ${r.n}: ${r.errors.map((e) => MISTAKES[e].name.toLowerCase()).join(", ")}`}
                  className={cn("rounded-full px-2.5 py-1 text-[12px] font-semibold tnum", r.ok ? "bg-ink text-white" : "bg-brand text-white")}
                >
                  {r.n}
                  {!r.ok && r.errors[0] ? ` · ${MISTAKES[r.errors[0]].short}` : ""}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-1.5 text-[13px] text-ink-2">Prima repetare apare aici imediat ce o termină.</p>
          )}
          <p className="mt-2 text-[13px] leading-snug text-ink">
            {tally.length
              ? `În ora asta: ${tally.map(([r, n]) => `${MISTAKES[r].name.toLowerCase()} ${times(n)}`).join(", ")}.`
              : "Nicio greșeală numărată în ora asta."}
          </p>
        </div>

        <div>
          <SectionTitle>Trimite o indicație</SectionTitle>
          <p className="mt-1 text-[12.5px] text-ink-2">{v.simulated ? "Pacient demonstrativ: indicația nu ajunge pe un telefon." : "Ajunge pe telefonul lui ca text și voce."}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {rules.map((r) => (
              <button
                key={r}
                type="button"
                data-cue={r}
                onClick={() => onSend(CUES[r])}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[12.5px] font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                  v.rule === r && wrong ? "border-brand bg-brand text-white hover:bg-brand-ink" : "border-hair bg-white text-ink hover:bg-sunken",
                )}
              >
                {CUES[r]}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="mt-2 flex gap-1.5">
            <label htmlFor="cue-text" className="sr-only">
              Indicație scrisă de tine
            </label>
            <Input id="cue-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Scrie o indicație" className="h-10 rounded-full px-3.5 text-[13px]" maxLength={80} />
            <button
              type="submit"
              disabled={!text.trim()}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-[13px] font-semibold text-white outline-none hover:bg-ink/90 focus-visible:ring-3 focus-visible:ring-ring disabled:bg-sunken disabled:text-ink-2"
            >
              <Send className="size-3.5" aria-hidden />
              Trimite
            </button>
          </form>
          {sent.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1" aria-label="Indicații trimise" data-sent-log>
              {sent.map((c, i) => (
                <li key={`${c.at}-${i}`} className="flex items-baseline justify-between gap-2 text-[12.5px]">
                  <span className="truncate text-ink">„{c.text}”</span>
                  <span className="shrink-0 text-ink-2 tnum">{c.at}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
