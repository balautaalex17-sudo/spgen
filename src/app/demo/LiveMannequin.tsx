"use client";

// Live 3D view beside the camera: the "You" mannequin copies the tracked body
// every frame, and the see-through "Coach" shows the same point of the
// movement done well (the same knee bend in the squat, the same point of the
// tap). With nobody tracked, the coach demonstrates the exercise.
import { useEffect, useRef, useState, type RefObject } from "react";
import { Quaternion, Vector3 } from "three";
import type { Fault, Pt, Side } from "@/lib/motion";
import { CoachMatcher, FacingFix, StanceFix, armsStraight, mirrorWorld, worldAt, type Exercise } from "@/lib/replay";
import { orientation } from "@/lib/retarget";
import { loadAssets, type Assets } from "./mannequin-assets";
import { ReplayStage, type Plant } from "./replay-stage";

/** Written by the tracking loop every frame; null when nobody is tracked. */
export type LiveFrame = {
  world: Pt[];
  exercise: Exercise;
  stance: Side | null;
  faults: Fault[];
  flexion: number | null;
};

declare global {
  interface Window {
    __live?: { mode: "demo" | "live"; frames: number; coachFrame: number; coachSide: Side | null; facing: number[] };
  }
}

/** Seconds for the body to glide to its new spot on the floor (no jump when the standing leg changes). */
const GLIDE = 0.15;
/** Share of the way to a new facing direction taken each frame (steadies MediaPipe's jitter). */
const TURN = 0.08;
/** Seconds the coach holds still between demonstrations. */
const DEMO_PAUSE = 0.6;
/**
 * Tracked frames both arms must stay straight after a frame before the plank is
 * levelled from it: a hand starts to lift before its elbow bends.
 */
const STEADY = 5;
/** Seconds without a straight-arm moment before frames with no tap seen level the plank too. */
const LEVEL_WAIT = 2;

export default function LiveMannequin({
  live,
  exercise,
  mirrored,
}: {
  live: RefObject<LiveFrame | null>;
  exercise: Exercise;
  mirrored: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const exRef = useRef(exercise);
  const [assets, setAssets] = useState<Assets | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"demo" | "live">("demo");

  useEffect(() => {
    exRef.current = exercise;
  }, [exercise]);

  useEffect(() => {
    let cancelled = false;
    loadAssets().then(
      (a) => !cancelled && setAssets(a),
      (e) => !cancelled && setError(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!assets || !host || !canvas) return;
    const stage = new ReplayStage(canvas, assets.you, assets.coach);
    stage.controls.enabled = false; // a fixed view while exercising
    const matcher = new CoachMatcher(assets.coachReps.squat, assets.coachReps.taps);
    const squatCoach = assets.coachReps.squat[0];
    const tapCoach = assets.coachReps.taps[0];
    const coachFor = (ex: Exercise) => (ex === "squat" ? squatCoach : tapCoach);
    // Where each mannequin keeps its anchor on the floor.
    const spots = {
      right: stage.anchorTarget(squatCoach, "squat", "right"),
      left: stage.anchorTarget(squatCoach, "squat", "left", true),
      both: new Vector3(),
      taps: stage.anchorTarget(tapCoach, "taps", null),
    };
    const squatPlant = (side: Side | null): Plant => ({
      exercise: "squat",
      side,
      anchor: side ? spots[side] : spots.both,
    });
    const tapPlant: Plant = { exercise: "taps", side: null, anchor: spots.taps };

    const orient = new Quaternion();
    const target = new Quaternion();
    let lastFrame: LiveFrame | null = null;
    // Squat: frames turned to face the camera, and the standing leg shown.
    const facing = new FacingFix();
    const legs = new StanceFix();
    let squatWorld: Pt[] = [];
    let stance: Side | null = null;
    let lastLeg: Side = "right";
    // Plank: facing directions of the latest tracked frames, applied once both arms stayed straight.
    let recent: { q: Quaternion; straight: boolean; still: boolean }[] = [];
    let steady = false;
    let levelledAt = 0;
    let haveOrient = false;
    let placed = false;
    let shown: Exercise | null = null;
    let lastMode: "demo" | "live" | null = null;
    let demoT = 0;
    let frames = 0;
    let raf = 0;
    let last = performance.now();

    /** Forget the tracked body (new exercise, or nobody tracked). */
    const restart = () => {
      haveOrient = placed = steady = false;
      lastFrame = null;
      recent = [];
      facing.reset();
      legs.reset();
      stance = null;
    };

    const ro = new ResizeObserver(([e]) => stage.resize(e.contentRect.width, e.contentRect.height));
    ro.observe(host);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const ex = exRef.current;
      if (shown !== ex) {
        stage.setView(ex, coachFor(ex));
        shown = ex;
        restart();
        demoT = 0;
      }
      const f = live.current;
      const isLive = !!f && f.exercise === ex;
      let coachFrame = 0;
      let coachSide: Side | null = null;

      if (!f || !isLive) {
        // Nobody tracked: the coach demonstrates, on a loop.
        const loop = assets.coachLoops[ex];
        const end = loop.frames[loop.frames.length - 1].t;
        demoT = (demoT + dt) % (end + DEMO_PAUSE);
        stage.hideYou();
        stage.poseCoach(worldAt(loop, demoT), ex === "squat" ? squatPlant("right") : tapPlant);
        restart();
      } else if (ex === "squat") {
        if (f !== lastFrame) {
          lastFrame = f;
          // When MediaPipe read the body as facing away, its labels are swapped: turn
          // the frame back, and name the leg the person really stands on.
          squatWorld = facing.update(f.world);
          stance = legs.update(f.stance, f.world);
          if (stance) lastLeg = stance;
          // Aim the body only from frames whose hips are clearly apart across the view.
          if (facing.sure || !haveOrient) target.copy(orientation(squatWorld, squatCoach.frames[0].world, ex));
          if (!haveOrient) orient.copy(target);
          haveOrient = true;
        }
        orient.slerp(target, TURN);
        stage.poseYou(squatWorld, orient, squatPlant(stance), placed ? 1 - Math.exp(-dt / GLIDE) : 1);
        placed = true;
        const m = matcher.squatFrame(f.flexion);
        // Both feet down: the coach stays on the leg the person last stood on.
        const side: Side = stance ?? lastLeg;
        const w = m.rep.frames[m.index].world;
        stage.poseCoach(side === "left" ? mirrorWorld(w) : w, squatPlant(side));
        stage.markFaults(f.faults, side);
        coachFrame = m.index;
        coachSide = side;
      } else {
        const m = matcher.tapFrame(f.world);
        // Level the plank only from moments with both hands on the floor: a frame
        // counts once both arms stayed straight for the next STEADY tracked frames.
        // If that never happens for a while (arms that read bent even when straight),
        // frames where no tap is seen count too.
        if (f !== lastFrame) {
          lastFrame = f;
          const q = orientation(f.world, tapCoach.frames[0].world, ex);
          recent.push({ q, straight: armsStraight(f.world), still: m.progress === 0 });
          if (recent.length > STEADY + 1) recent.shift();
          const stuck = now - levelledAt > LEVEL_WAIT * 1000;
          if (!haveOrient) {
            orient.copy(q);
            target.copy(q);
            haveOrient = true;
            levelledAt = now;
          } else if (recent.length === STEADY + 1 && recent.every((r) => r.straight || (stuck && r.still))) {
            target.copy(recent[0].q);
            if (!steady) orient.copy(target); // the first frame's facing was only a guess
            steady = true;
            levelledAt = now;
          }
        }
        orient.slerp(target, TURN);
        stage.poseYou(f.world, orient, tapPlant, placed ? 1 - Math.exp(-dt / GLIDE) : 1);
        placed = true;
        stage.poseCoach(m.rep.frames[m.index].world, tapPlant);
        stage.markFaults(f.faults, "right");
        coachFrame = m.index;
        coachSide = m.side;
      }

      stage.render();
      frames++;
      const mode = isLive ? "live" : "demo";
      window.__live = { mode, frames, coachFrame, coachSide, facing: orient.toArray() as number[] };
      if (mode !== lastMode) {
        lastMode = mode;
        setMode(mode);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.dispose();
    };
  }, [assets, live]);

  return (
    <div
      ref={hostRef}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#232326] bg-[#0f0f11]"
      data-testid="live-3d"
    >
      <canvas
        ref={canvasRef}
        aria-label={
          mode === "live"
            ? "3D mannequin copying your movement, with the coach at the same point of the exercise"
            : "3D coach showing the exercise"
        }
        className={`absolute inset-0 h-full w-full ${mirrored ? "-scale-x-100" : ""}`}
      />
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-3 text-[12px] text-[#cfcfd4]">
        {mode === "live" && (
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D9D7D1]" />
            You
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border border-[#6CF0B0] bg-[#6CF0B0]/40" />
          {mode === "live"
            ? exercise === "squat"
              ? "Coach at the same knee bend"
              : "Coach at the same point of the tap"
            : "Coach"}
        </span>
      </div>
      {!assets && !error && (
        <div className="absolute inset-0 flex items-center justify-center text-[#9a9aa1]">Loading the 3D mannequin…</div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[#ff8a80]">
          The 3D mannequin failed to load: {error}
        </div>
      )}
      {assets && mode === "demo" && (
        <p className="pointer-events-none absolute right-3 bottom-3 left-3 text-[12px] leading-snug text-[#9a9aa1]">
          The coach shows the movement. Start the camera or open a video and the mannequin moves with you.
        </p>
      )}
    </div>
  );
}
