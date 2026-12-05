"use client";

import {
  isTrackReference,
  RoomAudioRenderer,
  StartAudio,
  useConnectionState,
  useIsMuted,
  useIsSpeaking,
  useParticipants,
  useRoomContext,
  useTracks,
  useTrackToggle,
  VideoTrack,
  type TrackReferenceOrPlaceholder,
} from "@livekit/components-react";
import { ConnectionState, Track, type Participant } from "livekit-client";
import { Check, Flag as FlagIcon, Loader2, Mic, MicOff, PhoneOff, Users, Video, VideoOff, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { T, SH } from "@/app/terapeut/_overview/today/tokens";
import type { MeetingJoin } from "@/lib/meeting/meeting-api";
import { MEETING_ROLE_LABEL, participantRole } from "@/lib/meeting/roles";
import { EXERCISE_CAMERA, EXERCISE_LABEL, FAULT_RO, SIDE_RO, type SupervisedExercise } from "@/lib/meeting/supervise";
import { drawSkeleton, highlightFor } from "@/lib/skeleton-draw";
import { cn } from "@/lib/utils";
import { SupervisionProvider, useSupervision, type Flag } from "./supervision";

/** Red of a flagged patient: the same red as a wrong joint on the skeleton. */
const RED = "#FF5A4F";
const RED_DEEP = "#e5372c";

/** Trainer first, then everyone else by name. */
const byRoleThenName = (a: Participant, b: Participant) =>
  Number(participantRole(b) === "trainer") - Number(participantRole(a) === "trainer") || (a.name || a.identity).localeCompare(b.name || b.identity);

/** Columns for n tiles: 1, 2, 2x2, 3x2, 3x3, then 4 wide. */
const columns = (n: number) => (n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4);

const flagText = (f: Flag) => `${f.faults.map((x) => FAULT_RO[x]).join(", ")}`;
const HAND_RO = { left: "stângă", right: "dreaptă" } as const;
const sideText = (f: Flag, ex: SupervisedExercise | null) => (ex === "taps" ? `mâna ${HAND_RO[f.side]}` : `piciorul ${SIDE_RO[f.side]}`);
const timesText = (n: number) => (n === 1 ? "o dată" : `de ${n} ori`);

/** The inside of a connected room: video grid, participant list, controls, and exercise supervision. */
export function Conference(props: {
  join: MeetingJoin;
  deviceError: string | null;
  onDismissDeviceError: () => void;
  onDeviceError: (message: string) => void;
}) {
  return (
    <SupervisionProvider role={props.join.role}>
      <ConferenceInner {...props} />
    </SupervisionProvider>
  );
}

function ConferenceInner({
  join,
  deviceError,
  onDismissDeviceError,
  onDeviceError,
}: {
  join: MeetingJoin;
  deviceError: string | null;
  onDismissDeviceError: () => void;
  onDeviceError: (message: string) => void;
}) {
  const state = useConnectionState();
  const [listOpen, setListOpen] = useState(true);
  const { role, flags } = useSupervision();
  // One tile per participant: their camera, or a placeholder when it is off.
  const tracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }], { onlySubscribed: false });
  // Trainers see flagged patients first.
  const tiles = [...tracks].sort(
    (a, b) => Number(!!flags[b.participant.identity]) - Number(!!flags[a.participant.identity]) || byRoleThenName(a.participant, b.participant),
  );
  const cols = columns(tiles.length);
  const flagged = Object.keys(flags).length;

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-4 border-b px-5" style={{ background: T.bar, borderColor: T.hair }}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl" style={{ background: T.yellow, boxShadow: SH.control }}>
            <Video className="size-[18px]" aria-hidden />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-[15px] font-semibold">Ședință live</div>
            <div className="flex items-center gap-2 text-[12.5px]" style={{ color: T.mute }}>
              <span className="font-mono">{join.room}</span>
              <ConnectionBadge state={state} />
            </div>
          </div>
        </div>

        <div className="mx-auto flex min-w-0 items-center">{role === "trainer" ? <ExercisePicker /> : <PatientExercise />}</div>

        {role === "trainer" && flagged > 0 && (
          <span role="status" className="flex h-9 items-center gap-2 rounded-full px-3.5 text-[13.5px] font-semibold text-white" style={{ background: RED }}>
            <FlagIcon className="size-4" aria-hidden />
            {flagged === 1 ? "1 pacient de corectat" : `${flagged} pacienți de corectat`}
          </span>
        )}
        <button
          type="button"
          onClick={() => setListOpen((o) => !o)}
          aria-pressed={listOpen}
          aria-label={listOpen ? "Ascunde lista participanților" : "Arată lista participanților"}
          className="flex h-9 items-center gap-2 rounded-full px-3.5 text-[13.5px] font-semibold"
          style={{ background: listOpen ? T.navOn : T.well }}
        >
          <Users className="size-4" aria-hidden />
          {tiles.length}
        </button>
      </header>

      {deviceError && (
        <div role="alert" className="mx-5 mt-3 flex items-start gap-3 rounded-2xl bg-white px-4 py-3 text-[13.5px]" style={{ boxShadow: SH.card }}>
          <span className="flex-1">{deviceError}</span>
          <button type="button" onClick={onDismissDeviceError} aria-label="Închide mesajul" style={{ color: T.mute }} className="hover:opacity-70">
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 gap-4 p-4">
        <section aria-label="Participanți video" className="grid min-h-0 flex-1 auto-rows-fr gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {state === ConnectionState.Connecting && tiles.length === 0 ? (
            <div className="grid place-items-center" style={{ color: T.mute }}>
              <Loader2 className="size-6 animate-spin" aria-label="Se conectează" />
            </div>
          ) : (
            tiles.map((t) => <Tile key={`${t.participant.identity}:${t.source}`} trackRef={t} />)
          )}
        </section>
        {listOpen && <ParticipantList onClose={() => setListOpen(false)} />}
      </div>

      <Controls onDeviceError={onDeviceError} />
      <RoomAudioRenderer />
      <StartAudio
        label="Apasă ca să auzi participanții"
        className="fixed bottom-24 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-[13px] font-semibold"
        style={{ background: T.yellow, boxShadow: SH.cta, color: T.ink }}
      />
    </>
  );
}

function ConnectionBadge({ state }: { state: ConnectionState }) {
  const label =
    state === ConnectionState.Connected
      ? "conectat"
      : state === ConnectionState.Reconnecting || state === ConnectionState.SignalReconnecting
        ? "se reconectează…"
        : state === ConnectionState.Connecting
          ? "se conectează…"
          : "deconectat";
  return (
    <span className="flex items-center gap-1.5">
      <span className="size-1.5 rounded-full" style={{ background: state === ConnectionState.Connected ? "#3fb950" : "#c9a400" }} aria-hidden />
      {label}
    </span>
  );
}

/** Trainer: which exercise the room is doing. Patients' tracking follows it. */
function ExercisePicker() {
  const { exercise, setExercise } = useSupervision();
  const items: { value: SupervisedExercise | null; label: string }[] = [
    { value: null, label: "Fără supraveghere" },
    { value: "squat", label: EXERCISE_LABEL.squat },
    { value: "taps", label: EXERCISE_LABEL.taps },
  ];
  const i = Math.max(0, items.findIndex((x) => x.value === exercise));
  const pad = 4;
  return (
    <div role="radiogroup" aria-label="Exercițiul supravegheat" className="relative flex h-10 w-[640px] max-w-full" style={{ padding: pad, background: "#ebebec", borderRadius: 20 }}>
      <span
        aria-hidden
        className="pointer-events-none absolute"
        style={{
          top: pad,
          bottom: pad,
          left: pad,
          width: `calc((100% - ${2 * pad}px) / ${items.length})`,
          borderRadius: 24,
          transform: `translateX(${i * 100}%)`,
          transition: "transform 250ms cubic-bezier(0.32, 0.72, 0, 1)",
          background: exercise ? T.yellow : "#fff",
          boxShadow: exercise ? SH.cta : "0 2px 4px 0 rgba(0,0,0,0.04), 0 1px 2px 0 rgba(0,0,0,0.06), 0 0 1px 0 rgba(0,0,0,0.06)",
        }}
      />
      {items.map((x, k) => (
        <button
          key={x.label}
          type="button"
          role="radio"
          aria-checked={k === i}
          onClick={() => setExercise(x.value)}
          className="relative z-[1] flex flex-1 items-center justify-center truncate px-2 text-[13.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-black/40"
          style={{ borderRadius: 24, color: k === i ? T.ink : T.mute }}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}

/** Patient: the exercise the trainer picked and where to put the camera. No corrections here: the trainer gives them. */
function PatientExercise() {
  const { exercise, tracker } = useSupervision();
  if (!exercise) return <span className="text-[13.5px]" style={{ color: T.mute }}>Kinetoterapeutul alege exercițiul.</span>;
  const status = tracker === "loading" ? "Pornește urmărirea…" : tracker === "error" ? "Urmărirea nu a pornit pe acest dispozitiv." : tracker === "off" ? "Pornește camera ca să fii urmărit." : null;
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-full py-1.5 pr-4 pl-1.5" style={{ background: T.yellowWash, boxShadow: `inset 0 0 0 1px ${T.yellowEdge}` }}>
      <span className="rounded-full px-3 py-1 text-[13.5px] font-semibold" style={{ background: T.yellow }}>
        {EXERCISE_LABEL[exercise]}
      </span>
      <span className="truncate text-[13px]" style={{ color: T.mute }}>
        {status ?? EXERCISE_CAMERA[exercise]}
      </span>
    </div>
  );
}

function Tile({ trackRef }: { trackRef: TrackReferenceOrPlaceholder }) {
  const p = trackRef.participant;
  const role = participantRole(p);
  const speaking = useIsSpeaking(p);
  const cameraOff = useIsMuted(trackRef) || !isTrackReference(trackRef);
  const micOff = !p.isMicrophoneEnabled;
  const name = p.name || p.identity;
  const sv = useSupervision();
  const flag = sv.role === "trainer" ? sv.flags[p.identity] : undefined;
  const tally = sv.role === "trainer" ? sv.tally[p.identity] : undefined;
  // Trainers see every patient's skeleton; a patient sees only their own.
  const showSkeleton = !!sv.exercise && role === "patient" && (sv.role === "trainer" || p.isLocal) && !cameraOff;

  return (
    <div
      data-flagged={flag ? "true" : undefined}
      className="relative min-h-0 overflow-hidden rounded-2xl transition-shadow"
      style={{
        background: T.dark,
        boxShadow: flag ? `0 0 0 3px ${RED}, ${SH.card}` : speaking ? `0 0 0 3px ${T.yellow}, ${SH.card}` : SH.card,
      }}
    >
      {!cameraOff && isTrackReference(trackRef) ? (
        <VideoTrack trackRef={trackRef} className={cn("size-full object-cover", p.isLocal && "-scale-x-100")} />
      ) : (
        <div className="grid size-full place-items-center">
          <span className="grid size-20 place-items-center rounded-full bg-white/10 text-[30px] font-bold text-white">{name.slice(0, 1).toUpperCase()}</span>
        </div>
      )}
      {showSkeleton && <SkeletonOverlay identity={p.identity} mirrored={p.isLocal} />}

      {flag && (
        <div className="absolute inset-x-2 top-2 flex items-start gap-2">
          <div role="alert" className="min-w-0 flex-1 rounded-xl px-3 py-2 text-white" style={{ background: RED, boxShadow: SH.dark }}>
            <div className="flex items-center gap-1.5 text-[13.5px] font-semibold">
              <FlagIcon className="size-3.5 shrink-0" aria-hidden />
              <span className="truncate">{flagText(flag)}</span>
            </div>
            <div className="text-[12.5px] text-white/90">
              {sideText(flag, sv.exercise)}, {timesText(flag.count)}
            </div>
          </div>
        </div>
      )}

      <div className="absolute inset-x-2 bottom-2 flex items-end gap-2">
        <span
          className="flex min-w-0 items-center gap-1.5 rounded-full py-1 pr-3 pl-2 text-[13px] font-semibold"
          style={flag ? { background: RED, color: "#fff" } : { background: "rgba(255,255,255,0.94)", color: T.ink }}
        >
          {flag ? (
            <FlagIcon className="size-3.5 shrink-0" aria-label="Semnalat" />
          ) : micOff ? (
            <MicOff className="size-3.5 shrink-0" aria-label="Microfon oprit" />
          ) : (
            <Mic className="size-3.5 shrink-0" style={{ color: T.mute }} aria-hidden />
          )}
          <span className="truncate">
            {name}
            {p.isLocal && <span className="font-normal opacity-70"> (tu)</span>}
          </span>
        </span>
        {role === "trainer" && (
          <span className="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold" style={{ background: T.yellow, color: T.ink }}>
            {MEETING_ROLE_LABEL.trainer}
          </span>
        )}
        {tally && (tally.clean > 0 || tally.wrong > 0) && (
          <span className="shrink-0 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur">
            {tally.clean} {tally.clean === 1 ? "corectă" : "corecte"}, {tally.wrong} {tally.wrong === 1 ? "greșită" : "greșite"}
          </span>
        )}
        {flag && <DoneButton identity={p.identity} name={name} className="ml-auto" />}
      </div>
    </div>
  );
}

/** The trainer's red button: pressed once the patient has been corrected, it lowers the flag. */
function DoneButton({ identity, name, small, className }: { identity: string; name: string; small?: boolean; className?: string }) {
  const { resolve } = useSupervision();
  return (
    <button
      type="button"
      onClick={() => resolve(identity)}
      aria-label={`Am terminat de corectat pe ${name}`}
      title="Am terminat de corectat"
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full font-semibold text-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white",
        small ? "h-8 px-3 text-[12.5px]" : "h-9 px-4 text-[13.5px]",
        className,
      )}
      style={{ background: RED_DEEP, boxShadow: SH.dark }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#c42a20")}
      onMouseLeave={(e) => (e.currentTarget.style.background = RED_DEEP)}
    >
      <Check className="size-4" aria-hidden />
      Corectat
    </button>
  );
}

/** The patient's skeleton over their video, the wrong joints in red, as on /demo. */
function SkeletonOverlay({ identity, mirrored }: { identity: string; mirrored: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { poses } = useSupervision();
  const [notInView, setNotInView] = useState(false);

  useEffect(() => {
    let raf = 0;
    let lastAt = -1;
    let shownNotInView = false;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const canvas = ref.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const pose = poses.get(identity);
      const fresh = pose && performance.now() - pose.at < 700;
      if (!fresh) {
        if (lastAt !== -2) ctx.clearRect(0, 0, canvas.width, canvas.height);
        lastAt = -2;
        return;
      }
      if (pose.at === lastAt) return;
      lastAt = pose.at;
      // The canvas has the camera's shape and is cropped like the video (object-cover), so points line up.
      const h = 720;
      const w = Math.round(h * pose.aspect);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      drawSkeleton(ctx, w, h, pose.pts, [], highlightFor(pose.faults, pose.stance));
      if (pose.inView === shownNotInView) {
        shownNotInView = !pose.inView;
        setNotInView(!pose.inView);
      }
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [identity, poses]);

  return (
    <>
      <canvas ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full object-cover", mirrored && "-scale-x-100")} />
      {notInView && (
        <span className="absolute top-2 right-2 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-medium text-white backdrop-blur">Nu se vede tot corpul</span>
      )}
    </>
  );
}

function ParticipantList({ onClose }: { onClose: () => void }) {
  const { role, flags, exercise } = useSupervision();
  const participants = [...useParticipants()].sort((a, b) => Number(!!flags[b.identity]) - Number(!!flags[a.identity]) || byRoleThenName(a, b));
  return (
    <aside aria-label="Lista participanților" className="hidden w-80 shrink-0 flex-col rounded-2xl bg-white p-3 md:flex" style={{ boxShadow: SH.card }}>
      <div className="flex items-center px-1 pb-2">
        <h2 className="text-[15px] font-semibold">În ședință ({participants.length})</h2>
        <button type="button" onClick={onClose} aria-label="Ascunde lista" className="ml-auto hover:opacity-70" style={{ color: T.mute }}>
          <X className="size-4" />
        </button>
      </div>
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto [scrollbar-width:none]">
        {participants.map((p) => {
          const flag = role === "trainer" ? flags[p.identity] : undefined;
          const name = p.name || p.identity;
          return (
            <li
              key={p.identity}
              data-flagged={flag ? "true" : undefined}
              className="flex items-center gap-2.5 rounded-xl px-2 py-2"
              style={flag ? { background: "#fff1f0", boxShadow: `inset 0 0 0 1px ${RED}` } : undefined}
            >
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold"
                style={flag ? { background: RED, color: "#fff" } : participantRole(p) === "trainer" ? { background: T.yellow } : { background: T.well }}
              >
                {flag ? <FlagIcon className="size-3.5" aria-label="Semnalat" /> : name.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13.5px] font-semibold" style={{ color: flag ? RED_DEEP : T.ink }}>
                  {name}
                  {p.isLocal && <span className="font-normal" style={{ color: T.mute }}> (tu)</span>}
                </div>
                <div className="truncate text-[12px]" style={{ color: flag ? RED_DEEP : T.mute }}>
                  {flag ? `${flagText(flag)}, ${sideText(flag, exercise)}` : MEETING_ROLE_LABEL[participantRole(p)]}
                </div>
              </div>
              {flag ? (
                <DoneButton identity={p.identity} name={name} small />
              ) : (
                <>
                  {!p.isMicrophoneEnabled && <MicOff className="size-3.5" style={{ color: T.mute }} aria-label="Microfon oprit" />}
                  {!p.isCameraEnabled && <VideoOff className="size-3.5" style={{ color: T.mute }} aria-label="Cameră oprită" />}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function Controls({ onDeviceError }: { onDeviceError: (message: string) => void }) {
  const room = useRoomContext();
  const onError = (what: string) => (e: Error) => {
    console.warn("[meeting] device", e);
    onDeviceError(e.name === "NotAllowedError" ? `Browserul nu are voie să folosească ${what}. Dă permisiunea din bara de adresă și încearcă din nou.` : `Nu am putut porni ${what}: ${e.message}`);
  };
  const mic = useTrackToggle({ source: Track.Source.Microphone, onDeviceError: onError("microfonul") });
  const cam = useTrackToggle({ source: Track.Source.Camera, onDeviceError: onError("camera") });

  return (
    <footer className="flex h-20 shrink-0 items-center justify-center gap-3">
      <RoundButton onClick={() => void mic.toggle()} disabled={mic.pending} off={!mic.enabled} label={mic.enabled ? "Oprește microfonul" : "Pornește microfonul"}>
        {mic.enabled ? <Mic className="size-5" /> : <MicOff className="size-5" />}
      </RoundButton>
      <RoundButton onClick={() => void cam.toggle()} disabled={cam.pending} off={!cam.enabled} label={cam.enabled ? "Oprește camera" : "Pornește camera"}>
        {cam.enabled ? <Video className="size-5" /> : <VideoOff className="size-5" />}
      </RoundButton>
      <button
        type="button"
        onClick={() => void room.disconnect()}
        aria-label="Ieși din ședință"
        title="Ieși din ședință"
        className="flex h-12 items-center gap-2 rounded-full px-6 text-[14px] font-semibold text-white hover:opacity-90"
        style={{ background: T.dark, boxShadow: SH.dark }}
      >
        <PhoneOff className="size-5" aria-hidden />
        Ieși
      </button>
    </footer>
  );
}

function RoundButton({ off, label, children, ...rest }: { off: boolean; label: string; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={!off}
      className="grid size-12 place-items-center rounded-full transition-colors disabled:opacity-60"
      style={off ? { background: T.dark, color: "#fff", boxShadow: SH.dark } : { background: "#fff", color: T.ink, boxShadow: SH.control }}
      {...rest}
    >
      {children}
    </button>
  );
}
