// The therapist's side of the live hour: one buffer per patient, drawn 200 ms behind so motion
// stays smooth between messages, and the same coach as the phone to decide who is out of form.
import { exerciseBySlug, type RuleKey } from "@/lib/data/catalog";
import { createCoach, type Coach, type RepMark } from "@/lib/pose/coach";
import { lerpFrame, unpackFrames, type Frame } from "@/lib/pose/format";
import type { Msg } from "./room";

export const DELAY_MS = 200;
export const SILENT_MS = 3000;
/** A patient stays in "Cine are nevoie de tine acum" this long after their last mistake. */
export const TROUBLE_MS = 8000;

type Sample = { at: number; f: Frame };

export type Peer = {
  id: string;
  name: string;
  exercise: string;
  aspect: number;
  samples: Sample[];
  lastSeen: number;
  coach: Coach | null;
  frameIndex: number;
  reps: RepMark[];
  active: RuleKey[];
  redJoints: number[];
  /** When the current run of mistakes began; drives the "needs you now" order. */
  troubleSince: number | null;
  lastErrorAt: number | null;
  /** The mistake shown on the tile and in the queue. */
  lastRule: RuleKey | null;
  /** Mistakes counted this session, by rule. */
  tally: Partial<Record<RuleKey, number>>;
  simulated: boolean;
};

export type PeerTable = Map<string, Peer>;

export function handleMessage(table: PeerTable, m: Msg, now: number, simulated = false) {
  if (m.t === "hello") {
    const p = table.get(m.id);
    const ex = exerciseBySlug(m.exercise);
    if (!p || p.exercise !== m.exercise) {
      table.set(m.id, {
        id: m.id,
        name: m.name,
        exercise: m.exercise,
        aspect: m.aspect,
        samples: [],
        lastSeen: now,
        coach: ex ? createCoach(ex.motion, { holdTarget: ex.hold, cueGapSeconds: 0 }) : null,
        frameIndex: 0,
        reps: [],
        active: [],
        redJoints: [],
        troubleSince: null,
        lastErrorAt: null,
        lastRule: null,
        tally: {},
        simulated,
      });
    } else {
      p.lastSeen = now;
      p.name = m.name;
    }
  } else if (m.t === "pose") {
    const p = table.get(m.id);
    if (!p) return;
    const frames = unpackFrames(m.d);
    // Two frames cover the last 200 ms; space them 100 ms apart, ending now.
    frames.forEach((f, i) => p.samples.push({ at: now - (frames.length - 1 - i) * 100, f }));
    if (p.samples.length > 40) p.samples.splice(0, p.samples.length - 40);
    p.lastSeen = now;
    if (p.coach) {
      for (const f of frames) {
        const s = p.coach.step(f, p.aspect, p.frameIndex, p.frameIndex / 10);
        p.frameIndex++;
        p.reps = s.reps;
        p.active = s.active;
        p.redJoints = s.redJoints;
        for (const e of s.events) {
          if (e.type === "rep" && !e.rep.ok) {
            for (const r of e.rep.errors) p.tally[r] = (p.tally[r] ?? 0) + 1;
            p.lastRule = e.rep.errors[0];
            p.lastErrorAt = now;
          }
        }
        if (s.active.length) {
          p.lastRule = s.active[0];
          p.lastErrorAt = now;
        }
      }
      if (p.lastErrorAt !== null && now - p.lastErrorAt > TROUBLE_MS) {
        p.troubleSince = null;
        p.lastErrorAt = null;
        p.lastRule = null;
      } else if (p.lastErrorAt !== null && p.troubleSince === null) p.troubleSince = now;
    }
  } else if (m.t === "bye") {
    const p = table.get(m.id);
    if (p) p.lastSeen = 0;
  }
}

/** The frame to draw now, interpolated DELAY_MS behind the newest sample. */
export function frameAt(p: Peer, now: number): Frame | null {
  const s = p.samples;
  if (!s.length) return null;
  const t = now - DELAY_MS;
  if (t <= s[0].at) return s[0].f;
  for (let i = 1; i < s.length; i++) {
    if (s[i].at >= t) {
      const a = s[i - 1];
      const b = s[i];
      return lerpFrame(a.f, b.f, (t - a.at) / (b.at - a.at || 1));
    }
  }
  return s[s.length - 1].f;
}

export const isSilent = (p: Peer, now: number) => now - p.lastSeen > SILENT_MS;

export const inTrouble = (p: Peer, now: number) => p.lastErrorAt !== null && now - p.lastErrorAt < TROUBLE_MS;

/** Patients out of form now or in the last few seconds, longest in trouble first. */
export function needsYou(table: PeerTable, now: number): Peer[] {
  return [...table.values()]
    .filter((p) => !isSilent(p, now) && inTrouble(p, now))
    .sort((a, b) => (a.troubleSince ?? now) - (b.troubleSince ?? now));
}
