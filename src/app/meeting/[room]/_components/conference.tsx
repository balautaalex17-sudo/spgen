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
import { Loader2, Mic, MicOff, PhoneOff, Users, Video, VideoOff, X } from "lucide-react";
import { useState } from "react";
import type { MeetingJoin } from "@/lib/meeting/meeting-api";
import { MEETING_ROLE_LABEL, participantRole } from "@/lib/meeting/roles";
import { cn } from "@/lib/utils";

/** Trainer first, then everyone else by name. */
const byRoleThenName = (a: Participant, b: Participant) =>
  Number(participantRole(b) === "trainer") - Number(participantRole(a) === "trainer") || (a.name || a.identity).localeCompare(b.name || b.identity);

/** Columns for n tiles: 1, 2, 2x2, 3x2, 3x3, then 4 wide. */
const columns = (n: number) => (n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4);

/** The inside of a connected room: video grid, participant list, controls. Same screen for trainers and patients. */
export function Conference({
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
  // One tile per participant: their camera, or a placeholder when it is off.
  const tracks = useTracks([{ source: Track.Source.Camera, withPlaceholder: true }], { onlySubscribed: false });
  const tiles = [...tracks].sort((a, b) => byRoleThenName(a.participant, b.participant));
  const cols = columns(tiles.length);

  return (
    <>
      <header className="flex h-14 shrink-0 items-center gap-3 px-4">
        <span className="font-mono text-[13px] text-white/70">{join.room}</span>
        <ConnectionBadge state={state} />
        <button
          type="button"
          onClick={() => setListOpen((o) => !o)}
          aria-pressed={listOpen}
          className="ml-auto flex h-9 items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-white/80 hover:bg-white/10"
        >
          <Users className="size-4" aria-hidden />
          {tiles.length}
        </button>
      </header>

      {deviceError && (
        <div role="alert" className="mx-4 mb-2 flex items-start gap-3 rounded-2xl bg-brand/20 px-4 py-3 text-[13.5px] text-[#ffd3c6]">
          <span className="flex-1">{deviceError}</span>
          <button type="button" onClick={onDismissDeviceError} aria-label="Închide mesajul" className="text-white/70 hover:text-white">
            <X className="size-4" />
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1 gap-3 px-3 pb-3">
        <section aria-label="Participanți video" className="grid min-h-0 flex-1 auto-rows-fr gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {state === ConnectionState.Connecting && tiles.length === 0 ? (
            <div className="grid place-items-center text-white/60">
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
        className="fixed bottom-24 left-1/2 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-[13px] font-semibold text-ink shadow-lg"
      />
    </>
  );
}

function ConnectionBadge({ state }: { state: ConnectionState }) {
  if (state === ConnectionState.Connected) return <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11.5px] font-semibold text-emerald-300">Conectat</span>;
  const label = state === ConnectionState.Reconnecting || state === ConnectionState.SignalReconnecting ? "Se reconectează…" : state === ConnectionState.Connecting ? "Se conectează…" : "Deconectat";
  return <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11.5px] font-semibold text-amber-300">{label}</span>;
}

function Tile({ trackRef }: { trackRef: TrackReferenceOrPlaceholder }) {
  const p = trackRef.participant;
  const role = participantRole(p);
  const speaking = useIsSpeaking(p);
  const cameraOff = useIsMuted(trackRef) || !isTrackReference(trackRef);
  const micOff = !p.isMicrophoneEnabled;
  const name = p.name || p.identity;

  return (
    <div className={cn("relative min-h-0 overflow-hidden rounded-2xl bg-[#26231f] ring-2 transition-shadow", speaking ? "ring-brand" : "ring-transparent")}>
      {!cameraOff && isTrackReference(trackRef) ? (
        <VideoTrack trackRef={trackRef} className={cn("size-full object-cover", p.isLocal && "-scale-x-100")} />
      ) : (
        <div className="grid size-full place-items-center">
          <span className="grid size-20 place-items-center rounded-full bg-white/10 text-[30px] font-bold">{name.slice(0, 1).toUpperCase()}</span>
        </div>
      )}
      <div className="absolute inset-x-2 bottom-2 flex items-center gap-2">
        <span className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/55 py-1 pr-3 pl-2 text-[13px] font-semibold backdrop-blur">
          {micOff ? <MicOff className="size-3.5 shrink-0 text-[#ff8c6e]" aria-label="Microfon oprit" /> : <Mic className="size-3.5 shrink-0 text-white/70" aria-hidden />}
          <span className="truncate">
            {name}
            {p.isLocal && <span className="font-normal text-white/60"> (tu)</span>}
          </span>
        </span>
        <RoleLabel role={role} />
      </div>
    </div>
  );
}

function RoleLabel({ role }: { role: "trainer" | "patient" }) {
  return (
    <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold", role === "trainer" ? "bg-brand text-white" : "bg-black/55 text-white/75 backdrop-blur")}>
      {MEETING_ROLE_LABEL[role]}
    </span>
  );
}

function ParticipantList({ onClose }: { onClose: () => void }) {
  const participants = [...useParticipants()].sort(byRoleThenName);
  return (
    <aside aria-label="Lista participanților" className="hidden w-72 shrink-0 flex-col rounded-2xl bg-white/[0.06] p-3 md:flex">
      <div className="flex items-center px-1 pb-2">
        <h2 className="text-[14px] font-bold">În ședință ({participants.length})</h2>
        <button type="button" onClick={onClose} aria-label="Ascunde lista" className="ml-auto text-white/60 hover:text-white">
          <X className="size-4" />
        </button>
      </div>
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
        {participants.map((p) => (
          <li key={p.identity} className="flex items-center gap-2.5 rounded-xl px-2 py-2 hover:bg-white/[0.05]">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-[13px] font-bold">{(p.name || p.identity).slice(0, 1).toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[13.5px] font-semibold">
                {p.name || p.identity}
                {p.isLocal && <span className="font-normal text-white/50"> (tu)</span>}
              </div>
              <div className={cn("text-[11.5px]", participantRole(p) === "trainer" ? "text-[#ff9a7d]" : "text-white/55")}>{MEETING_ROLE_LABEL[participantRole(p)]}</div>
            </div>
            {!p.isMicrophoneEnabled && <MicOff className="size-3.5 text-white/45" aria-label="Microfon oprit" />}
            {!p.isCameraEnabled && <VideoOff className="size-3.5 text-white/45" aria-label="Cameră oprită" />}
          </li>
        ))}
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
        className="flex h-12 items-center gap-2 rounded-full bg-[#e5412a] px-6 text-[14px] font-semibold hover:bg-[#c9341f]"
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
      className={cn("grid size-12 place-items-center rounded-full transition-colors disabled:opacity-60", off ? "bg-[#e5412a] hover:bg-[#c9341f]" : "bg-white/12 hover:bg-white/20")}
      {...rest}
    >
      {children}
    </button>
  );
}
