// The live hour's wire: patients send only skeleton points, 2 frames per message, 5 messages a
// second (10 fps). With Supabase keys set it goes through Supabase Realtime broadcast; without
// them it falls back to a BroadcastChannel, which links tabs of the same browser (demo).
import { createClient, type RealtimeChannel } from "@supabase/supabase-js";

export type Hello = { t: "hello"; id: string; name: string; exercise: string; aspect: number };
export type PoseMsg = { t: "pose"; id: string; seq: number; d: number[] };
export type CueMsg = { t: "cue"; to: string; text: string; from: string };
export type Bye = { t: "bye"; id: string };
/** Sent by the therapist when they open the room, so patients already inside say hello again. */
export type Roll = { t: "roll" };
export type Msg = Hello | PoseMsg | CueMsg | Bye | Roll;

export type Room = {
  kind: "supabase" | "local";
  send(m: Msg): void;
  close(): void;
  /** Bytes sent and received since the room opened (JSON payload size). */
  stats(): { sent: number; received: number; openedAt: number };
};

const enc = new TextEncoder();
const size = (m: Msg) => enc.encode(JSON.stringify(m)).length;

export const hasSupabase = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export function openRoom(code: string, onMessage: (m: Msg) => void): Room {
  const room = code.trim().toUpperCase();
  let sent = 0;
  let received = 0;
  const openedAt = performance.now();
  const recv = (m: Msg) => {
    received += size(m);
    onMessage(m);
  };

  if (hasSupabase()) {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const ch: RealtimeChannel = sb.channel(`lobby:${room}`, { config: { broadcast: { self: false } } });
    ch.on("broadcast", { event: "m" }, ({ payload }) => recv(payload as Msg));
    let ready = false;
    const queue: Msg[] = [];
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        ready = true;
        for (const m of queue.splice(0)) void ch.send({ type: "broadcast", event: "m", payload: m });
      }
    });
    return {
      kind: "supabase",
      send(m) {
        sent += size(m);
        if (ready) void ch.send({ type: "broadcast", event: "m", payload: m });
        else if (m.t !== "pose") queue.push(m);
      },
      close() {
        void sb.removeChannel(ch);
      },
      stats: () => ({ sent, received, openedAt }),
    };
  }

  const bc = new BroadcastChannel(`lobby-room-${room}`);
  bc.onmessage = (e) => recv(e.data as Msg);
  return {
    kind: "local",
    send(m) {
      sent += size(m);
      bc.postMessage(m);
    },
    close() {
      bc.close();
    },
    stats: () => ({ sent, received, openedAt }),
  };
}

/**
 * For comparison on screen: Zoom lists 1.2 Mbps up and down for 720p HD video in a 1:1 call
 * (Zoom support, "Zoom system requirements: bandwidth"). That is 150 000 bytes a second.
 */
export const VIDEO_720P_BYTES_PER_S = 150_000;

export const fmtBytesPerSecond = (b: number) =>
  b >= 1000 ? `${(b / 1000).toFixed(1).replace(".", ",")} KB/s` : `${Math.round(b)} B/s`;
