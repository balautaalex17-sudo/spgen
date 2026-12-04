// Everything the live hour keeps outside React: the peer table (updated 50 times a second by
// messages), the open room, and the byte counters for the meter. The screen copies a snapshot
// out of it about 10 times a second; the skeleton canvases read frames from it on every paint.
import { exerciseBySlug, type RuleKey } from "@/lib/data/catalog";
import { ANALYZERS, newCtx, type Ctx } from "@/lib/pose/analyzers";
import type { Frame } from "@/lib/pose/format";
import { frameAt, handleMessage, inTrouble, isSilent, needsYou, type Peer, type PeerTable } from "@/lib/realtime/peers";
import { openRoom, type Msg, type Room } from "@/lib/realtime/room";
import { initialsOf } from "../../analize/_components/shared";
import type { FocusInfo, TileView } from "./types";

export type Snapshot = { tiles: TileView[]; queue: TileView[]; rate: number; focus: FocusInfo | null };
export const EMPTY_SNAPSHOT: Snapshot = { tiles: [], queue: [], rate: 0, focus: null };

const enc = new TextEncoder();

function toView(p: Peer, now: number): TileView {
  const ex = exerciseBySlug(p.exercise);
  const trouble = inTrouble(p, now);
  const tally = Object.entries(p.tally) as [RuleKey, number][];
  tally.sort((a, b) => b[1] - a[1]);
  return {
    id: p.id,
    name: p.name,
    initials: initialsOf(p.name),
    exercise: p.exercise,
    exerciseName: ex?.name ?? p.exercise,
    aspect: p.aspect,
    reps: p.reps.length,
    holds: ex ? ANALYZERS[ex.motion].kind === "hold" : false,
    silent: isSilent(p, now),
    trouble,
    rule: trouble ? p.lastRule : null,
    troubleSeconds: trouble && p.troubleSince !== null ? Math.max(0, Math.round((now - p.troubleSince) / 1000)) : 0,
    simulated: p.simulated,
    mistakes: p.reps.filter((r) => !r.ok).length,
    topRule: tally[0]?.[0] ?? null,
  };
}

export function createLiveStore() {
  const table: PeerTable = new Map();
  let room: Room | null = null;
  let closedBytes = 0;
  let simBytes = 0;
  const history: { at: number; total: number }[] = [];
  let focusCtx: { id: string; ctx: Ctx } | null = null;

  const drop = (simulated: boolean) => {
    for (const [id, p] of table) if (p.simulated === simulated) table.delete(id);
  };

  return {
    /** Open a room (closing the previous one). Returns the close function for an effect. */
    open(code: string) {
      const r = openRoom(code, (m) => handleMessage(table, m, performance.now()));
      room = r;
      r.send({ t: "roll" });
      return () => {
        closedBytes += r.stats().received;
        r.close();
        if (room === r) room = null;
        drop(false);
      };
    },
    /** A message from the simulator: counted by its JSON size, like the room counts real ones. */
    simulated(m: Msg) {
      simBytes += enc.encode(JSON.stringify(m)).length;
      handleMessage(table, m, performance.now(), true);
    },
    dropSimulated: () => drop(true),
    send(m: Msg) {
      room?.send(m);
    },
    peer: (id: string) => table.get(id),
    frame(id: string, now: number): Frame | null {
      const p = table.get(id);
      return p ? frameAt(p, now) : null;
    },
    red: (id: string) => table.get(id)?.redJoints ?? [],
    snapshot(focusId: string | null): Snapshot {
      const now = performance.now();
      const tiles = [...table.values()].map((p) => toView(p, now));
      const queue = needsYou(table, now).map((p) => toView(p, now));

      const total = closedBytes + (room?.stats().received ?? 0) + simBytes;
      history.push({ at: now, total });
      while (history.length > 2 && now - history[0].at > 5000) history.shift();
      const span = (now - history[0].at) / 1000;
      const rate = span > 0.8 ? Math.max(0, (total - history[0].total) / span) : 0;

      let focus: FocusInfo | null = null;
      const fp = focusId ? table.get(focusId) : undefined;
      if (fp) {
        const ex = exerciseBySlug(fp.exercise);
        if (focusCtx?.id !== fp.id) focusCtx = { id: fp.id, ctx: newCtx() };
        const f = frameAt(fp, now);
        const metrics = ex && f && !isSilent(fp, now) ? ANALYZERS[ex.motion].analyze(f, fp.aspect, focusCtx.ctx).metrics : [];
        focus = { id: fp.id, metrics, reps: fp.reps, tally: { ...fp.tally }, active: fp.active };
      }
      return { tiles, queue, rate, focus };
    },
  };
}

export type LiveStore = ReturnType<typeof createLiveStore>;
