"use client";

// Exercise supervision inside a meeting. The trainer picks the exercise; each patient's browser
// tracks its own camera (MediaPipe, the same scoring as /demo) and sends its skeleton and mistakes
// to the trainers only. A patient who makes a mistake is flagged for the trainer, who corrects them
// by voice and then presses the red "Corectat" button. The site itself never tells the patient what
// to fix.
import { useLocalParticipant, useRoomContext } from "@livekit/components-react";
import { RoomEvent, Track, type RemoteParticipant } from "livekit-client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Fault, Pt, Side } from "@/lib/motion";
import type { MeetingRole } from "@/lib/meeting/meeting-api";
import { participantRole } from "@/lib/meeting/roles";
import {
  decodeMessage,
  encodeMessage,
  ExerciseSupervisor,
  packPoints,
  SUPERVISE_TOPIC,
  unpackPoints,
  type SuperviseMessage,
  type SupervisedExercise,
} from "@/lib/meeting/supervise";
import { createPoseLandmarker } from "@/lib/pose-model";

export type LivePose = {
  pts: Pt[];
  aspect: number;
  faults: Fault[];
  stance: Side | null;
  inView: boolean;
  at: number;
};

export type Flag = {
  /** Mistakes of the latest wrong rep or tap. */
  faults: Fault[];
  side: Side;
  /** Wrong reps or taps since the flag went up. */
  count: number;
  since: number;
};

export type TrackerStatus = "off" | "loading" | "tracking" | "error";

type Supervision = {
  role: MeetingRole;
  exercise: SupervisedExercise | null;
  setExercise: (e: SupervisedExercise | null) => void;
  flags: Record<string, Flag>;
  /** Clean / wrong reps per patient since the exercise was picked. */
  tally: Record<string, { clean: number; wrong: number }>;
  resolve: (identity: string) => void;
  /** Latest skeleton per identity (the patient's own one under their identity). Read in animation frames. */
  poses: Map<string, LivePose>;
  tracker: TrackerStatus;
};

const Ctx = createContext<Supervision | null>(null);

export function useSupervision() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSupervision outside SupervisionProvider");
  return s;
}

/** A short two-note chime for a new flag (Web Audio, no file). */
function chime() {
  try {
    const ac = new AudioContext();
    [880, 660].forEach((f, i) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = f;
      const t = ac.currentTime + i * 0.14;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + 0.25);
    });
    setTimeout(() => void ac.close(), 800);
  } catch {
    // No audio: the red flag on screen is enough.
  }
}

export function SupervisionProvider({ role, children }: { role: MeetingRole; children: ReactNode }) {
  const room = useRoomContext();
  const [exercise, setExerciseState] = useState<SupervisedExercise | null>(null);
  const [flags, setFlags] = useState<Record<string, Flag>>({});
  const [tally, setTally] = useState<Record<string, { clean: number; wrong: number }>>({});
  const [tracker, setTracker] = useState<TrackerStatus>("off");
  const [poses] = useState(() => new Map<string, LivePose>());
  const exerciseRef = useRef<{ exercise: SupervisedExercise | null; at: number }>({ exercise: null, at: 0 });
  const isTrainer = role === "trainer";

  const publish = useCallback(
    (m: SuperviseMessage, opts: { reliable: boolean; to?: string[] }) => {
      if (room.state !== "connected") return;
      void room.localParticipant
        .publishData(encodeMessage(m), { reliable: opts.reliable, topic: SUPERVISE_TOPIC, destinationIdentities: opts.to })
        .catch((e) => console.warn("[supervise] send", e));
    },
    [room],
  );

  const applyExercise = useCallback(
    (e: SupervisedExercise | null, at: number) => {
      if (at < exerciseRef.current.at) return; // an older pick arriving late
      if (e === exerciseRef.current.exercise) {
        exerciseRef.current.at = at;
        return;
      }
      exerciseRef.current = { exercise: e, at };
      setExerciseState(e);
      setFlags({});
      setTally({});
      poses.clear();
    },
    [poses],
  );

  const setExercise = useCallback(
    (e: SupervisedExercise | null) => {
      if (!isTrainer) return;
      const at = Date.now();
      applyExercise(e, at);
      publish({ t: "ex", exercise: e, at }, { reliable: true });
    },
    [isTrainer, applyExercise, publish],
  );

  const resolve = useCallback(
    (identity: string) => {
      setFlags((f) => {
        const next = { ...f };
        delete next[identity];
        return next;
      });
      publish({ t: "done", identity }, { reliable: true });
    },
    [publish],
  );

  // Incoming messages.
  useEffect(() => {
    const onData = (payload: Uint8Array, from?: RemoteParticipant, _kind?: unknown, topic?: string) => {
      if (topic !== SUPERVISE_TOPIC || !from) return;
      const m = decodeMessage(payload);
      if (!m) return;
      const fromTrainer = participantRole(from) === "trainer";
      if (m.t === "ex") {
        if (fromTrainer) applyExercise(m.exercise, m.at);
        return;
      }
      if (m.t === "done") {
        if (fromTrainer)
          setFlags((f) => {
            if (!f[m.identity]) return f;
            const next = { ...f };
            delete next[m.identity];
            return next;
          });
        return;
      }
      if (!isTrainer || fromTrainer || m.ex !== exerciseRef.current.exercise) return;
      const id = from.identity;
      if (m.t === "pose") {
        poses.set(id, { pts: unpackPoints(m.pts), aspect: m.aspect, faults: m.faults, stance: m.stance, inView: m.inView, at: performance.now() });
      } else if (m.t === "clean") {
        setTally((t) => ({ ...t, [id]: { clean: (t[id]?.clean ?? 0) + 1, wrong: t[id]?.wrong ?? 0 } }));
      } else if (m.t === "fault") {
        setTally((t) => ({ ...t, [id]: { clean: t[id]?.clean ?? 0, wrong: (t[id]?.wrong ?? 0) + 1 } }));
        setFlags((f) => {
          const prev = f[id];
          if (!prev) chime();
          return { ...f, [id]: { faults: m.faults, side: m.side, count: (prev?.count ?? 0) + 1, since: prev?.since ?? Date.now() } };
        });
      }
    };
    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, isTrainer, applyExercise, poses]);

  // Trainer: tell newcomers the exercise, and repeat it now and then in case a message was missed.
  useEffect(() => {
    if (!isTrainer) return;
    const send = (to?: string[]) => {
      const { exercise: e, at } = exerciseRef.current;
      if (at) publish({ t: "ex", exercise: e, at }, { reliable: true, to });
    };
    const onJoin = (p: RemoteParticipant) => setTimeout(() => send([p.identity]), 500);
    room.on(RoomEvent.ParticipantConnected, onJoin);
    const timer = setInterval(() => send(), 5000);
    return () => {
      room.off(RoomEvent.ParticipantConnected, onJoin);
      clearInterval(timer);
    };
  }, [room, isTrainer, publish]);

  // A patient who leaves takes their flag with them.
  useEffect(() => {
    const onLeave = (p: RemoteParticipant) => {
      poses.delete(p.identity);
      setFlags((f) => {
        if (!f[p.identity]) return f;
        const next = { ...f };
        delete next[p.identity];
        return next;
      });
    };
    room.on(RoomEvent.ParticipantDisconnected, onLeave);
    return () => {
      room.off(RoomEvent.ParticipantDisconnected, onLeave);
    };
  }, [room, poses]);

  const value = useMemo<Supervision>(
    () => ({ role, exercise, setExercise, flags, tally, resolve, poses, tracker }),
    [role, exercise, setExercise, flags, tally, resolve, poses, tracker],
  );

  return (
    <Ctx.Provider value={value}>
      {!isTrainer && exercise && <PatientTracker exercise={exercise} poses={poses} publish={publish} onStatus={setTracker} />}
      {children}
    </Ctx.Provider>
  );
}

declare global {
  interface Window {
    /** Development only: feed landmarks through the patient's real pipeline (tests without a camera). */
    __meeting?: { feed: (pose: Pt[], world: Pt[], tSec: number, aspect?: number) => void };
  }
}

/** The patient's side: tracks the camera already sent to the meeting and reports to the trainers. */
function PatientTracker({
  exercise,
  poses,
  publish,
  onStatus,
}: {
  exercise: SupervisedExercise;
  poses: Map<string, LivePose>;
  publish: (m: SuperviseMessage, opts: { reliable: boolean; to?: string[] }) => void;
  onStatus: (s: TrackerStatus) => void;
}) {
  const room = useRoomContext();
  const { localParticipant, cameraTrack, isCameraEnabled } = useLocalParticipant();
  const mediaTrack = cameraTrack?.source === Track.Source.Camera && isCameraEnabled ? cameraTrack.videoTrack?.mediaStreamTrack : undefined;
  const supervisor = useRef(new ExerciseSupervisor(exercise));
  const lastSent = useRef(0);

  useEffect(() => {
    supervisor.current.reset(exercise);
  }, [exercise]);

  // One frame through the pipeline: score it, keep it for our own tile, send it to the trainers.
  const handleFrame = useCallback(
    (pose: Pt[] | undefined, world: Pt[] | undefined, tSec: number, aspect: number) => {
      const me = localParticipant.identity;
      const sup = supervisor.current;
      if (!pose?.length || !world?.length) {
        sup.lost();
        poses.delete(me);
        return;
      }
      const f = sup.update(pose, world, tSec, aspect);
      const now = performance.now();
      poses.set(me, { pts: f.img, aspect, faults: f.faults, stance: f.stance, inView: f.inView, at: now });
      const trainers = [...room.remoteParticipants.values()].filter((p) => participantRole(p) === "trainer").map((p) => p.identity);
      if (!trainers.length) return;
      if (now - lastSent.current >= 80) {
        lastSent.current = now;
        publish({ t: "pose", ex: sup.exercise, aspect, pts: packPoints(f.img), faults: f.faults, stance: f.stance, inView: f.inView }, { reliable: false, to: trainers });
      }
      if (f.done) {
        const m: SuperviseMessage = f.done.faults.length
          ? { t: "fault", ex: sup.exercise, faults: f.done.faults, side: f.done.side, at: Date.now() }
          : { t: "clean", ex: sup.exercise, side: f.done.side };
        publish(m, { reliable: true, to: trainers });
      }
    },
    [room, localParticipant, poses, publish],
  );

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    window.__meeting = { feed: (pose, world, t, aspect = 4 / 3) => handleFrame(pose, world, t, aspect) };
    return () => {
      delete window.__meeting;
    };
  }, [handleFrame]);

  // MediaPipe on our own camera track: no second getUserMedia.
  useEffect(() => {
    if (!mediaTrack) {
      onStatus("off");
      return;
    }
    let cancelled = false;
    let raf = 0;
    let lm: Awaited<ReturnType<typeof createPoseLandmarker>> | null = null;
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.srcObject = new MediaStream([mediaTrack]);
    onStatus("loading");

    (async () => {
      try {
        await video.play().catch(() => undefined);
        lm = await createPoseLandmarker();
        if (cancelled) return lm.landmarker.close();
        onStatus("tracking");
        let lastTs = 0;
        let lastDetect = 0;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          if (!lm || video.readyState < 2 || !video.videoWidth) return;
          const now = performance.now();
          if (now - lastDetect < 45) return; // about 20 per second is plenty and leaves room for the call
          lastDetect = now;
          const ts = Math.max(now, lastTs + 1);
          lastTs = ts;
          const r = lm.landmarker.detectForVideo(video, ts);
          handleFrame(r.landmarks[0], r.worldLandmarks[0], ts / 1000, video.videoWidth / video.videoHeight);
        };
        loop();
      } catch (e) {
        console.warn("[supervise] tracker", e);
        if (!cancelled) onStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      lm?.landmarker.close();
      video.srcObject = null;
      poses.delete(localParticipant.identity);
    };
  }, [mediaTrack, handleFrame, onStatus, poses, localParticipant]);

  return null;
}
