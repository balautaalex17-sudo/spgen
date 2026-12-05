"use client";

// Meet on a phone: the month's live sessions (today/meet-list.tsx) as cards with the same seat language and
// actions ("Liber" books a seat up to the monthly limit, "Locul tău" opens the camera check), and the camera check
// (mock 1412) stacked: the live camera with the skeleton, the checks, then "Intră în ședință" into /meeting.
import { Camera, CameraOff, Check, ChevronLeft, Mic, MicOff, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isPast, seatsLeft, type GroupSession } from "@/lib/data/groups";
import { PLAN, THERAPIST } from "@/lib/data/sample";
import { bookSeat, takenIn, useGroupSeats } from "@/lib/group-seats";
import { createPoseLandmarker } from "@/lib/pose-model";
import { drawSkeleton, highlightFor } from "@/lib/skeleton-draw";
import type { Pt } from "@/lib/motion";
import type { buildOverview } from "../model";
import { GREEN, ROOM, SESSIONS, Seats, WD, ZONE, day, exerciseFor, when } from "../today/meet-list";
import { SH, T } from "../today/tokens";
import { MCard, MTitle, PRIMARY, PRIMARY_STYLE } from "./ui";

type Model = ReturnType<typeof buildOverview>;

export function MMeet({ m }: { m: Model }) {
  // Same seats as the desktop Meet tab: real through /api/groups when signed in, this tab only when signed out.
  const seats = useGroupSeats();
  const [selId, setSelId] = useState(SESSIONS.find((l) => !isPast(l))?.id ?? SESSIONS[0].id);
  const [prejoin, setPrejoin] = useState(false);
  const sel = SESSIONS.find((l) => l.id === selId)!;
  const mine = (l: GroupSession) => seats.mine.includes(l.id);
  const taken = (l: GroupSession) => takenIn(seats, l);
  const free = (l: GroupSession) => Math.max(0, l.seats - taken(l));
  const hoursLeft = seatsLeft(seats.mine);
  const used = SESSIONS.filter((l) => isPast(l) && mine(l)).length;
  const held = PLAN.liveHours - used - hoursLeft;
  const hourOf = (l: GroupSession) => used + 1 + SESSIONS.filter((x) => !isPast(x) && mine(x) && x.date < l.date).length;

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [prejoin]);

  if (prejoin) return <MPreJoin session={sel} hour={hourOf(sel)} first={m.patient.name.split(" ")[0]} onBack={() => setPrejoin(false)} />;

  const left = Math.max(0, hoursLeft);
  return (
    <div data-ref="m-meet">
      <MTitle first="Ședințe live" second="Decembrie" sub="Cu Irina și alți pacienți, pe cameră · date demonstrative" />

      {/* The month's limit, in the rows' seat language */}
      <MCard label="Ședințele lunii" className="flex items-center gap-3 p-4" style={{ background: left ? T.card : T.yellowWash, boxShadow: left ? SH.card : SH.selected }}>
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: PLAN.liveHours }, (_, i) => (
            <span key={i} className="h-7 w-2.5 rounded-full" style={i < used ? { background: T.ink } : i < used + held ? { background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}` } : { background: "#fff", boxShadow: "inset 0 0 0 1.5px #b9b8b9" }} />
          ))}
        </span>
        <span className="text-[14px] leading-[19px]" style={{ color: T.mute }}>
          <b className="block text-[15px] font-semibold" style={{ color: T.ink }}>
            {left ? `Mai poți rezerva ${left === 1 ? "una" : left} din ${PLAN.liveHours}` : `Ai folosit toate cele ${PLAN.liveHours} ședințe`}
          </b>
          {used} făcute · {held} rezervate · {left} libere
        </span>
      </MCard>

      <ul className="mt-4 flex flex-col gap-3">
        {SESSIONS.map((l) => {
          const past = isPast(l);
          const on = mine(l) && !past;
          return (
            <li key={l.id} data-ref={`m-session-${l.code}`} className="rounded-[20px] p-4" style={{ background: on ? T.yellowWash : T.card, boxShadow: on ? SH.selected : SH.card }}>
              <div className="flex items-center gap-3">
                <span className="grid size-[54px] shrink-0 place-items-center rounded-[16px] text-center" style={{ background: on ? T.yellow : T.well }}>
                  <span>
                    <span className="block text-[22px] leading-[22px] font-bold" style={{ color: T.ink }}>
                      {Number(l.date.slice(8))}
                    </span>
                    <span className="text-[12px]" style={{ color: T.mute }}>
                      {WD[day(l.date).getUTCDay()]}
                    </span>
                  </span>
                </span>
                <span className="min-w-0 flex-1" style={{ opacity: past ? 0.7 : 1 }}>
                  <span className="block text-[16px] leading-[21px] font-semibold" style={{ color: T.ink }}>
                    {l.title}
                  </span>
                  <span className="mt-0.5 block text-[13px]" style={{ color: T.mute }}>
                    {l.time} · {THERAPIST.name} · {ZONE[l.zone] ?? l.zone}
                  </span>
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <span>
                  <Seats taken={taken(l)} mine={mine(l) && !past} />
                  <span className="mt-1.5 block text-[13px]" style={{ color: T.mute }}>
                    {free(l) ? `${free(l)} ${free(l) === 1 ? "loc liber" : "locuri libere"}` : "plin"}
                  </span>
                </span>
                {past ? (
                  <span className="flex items-center gap-1.5 text-[14px]" style={{ color: T.mute }}>
                    {mine(l) ? (
                      <>
                        <Check className="size-4" aria-hidden />
                        Ai fost
                      </>
                    ) : (
                      "Încheiată"
                    )}
                  </span>
                ) : mine(l) ? (
                  <button type="button" data-ref="m-meet-enter" aria-label={`Locul tău, ${when(l)}: intră în ședință`} onClick={() => { setSelId(l.id); setPrejoin(true); }} className="h-11 shrink-0 rounded-full px-5 text-[15px] font-semibold text-white active:scale-[0.97]" style={{ background: T.ink }}>
                    Locul tău
                  </button>
                ) : (
                  <button type="button" data-ref="m-meet-book" aria-label={`Rezervă locul, ${when(l)}`} disabled={!free(l) || hoursLeft < 1} onClick={() => void bookSeat(l.id)} className="h-11 shrink-0 rounded-full px-5 text-[15px] font-medium enabled:active:scale-[0.97]" style={!free(l) || hoursLeft < 1 ? { background: T.well, color: T.mute } : { background: "#fff", boxShadow: `${SH.control}, inset 0 0 0 1px ${T.hair}`, color: T.ink }}>
                    {!free(l) ? "Plin" : hoursLeft < 1 ? "Limită atinsă" : "Liber"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type Track = "loading" | "on" | "off" | "error";

/** Camera check before joining, as the desktop's PreJoin: the real camera, mirrored, with the tracked skeleton. */
function MPreJoin({ session, hour, first, onBack }: { session: GroupSession; hour: number; first: string; onBack: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [track, setTrack] = useState<Track>("loading");
  const [inFrame, setInFrame] = useState(false);
  const [space, setSpace] = useState(false);
  const stream = useRef<MediaStream | null>(null);

  useEffect(() => {
    let live = true;
    let raf = 0;
    let lm: Awaited<ReturnType<typeof createPoseLandmarker>> | null = null;
    (async () => {
      try {
        // Front camera on a phone; portrait-friendly size.
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 720, height: 1280 }, audio: true });
        if (!live) return s.getTracks().forEach((t) => t.stop());
        stream.current = s;
        const v = video.current!;
        v.srcObject = s;
        await v.play().catch(() => {});
        setTrack("on");
        lm = await createPoseLandmarker().catch(() => null);
        if (!live || !lm) return;
        const hot = highlightFor([], null);
        let last = -1;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          const c = canvas.current;
          if (!c || v.readyState < 2 || v.currentTime === last) return;
          last = v.currentTime;
          if (c.width !== v.videoWidth) {
            c.width = v.videoWidth;
            c.height = v.videoHeight;
          }
          const r = lm!.landmarker.detectForVideo(v, performance.now());
          const pose = (r.landmarks?.[0] as Pt[] | undefined) ?? null;
          drawSkeleton(c.getContext("2d")!, c.width, c.height, pose, [], hot);
          const seen = (i: number) => !!pose?.[i] && (pose[i].visibility ?? 1) > 0.5 && pose[i].y > 0.01 && pose[i].y < 0.99;
          setInFrame(seen(0) && seen(27) && seen(28));
        };
        loop();
      } catch {
        if (live) setTrack("error");
      }
    })();
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      lm?.landmarker.close();
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  useEffect(() => {
    stream.current?.getVideoTracks().forEach((t) => (t.enabled = cam));
    stream.current?.getAudioTracks().forEach((t) => (t.enabled = mic));
  }, [cam, mic, track]);

  const glass = { background: "rgb(20 24 28 / .45)", color: "#fff", backdropFilter: "blur(6px)" };
  const ok = track === "on" && cam && inFrame;
  const href = `/meeting/${ROOM}?join=1${cam ? "" : "&cam=0"}${mic ? "" : "&mic=0"}`;
  const status =
    track === "error" ? "Camera nu pornește. Verifică permisiunea." : track === "loading" ? "Pornește camera…" : !cam ? "Camera e oprită" : inFrame ? "Tot corpul e în cadru" : "Fă un pas înapoi, să se vadă și picioarele";
  const checks: [string, boolean, (() => void) | null][] = [
    ["Tot corpul în cadru, cu picioarele", ok, null],
    ["Microfon pornit", track === "on" && mic, null],
    ["2 metri liberi în jurul tău", space, () => setSpace((x) => !x)],
  ];

  return (
    <div data-ref="m-prejoin">
      <button type="button" onClick={onBack} data-ref="m-meet-back" className="mt-4 flex h-10 items-center gap-1 text-[15px]" style={{ color: T.mute }}>
        <ChevronLeft className="size-[18px]" aria-hidden />
        Înapoi la ședințe
      </button>
      <div className="mt-1 text-[12px] font-semibold tracking-[0.02em] uppercase" style={{ color: T.mute }}>
        {when(session)} · {session.time}
      </div>
      <h1 className="mt-1 text-[24px] leading-[28px] font-bold" style={{ color: T.ink }}>
        {session.title}
      </h1>

      {/* The camera */}
      <section aria-label="Camera ta" className="relative mt-4 aspect-[3/4] overflow-hidden rounded-[24px]" style={{ background: "radial-gradient(ellipse 80% 70% at 50% 44%, #343a3f 0%, #22272b 55%, #171b1e 100%)", boxShadow: SH.card }}>
        <div className="absolute inset-0" style={{ transform: "scaleX(-1)", opacity: track === "on" && cam ? 1 : 0, transition: "opacity 200ms ease-out" }}>
          <video ref={video} muted playsInline className="absolute inset-0 size-full object-cover" />
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full object-cover" />
        </div>
        {(track !== "on" || !cam) && <div className="absolute inset-0 grid place-items-center text-white/70">{track === "loading" ? null : <CameraOff className="size-9" strokeWidth={1.5} aria-hidden />}</div>}
        <div className="absolute top-3 left-3 rounded-full px-3 py-1.5 text-[13px]" style={glass}>
          Tu, {first} · așa te vede {THERAPIST.name.split(" ")[0]}
        </div>
        <div role="status" className="absolute bottom-3 left-3 flex max-w-[calc(100%-130px)] items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5 text-[13px] font-semibold" style={glass}>
          <span className="grid size-5 shrink-0 place-items-center rounded-full" style={{ background: ok ? GREEN : "rgb(255 255 255 / .2)" }}>
            {ok ? <Check className="size-3.5" strokeWidth={2.4} aria-hidden /> : <Camera className="size-3" aria-hidden />}
          </span>
          {status}
        </div>
        <div className="absolute right-3 bottom-3 flex gap-2">
          <button type="button" aria-pressed={!mic} aria-label={mic ? "Oprește microfonul" : "Pornește microfonul"} onClick={() => setMic((x) => !x)} className="grid size-[46px] place-items-center rounded-full active:scale-95" style={mic ? glass : { background: "#fff", color: T.ink }}>
            {mic ? <Mic className="size-[18px]" aria-hidden /> : <MicOff className="size-[18px]" aria-hidden />}
          </button>
          <button type="button" aria-pressed={!cam} aria-label={cam ? "Oprește camera" : "Pornește camera"} onClick={() => setCam((x) => !x)} className="grid size-[46px] place-items-center rounded-full active:scale-95" style={cam ? glass : { background: "#fff", color: T.ink }}>
            {cam ? <Camera className="size-[18px]" aria-hidden /> : <CameraOff className="size-[18px]" aria-hidden />}
          </button>
        </div>
      </section>

      <MCard label="Înainte să intri" className="mt-4 p-5">
        <h2 className="text-[17px] font-semibold" style={{ color: T.ink }}>
          Înainte să intri
        </h2>
        <ul className="mt-1">
          {checks.map(([t, done, toggle]) => {
            const dot = (
              <span className="grid size-6 shrink-0 place-items-center rounded-full" style={{ background: done ? T.ink : T.well, color: done ? "#fff" : T.mute }}>
                <Check className="size-3.5" strokeWidth={2.2} aria-hidden />
              </span>
            );
            return (
              <li key={t} className="mt-3 text-[15px]" style={{ color: T.ink }}>
                {toggle ? (
                  <button type="button" role="checkbox" aria-checked={done} onClick={toggle} className="flex min-h-[32px] items-center gap-3 text-left">
                    {dot}
                    {t}
                  </button>
                ) : (
                  <span className="flex min-h-[32px] items-center gap-3">
                    {dot}
                    <span>
                      {t}
                      <span className="sr-only">{done ? ": gata" : ": încă nu"}</span>
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex items-center gap-3 border-t pt-4" style={{ borderColor: T.hair }}>
          <span className="grid size-[44px] shrink-0 place-items-center rounded-2xl" style={{ background: T.navOn }}>
            <Video className="size-5" strokeWidth={1.7} aria-hidden />
          </span>
          <div className="text-[14px] leading-[19px]" style={{ color: T.ink }}>
            <b>Azi: {exerciseFor(session)}</b>
            <div style={{ color: T.mute }}>{THERAPIST.name.split(" ")[0]} îți vede camera și te corectează pe loc</div>
          </div>
        </div>
        <a href={href} data-ref="m-meet-join" className={`${PRIMARY} mt-5`} style={PRIMARY_STYLE}>
          <Video className="size-5" strokeWidth={1.7} aria-hidden />
          Intră în ședință
        </a>
        <p className="mt-2.5 text-center text-[13px]" style={{ color: T.mute }}>
          Folosește ora {hour} din {PLAN.liveHours} a abonamentului · date demonstrative
        </p>
      </MCard>
    </div>
  );
}
