// One shape for every exercise the exercise screen tracks with MediaPipe Pose (see motion-session.tsx):
// the /demo analyzers (pistol squat, plank shoulder taps) and the ones in motion-extra.ts
// (single-leg balance, glute bridge, knee extension with a band). Patient-facing text is Romanian.
import {
  HalfSquatAnalyzer,
  P,
  SQUAT_LIMITS,
  ShoulderTapAnalyzer,
  TAP_LIMITS,
  type Fault,
  type Pt,
  type Side,
} from "./motion";
import { BALANCE_LIMITS, BRIDGE_LIMITS, BalanceAnalyzer, BridgeAnalyzer, TKE_LIMITS, TkeAnalyzer, type ExtraFault } from "./motion-extra";
import type { Highlight } from "./skeleton-draw";
import { highlightFor } from "./skeleton-draw";

export type TrackedKind = "squat" | "taps" | "balance" | "bridge" | "tke";
export type AnyFault = Fault | ExtraFault;
export type Reading = { label: string; value: string; limit?: string; bad?: boolean };
export type Done = { side: Side; faults: AnyFault[]; seconds?: number };

export type TrackOut = {
  inView: boolean;
  /** Mistakes right now. */
  faults: AnyFault[];
  /** Leg the exercise is done on, for the red joints. */
  stance: Side | null;
  /** A finished rep, tap or hold. */
  done: Done | null;
  /** Something to say that is not a counted rep (an attempt too shallow). */
  note: string | null;
  /** What to do next, when nothing is wrong. */
  guidance: string;
  readings: Reading[];
  /** Squat only: the standing knee's sideways movement (cm), drawn beside the knee. */
  knee: { idx: number; drift: number } | null;
};

export interface Tracker {
  update(img: Pt[], wld: Pt[], t: number, aspect: number): TrackOut;
}

export const SIDE_RO: Record<Side, string> = { left: "stâng", right: "drept" };
export const HAND_RO: Record<Side, string> = { left: "stângă", right: "dreaptă" };

/** What the patient reads (and hears) for each mistake. */
export const FAULT_CUE: Record<AnyFault, string> = {
  "knee-drift": "Ține genunchiul deasupra labei piciorului",
  "knee-in": "Împinge genunchiul spre exterior",
  "pelvis-drop": "Ține bazinul drept",
  "trunk-lean": "Ține trunchiul drept",
  "too-deep": "Nu coborî atât de jos",
  "hips-rock": "Ține șoldurile nemișcate",
  "hips-sag": "Ridică șoldurile, corpul în linie dreaptă",
  "hips-high": "Coboară șoldurile, corpul în linie dreaptă",
  "foot-down": "Ține piciorul ridicat",
  sway: "Stai mai stabil, fără să te legeni",
  "balance-lean": "Ține trunchiul drept",
  "hips-low": "Ridică șoldurile mai sus",
  "short-hold": "Ține 2 secunde sus",
  "knee-bent": "Întinde genunchiul complet",
  "trunk-forward": "Ține trunchiul drept, nu te apleca",
};
/** Short names for the rep list and the summary. */
export const FAULT_SHORT: Record<AnyFault, string> = {
  "knee-drift": "genunchiul a ieșit în lateral",
  "knee-in": "genunchiul spre interior",
  "pelvis-drop": "bazinul a coborât",
  "trunk-lean": "trunchiul aplecat",
  "too-deep": "prea jos",
  "hips-rock": "șoldurile s-au legănat",
  "hips-sag": "șoldurile lăsate",
  "hips-high": "șoldurile prea sus",
  "foot-down": "piciorul a atins jos",
  sway: "oscilație mare",
  "balance-lean": "trunchiul înclinat",
  "hips-low": "șoldurile prea jos",
  "short-hold": "ținut prea puțin sus",
  "knee-bent": "genunchiul neîntins",
  "trunk-forward": "trunchiul aplecat",
};

export const KNEE_LIMIT_CM = SQUAT_LIMITS.kneeDrift * 100;
const cm = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)} cm`);
export const cm1 = (v: number) => `${v.toFixed(1).replace(".", ",")} cm`;
const deg = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)}°`);

// ---------------------------------------------------------------------------

class SquatTracker implements Tracker {
  private an = new HalfSquatAnalyzer();
  update(img: Pt[], wld: Pt[], t: number, aspect: number): TrackOut {
    this.an.aspect = aspect;
    const { frame: f, event } = this.an.update(img, wld, t);
    let done: Done | null = null;
    let note: string | null = null;
    if (event) {
      if (event.result.kind === "shallow") note = "Coboară mai mult: repetarea nu s-a numărat";
      else done = { side: event.side, faults: event.result.faults };
    }
    return {
      inView: f.inView,
      faults: f.faults,
      stance: f.stance,
      done,
      note,
      guidance: !f.inView
        ? "Fă un pas înapoi, să se vadă și picioarele."
        : f.stance
          ? "Bine. Coboară pe piciorul de sprijin, apoi ridică-te."
          : "Ridică un picior de pe podea ca să începi.",
      knee: f.stance && f.kneeDrift != null ? { idx: f.stance === "left" ? P.lKnee : P.rKnee, drift: f.kneeDrift } : null,
      readings: [
        { label: "Piciorul de sprijin", value: !f.inView ? "nu se vede" : f.stance ? SIDE_RO[f.stance] : "ambele jos" },
        {
          label: "Coborârea",
          value: f.travel != null && f.travelShare != null ? `${cm(f.travel)} · ${Math.round(f.travelShare * 100)}%` : "–",
          limit: `de la ${Math.round(SQUAT_LIMITS.travel * 100)}%`,
        },
        {
          label: "Genunchiul lateral",
          value: f.kneeDrift != null ? cm1(Math.abs(f.kneeDrift)) : "–",
          limit: `max ${KNEE_LIMIT_CM} cm`,
          bad: f.kneeDrift != null && Math.abs(f.kneeDrift) > KNEE_LIMIT_CM,
        },
        {
          label: "Bazinul",
          value: deg(f.pelvisDrop != null ? Math.max(0, f.pelvisDrop) : null),
          limit: `max ${SQUAT_LIMITS.pelvisDrop}°`,
          bad: f.faults.includes("pelvis-drop"),
        },
        { label: "Trunchiul", value: deg(f.trunkLean), limit: `max ${SQUAT_LIMITS.trunkLean}°`, bad: f.faults.includes("trunk-lean") },
      ],
    };
  }
}

class TapsTracker implements Tracker {
  private an = new ShoulderTapAnalyzer();
  update(_img: Pt[], wld: Pt[], t: number): TrackOut {
    const { frame: f, event } = this.an.update(wld, t);
    return {
      inView: f.inView,
      faults: f.faults,
      stance: null,
      done: event ? { side: event.hand, faults: event.faults } : null,
      note: null,
      guidance: !f.inView
        ? "Mută camera să se vadă umerii și șoldurile."
        : f.inPlank
          ? "Bine. Atinge umărul opus, pe rând cu fiecare mână."
          : "Intră în plank, cu brațele întinse.",
      knee: null,
      readings: [
        { label: "În plank", value: f.inPlank ? "da" : "nu" },
        { label: "Timp în plank", value: `${Math.floor(f.holdSeconds)} s` },
        {
          label: "Linia corpului",
          value: f.inPlank ? deg(f.bodyLine) : "–",
          limit: `dreaptă peste ${TAP_LIMITS.bodyLine}°`,
          bad: f.faults.includes("hips-sag") || f.faults.includes("hips-high"),
        },
        {
          label: "Șoldurile",
          value: f.inPlank ? `${f.hipTilt > 0 ? "+" : ""}${Math.round(f.hipTilt)}°` : "–",
          limit: `max ±${TAP_LIMITS.hipRock}°`,
          bad: f.faults.includes("hips-rock"),
        },
      ],
    };
  }
}

class BalanceTracker implements Tracker {
  private an: BalanceAnalyzer;
  constructor(private target: number) {
    this.an = new BalanceAnalyzer(target);
  }
  update(img: Pt[], wld: Pt[], t: number, aspect: number): TrackOut {
    this.an.aspect = aspect;
    const { frame: f, event } = this.an.update(img, wld, t);
    return {
      inView: f.inView,
      faults: f.faults,
      stance: f.stance,
      done: event ? { side: event.side, faults: event.faults, seconds: event.seconds } : null,
      note: null,
      guidance: !f.inView
        ? "Fă un pas înapoi, să se vadă tot corpul, cu picioarele."
        : f.lifted
          ? f.holdSeconds >= this.target
            ? "Gata. Pune piciorul jos și schimbă piciorul."
            : `Bine. Mai ține ${Math.max(0, Math.ceil(this.target - f.holdSeconds))} s.`
          : "Ridică un picior și ține-l sus.",
      knee: null,
      readings: [
        { label: "Piciorul de sprijin", value: !f.inView ? "nu se vede" : f.stance ? SIDE_RO[f.stance] : "ambele jos" },
        { label: "Menținere", value: f.lifted ? `${Math.floor(f.holdSeconds)} s` : "–", limit: `ținta ${this.target} s` },
        {
          label: "Oscilație",
          value: f.lifted && f.sway != null ? cm1(f.sway) : "–",
          limit: `max ${BALANCE_LIMITS.sway} cm`,
          bad: f.faults.includes("sway"),
        },
        { label: "Trunchiul", value: deg(f.lean), limit: `max ${BALANCE_LIMITS.lean}°`, bad: f.faults.includes("balance-lean") },
      ],
    };
  }
}

class BridgeTracker implements Tracker {
  private an = new BridgeAnalyzer();
  update(img: Pt[], wld: Pt[], t: number): TrackOut {
    const { frame: f, event } = this.an.update(img, wld, t);
    let done: Done | null = null;
    let note: string | null = null;
    if (event) {
      if ("shallow" in event) note = "Ridică șoldurile mai sus: repetarea nu s-a numărat";
      else done = { side: event.side, faults: event.faults };
    }
    return {
      inView: f.inView,
      faults: f.faults,
      stance: f.side,
      done,
      note,
      guidance: !f.inView
        ? "Întinde-te pe spate, cu camera într-o parte, să se vadă umerii, șoldurile și genunchii."
        : f.top
          ? `Sus. Ține ${f.holdSeconds >= 2 ? "gata, coboară încet" : `încă ${Math.max(1, Math.ceil(2 - f.holdSeconds))} s`}.`
          : "Strânge fesierii și ridică șoldurile până faci o linie de la umeri la genunchi.",
      knee: null,
      readings: [
        {
          label: "Umăr, șold, genunchi",
          value: deg(f.angle),
          limit: `linie de la ${BRIDGE_LIMITS.full}°`,
        },
        { label: "Sus", value: f.top ? `${f.holdSeconds.toFixed(1).replace(".", ",")} s` : "–", limit: "ținta 2 s" },
      ],
    };
  }
}

class TkeTracker implements Tracker {
  private an = new TkeAnalyzer();
  update(img: Pt[], wld: Pt[]): TrackOut {
    const { frame: f, event } = this.an.update(img, wld);
    return {
      inView: f.inView,
      faults: f.faults,
      stance: f.side,
      done: event && !("shallow" in event) ? { side: event.side, faults: event.faults } : null,
      note: null,
      guidance: !f.inView
        ? "Pune camera într-o parte, să se vadă șoldurile, genunchii și gleznele."
        : f.flex != null && f.flex > TKE_LIMITS.bent
          ? "Acum întinde genunchiul complet, împingând înapoi în bandă."
          : "Îndoaie puțin genunchiul cu banda, apoi întinde-l complet.",
      knee: null,
      readings: [
        { label: "Piciorul cu banda", value: f.side ? SIDE_RO[f.side] : "–" },
        { label: "Genunchi îndoit", value: deg(f.flex), limit: `întins sub ${TKE_LIMITS.straight}°` },
        { label: "Trunchiul", value: deg(f.lean), limit: `max ${TKE_LIMITS.lean}°`, bad: f.faults.includes("trunk-forward") },
      ],
    };
  }
}

// ---------------------------------------------------------------------------

export type TrackerDef = {
  /** Where the camera goes. */
  camera: string;
  /** What a counted unit is called (plural). */
  noun: string;
  /** Front view, where MediaPipe may swap left and right (FacingFix). */
  front: boolean;
  /** The readings' labels before anyone is tracked. */
  idle: string[];
  make(holdSeconds?: number): Tracker;
};

export const TRACKERS: Record<TrackedKind, TrackerDef> = {
  squat: {
    camera: "Camera în față, să se vadă tot corpul, cu picioarele.",
    noun: "repetări",
    front: true,
    idle: ["Piciorul de sprijin", "Coborârea", "Genunchiul lateral", "Bazinul", "Trunchiul"],
    make: () => new SquatTracker(),
  },
  taps: {
    camera: "Camera jos, la 45° dinspre cap, să se vadă umerii și șoldurile.",
    noun: "atingeri",
    front: false,
    idle: ["În plank", "Timp în plank", "Linia corpului", "Șoldurile"],
    make: () => new TapsTracker(),
  },
  balance: {
    camera: "Camera în față, la 2 metri, să se vadă tot corpul, cu picioarele.",
    noun: "mențineri",
    front: true,
    idle: ["Piciorul de sprijin", "Menținere", "Oscilație", "Trunchiul"],
    make: (hold = 30) => new BalanceTracker(hold),
  },
  bridge: {
    camera: "Camera într-o parte, la nivelul saltelei, să se vadă umerii, șoldurile și genunchii.",
    noun: "repetări",
    front: false,
    idle: ["Umăr, șold, genunchi", "Sus"],
    make: () => new BridgeTracker(),
  },
  tke: {
    camera: "Camera într-o parte, la înălțimea șoldului, să se vadă tot piciorul.",
    noun: "repetări",
    front: false,
    idle: ["Piciorul cu banda", "Genunchi îndoit", "Trunchiul"],
    make: () => new TkeTracker(),
  },
};

const segKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

/** Red joints and lines for the mistakes now, for every tracked exercise. */
export function highlightAll(faults: AnyFault[], stance: Side | null): Highlight {
  const base = faults.filter((f): f is Fault => !EXTRA.has(f));
  const h = highlightFor(base, stance);
  const leg = stance === "left" ? [P.lHip, P.lKnee, P.lAnkle] : [P.rHip, P.rKnee, P.rAnkle];
  for (const f of faults) {
    if (f === "foot-down") h.points.add(P.lAnkle).add(P.rAnkle);
    else if (f === "sway" || f === "hips-low" || f === "short-hold") {
      h.points.add(P.lHip).add(P.rHip);
      h.segments.add(segKey(P.lHip, P.rHip));
    } else if (f === "balance-lean" || f === "trunk-forward") h.spine = true;
    else if (f === "knee-bent" && stance) {
      h.points.add(leg[1]);
      h.segments.add(segKey(leg[0], leg[1])).add(segKey(leg[1], leg[2]));
    }
  }
  return h;
}
const EXTRA = new Set<AnyFault>(["foot-down", "sway", "balance-lean", "hips-low", "short-hold", "knee-bent", "trunk-forward"]);
