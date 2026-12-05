"use client";

// Calibration of the exercise rules on the BodyParts3D 4.0 body: each scenario poses the body through a
// synth.ts motion (good, or with one planned mistake), renders it from the exercise's camera, runs the real
// MediaPipe Pose model (heavy, as the exercise screen) and the real rules, and reports what they measured.
// Results: the <pre> and window.__calib. Start with ?run=all or ?run=<scenario id>.
import type { PoseLandmarker } from "@mediapipe/tasks-vision";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { MotionKey } from "@/lib/data/catalog";
import { HalfSquatAnalyzer, LandmarkSmoother, type Pt } from "@/lib/motion";
import { BalanceAnalyzer, BridgeAnalyzer, TkeAnalyzer } from "@/lib/motion-extra";
import { createPoseLandmarker } from "@/lib/pose-model";
import { MOTION_CAMERA, synthPoints, type Flaws } from "@/lib/recording/synth";
import { FacingFix, relabel } from "@/lib/replay";
import { highlightAll, type AnyFault } from "@/lib/motion-trackers";
import { drawSkeleton } from "@/lib/skeleton-draw";
import { loadPosedBody, type PosedBody, type V3 } from "./posed-body";

type Kind = "squat" | "balance" | "bridge" | "tke";
type Scenario = {
  id: string;
  kind: Kind;
  motion: MotionKey;
  seconds: number;
  flaws?: Flaws;
  repSeconds?: number;
  /** Synth clock for a real time (pauses at the top of a bridge). */
  time?: (t: number) => number;
  rest?: (t: number) => boolean;
  /** Balance hold target for this run. */
  hold?: number;
};

const BR = 3.5;
const pause = (p: number) => (t: number) => {
  const cycle = BR + p;
  const n = Math.floor(t / cycle);
  const u = t - n * cycle;
  return n * BR + (u < BR / 2 ? u : u < BR / 2 + p ? BR / 2 : u - p);
};

const SCENARIOS: Scenario[] = [
  { id: "squat-good", kind: "squat", motion: "singleLegSquat", seconds: 3.2 * 3 + 0.5, repSeconds: 3.2 },
  { id: "squat-trunk", kind: "squat", motion: "singleLegSquat", seconds: 3.2 * 3 + 0.5, repSeconds: 3.2, flaws: { trunk: 1 } },
  { id: "balance-good", kind: "balance", motion: "singleLegBalance", seconds: 11, rest: (t) => t < 1.5, hold: 8 },
  { id: "balance-footdown", kind: "balance", motion: "singleLegBalance", seconds: 13, flaws: { footDown: 1 }, hold: 30 },
  { id: "balance-trunk", kind: "balance", motion: "singleLegBalance", seconds: 10, flaws: { trunk: 1 }, hold: 8 },
  { id: "bridge-good", kind: "bridge", motion: "gluteBridge", seconds: (BR + 2) * 3 + 0.5, repSeconds: BR, time: pause(2) },
  { id: "bridge-low", kind: "bridge", motion: "gluteBridge", seconds: (BR + 2) * 3 + 0.5, repSeconds: BR, time: pause(2), flaws: { hipsLow: 1 } },
  { id: "bridge-nohold", kind: "bridge", motion: "gluteBridge", seconds: BR * 3 + 0.5, repSeconds: BR },
  { id: "tke-good", kind: "tke", motion: "tke", seconds: 2.4 * 4 + 0.3, repSeconds: 2.4 },
  { id: "tke-bent", kind: "tke", motion: "tke", seconds: 2.4 * 4 + 0.3, repSeconds: 2.4, flaws: { kneeBent: 1.5 } },
  { id: "tke-trunk", kind: "tke", motion: "tke", seconds: 2.4 * 4 + 0.3, repSeconds: 2.4, flaws: { trunk: 1 } },
];

/** Frames analysed per second: about what Pose heavy manages on an ordinary laptop's camera. */
const FPS = 15;
type Range = { min: number; max: number };
type Result = {
  id: string;
  frames: number;
  detected: number;
  inView: number;
  events: unknown[];
  ranges: Record<string, Range>;
};

const grow = (r: Record<string, Range>, k: string, v: number | null | undefined) => {
  if (v == null || !Number.isFinite(v)) return;
  const x = (r[k] ??= { min: Infinity, max: -Infinity });
  x.min = Math.min(x.min, v);
  x.max = Math.max(x.max, v);
};

declare global {
  interface Window {
    __calib?: { done: boolean; results: Result[]; at?: string; ms?: { pose: number; render: number; detect: number } };
  }
}

export function Calibrate() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const overRef = useRef<HTMLCanvasElement>(null);
  const [log, setLog] = useState("se încarcă corpul BodyParts3D și modelul MediaPipe…");

  useEffect(() => {
    let stop = false;
    (async () => {
      const want = new URLSearchParams(location.search).get("run") ?? "all";
      const list = SCENARIOS.filter((s) => want === "all" || want.split(",").includes(s.id));
      const [body, { landmarker }] = await Promise.all([loadPosedBody(), createPoseLandmarker()]);
      const results: Result[] = [];
      window.__calib = { done: false, results };
      let ts = 0;
      for (const sc of list) {
        if (stop) return;
        setLog((l) => `${l}\n${sc.id}…`);
        results.push(await runScenario(sc, body, landmarker, glRef.current!, overRef.current!, () => (ts += 1000 / FPS)));
        setLog(JSON.stringify(results, null, 1));
      }
      window.__calib.done = true;
      landmarker.close();
    })().catch((e) => setLog(String(e?.stack ?? e)));
    return () => {
      stop = true;
    };
  }, []);

  return (
    <div className="flex gap-6 p-6">
      <div className="relative">
        <canvas ref={glRef} className="block" />
        <canvas ref={overRef} className="pointer-events-none absolute inset-0 size-full" />
      </div>
      <pre data-testid="calib" className="max-h-[90vh] overflow-auto text-[11px] leading-tight">
        {log}
      </pre>
    </div>
  );
}

async function runScenario(sc: Scenario, body: PosedBody, lm: PoseLandmarker, glCanvas: HTMLCanvasElement, over: HTMLCanvasElement, nextTs: () => number): Promise<Result> {
  const cam = MOTION_CAMERA[sc.motion];
  const W = cam.aspect > 1 ? 640 : 480;
  const H = cam.aspect > 1 ? 480 : 640;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  glCanvas.style.width = `${W}px`;
  glCanvas.style.height = `${H}px`;
  over.width = W;
  over.height = H;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e9e4dc");
  scene.add(new THREE.HemisphereLight("#ffffff", "#8a8070", 1.4));
  const sun = new THREE.DirectionalLight("#ffffff", 1.8);
  scene.add(sun);
  scene.add(body.mesh);
  const camera = new THREE.PerspectiveCamera(32, W / H, 0.05, 20);

  const at = (t: number) => (sc.time ?? ((x: number) => x))(t);
  const opts = (t: number) => ({ flaws: sc.flaws ?? {}, repSeconds: sc.repSeconds ?? 3, rest: sc.rest?.(t) ?? false });
  const pts = (t: number) => synthPoints(sc.motion, at(t), opts(t)) as V3[];

  // A fixed camera framing every pose of the scenario, from the front or from the person's right.
  const box = new THREE.Box3();
  for (let t = 0; t <= sc.seconds; t += 0.25) for (const p of body.pose(pts(t))) box.expandByPoint(p);
  box.expandByScalar(0.18);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const front = cam.view === "fata";
  const span = Math.max(size.y, (front ? Math.max(size.x, size.z) : Math.max(size.x, size.z)) / (W / H));
  const dist = (span * 1.15) / (2 * Math.tan(THREE.MathUtils.degToRad(16)));
  const dir = front ? body.fwd.clone() : body.left.clone().negate();
  camera.position.copy(center).addScaledVector(dir, dist).add(new THREE.Vector3(0, 0.1, 0));
  camera.lookAt(center);
  sun.position.copy(camera.position).add(new THREE.Vector3(0.8, 2, 0));

  const c2 = document.createElement("canvas");
  c2.width = W;
  c2.height = H;
  const ctx2 = c2.getContext("2d")!;
  const octx = over.getContext("2d")!;
  const smoother = new LandmarkSmoother();
  const facing = new FacingFix();
  const squat = new HalfSquatAnalyzer();
  const balance = new BalanceAnalyzer(sc.hold ?? 30);
  const bridge = new BridgeAnalyzer();
  const tke = new TkeAnalyzer();
  const res: Result = { id: sc.id, frames: 0, detected: 0, inView: 0, events: [], ranges: {} };

  for (let i = 0; i <= sc.seconds * FPS; i++) {
    const t = i / FPS;
    const t0 = performance.now();
    body.pose(pts(t));
    const t1 = performance.now();
    renderer.render(scene, camera);
    ctx2.drawImage(glCanvas, 0, 0);
    const t2 = performance.now();
    let pose: Pt[] | undefined;
    let world: Pt[] | undefined;
    try {
      const r = lm.detectForVideo(c2, nextTs());
      pose = r.landmarks[0];
      world = r.worldLandmarks[0];
    } catch {
      /* skipped frame */
    }
    if (window.__calib) {
      window.__calib.at = `${sc.id} ${i}/${Math.round(sc.seconds * FPS)}`;
      window.__calib.ms = { pose: Math.round(t1 - t0), render: Math.round(t2 - t1), detect: Math.round(performance.now() - t2) };
    }
    res.frames++;
    if (!pose?.length || !world?.length) {
      smoother.reset();
      facing.reset();
      continue;
    }
    res.detected++;
    if (front) {
      world = facing.update(world);
      if (facing.away) pose = relabel(pose);
    }
    const img = smoother.smooth("img", pose, t);
    const wld = smoother.smooth("world", world, t);
    let faults: string[] = [];
    if (sc.kind === "squat") {
      squat.aspect = W / H;
      const { frame: f, event } = squat.update(img, wld, t);
      if (f.inView) res.inView++;
      faults = f.faults;
      grow(res.ranges, "travelShare", f.travelShare);
      grow(res.ranges, "kneeDrift", f.kneeDrift);
      grow(res.ranges, "trunkLean", f.trunkLean);
      grow(res.ranges, "pelvisDrop", f.pelvisDrop);
      if (event) res.events.push(event.result.kind === "shallow" ? { side: event.side, shallow: true } : { side: event.side, faults: event.result.faults });
    } else if (sc.kind === "balance") {
      balance.aspect = W / H;
      const { frame: f, event } = balance.update(img, wld, t);
      if (f.inView) res.inView++;
      faults = f.faults;
      grow(res.ranges, "sway", f.lifted ? f.sway : null);
      grow(res.ranges, "lean", f.lean);
      grow(res.ranges, "hold", f.holdSeconds);
      if (event) res.events.push(event);
    } else if (sc.kind === "bridge") {
      const { frame: f, event } = bridge.update(img, wld, t);
      if (f.inView) res.inView++;
      grow(res.ranges, "angle", f.angle);
      if (event) res.events.push(event);
    } else {
      const { frame: f, event } = tke.update(img, wld);
      if (f.inView) res.inView++;
      faults = f.faults;
      grow(res.ranges, "flex", f.flex);
      grow(res.ranges, "lean", f.lean);
      if (event) res.events.push(event);
    }
    if (i % 3 === 0) {
      drawSkeleton(octx, W, H, img, [], highlightAll(faults as AnyFault[], null));
      // Yield to the page without setTimeout, which a hidden tab slows to once a second.
      await new Promise<void>((r) => {
        const ch = new MessageChannel();
        ch.port1.onmessage = () => r();
        ch.port2.postMessage(0);
      });
    }
  }
  scene.remove(body.mesh);
  renderer.dispose();
  for (const r of Object.values(res.ranges)) {
    r.min = Math.round(r.min * 100) / 100;
    r.max = Math.round(r.max * 100) / 100;
  }
  return res;
}
