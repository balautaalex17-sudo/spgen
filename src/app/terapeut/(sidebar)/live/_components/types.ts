import type { RuleKey } from "@/lib/data/catalog";
import type { RepMark } from "@/lib/pose/coach";
import type { Frame } from "@/lib/pose/format";

/** What the grid draws for one patient, copied out of the peer table on every tick. */
export type TileView = {
  id: string;
  name: string;
  initials: string;
  exercise: string;
  exerciseName: string;
  aspect: number;
  reps: number;
  holds: boolean;
  silent: boolean;
  trouble: boolean;
  rule: RuleKey | null;
  /** Seconds since this run of mistakes began. */
  troubleSeconds: number;
  simulated: boolean;
  /** Reps with a mistake this session, and the mistake seen most often. */
  mistakes: number;
  topRule: RuleKey | null;
};

export type FocusInfo = {
  id: string;
  metrics: { label: string; value: string }[];
  reps: RepMark[];
  tally: Partial<Record<RuleKey, number>>;
  active: RuleKey[];
};

export type FrameSource = {
  getFrame: (now: number) => Frame | null;
  getRed: () => number[];
};
