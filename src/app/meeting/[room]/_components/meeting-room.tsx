"use client";

import { LiveKitRoom } from "@livekit/components-react";
import { DisconnectReason, MediaDeviceFailure } from "livekit-client";
import { Loader2, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { authApi, type Account } from "@/lib/auth-api";
import { requestMeetingToken, type MeetingJoin } from "@/lib/meeting/meeting-api";
import { DEMO } from "@/lib/demo";
import { MEETING_ROLE_LABEL } from "@/lib/meeting/roles";
import { T, SH } from "@/app/terapeut/_overview/today/tokens";
import { Conference } from "./conference";

type Phase =
  | { kind: "ready" }
  | { kind: "joining" }
  | { kind: "in"; join: MeetingJoin }
  | { kind: "left"; message: string }
  | { kind: "error"; message: string; signIn?: boolean };

const LEFT_MESSAGES: Partial<Record<DisconnectReason, string>> = {
  [DisconnectReason.DUPLICATE_IDENTITY]: "Ai intrat în ședință din altă filă sau alt dispozitiv, așa că aici ai fost scos.",
  [DisconnectReason.PARTICIPANT_REMOVED]: "Ai fost scos din ședință.",
  [DisconnectReason.ROOM_DELETED]: "Ședința s-a încheiat.",
  [DisconnectReason.JOIN_FAILURE]: "Nu am putut intra în ședință. Verifică internetul și încearcă din nou.",
};

/** Turns a camera/microphone failure into a sentence. Shown on top of the meeting; the call itself keeps going. */
function deviceMessage(failure: MediaDeviceFailure | undefined, kind: MediaDeviceKind | undefined) {
  const what = kind === "audioinput" ? "microfonul" : kind === "videoinput" ? "camera" : "camera sau microfonul";
  switch (failure) {
    case MediaDeviceFailure.PermissionDenied:
      return `Browserul nu are voie să folosească ${what}. Dă permisiunea din bara de adresă (iconița de lângă link), apoi pornește-l din nou.`;
    case MediaDeviceFailure.NotFound:
      return `Nu am găsit ${what} pe acest calculator.`;
    case MediaDeviceFailure.DeviceInUse:
      return `${what[0].toUpperCase()}${what.slice(1)} e folosit(ă) de altă aplicație. Închide-o și încearcă din nou.`;
    default:
      return `Nu am putut porni ${what}.`;
  }
}

/** Pre-join card, then the LiveKit room. The token comes from the server; identity, name and role are never chosen here. */
export function MeetingRoom({ room }: { room: string }) {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [phase, setPhase] = useState<Phase>({ kind: "ready" });
  const [deviceError, setDeviceError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    authApi.me().then((r) => live && setAccount(r.ok ? r.data.account : null));
    return () => {
      live = false;
    };
  }, []);

  // Coming from the patient app's camera check (/app#meet): ?join=1 joins at once, &mic=0 / &cam=0 keep what was turned off there.
  // Read when the room renders, which is after join() resolves.
  const start = useRef({ audio: true, video: true });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("join") !== "1") return;
    start.current = { audio: q.get("mic") !== "0", video: q.get("cam") !== "0" };
    join();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function join() {
    setPhase({ kind: "joining" });
    setDeviceError(null);
    const r = await requestMeetingToken(room);
    if (r.ok) return setPhase({ kind: "in", join: r.data });
    setPhase({ kind: "error", message: r.error.message, signIn: r.error.code === "unauthorized" });
  }

  if (phase.kind === "in") {
    return (
      <LiveKitRoom
        serverUrl={phase.join.serverUrl}
        token={phase.join.token}
        connect
        audio={start.current.audio}
        video={start.current.video}
        options={{ adaptiveStream: true, dynacast: true }}
        onDisconnected={(reason) => setPhase({ kind: "left", message: (reason !== undefined && LEFT_MESSAGES[reason]) || "Ai ieșit din ședință." })}
        onError={(e) => {
          // Camera/mic refusals on join arrive here, not in onMediaDeviceFailure: show them, the call goes on.
          const failure = MediaDeviceFailure.getFailure(e);
          if (!failure) return console.error("[meeting]", e);
          console.warn("[meeting] device", e);
          setDeviceError(deviceMessage(failure, undefined));
        }}
        onMediaDeviceFailure={(failure, kind) => setDeviceError(deviceMessage(failure, kind))}
        className="fixed inset-0 flex flex-col"
        style={{ background: T.page, color: T.ink }}
      >
        <Conference join={phase.join} deviceError={deviceError} onDismissDeviceError={() => setDeviceError(null)} onDeviceError={setDeviceError} />
      </LiveKitRoom>
    );
  }

  const signedOut = account === null || (phase.kind === "error" && phase.signIn);
  const loginHref = `/autentificare?next=${encodeURIComponent(`/meeting/${room}`)}`;

  return (
    <main className="fixed inset-0 grid place-items-center p-6" style={{ background: T.page, color: T.ink }}>
      <div className="w-full max-w-sm rounded-3xl bg-white p-7" style={{ boxShadow: SH.card }}>
        <div className="grid size-11 place-items-center rounded-2xl" style={{ background: T.yellow, boxShadow: SH.control }}>
          <Video className="size-5" aria-hidden />
        </div>
        <h1 className="mt-5 text-[22px] font-bold tracking-tight">Ședință live</h1>
        <p className="mt-1 font-mono text-[13px]" style={{ color: T.mute }}>{room}</p>

        {account === undefined ? (
          <div className="mt-6 h-11 animate-pulse rounded-xl" style={{ background: T.well }} aria-busy />
        ) : signedOut && DEMO ? (
          // Demo build (src/lib/demo.ts): no accounts, so no LiveKit token; say so instead of asking to sign in.
          <>
            <p className="mt-6 text-[14px] leading-relaxed" style={{ color: T.mute }}>Ședința live are nevoie de un cont, așa că nu e inclusă în demo.</p>
            <button type="button" onClick={() => history.back()} className="mt-5 flex h-11 w-full items-center justify-center rounded-xl text-[14px] font-semibold hover:brightness-[0.97]"
              style={{ background: T.yellow, boxShadow: SH.cta, color: T.ink }}>
              Înapoi
            </button>
          </>
        ) : signedOut ? (
          <>
            <p className="mt-6 text-[14px] leading-relaxed" style={{ color: T.mute }}>Intră în cont ca să participi. După autentificare te aducem înapoi aici.</p>
            <Link href={loginHref} className="mt-5 flex h-11 items-center justify-center rounded-xl text-[14px] font-semibold hover:brightness-[0.97]"
              style={{ background: T.yellow, boxShadow: SH.cta, color: T.ink }}>
              Intră în cont
            </Link>
          </>
        ) : (
          <>
            {account && (
              <div className="mt-6 flex items-center gap-3 rounded-2xl p-3" style={{ background: T.page }}>
                <span className="grid size-9 place-items-center rounded-full text-[14px] font-bold" style={{ background: T.well }}>{(account.fullName || account.email).slice(0, 1).toUpperCase()}</span>
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold">{account.fullName || account.email}</div>
                  <div className="text-[12px]" style={{ color: T.mute }}>{MEETING_ROLE_LABEL[account.role === "trainer" ? "trainer" : "patient"]}</div>
                </div>
              </div>
            )}
            {(phase.kind === "error" || phase.kind === "left") && (
              <p role={phase.kind === "error" ? "alert" : "status"} className={phase.kind === "error" ? "mt-4 rounded-xl bg-[#fff1f0] px-3 py-2.5 text-[13.5px] text-[#c42a20]" : "mt-4 text-[13.5px]"}
                style={phase.kind === "error" ? undefined : { color: T.mute }}>
                {phase.message}
              </p>
            )}
            <button
              type="button"
              onClick={join}
              disabled={phase.kind === "joining"}
              className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-semibold hover:brightness-[0.97] disabled:opacity-70"
              style={{ background: T.yellow, boxShadow: SH.cta, color: T.ink }}
            >
              {phase.kind === "joining" && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {phase.kind === "joining" ? "Se conectează…" : phase.kind === "left" ? "Intră din nou" : "Intră în ședință"}
            </button>
            <p className="mt-3 text-[12px] leading-relaxed" style={{ color: T.mute }}>Browserul îți va cere voie să folosească camera și microfonul.</p>
            {/* Back to the tab this account starts sessions from (a plain <a>: the tab lives in the hash). */}
            <a href={account?.role === "trainer" ? "/terapeut#calendar" : "/app#meet"} data-ref="meeting-back" className="mt-4 block text-center text-[13.5px] font-medium underline-offset-4 hover:underline" style={{ color: T.ink }}>
              Înapoi la aplicație
            </a>
          </>
        )}
      </div>
    </main>
  );
}
