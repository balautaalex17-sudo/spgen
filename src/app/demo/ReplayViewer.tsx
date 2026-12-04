"use client";

// Replays a recorded rep on the "You" mannequin with the "Coach" mannequin
// laid over it at the matching moment. Loaded only in the browser (three.js).
import { useEffect, useRef, useState } from "react";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { FAULT_TEXT, SQUAT_LIMITS, TAP_LIMITS, type Fault, type Side } from "@/lib/motion";
import {
  FAULT_SHORT,
  coachTime,
  faultSpans,
  frameAt,
  recordClip,
  type ClipFrame,
  type Exercise,
  type Metric,
  type RecordedRep,
} from "@/lib/replay";
import { ReplayStage, type Take } from "./replay-stage";

type ClipName = "single_leg_half_squat" | "plank_shoulder_taps";
type ClipFile = { fps: number; clips: Record<ClipName, { frames: ClipFrame[] }> };
type Assets = {
  you: GLTF;
  coach: GLTF;
  coachReps: Record<Exercise, RecordedRep[]>;
  samples: Record<Exercise, RecordedRep[]>;
};
type Load = { kind: "loading" } | { kind: "error"; message: string } | { kind: "ready"; assets: Assets };

type Play = {
  t: number;
  playing: boolean;
  speed: number;
  showCoach: boolean;
  want: { user: RecordedRep; coachReps: RecordedRep[] } | null;
  take: Take | null;
};

declare global {
  interface Window {
    __replay?: { rep: number | null; t: number; playing: boolean; frames: number };
  }
}

const CLIP: Record<Exercise, ClipName> = { squat: "single_leg_half_squat", taps: "plank_shoulder_taps" };
/** Seconds the last frame is held before the rep plays again. */
const HOLD = 0.6;
const cap = (s: Side) => (s === "left" ? "Left" : "Right");
const deg = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v)}°`);

async function loadAssets(): Promise<Assets> {
  const json = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} returned ${r.status}`);
    return (await r.json()) as ClipFile;
  };
  const loader = new GLTFLoader();
  const [you, coach, coachFile, sampleFile] = await Promise.all([
    loader.loadAsync("/models/mannequin-you.glb"),
    loader.loadAsync("/models/mannequin-coach.glb"),
    json("/models/coach-landmarks.json"),
    json("/models/sample-reps.json"),
  ]);
  const reps = (file: ClipFile, sample: boolean) => {
    const out = {} as Record<Exercise, RecordedRep[]>;
    (["squat", "taps"] as const).forEach((ex, e) => {
      out[ex] = recordClip(file.clips[CLIP[ex]].frames, ex, file.fps).map((r, i) =>
        sample ? { ...r, id: -(e * 10 + i + 1), sample: true } : r,
      );
    });
    return out;
  };
  return { you, coach, coachReps: reps(coachFile, false), samples: reps(sampleFile, true) };
}

function RepOption({ rep, active, onPick }: { rep: RecordedRep; active: boolean; onPick: () => void }) {
  const part = rep.exercise === "squat" ? `${cap(rep.side)} leg` : `${cap(rep.side)} hand`;
  return (
    <button
      role="option"
      aria-selected={active}
      onClick={onPick}
      className={`rounded-md px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-white ${
        active ? "bg-[#1f1f23]" : "hover:bg-[#18181b]"
      }`}
    >
      <span className={`block ${active ? "font-medium" : ""}`}>
        {part}
        {!rep.sample && <span className="text-[#9a9aa1] tabular-nums"> · rep {rep.id}</span>}
      </span>
      <span className="flex items-center gap-1.5 text-[12px] text-[#9a9aa1]">
        {!rep.clean && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF5A4F]" aria-hidden />}
        {rep.clean
          ? "Clean"
          : [...(rep.shallow ? ["not deep enough"] : []), ...rep.faults.map((f) => FAULT_SHORT[f])]
              .join(", ")
              .replace(/^./, (c) => c.toUpperCase())}
      </span>
    </button>
  );
}

type Row = { label: string; metric: Metric; limit: string; faults: Fault[]; abs?: boolean };
const ROWS: Record<Exercise, Row[]> = {
  squat: [
    { label: "Knee bend", metric: "kneeFlexion", limit: `rep at ${SQUAT_LIMITS.targetFlexion}°`, faults: ["too-deep"] },
    { label: "Knee inward", metric: "kneeIn", limit: `limit ${SQUAT_LIMITS.kneeIn}°`, faults: ["knee-in"] },
    { label: "Hip drop", metric: "pelvisDrop", limit: `limit ${SQUAT_LIMITS.pelvisDrop}°`, faults: ["pelvis-drop"] },
    { label: "Trunk lean", metric: "trunkLean", limit: `limit ${SQUAT_LIMITS.trunkLean}°`, faults: ["trunk-lean"] },
  ],
  taps: [
    { label: "Hip tilt", metric: "hipTilt", limit: `limit ${TAP_LIMITS.hipRock}°`, faults: ["hips-rock"], abs: true },
    {
      label: "Body line",
      metric: "bodyLine",
      limit: `straight above ${TAP_LIMITS.bodyLine}°`,
      faults: ["hips-sag", "hips-high"],
    },
  ],
};

/** Inward knee and hip drop read 0 when they go the other (harmless) way. */
const fmt = (v: number | null | undefined, row: Row) =>
  v == null
    ? "–"
    : deg(row.abs ? Math.abs(v) : row.metric === "kneeIn" || row.metric === "pelvisDrop" ? Math.max(0, v) : v);

export default function ReplayViewer({ reps, exercise }: { reps: RecordedRep[]; exercise: Exercise }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playRef = useRef<Play>({ t: 0, playing: true, speed: 1, showCoach: true, want: null, take: null });
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [pick, setPick] = useState<{ id: number; newest: number | null } | null>(null);
  const [speed, setSpeed] = useState(1);
  const [showCoach, setShowCoach] = useState(true);
  const [ui, setUi] = useState({ t: 0, playing: true });

  useEffect(() => {
    let cancelled = false;
    loadAssets().then(
      (assets) => !cancelled && setLoad({ kind: "ready", assets }),
      (e) => !cancelled && setLoad({ kind: "error", message: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const assets = load.kind === "ready" ? load.assets : null;
  const mine = reps.filter((r) => r.exercise === exercise);
  const samples = assets?.samples[exercise] ?? [];
  const list = [...mine, ...samples];
  const newest = list[0]?.id ?? null;
  // A newly recorded rep takes over; otherwise the rep the user picked stays.
  const current = (pick && pick.newest === newest && list.find((r) => r.id === pick.id)) || list[0] || null;
  const coachReps = assets?.coachReps[exercise] ?? null;

  useEffect(() => {
    playRef.current.want = current && coachReps?.length ? { user: current, coachReps } : null;
  }, [current, coachReps]);
  useEffect(() => {
    playRef.current.speed = speed;
  }, [speed]);
  useEffect(() => {
    playRef.current.showCoach = showCoach;
  }, [showCoach]);

  // The 3D scene and its animation loop, once the models are in.
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!assets || !host || !canvas) return;
    const stage = new ReplayStage(canvas, assets.you, assets.coach);
    const p = playRef.current;
    p.take = null;
    let raf = 0;
    let last = performance.now();
    let lastUi = 0;
    let frames = 0;
    let onScreen = true;

    const ro = new ResizeObserver(([e]) => stage.resize(e.contentRect.width, e.contentRect.height));
    ro.observe(host);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
    });
    io.observe(host);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (p.want && p.want.user !== p.take?.user) {
        p.take = stage.prepare(p.want.user, p.want.coachReps);
        if (stage.view !== p.take.exercise) stage.setView(p.take);
        p.t = 0;
        p.playing = true;
      }
      const take = p.take;
      if (!take) return;
      const end = take.user.frames[take.user.frames.length - 1].t;
      if (p.playing) {
        p.t += dt * p.speed;
        if (p.t > end + HOLD) p.t = 0;
      }
      const t = Math.min(p.t, end);
      if (onScreen) {
        stage.show(take, t, p.showCoach);
        stage.render();
        frames++;
      }
      window.__replay = { rep: take.user.id, t, playing: p.playing, frames };
      if (now - lastUi > 50) {
        lastUi = now;
        setUi((u) => (u.t === t && u.playing === p.playing ? u : { t, playing: p.playing }));
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      stage.dispose();
      p.take = null;
    };
  }, [assets]);

  const end = current ? current.frames[current.frames.length - 1].t : 0;
  const t = Math.min(ui.t, end);

  function togglePlay() {
    const p = playRef.current;
    if (!p.playing && p.t >= end) p.t = 0;
    p.playing = !p.playing;
    setUi({ t: p.t, playing: p.playing });
  }

  function scrub(v: number) {
    const p = playRef.current;
    p.t = v;
    p.playing = false;
    setUi({ t: v, playing: false });
  }

  const userFrame = current ? current.frames[frameAt(current, t)] : null;
  const coachRep = current && coachReps ? (coachReps.find((c) => c.side === current.side) ?? coachReps[0]) : null;
  const coachFrame =
    current && coachRep ? coachRep.frames[frameAt(coachRep, coachTime(t, current, coachRep))] : null;
  const now = userFrame?.faults ?? [];
  const spans = current ? faultSpans(current) : [];

  return (
    <div className="rounded-xl border border-[#232326] bg-[#121214] p-4" data-testid="replay">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-[11px] font-medium tracking-wide text-[#9a9aa1] uppercase">Replay</h2>
        <p className="flex items-center gap-4 text-[12px] text-[#9a9aa1]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D9D7D1]" />
            You
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-[#6CF0B0] bg-[#6CF0B0]/40" />
            Coach, the same moment done well
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#FF5A4F]" />
            Joint at fault
          </span>
        </p>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex min-w-0 flex-col gap-3">
          <div
            ref={hostRef}
            className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#1f1f22] bg-[#0f0f11]"
          >
            <canvas
              ref={canvasRef}
              data-testid="replay-canvas"
              aria-label="3D replay of the selected rep. Drag to turn the view, scroll to zoom."
              className="absolute inset-0 h-full w-full cursor-grab touch-none active:cursor-grabbing"
            />
            {load.kind === "loading" && (
              <div className="absolute inset-0 flex items-center justify-center text-[#9a9aa1]">
                Loading the 3D models…
              </div>
            )}
            {load.kind === "error" && (
              <div className="absolute inset-0 flex items-center justify-center px-6 text-center text-[#ff8a80]">
                The 3D models failed to load: {load.message}
              </div>
            )}
            {current?.sample && (
              <p className="pointer-events-none absolute bottom-3 left-3 max-w-[70%] rounded-md bg-black/60 px-2.5 py-1.5 text-[12px] text-[#cfcfd4]">
                Sample rep made in Blender to show the viewer, not a recording. Do a rep and yours replaces it.
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              disabled={!current || !assets}
              aria-label={ui.playing ? "Pause" : "Play"}
              data-testid="replay-play"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#232326] hover:bg-[#1a1a1d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-40"
            >
              {ui.playing ? (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <path d="M4 2.5v9M10 2.5v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                  <path d="M4 2.5l7.5 4.5L4 11.5z" fill="currentColor" />
                </svg>
              )}
            </button>
            <span className="w-[86px] shrink-0 text-[#9a9aa1] tabular-nums" data-testid="replay-time">
              {t.toFixed(1)} / {end.toFixed(1)} s
            </span>
            <div className="relative flex-1">
              <input
                type="range"
                min={0}
                max={end || 1}
                step={0.01}
                value={t}
                disabled={!current || !assets}
                onChange={(e) => scrub(Number(e.target.value))}
                aria-label="Position in the rep"
                data-testid="replay-scrub"
                className="block w-full accent-[#E0F030]"
              />
              <div className="pointer-events-none relative mt-1 h-1 rounded-full bg-[#232326]" aria-hidden>
                {end > 0 &&
                  spans.map(([a, b]) => (
                    <span
                      key={a}
                      className="absolute inset-y-0 rounded-full bg-[#FF5A4F]"
                      style={{ left: `${(a / end) * 100}%`, width: `${Math.max(0.8, ((b - a) / end) * 100)}%` }}
                    />
                  ))}
              </div>
            </div>
            <div role="radiogroup" aria-label="Speed" className="flex shrink-0 rounded-lg border border-[#232326] p-0.5">
              {[0.5, 1].map((s) => (
                <button
                  key={s}
                  role="radio"
                  aria-checked={speed === s}
                  onClick={() => setSpeed(s)}
                  className={`rounded-md px-2.5 py-1 tabular-nums focus-visible:outline-2 focus-visible:outline-white ${
                    speed === s ? "bg-[#232326] font-medium" : "text-[#9a9aa1] hover:text-[#ededed]"
                  }`}
                >
                  {s === 0.5 ? "Slow" : "Normal"}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowCoach((v) => !v)}
              aria-pressed={showCoach}
              data-testid="replay-coach"
              className={`shrink-0 rounded-lg border px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                showCoach ? "border-[#3a3a3f] bg-[#1b1b1e]" : "border-[#232326] text-[#9a9aa1] hover:bg-[#1a1a1d]"
              }`}
            >
              {showCoach ? "Coach shown" : "Coach hidden"}
            </button>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div role="listbox" aria-label="Reps to replay" data-testid="replay-reps">
            <h3 className="text-[11px] font-medium tracking-wide text-[#9a9aa1] uppercase">
              Your reps {mine.length > 0 && <span className="tabular-nums">{mine.length}</span>}
            </h3>
            <div className="mt-1.5 flex flex-col">
              {mine.map((r) => (
                <RepOption key={r.id} rep={r} active={r === current} onPick={() => setPick({ id: r.id, newest })} />
              ))}
              {mine.length === 0 && (
                <p className="px-2 py-1 text-[#9a9aa1]">Each rep you finish appears here.</p>
              )}
            </div>
            {samples.length > 0 && (
              <>
                <h3 className="mt-3 text-[11px] font-medium tracking-wide text-[#9a9aa1] uppercase">Sample</h3>
                <div className="mt-1.5 flex flex-col">
                  {samples.map((r) => (
                    <RepOption key={r.id} rep={r} active={r === current} onPick={() => setPick({ id: r.id, newest })} />
                  ))}
                </div>
              </>
            )}
          </div>

          <div>
            <h3 className="text-[11px] font-medium tracking-wide text-[#9a9aa1] uppercase">At this moment</h3>
            <table className="mt-1 w-full tabular-nums" data-testid="replay-metrics">
              <thead className="text-[12px] text-[#9a9aa1]">
                <tr>
                  <th className="py-1 text-left font-normal" />
                  <th className="py-1 text-right font-normal">You</th>
                  <th className="py-1 text-right font-normal">Coach</th>
                </tr>
              </thead>
              <tbody>
                {ROWS[exercise].map((row) => {
                  const bad = row.faults.some((f) => now.includes(f));
                  return (
                    <tr key={row.metric} className="border-t border-[#1f1f22]">
                      <td className="py-1.5">
                        {row.label}
                        <span className="block text-[12px] text-[#9a9aa1]">{row.limit}</span>
                      </td>
                      <td className="text-right font-medium">
                        <span className="inline-flex items-center gap-1.5">
                          {bad && <span className="h-1.5 w-1.5 rounded-full bg-[#FF5A4F]" aria-label="out of range" />}
                          {fmt(userFrame?.values[row.metric], row)}
                        </span>
                      </td>
                      <td className="text-right text-[#9a9aa1]">{fmt(coachFrame?.values[row.metric], row)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="mt-3 flex items-start gap-2 leading-snug" aria-live="polite" data-testid="replay-now">
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${now.length ? "bg-[#FF5A4F]" : "bg-[#E0F030]"}`}
              />
              {now.length ? FAULT_TEXT[now[0]] : "No fault at this moment."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
