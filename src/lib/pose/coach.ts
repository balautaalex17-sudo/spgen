// Turns a stream of analysed frames into what the person sees and hears: red joints only while a
// mistake lasts, one short spoken cue per mistake (not repeated within a few seconds), counted
// reps with the mistakes of each, and hold time.
import { CUES, type MotionKey, type RuleKey } from "@/lib/data/catalog";
import { ANALYZERS, newCtx, type Analysis, type Analyzer } from "./analyzers";
import type { Frame } from "./format";

export type RepMark = {
  n: number;
  /** Frame indexes in the recording (10 per second). */
  start: number;
  end: number;
  peak: number;
  ok: boolean;
  errors: RuleKey[];
  /** Hold exercises: seconds held. */
  seconds?: number;
};

export type CoachEvent = { type: "cue"; rule: RuleKey; text: string } | { type: "rep"; rep: RepMark };

export type CoachState = {
  analysis: Analysis;
  /** Mistakes happening right now (seen in at least 2 of the last 3 frames). */
  active: RuleKey[];
  redJoints: number[];
  reps: RepMark[];
  inRep: boolean;
  holdSeconds: number;
  events: CoachEvent[];
};

export type Coach = {
  analyzer: Analyzer;
  step(f: Frame, aspect: number, frameIndex: number, tSeconds: number): CoachState;
  reset(): void;
};

export function createCoach(motion: MotionKey, opts: { holdTarget?: number; cueGapSeconds?: number } = {}): Coach {
  const analyzer = ANALYZERS[motion];
  const gap = opts.cueGapSeconds ?? 3;
  let ctx = newCtx();
  let history: Set<RuleKey>[] = [];
  let reps: RepMark[] = [];
  let inRep = false;
  let repStart = 0;
  let repStartT = 0;
  let peak = -Infinity;
  let repErrors = new Set<RuleKey>();
  let lastCue: Partial<Record<RuleKey, number>> = {};
  let holdSeconds = 0;

  const cue = (rule: RuleKey, t: number, events: CoachEvent[]) => {
    if ((lastCue[rule] ?? -Infinity) + gap > t) return;
    lastCue[rule] = t;
    events.push({ type: "cue", rule, text: CUES[rule] });
  };

  return {
    analyzer,
    reset() {
      ctx = newCtx();
      history = [];
      reps = [];
      inRep = false;
      peak = -Infinity;
      repErrors = new Set();
      lastCue = {};
      holdSeconds = 0;
    },
    step(f, aspect, i, t) {
      const events: CoachEvent[] = [];
      const analysis = analyzer.analyze(f, aspect, ctx);
      const badNow = new Set(analysis.checks.filter((c) => c.bad).map((c) => c.rule));
      history.push(badNow);
      if (history.length > 3) history.shift();
      const active = [...badNow].filter((r) => history.filter((h) => h.has(r)).length >= 2);
      const redJoints = [...new Set(analysis.checks.filter((c) => c.bad && active.includes(c.rule)).flatMap((c) => c.joints))];
      for (const r of active) {
        if (inRep || analyzer.kind !== "reps") repErrors.add(r);
        cue(r, t, events);
      }

      const s = analysis.signal;
      if (analyzer.kind === "reps") {
        if (!inRep && s > analyzer.hi) {
          inRep = true;
          repStart = i;
          peak = s;
          for (const r of active) repErrors.add(r);
        } else if (inRep) {
          peak = Math.max(peak, s);
          if (s < analyzer.lo) {
            inRep = false;
            for (const r of analyzer.judgeRep?.(peak) ?? []) {
              repErrors.add(r);
              cue(r, t, events);
            }
            const rep: RepMark = { n: reps.length + 1, start: repStart, end: i, peak, ok: repErrors.size === 0, errors: [...repErrors] };
            reps = [...reps, rep];
            repErrors = new Set();
            events.push({ type: "rep", rep });
          }
        }
      } else if (analyzer.kind === "hold") {
        if (analysis.holding) {
          if (!inRep) {
            inRep = true;
            repStart = i;
            repStartT = t;
            repErrors = new Set(active);
          }
          holdSeconds = t - repStartT;
        } else if (inRep) {
          inRep = false;
          const seconds = t - repStartT;
          if (opts.holdTarget && seconds < opts.holdTarget - 0.5) {
            repErrors.add("footDown");
            cue("footDown", t, events);
          }
          const rep: RepMark = { n: reps.length + 1, start: repStart, end: i, peak: seconds, ok: repErrors.size === 0, errors: [...repErrors], seconds };
          reps = [...reps, rep];
          repErrors = new Set();
          events.push({ type: "rep", rep });
        }
      } else {
        holdSeconds = t;
      }

      return {
        analysis,
        active,
        redJoints,
        reps,
        inRep,
        holdSeconds,
        events,
      };
    },
  };
}
