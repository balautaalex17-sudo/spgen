"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { SampleBadge, SectionTitle } from "@/components/shell/bits";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { CUES } from "@/lib/data/catalog";
import { DEMO_ROOM, LIVE_SESSIONS, THERAPIST } from "@/lib/data/sample";
import { hasSupabase } from "@/lib/realtime/room";
import { startSimulator } from "@/lib/realtime/simulator";
import { cn } from "@/lib/utils";
import { MISTAKES, count, fmtTime, pacienti, secunde } from "../../analize/_components/shared";
import { Bandwidth } from "./bandwidth";
import { FocusPanel, type SentCue } from "./focus-panel";
import { EmptySeat, LiveTile } from "./live-tile";
import { EMPTY_SNAPSHOT, createLiveStore, type LiveStore, type Snapshot } from "./live-store";
import type { FrameSource } from "./types";

const SEATS = 8;

const sourceOf = (store: LiveStore, id: string): FrameSource => ({
  getFrame: (now) => store.frame(id, now),
  getRed: () => store.red(id),
});

/** The therapist's live hour: up to 8 skeletons, who needs help first, one-click cues. */
export function LiveRoom() {
  const [store] = useState(createLiveStore);
  const [code, setCode] = useState(DEMO_ROOM);
  const [draft, setDraft] = useState(DEMO_ROOM);
  const [demo, setDemo] = useState(true);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [snap, setSnap] = useState<Snapshot>(EMPTY_SNAPSHOT);
  const [sent, setSent] = useState<Record<string, SentCue[]>>({});
  const kind = hasSupabase() ? "supabase" : "local";

  // The room: real patients (another tab, or phones through Supabase).
  useEffect(() => store.open(code), [store, code]);

  // Seven demonstrative patients sending the same messages a phone sends.
  useEffect(() => {
    if (!demo) return;
    const stop = startSimulator(store.simulated);
    return () => {
      stop();
      store.dropSimulated();
    };
  }, [store, demo]);

  // About 10 times a second: copy what the screen needs out of the peer table.
  useEffect(() => {
    const tick = () => setSnap(store.snapshot(focusId));
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [store, focusId]);

  // Escape leaves the focus view.
  useEffect(() => {
    if (!focusId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocusId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusId]);

  const sendCue = (id: string, text: string) => {
    const p = store.peer(id);
    if (!p || !text) return;
    store.send({ t: "cue", to: id, text, from: THERAPIST.name });
    setSent((s) => ({ ...s, [id]: [{ text, at: fmtTime(new Date()) }, ...(s[id] ?? [])].slice(0, 4) }));
    if (p.simulated) toast(`Trimis lui ${p.name}`, { description: `„${text}”. E un pacient demonstrativ, așa că indicația nu ajunge pe niciun telefon.` });
    else toast.success(`Trimis lui ${p.name}`, { description: `„${text}” apare pe telefonul lui și e citit cu voce tare.` });
  };

  const commitCode = () => {
    const next = draft.trim().toUpperCase();
    if (next && next !== code) {
      setCode(next);
      setFocusId(null);
    } else setDraft(code);
  };

  const session = LIVE_SESSIONS.find((s) => s.code === code);
  const tiles = snap.tiles.slice(0, SEATS);
  const extra = snap.tiles.length - tiles.length;
  const live = snap.tiles.filter((t) => !t.silent).length;
  const focus = focusId ? snap.tiles.find((t) => t.id === focusId) : undefined;
  const tally = [...snap.tiles].sort((a, b) => b.mistakes - a.mistakes || a.name.localeCompare(b.name));
  const lead = snap.tiles.length
    ? `${count(live, "Un pacient conectat", "pacienți conectați")}${snap.queue.length ? `, ${snap.queue.length === 1 ? "unul are" : `${snap.queue.length} au`} nevoie de tine acum.` : ", toți lucrează corect."}`
    : "Așteptăm pacienții să intre.";

  return (
    <div className="flex min-h-[640px] flex-col gap-3 lg:h-[calc(100dvh-24px)]">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-1 pt-1">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink">Ora live</h1>
            {demo && <SampleBadge />}
          </div>
          <p className="mt-0.5 text-[13.5px] text-ink-2">
            {session ? `${session.title}, ${session.time}. ` : `Camera ${code}. `}
            <span className="text-ink">{lead}</span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitCode();
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="room-code" className="text-[12.5px] font-semibold text-ink-2">
              Cod cameră
            </label>
            <Input
              id="room-code"
              value={draft}
              onChange={(e) => setDraft(e.target.value.toUpperCase())}
              onBlur={commitCode}
              maxLength={12}
              className="h-9 w-28 rounded-full bg-white px-3.5 text-[13px] font-semibold tracking-[0.02em] tnum"
            />
          </form>
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-hair bg-white px-3.5 text-[13px] font-semibold text-ink">
            <Switch checked={demo} onCheckedChange={(on) => setDemo(on)} aria-label="Pacienți demonstrativi" />
            Pacienți demonstrativi
          </label>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_288px] gap-3 2xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="flex min-h-0 flex-col gap-3">
          {focus ? (
            <>
              <FocusPanel
                key={focus.id}
                v={focus}
                info={snap.focus?.id === focus.id ? snap.focus : null}
                src={sourceOf(store, focus.id)}
                sent={sent[focus.id] ?? []}
                onSend={(text) => sendCue(focus.id, text)}
                onClose={() => setFocusId(null)}
              />
              <div className="grid h-[118px] shrink-0 grid-cols-8 gap-2" aria-label="Toți pacienții">
                {tiles.map((t) => (
                  <LiveTile key={t.id} v={t} src={sourceOf(store, t.id)} compact selected={t.id === focus.id} onOpen={() => setFocusId(t.id)} />
                ))}
              </div>
            </>
          ) : (
            <div className="grid min-h-0 flex-1 grid-cols-4 grid-rows-2 gap-3" aria-label="Pacienții din ora live">
              {tiles.map((t) => (
                <LiveTile key={t.id} v={t} src={sourceOf(store, t.id)} onOpen={() => setFocusId(t.id)} />
              ))}
              {Array.from({ length: Math.max(0, SEATS - tiles.length) }, (_, i) => (
                <EmptySeat key={`seat-${i}`} code={code} />
              ))}
            </div>
          )}
          {extra > 0 && <p className="px-1 text-[12.5px] text-ink-2">Încă {pacienti(extra)} în cameră, dincolo de cele 8 locuri.</p>}
        </div>

        <aside className="flex min-h-0 flex-col gap-3 rounded-3xl border border-hair bg-white p-3.5">
          <SectionTitle count={snap.queue.length} className="px-1 pt-0.5">
            Cine are nevoie de tine acum
          </SectionTitle>
          <div className="no-scrollbar max-h-[42%] shrink-0 overflow-y-auto">
            {snap.queue.length ? (
              <ol className="flex flex-col gap-1" aria-label="Pacienți care greșesc, cel care greșește de mai mult timp primul">
                {snap.queue.map((q, i) => (
                  <li key={q.id}>
                    <button
                      type="button"
                      data-queue={q.id}
                      onClick={() => setFocusId(q.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-2xl px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                        focusId === q.id ? "bg-sunken" : "hover:bg-sunken/70",
                      )}
                    >
                      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white", i === 0 ? "bg-brand" : "bg-ink")}>{q.initials}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[13px] font-semibold text-ink">{q.name}</span>
                          <span className="shrink-0 text-[12px] text-ink-2 tnum">de {secunde(q.troubleSeconds)}</span>
                        </span>
                        <span className="block truncate text-[12.5px] font-medium text-ink">{q.rule ? CUES[q.rule] : "Verifică forma"}</span>
                        <span className="block truncate text-[12px] text-ink-2">{q.rule ? MISTAKES[q.rule].name : q.exerciseName}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="rounded-2xl bg-sunken px-3.5 py-3">
                <p className="text-[13px] font-semibold text-ink">Toți lucrează corect acum.</p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-ink-2">Cine iese din unghiul bun apare aici, cel care greșește de mai mult timp primul.</p>
              </div>
            )}
          </div>
          <div className="flex min-h-0 flex-1 flex-col border-t border-hair pt-3">
            <SectionTitle count={tally.filter((t) => t.mistakes).length} className="px-1">
              Greșeli în ora asta
            </SectionTitle>
            <ul className="no-scrollbar mt-1.5 min-h-0 flex-1 overflow-y-auto" aria-label="Repetări greșite în ora asta, pe pacient">
              {tally.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setFocusId(t.id)}
                    className="flex h-8 w-full items-center gap-2 rounded-lg px-1.5 text-left text-[13px] outline-none hover:bg-sunken/70 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className="w-[104px] shrink-0 truncate font-semibold text-ink">{t.name}</span>
                    <span className="min-w-0 flex-1 truncate text-ink-2">{t.topRule ? MISTAKES[t.topRule].short : t.reps ? "toate corecte" : "încă nimic"}</span>
                    <span className="shrink-0 font-semibold text-ink tnum">
                      {t.mistakes} din {t.reps}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <Bandwidth rate={snap.rate} people={live} kind={kind} />
        </aside>
      </div>
    </div>
  );
}
