"use client";

// The Help tab's centre column: a tall dark frame with the live front camera, a lime record button,
// a one-minute limit, and playback of the take. A video file from the phone can be picked instead.
// The camera runs only while this frame needs it: its tracks stop after a take and when the tab closes.
import { Pause, Play, RotateCcw, Upload, Video, VideoOff, X } from "lucide-react";
import { FileUpload, useFileUpload } from "@ark-ui/react/file-upload";
import { useEffect, useRef, useState } from "react";
import { AREA, C, box } from "../frame";

export const LIMIT_MS = 60_000;
/** Biggest picked file the demo keeps in the browser. */
const MAX_FILE_BYTES = 300 * 1024 * 1024;

export type Take = { blob: Blob; url: string; durationMs: number; source: "camera" | "file"; name?: string };
export type Viewing = { url: string; durationMs: number; label: string };

type CamProblem = "denied" | "none" | "busy" | "unsupported" | "other";

/** The dark frame fills the centre column above the file pill and the note (AREA.centre: x 352, y 88, w 342, to y 889). */
const FRAME = { x: AREA.centre.x, y: AREA.centre.y, w: AREA.centre.w, h: 660 };
const PILL_Y = FRAME.y + FRAME.h + 12;
const NOTE_Y = PILL_Y + 56 + 12;
const glass = "rgba(39,45,45,0.62)";

/** "0:07" */
export const clock = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

function problemOf(e: unknown): CamProblem {
  const name = e instanceof DOMException || e instanceof Error ? e.name : "";
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") return "none";
  if (name === "NotReadableError" || name === "TrackStartError" || name === "AbortError") return "busy";
  if (name === "Unsupported") return "unsupported";
  return "other";
}

const stopStream = (s: MediaStream | null) => s?.getTracks().forEach((t) => t.stop());

/** Front camera with sound, cropped tall to match the frame where the browser allows it; video only if there is no microphone. */
async function openCamera(): Promise<MediaStream> {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
    throw Object.assign(new Error("Unsupported"), { name: "Unsupported" });
  }
  const video: MediaTrackConstraints & { resizeMode?: string } = {
    facingMode: "user",
    width: { ideal: 720 },
    height: { ideal: 1280 },
    aspectRatio: { ideal: 9 / 16 },
    resizeMode: "crop-and-scale",
  };
  try {
    return await navigator.mediaDevices.getUserMedia({ video, audio: true });
  } catch (e) {
    // A camera without a microphone: film without sound rather than not at all.
    if (e instanceof DOMException && e.name === "NotFoundError") return navigator.mediaDevices.getUserMedia({ video, audio: false });
    throw e;
  }
}

function pickMime(withAudio: boolean): string {
  const list = withAudio
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]
    : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];
  return list.find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

/** A picked file's length from its metadata (0 if the browser cannot tell). */
function readDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    const done = (ms: number) => {
      v.removeAttribute("src");
      v.load();
      resolve(ms);
    };
    const timer = setTimeout(() => done(0), 8000);
    v.preload = "metadata";
    v.muted = true;
    v.onloadedmetadata = () => {
      if (Number.isFinite(v.duration)) {
        clearTimeout(timer);
        return done(Math.round(v.duration * 1000));
      }
      // WebM files from MediaRecorder carry no length: seeking far past the end makes the browser work it out.
      v.ondurationchange = () => {
        if (!Number.isFinite(v.duration)) return;
        clearTimeout(timer);
        done(Math.round(v.duration * 1000));
      };
      v.currentTime = 1e7;
    };
    v.onerror = () => {
      clearTimeout(timer);
      done(0);
    };
    v.src = url;
  });
}

const PROBLEM_TEXT: Record<CamProblem, { title: string; body: string }> = {
  denied: { title: "Nu ai dat voie la cameră", body: "Poți da voie din bara de adrese a browserului și apeși din nou. Sau alegi un video din telefon, mai jos." },
  none: { title: "Nu am găsit nicio cameră", body: "Poți alege un video din telefon, mai jos." },
  busy: { title: "Camera e folosită de altă aplicație", body: "Închide aplicația care o folosește și apasă din nou. Sau alegi un video din telefon, mai jos." },
  unsupported: { title: "Browserul acesta nu poate filma aici", body: "Poți alege un video din telefon, mai jos." },
  other: { title: "Camera nu a pornit", body: "Apasă din nou sau alege un video din telefon, mai jos." },
};

/** Round control at the bottom of the frame with a progress ring around it. */
function RingButton({ progress, ring, fill, label, onClick, children, dataRef }: { progress: number; ring: string; fill: string; label: string; onClick: () => void; children: React.ReactNode; dataRef: string }) {
  const r = 35;
  const len = 2 * Math.PI * r;
  return (
    <div className="absolute" style={{ left: FRAME.w / 2 - 39, bottom: 22, width: 78, height: 78 }}>
      <svg width={78} height={78} viewBox="0 0 78 78" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx={39} cy={39} r={r} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth={3} />
        <circle cx={39} cy={39} r={r} fill="none" stroke={ring} strokeWidth={3} strokeLinecap="round" strokeDasharray={`${Math.max(0, Math.min(1, progress)) * len} ${len}`} />
      </svg>
      <button type="button" data-ref={dataRef} aria-label={label} onClick={onClick} className="absolute grid place-items-center rounded-full" style={{ left: 8, top: 8, width: 62, height: 62, background: fill }}>
        {children}
      </button>
    </div>
  );
}

/** Playback of a take or of a saved video, filling the frame. */
function Player({ url, durationMs, label, action }: { url: string; durationMs: number; label: string; action: { label: string; onClick: () => void } }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const toggle = () => {
    const v = ref.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setPlaying(false));
    else v.pause();
  };
  return (
    <>
      <video
        ref={ref}
        data-ref="help-playback"
        src={url}
        playsInline
        preload="auto"
        onClick={toggle}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setPos(e.currentTarget.currentTime * 1000)}
        className="absolute inset-0 size-full rounded-[34px] object-cover"
      />
      <span className="absolute flex h-[38px] items-center rounded-full px-4 text-[14px] text-white tnum" style={{ left: 16, top: 16, background: glass }}>
        {label}
      </span>
      <button
        type="button"
        data-ref="help-again"
        onClick={action.onClick}
        className="absolute flex h-[38px] items-center gap-1.5 rounded-full px-4 text-[14px] text-white"
        style={{ right: 16, top: 16, background: glass }}
      >
        <RotateCcw className="size-3.5" strokeWidth={1.8} aria-hidden />
        {action.label}
      </button>
      <RingButton dataRef="help-play" progress={durationMs ? pos / durationMs : 0} ring="#ffffff" fill="#ffffff" label={playing ? "Pune pauză" : "Pornește videoul"} onClick={toggle}>
        {playing ? <Pause className="size-5" strokeWidth={1.6} fill={C.ink} /> : <Play className="ml-0.5 size-5" strokeWidth={1.6} fill={C.ink} />}
      </RingButton>
    </>
  );
}

export function HelpRecorder({
  take,
  onTake,
  viewing,
  onLeaveViewing,
  cam,
  onCamera,
}: {
  take: Take | null;
  onTake: (t: Take | null) => void;
  viewing: Viewing | null;
  onLeaveViewing: () => void;
  /** Whether the camera should run, and a counter that restarts it after an error. */
  cam: { on: boolean; attempt: number };
  onCamera: (on: boolean) => void;
}) {
  const wantCamera = cam.on && !take && !viewing;
  const [live, setLive] = useState<{ attempt: number; stream?: MediaStream; problem?: CamProblem } | null>(null);
  const current = live && live.attempt === cam.attempt && wantCamera ? live : null;
  const stream = current?.stream ?? null;
  const problem = current?.problem ?? null;

  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [fileError, setFileError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const startedAt = useRef(0);
  const disposed = useRef(false);

  // Start the camera when the frame needs it; stop its tracks when it no longer does (take, tab closed).
  useEffect(() => {
    if (!wantCamera) return;
    let cancelled = false;
    let got: MediaStream | null = null;
    openCamera().then(
      (s) => {
        if (cancelled) return stopStream(s);
        got = s;
        setLive({ attempt: cam.attempt, stream: s });
      },
      (e) => {
        if (!cancelled) setLive({ attempt: cam.attempt, problem: problemOf(e) });
      },
    );
    return () => {
      cancelled = true;
      const r = recRef.current;
      if (r && r.state !== "inactive") r.stop();
      stopStream(got);
      setLive(null);
    };
  }, [wantCamera, cam.attempt]);

  useEffect(() => {
    disposed.current = false;
    return () => {
      disposed.current = true;
    };
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !stream) return;
    v.srcObject = stream;
    v.play().catch(() => {});
    return () => {
      v.srcObject = null;
    };
  }, [stream]);

  // Timer and the one-minute limit.
  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => {
      const ms = performance.now() - startedAt.current;
      setElapsed(Math.min(ms, LIMIT_MS));
      if (ms >= LIMIT_MS) {
        const r = recRef.current;
        if (r && r.state !== "inactive") r.stop();
      }
    }, 100);
    return () => clearInterval(t);
  }, [recording]);

  const startRecording = () => {
    if (!stream) return;
    setFileError(null);
    const mime = pickMime(stream.getAudioTracks().length > 0);
    let rec: MediaRecorder;
    try {
      rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 2_500_000 } : { videoBitsPerSecond: 2_500_000 });
    } catch {
      setFileError("Browserul acesta nu poate filma aici. Alege un video din telefon.");
      return;
    }
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    rec.onstop = () => {
      const durationMs = Math.min(LIMIT_MS, Math.round(performance.now() - startedAt.current));
      recRef.current = null;
      setRecording(false);
      const blob = new Blob(chunks, { type: rec.mimeType || mime || "video/webm" });
      if (disposed.current || !blob.size) return;
      onTake({ blob, url: URL.createObjectURL(blob), durationMs, source: "camera" });
    };
    recRef.current = rec;
    startedAt.current = performance.now();
    setElapsed(0);
    setRecording(true);
    rec.start(1000);
  };

  const stopRecording = () => {
    const r = recRef.current;
    if (r && r.state !== "inactive") r.stop();
  };

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setFileError(null);
    if (!file.type.startsWith("video/")) return setFileError("Fișierul ales nu este un video.");
    if (file.size > MAX_FILE_BYTES) return setFileError("Videoul are peste 300 MB. Alege unul mai scurt.");
    const url = URL.createObjectURL(file);
    const durationMs = await readDuration(url);
    onLeaveViewing();
    onTake({ blob: file, url, durationMs, source: "file", name: file.name });
  };

  // Ark keeps its own list of picked files; it's cleared after each pick so the next one is accepted too.
  const upload = useFileUpload({
    accept: "video/*",
    maxFiles: 1,
    maxFileSize: MAX_FILE_BYTES,
    disabled: recording,
    onFileAccept: (d) => {
      void pickFile(d.files[0]);
      queueMicrotask(() => upload.clearFiles());
    },
    onFileReject: (d) => {
      const code = d.files[0]?.errors[0];
      setFileError(code === "FILE_TOO_LARGE" ? "Videoul are peste 300 MB. Alege unul mai scurt." : code === "FILE_INVALID_TYPE" ? "Fișierul ales nu este un video." : "Alege un singur video.");
      queueMicrotask(() => upload.clearRejectedFiles());
    },
  });

  const again = () => {
    onTake(null);
    onCamera(true);
  };

  let inner: React.ReactNode;
  if (viewing) {
    inner = <Player key={viewing.url} url={viewing.url} durationMs={viewing.durationMs} label={viewing.label} action={{ label: "Video nou", onClick: onLeaveViewing }} />;
  } else if (take) {
    inner = (
      <Player
        key={take.url}
        url={take.url}
        durationMs={take.durationMs}
        label={take.durationMs ? `Video de ${clock(take.durationMs)}` : "Video ales"}
        action={{ label: take.source === "camera" ? "Filmează din nou" : "Folosește camera", onClick: again }}
      />
    );
  } else if (stream) {
    inner = (
      <>
        <video ref={videoRef} data-ref="help-preview" muted playsInline autoPlay className="absolute inset-0 size-full -scale-x-100 rounded-[34px] object-cover" />
        <span data-ref="help-timer" className="absolute flex h-[38px] items-center gap-2 rounded-full px-4 text-[14px] text-white tnum" style={{ left: 16, top: 16, background: glass }}>
          {recording && <span className="size-2 rounded-full" style={{ background: C.lime }} aria-hidden />}
          {clock(elapsed)} / {clock(LIMIT_MS)}
        </span>
        {!recording && (
          <button type="button" data-ref="help-cam-off" aria-label="Oprește camera" onClick={() => onCamera(false)} className="absolute grid size-[38px] place-items-center rounded-full text-white" style={{ right: 16, top: 16, background: glass }}>
            <X className="size-4" strokeWidth={1.8} />
          </button>
        )}
        <RingButton dataRef="help-record" progress={recording ? elapsed / LIMIT_MS : 0} ring={C.lime} fill={C.lime} label={recording ? "Oprește filmarea" : "Începe filmarea"} onClick={recording ? stopRecording : startRecording}>
          {recording ? <span className="size-[20px] rounded-[5px]" style={{ background: C.ink }} /> : <span className="size-[22px] rounded-full" style={{ background: C.ink }} />}
        </RingButton>
      </>
    );
  } else {
    // Camera off, starting, or not available: a plain message in the frame.
    const p = problem ? PROBLEM_TEXT[problem] : null;
    const starting = wantCamera && !problem;
    inner = (
      <div className="absolute inset-x-0 flex flex-col items-center px-8 text-center text-white" style={{ top: 236 }}>
        {p ? <VideoOff className="size-7" strokeWidth={1.4} aria-hidden /> : <Video className="size-7" strokeWidth={1.4} aria-hidden />}
        <div data-ref="help-cam-title" className="mt-4 text-[21px] leading-[26px] font-medium">
          {p ? p.title : starting ? "Pornesc camera" : "Filmează-te"}
        </div>
        <p className="mt-2.5 text-[15px] leading-[22px]" style={{ color: "rgba(255,255,255,0.8)" }}>
          {p ? p.body : "Pune telefonul la doi metri, să se vadă tot corpul. Ai cel mult un minut."}
        </p>
        {!starting && (
          <button
            type="button"
            data-ref="help-cam-on"
            onClick={() => onCamera(true)}
            className="mt-7 flex h-[52px] items-center gap-2 rounded-full px-6 text-[15px] font-medium"
            style={p ? { background: "rgba(255,255,255,0.12)", color: "#fff" } : { background: C.lime, color: C.ink }}
          >
            <Video className="size-4" strokeWidth={1.6} aria-hidden />
            {p ? "Încearcă din nou" : "Pornește camera"}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <section data-ref="help-frame" aria-label="Video pentru kinetoterapeut" className="overflow-hidden rounded-[34px]" style={{ ...box(FRAME.x, FRAME.y, FRAME.w, FRAME.h), background: C.dark }}>
        {inner}
        {fileError && (
          <div role="alert" className="absolute rounded-[18px] px-4 py-2.5 text-[14px] leading-[20px] text-white" style={{ left: 16, right: 16, top: 66, background: glass }}>
            {fileError}
          </div>
        )}
      </section>

      {/* 225 (Ark UI File Upload): tap to pick a video, or drop one on the pill. */}
      <FileUpload.RootProvider value={upload} className="absolute" style={box(FRAME.x, PILL_Y, FRAME.w, 56)}>
        <FileUpload.Dropzone
          data-ref="help-file"
          aria-label="Alege un video din telefon sau trage-l aici"
          className="flex size-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium outline-offset-2 transition-colors focus-visible:outline-2 data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[dragging]:bg-[#f3ff47]"
          style={{ background: C.row }}
        >
          <Upload className="size-[17px]" strokeWidth={1.5} aria-hidden />
          Alege un video sau trage-l aici
        </FileUpload.Dropzone>
        <FileUpload.HiddenInput />
      </FileUpload.RootProvider>

      <p className="absolute text-[14px] leading-[20px]" style={{ left: FRAME.x + 6, top: NOTE_Y, width: FRAME.w - 12, color: C.mute }}>
        Exercițiile și orele live trimit doar scheletul, iar un video pleacă doar de aici, când alegi tu.
      </p>
    </>
  );
}
