"use client";
// Meet tab of /app (Alex, 2026-12-05): picked mock 1402 (the month's live sessions as one list, the chosen one on the
// right) and pre-join 1412 (dark camera preview with the live skeleton, the session card beside it). Same size as
// the Overview: stage boxes in an area scaled by ZOOM under the 68 px bar, 44 px edges. "Intră în ședință" opens the
// LiveKit meeting (/meeting/[room], teammate's code) with ?join=1 so it joins straight away.
// The sessions and their hours are the same list the kineto Calendar shows (src/lib/data/groups.ts, same demo clock:
// Saturday 5 December, 17:00), and the screen says the schedule is sample data. Seats are only the ones patients
// booked (no invented participants): "Liber" books a real seat through /api/groups when signed in, so the physio
// sees it (src/lib/group-seats.ts); signed out it stays in this tab.
import { Camera, CameraOff, Check, ChevronLeft, Mic, MicOff, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GROUP_NOW, GROUP_ROOM, PATIENT_GROUPS, isPast, seatsLeft, type GroupSession } from "@/lib/data/groups";
import { PLAN, THERAPIST } from "@/lib/data/sample";
import { bookSeat, takenIn, useGroupSeats } from "@/lib/group-seats";
import { createPoseLandmarker } from "@/lib/pose-model";
import { drawSkeleton, highlightFor } from "@/lib/skeleton-draw";
import type { Pt } from "@/lib/motion";
import type { buildOverview } from "../model";
import { SH, T } from "./tokens";
import { BAR_H } from "./top-bar";
import { AREA, ZOOM } from "./today";

type Model = ReturnType<typeof buildOverview>;

export const GREEN = "#4caf6a";
export const SESSIONS = PATIENT_GROUPS;
export const WD = ["du", "lu", "ma", "mi", "jo", "vi", "sâ"];
export const WEEKDAY = ["duminică", "luni", "marți", "miercuri", "joi", "vineri", "sâmbătă"];
export const ZONE: Record<string, string> = { genunchi: "Genunchi", umar: "Umăr", glezna: "Gleznă" };
export const day = (iso: string) => new Date(`${iso}T12:00:00Z`);
const TODAY_ISO = `${GROUP_NOW.getFullYear()}-${String(GROUP_NOW.getMonth() + 1).padStart(2, "0")}-${String(GROUP_NOW.getDate()).padStart(2, "0")}`;
const daysAway = (iso: string) => (day(iso).getTime() - day(TODAY_ISO).getTime()) / 864e5;
export const when = (l: GroupSession) => `${daysAway(l.date) === 0 ? "Azi · " : daysAway(l.date) === 1 ? "Mâine · " : ""}${WEEKDAY[day(l.date).getUTCDay()]} ${Number(l.date.slice(8))} decembrie`;

// Every session of this demo opens the one room the server allows without config (MEETING_ROOMS defaults to it).
export const ROOM = GROUP_ROOM;
/** The exercise the trainer supervises in the meeting (pistol squat or shoulder taps, src/lib/meeting/supervise.ts). */
export const EXERCISE: Record<string, string> = { umar: "atingeri de umăr din plank" };
export const exerciseFor = (l: GroupSession) => EXERCISE[l.zone] ?? "genuflexiune pe un picior";

const card = "absolute rounded-[28px] bg-white";
const Dot = () => <span aria-hidden className="mx-[10px] inline-block size-1 rounded-full align-middle" style={{ background: T.mute }} />;

function Avatar({ t, size = 44, bg = T.well }: { t: string; size?: number; bg?: string }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold" style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.36), color: T.ink }}>
      {t}
    </span>
  );
}

export function Seats({ taken, mine }: { taken: number; mine: boolean }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => {
        const me = mine && i === taken - 1;
        return <span key={i} className="size-3.5 rounded-full" style={me ? { background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}` } : i < taken ? { background: T.ink } : { boxShadow: "inset 0 0 0 1.5px #c9c8c9" }} />;
      })}
    </div>
  );
}

/** The month's live sessions as slots, in the rows' own seat language: done = ink, held = yellow with an ink ring, free = outline. */
function SeatMeter({ used, held, total }: { used: number; held: number; total: number }) {
  const left = Math.max(0, total - used - held);
  const parts = [
    { n: used, label: used === 1 ? "făcută" : "făcute", dot: { background: T.ink } },
    { n: held, label: held === 1 ? "rezervată" : "rezervate", dot: { background: T.yellow, boxShadow: `inset 0 0 0 2px ${T.ink}` } },
    { n: left, label: left === 1 ? "liberă" : "libere", dot: { boxShadow: "inset 0 0 0 1.5px #b9b8b9" } },
  ];
  return (
    <div data-ref="meet-limit" className="absolute flex items-center gap-5" style={{ right: 24, top: 14 }}>
      <div className="flex items-center gap-4 text-[15px]" style={{ color: T.mute }}>
        {parts.map((p) => (
          <span key={p.label} className="flex items-center gap-1.5"><span aria-hidden className="size-3 rounded-full" style={p.dot} /><b className="font-semibold" style={{ color: T.ink }}>{p.n}</b> {p.label}</span>
        ))}
      </div>
      <div className="flex h-12 items-center gap-3 rounded-full pr-5 pl-2" style={{ background: left ? T.well : T.yellowWash, boxShadow: left ? undefined : SH.selected }}>
        <span className="flex gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="h-8 w-3 rounded-full" style={i < used ? parts[0].dot : i < used + held ? parts[1].dot : { background: "#fff", boxShadow: "inset 0 0 0 1.5px #b9b8b9" }} />
          ))}
        </span>
        <span className="text-[16px] font-semibold" style={{ color: T.ink }}>
          {left ? `Mai poți rezerva ${left === 1 ? "una" : left} din ${total}` : `Ai folosit toate cele ${total} ședințe ale lunii`}
        </span>
      </div>
    </div>
  );
}

export function MeetScreen({ m }: { m: Model }) {
  const seats = useGroupSeats();
  const [selId, setSelId] = useState(SESSIONS.find((l) => !isPast(l))?.id ?? SESSIONS[0].id);
  const [prejoin, setPrejoin] = useState(false);
  const sel = SESSIONS.find((l) => l.id === selId)!;
  // The seats this account booked (real when signed in, this tab only when signed out).
  const mine = (l: GroupSession) => seats.mine.includes(l.id);
  const taken = (l: GroupSession) => takenIn(seats, l);
  const free = (l: GroupSession) => Math.max(0, l.seats - taken(l));
  // Monthly limit: the plan's live hours minus every seat held this month (the server checks the same).
  const hoursLeft = seatsLeft(seats.mine);
  const used = SESSIONS.filter((l) => isPast(l) && mine(l)).length;
  const hourOf = (l: GroupSession) => used + 1 + SESSIONS.filter((x) => !isPast(x) && mine(x) && x.date < l.date).length;

  return (
    <div data-ref="meet-area" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0", color: T.ink }}>
      {prejoin ? (
        <PreJoin session={sel} taken={taken(sel)} hour={hourOf(sel)} first={m.patient.name.split(" ")[0]} initial={m.patient.initials.slice(0, 1)} onBack={() => setPrejoin(false)} />
      ) : (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{
            backgroundImage: "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
            backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
            maskImage: "radial-gradient(ellipse 1100px 640px at 957px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 1100px 640px at 957px 440px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          }} />

          {/* ---- The month's sessions, the whole screen (Alex: "just this on the whole screen") ---- */}
          <section className={card} style={{ left: 44, top: 44, width: AREA.w - 88, height: AREA.h - 88, boxShadow: SH.card }} aria-label="Ședințele din decembrie">
            <h2 className="absolute flex items-baseline gap-3 text-[20px] font-semibold" style={{ left: 32, top: 26 }}>Decembrie<span className="text-[14px] font-normal" style={{ color: T.mute }}>date demonstrative</span></h2>
            <SeatMeter used={used} held={PLAN.liveHours - used - hoursLeft} total={PLAN.liveHours} />
            <ul>
              {SESSIONS.map((l, i) => {
                const past = isPast(l);
                const on = mine(l) && !past;
                return (
                  <li
                    key={l.id}
                    data-ref={`session-${l.code}`}
                    className="absolute flex items-center gap-[26px] rounded-[22px] px-[26px]"
                    style={{ left: 24, right: 24, top: 84 + i * 116, height: 104, background: on ? T.yellowWash : undefined, boxShadow: on ? SH.selected : undefined }}
                  >
                    <span className="grid size-[68px] shrink-0 place-items-center rounded-[20px] text-center" style={{ background: on ? T.yellow : T.well }}>
                      <span><span className="block text-[28px] leading-[28px] font-bold">{Number(l.date.slice(8))}</span><span className="text-[14px]" style={{ color: T.mute }}>{WD[day(l.date).getUTCDay()]}</span></span>
                    </span>
                    <span className="min-w-0 flex-1" style={{ opacity: past ? 0.7 : 1 }}>
                      <span className="block truncate text-[20px] font-semibold">{l.title}</span>
                      <span className="mt-1 block text-[16px]" style={{ color: T.mute }}>{l.time}<Dot />{THERAPIST.name}<Dot />{ZONE[l.zone] ?? l.zone}</span>
                    </span>
                    <span className="w-[190px] shrink-0">
                      <Seats taken={taken(l)} mine={mine(l) && !past} />
                      <span className="mt-2 block text-[14px]" style={{ color: T.mute }}>{free(l) ? `${free(l)} ${free(l) === 1 ? "loc liber" : "locuri libere"}` : "plin"}</span>
                    </span>
                    <span className="flex w-[160px] shrink-0 justify-end text-[16px]">
                      {past ? (
                        <span className="flex items-center gap-1.5" style={{ color: T.mute }}>{mine(l) ? <><Check className="size-4" aria-hidden />Ai fost</> : "Încheiată"}</span>
                      ) : mine(l) ? (
                        <button type="button" data-ref="meet-enter" aria-label={`Locul tău, ${when(l)}: intră în ședință`} onClick={() => { setSelId(l.id); setPrejoin(true); }} className="h-11 rounded-full px-5 font-semibold text-white transition-colors after:absolute after:inset-0 after:rounded-[22px] after:content-[''] hover:bg-[#000]! active:bg-[#3a3f43]!" style={{ background: T.ink }}>Locul tău</button>
                      ) : (
                        <button type="button" data-ref="meet-book" aria-label={`Rezervă locul, ${when(l)}`} disabled={!free(l) || hoursLeft < 1} onClick={() => void bookSeat(l.id)} className="h-11 rounded-full px-5 font-medium transition-transform enabled:active:scale-[0.97]" style={!free(l) || hoursLeft < 1 ? { background: T.well, color: T.mute } : { background: "#fff", boxShadow: SH.control }}>{!free(l) ? "Plin" : hoursLeft < 1 ? "Limită atinsă" : "Liber"}</button>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

        </>
      )}
    </div>
  );
}

type Track = "loading" | "on" | "off" | "error";

/** Pre-join (mock 1412): the patient's real camera with the tracked skeleton, and the session beside it. */
function PreJoin({ session, taken, hour, first, initial, onBack }: { session: GroupSession; taken: number; hour: number; first: string; initial: string; onBack: () => void }) {
  // The others who booked the group: a count only, their names stay private to the physio.
  const others = Math.max(0, taken - 1);
  const video = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [cam, setCam] = useState(true);
  const [mic, setMic] = useState(true);
  const [track, setTrack] = useState<Track>("loading");
  const [aspect, setAspect] = useState(4 / 3);
  const [inFrame, setInFrame] = useState(false);
  const [space, setSpace] = useState(false);
  const stream = useRef<MediaStream | null>(null);

  // Camera and microphone: asked once here; the meeting asks again with the same permission.
  useEffect(() => {
    let live = true;
    let raf = 0;
    let lm: Awaited<ReturnType<typeof createPoseLandmarker>> | null = null;
    (async () => {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: true });
        if (!live) return s.getTracks().forEach((t) => t.stop());
        stream.current = s;
        const v = video.current!;
        v.srcObject = s;
        await v.play().catch(() => {});
        if (v.videoWidth) setAspect(v.videoWidth / v.videoHeight);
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
          if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; setAspect(v.videoWidth / v.videoHeight); }
          const r = lm!.landmarker.detectForVideo(v, performance.now());
          const pose = (r.landmarks?.[0] as Pt[] | undefined) ?? null;
          drawSkeleton(c.getContext("2d")!, c.width, c.height, pose, [], hot);
          // Whole body in frame: nose and both ankles seen, inside the picture.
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

  const IW = 1144, IH = 698;
  const vw = Math.min(IW, IH * aspect), vh = vw / aspect;
  const glass = { background: "rgb(255 255 255 / .14)", color: "#fff" };
  const micOk = track === "on" && mic;
  const href = `/meeting/${ROOM}?join=1${cam ? "" : "&cam=0"}${mic ? "" : "&mic=0"}`;
  const status =
    track === "error" ? "Camera nu pornește. Verifică permisiunea din browser."
    : track === "loading" ? "Pornește camera…"
    : !cam ? "Camera e oprită"
    : inFrame ? "Tot corpul e în cadru"
    : "Fă un pas înapoi, să se vadă și picioarele";
  const checks: [string, boolean, (() => void) | null][] = [
    ["Tot corpul în cadru, cu picioarele", track === "on" && cam && inFrame, null],
    ["Microfon pornit", micOk, null],
    ["2 metri liberi în jurul tău", space, () => setSpace((x) => !x)],
  ];

  return (
    <>
      <button type="button" onClick={onBack} data-ref="meet-back" className="absolute flex items-center gap-1.5 text-[16px] hover:opacity-70" style={{ left: 44, top: 24, color: T.mute }}>
        <ChevronLeft className="size-[18px]" aria-hidden />Înapoi la ședințe
      </button>

      <section className={card} style={{ left: 44, top: 76, width: 1180, height: 734, boxShadow: SH.card }} aria-label="Camera ta">
        <div className="absolute overflow-hidden rounded-[20px]" style={{ inset: 18, background: "radial-gradient(ellipse 640px 540px at 50% 44%, #343a3f 0%, #22272b 55%, #171b1e 100%)" }}>
          <div className="absolute" style={{ left: (IW - vw) / 2, top: (IH - vh) / 2, width: vw, height: vh, transform: "scaleX(-1)", opacity: track === "on" && cam ? 1 : 0, transition: "opacity 200ms ease-out" }}>
            <video ref={video} muted playsInline className="absolute inset-0 size-full object-cover" />
            <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
          </div>
          {(track !== "on" || !cam) && (
            <div className="absolute inset-0 grid place-items-center text-white/70">
              {track === "loading" ? null : <CameraOff className="size-10" strokeWidth={1.5} aria-hidden />}
            </div>
          )}
        </div>
        <div className="absolute flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-1.5 text-[16px]" style={{ left: 40, top: 40, ...glass }}>
          <Avatar t={initial} size={28} bg={T.yellow} />Tu, {first} · așa te vede {THERAPIST.name.split(" ")[0]}
        </div>
        <div role="status" className="absolute flex items-center gap-2.5 rounded-full py-2 pr-4 pl-2 text-[16px] font-semibold" style={{ left: 40, bottom: 40, ...glass }}>
          <span className="grid size-6 place-items-center rounded-full" style={{ background: inFrame && cam && track === "on" ? GREEN : "rgb(255 255 255 / .2)" }}>
            {inFrame && cam && track === "on" ? <Check className="size-4" strokeWidth={2.4} aria-hidden /> : <Camera className="size-3.5" aria-hidden />}
          </span>
          {status}
        </div>
        <div className="absolute flex gap-2.5" style={{ right: 40, bottom: 38 }}>
          <button type="button" aria-pressed={!mic} aria-label={mic ? "Oprește microfonul" : "Pornește microfonul"} onClick={() => setMic((x) => !x)} className="grid size-[52px] place-items-center rounded-full transition-transform active:scale-[0.95]" style={mic ? glass : { background: "#fff", color: T.ink }}>
            {mic ? <Mic className="size-[18px]" aria-hidden /> : <MicOff className="size-[18px]" aria-hidden />}
          </button>
          <button type="button" aria-pressed={!cam} aria-label={cam ? "Oprește camera" : "Pornește camera"} onClick={() => setCam((x) => !x)} className="grid size-[52px] place-items-center rounded-full transition-transform active:scale-[0.95]" style={cam ? glass : { background: "#fff", color: T.ink }}>
            {cam ? <Camera className="size-[18px]" aria-hidden /> : <CameraOff className="size-[18px]" aria-hidden />}
          </button>
        </div>
      </section>

      <section className={card} style={{ left: 1272, top: 76, width: 727, height: 734, boxShadow: SH.selected }} aria-label="Ședința">
        <div className="px-11 pt-10">
          <div className="text-[14px] font-semibold tracking-[0.02em] uppercase" style={{ color: T.mute }}>{when(session)} · {session.time}</div>
          <h1 className="mt-3.5 text-[40px] leading-[46px] font-bold">{session.title}</h1>
          <div className="mt-[26px] flex items-center gap-3.5">
            <Avatar t={THERAPIST.initials} size={52} bg={T.navOn} />
            <div className="text-[18px]">{THERAPIST.name}<div className="text-[16px]" style={{ color: T.mute }}>kinetoterapeut</div></div>
            <span className="ml-auto text-[16px]" style={{ color: T.mute }}>
              {others ? `și încă ${others === 1 ? "un pacient" : `${others} pacienți`}` : "doar tu, deocamdată"}
            </span>
          </div>
          <div className="mt-[30px] h-px" style={{ background: T.hair }} />
          <h2 className="mt-[26px] text-[20px] font-semibold">Înainte să intri</h2>
          <ul className="mt-1">
            {checks.map(([t, ok, toggle]) => {
              const dot = <span className="grid size-7 shrink-0 place-items-center rounded-full" style={{ background: ok ? T.ink : T.well, color: ok ? "#fff" : T.mute }}><Check className="size-4" strokeWidth={2.2} aria-hidden /></span>;
              return (
                <li key={t} className="mt-4 text-[16px]">
                  {toggle ? (
                    <button type="button" role="checkbox" aria-checked={ok} onClick={toggle} className="flex items-center gap-3 hover:opacity-80">{dot}{t}</button>
                  ) : (
                    <span className="flex items-center gap-3">{dot}<span>{t}<span className="sr-only">{ok ? ": gata" : ": încă nu"}</span></span></span>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-[30px] h-px" style={{ background: T.hair }} />
          <div className="mt-6 flex items-center gap-4">
            <span className="grid size-[52px] shrink-0 place-items-center rounded-2xl" style={{ background: T.navOn }}><Video className="size-5" strokeWidth={1.7} aria-hidden /></span>
            <div className="text-[16px]"><b>Azi: {exerciseFor(session)}</b><div className="mt-0.5" style={{ color: T.mute }}>{THERAPIST.name.split(" ")[0]} îți vede camera și te corectează pe loc</div></div>
          </div>
        </div>
        <div className="absolute" style={{ left: 44, right: 44, bottom: 40 }}>
          <a href={href} data-ref="meet-join" className="flex h-[60px] w-full items-center justify-center gap-2.5 rounded-full text-[18px] font-semibold transition-transform active:scale-[0.97]" style={{ background: T.yellow, boxShadow: SH.cta, color: T.ink }}>
            <Video className="size-5" strokeWidth={1.7} aria-hidden />Intră în ședință
          </a>
          <p className="mt-3 text-center text-[14px]" style={{ color: T.mute }}>Folosește ora {hour} din {PLAN.liveHours} a abonamentului · date demonstrative</p>
        </div>
      </section>
    </>
  );
}
