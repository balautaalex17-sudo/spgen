"use client";

import {
  Activity,
  AlertCircle,
  Bell,
  CalendarDays,
  Check,
  FileText,
  House,
  MessageCircle,
  MessageSquare,
  Minimize2,
  Minus,
  MoveHorizontal,
  Phone,
  PlayCircle,
  Plus,
  Radio,
  Repeat,
  Settings,
  Users,
  X,
  Bone,
  Footprints,
  PersonStanding,
  Move,
  ArrowUpDown,
  LayoutGrid,
  ClipboardList,
  ShoppingBag,
  LifeBuoy,
  Video,
} from "lucide-react";
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { MotionFigure } from "@/components/skeleton/motion-figure";
import { MuscleFigure, type FigureMarker } from "@/components/three/muscle-figure";
import { LIVE_SESSIONS, PATIENTS, THERAPIST } from "@/lib/data/sample";
import { SAFETY_QUESTIONS } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";
import { OVERVIEW_PATIENTS, POINTS, TAB_LABEL, buildOverview, type BodyPoint, type OverviewPatientId } from "./model";

// The picture this screen copies is 1536 x 921 CSS px; the stage keeps that frame and scales to the window.
// Hash links ("#plan") must be plain anchors so the tab switch sees them; AppLink picks per href.
import { AppLink as Link, C, H, PATIENT_DX, PH, PW, W, box, useView, type View } from "./frame";
import { TabView } from "./tabs";
import NumberFlow from "@number-flow/react";
import SegmentTabs from "@/components/SegmentTabs";
import { BandRadial, RepTracker, RepsArea, dayDate, fmtDay } from "./widgets";
import { RecoveryCard } from "./progress";
import { Bubble, ELEV, Pill } from "./bubble";
import { SentSetPanel } from "./sent-set";
import { useProto } from "./proto/shared";
import { TopBar } from "./today/top-bar";
import { TodayOverview } from "./today/today";
import { PlanWeek } from "./today/plan-week";
import { MarketScreen } from "./today/market";
import { HELP_PAGE, HelpChat } from "./today/help-chat";
import { T as TODAY } from "./today/tokens";

function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}
// Fit the width and let the page scroll: fitting the height too shrank every label to about 78% on a
// 1536 x 716 browser window (1920 px at 125%), with empty bands either side.
const stageScale = () => window.innerWidth / W;
// The patient app is laid out on a 1920 px stage, so at 125% Windows scaling it reads as at 100%.
const patientScale = () => window.innerWidth / PW;

const POINT_ICON: Record<BodyPoint, React.ReactNode> = {
  genunchi: <Bone strokeWidth={1.6} />,
  sold: <PersonStanding strokeWidth={1.6} />,
  bazin: <Move strokeWidth={1.6} />,
  trunchi: <ArrowUpDown strokeWidth={1.6} />,
  glezna: <Footprints strokeWidth={1.6} />,
  cot: <Bone strokeWidth={1.6} />,
};

const NAV = [
  { label: "Azi", icon: House, href: "/terapeut" },
  { label: "Ora live", icon: Radio, href: "/terapeut/live" },
  { label: "Pacienți", icon: Users, href: "/terapeut", on: true },
  { label: "Analize", icon: PlayCircle, href: "/terapeut/analize/andrei-genuflexiune" },
  { label: "Calendar", icon: CalendarDays, href: "/terapeut" },
  { label: "Mesaje", icon: MessageSquare, href: "/terapeut" },
];
// Centres of the six nav items in the picture.
const NAV_X = [408, 540, 660, 775, 906, 1071];

// The patient app's six tabs, in the same pill.
const PATIENT_NAV: { view: View; label: string; icon: typeof House }[] = [
  { view: "overview", label: "Overview", icon: LayoutGrid },
  { view: "plan", label: "Plan", icon: ClipboardList },
  { view: "marketplace", label: "Marketplace", icon: ShoppingBag },
  { view: "help", label: "Help", icon: LifeBuoy },
  { view: "meet", label: "Meet", icon: Video },
];

/** The patient nav pill on the 1920 stage: from the centre column to well short of the welcome pill. */
const NAV_BOX = { x: 364, w: 1040 };

/** Two decimals, so server and browser print the same numbers. */
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Smooth path through points (Catmull-Rom as cubic Béziers). */
function smooth(pts: [number, number][]) {
  let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${r2(p1[0] + (p2[0] - p0[0]) / 6)},${r2(p1[1] + (p2[1] - p0[1]) / 6)} ${r2(p2[0] - (p3[0] - p1[0]) / 6)},${r2(p2[1] - (p3[1] - p1[1]) / 6)} ${r2(p2[0])},${r2(p2[1])}`;
  }
  return d;
}

function RepsChart({ days }: { days: { ok: number; bad: number }[] }) {
  const w = 153;
  const h = 66;
  const max = Math.max(...days.map((d) => d.ok + d.bad), 1);
  const x = (i: number) => (i / (days.length - 1)) * w;
  const y = (v: number) => h - (v / max) * (h - 6);
  const okPts = days.map((d, i) => [x(i), y(d.ok)] as [number, number]);
  const allPts = days.map((d, i) => [x(i), y(d.ok + d.bad)] as [number, number]);
  const area = (pts: [number, number][]) => `${smooth(pts)} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="block overflow-visible">
      <path d={area(allPts)} fill={C.lime} />
      <path d={area(okPts)} fill="#0f1414" />
    </svg>
  );
}

/** Two arcs of dots, one per day for four weeks; today is the ringed dot at the bottom right. */
function DayRing({ used, live }: { used: boolean[]; live: boolean[] }) {
  const cx = 61;
  const r = 57;
  const dots: { x: number; y: number; i: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    dots.push({ x: r2(cx + Math.cos(a) * r), y: r2(62 + Math.sin(a) * r), i });
  }
  for (let i = 0; i < 14; i++) {
    const a = Math.PI - (i / 13) * Math.PI;
    dots.push({ x: r2(cx + Math.cos(a) * r), y: r2(79 + Math.sin(a) * r), i: i + 14 });
  }
  return (
    <svg width={124} height={142} viewBox="0 0 124 142" aria-hidden className="block overflow-visible">
      {dots.map((d) => {
        const end = d.i === 0 || d.i === 13 || d.i === 14;
        const today = d.i === 27;
        if (today)
          return (
            <g key={d.i}>
              <circle cx={d.x} cy={d.y} r={10} fill={C.lime} />
              <circle cx={d.x} cy={d.y} r={6} fill="#0f1414" />
            </g>
          );
        if (end) return <circle key={d.i} cx={d.x} cy={d.y} r={6.5} fill="#0f1414" />;
        if (live[d.i])
          return (
            <g key={d.i}>
              <circle cx={d.x} cy={d.y} r={7} fill={C.lime} />
              <circle cx={d.x} cy={d.y} r={4} fill="#0f1414" />
            </g>
          );
        return used[d.i] ? <circle key={d.i} cx={d.x} cy={d.y} r={4.6} fill="#a6a8a6" /> : <circle key={d.i} cx={d.x} cy={d.y} r={4} fill="none" stroke="#c4c5c2" strokeWidth={1.2} />;
      })}
    </svg>
  );
}

/**
 * The copied screen. `who="terapeut"`: the therapist's view of one patient's sent set, patients in the
 * avatar row. `who="pacient"`: the same frame as the patient's app, with the six tabs in the nav pill;
 * Overview shows this screen's centre and right side, the other tabs swap only that area.
 */
export function PatientOverview({ who = "terapeut" }: { who?: "terapeut" | "pacient" }) {
  const patientApp = who === "pacient";
  // Left column in the patient app: one darker secondary grey, text edges on x 20 (cards and rows alike).
  const mute = patientApp ? C.mute : C.grey;
  const padL = patientApp ? 22 : 18;
  const s = useSyncExternalStore(subscribeResize, patientApp ? patientScale : stageScale, () => 1);
  const SW = patientApp ? PW : W;
  const SH = patientApp ? PH : H;
  /** Left column width: the patient stage has room for 300. */
  const LW = patientApp ? 300 : 272;
  const hashView = useView();
  const view: View = patientApp ? hashView : "overview";
  // Alex's picture of the patient Overview (2026-12-05) replaces the copied dashboard there; `?proto=`
  // keeps the old frame, which the Movra prototypes paint over.
  const proto = useProto();
  const today = patientApp && view === "overview" && !proto;
  // Alex's picture of the Plan tab (2026-12-05) in the same look.
  const planCopy = patientApp && view === "plan" && !proto;
  // Alex's picture of the Marketplace tab (2026-12-05, from idea 902).
  const marketCopy = patientApp && view === "marketplace" && !proto;
  // Alex's picture of the Help tab (2026-12-05, from idea 1102).
  const helpCopy = patientApp && view === "help" && !proto;
  const [pid, setPid] = useState<OverviewPatientId>("andrei");
  const m = useMemo(() => buildOverview(pid), [pid]);
  const [tab, setTab] = useState<string | null>(null);
  const activeTab = tab && m.tabs.includes(tab) ? tab : m.exercise.slug;
  const [focus, setFocus] = useState<BodyPoint | null | "auto">("auto");
  const expandedPoint = focus === "auto" ? (m.markers.find((k) => k.expanded)?.point ?? null) : focus;
  const [zoom, setZoom] = useState(0);
  const [rotate, setRotate] = useState(false);
  const [dayCount, setDayCount] = useState(10);
  const [anchor, setAnchor] = useState<[number, number] | null>(null);
  const onExpandedMove = useCallback((x: number, y: number) => setAnchor([x, y]), []);

  const markers: FigureMarker[] = m.markers.map((k) => ({
    key: k.point,
    anchor: POINTS[k.point].anchor,
    count: k.count,
    label: `${POINTS[k.point].label}: repetări cu greșeli săptămâna asta`,
    icon: POINT_ICON[k.point],
    expanded: k.point === expandedPoint,
  }));

  const pickPatient = (id: OverviewPatientId) => {
    setPid(id);
    setTab(null);
    setFocus("auto");
    setAnchor(null);
  };

  // Four weeks of days for the equipment card: the last two from the history, the two before as a rhythm.
  const used = [...Array.from({ length: 14 }, (_, i) => i % 7 !== 2 && i % 7 !== 6), ...m.days.map((d) => d.ok + d.bad > 0)];
  const liveDays = Array.from({ length: 28 }, (_, i) => {
    const day = i - 14 + 21; // index 14 = 21 nov
    const dec = day - 30;
    return LIVE_SESSIONS.some((l) => l.zone === m.program.zone && l.date === `2026-12-${String(dec).padStart(2, "0")}` && dec < 4);
  });

  const timelineDays = [...m.days].reverse().slice(0, dayCount);
  const step = (1361 - 380) / (dayCount - 1);

  // Connector from the expanded marker (canvas px) to the close button of the set card.
  const FIG = { x: 305, y: 75, w: 358, h: 846 };
  const connector =
    anchor && expandedPoint
      ? (() => {
          const ax = FIG.x + anchor[0];
          const ay = FIG.y + anchor[1];
          const bx = 687;
          const by = 194;
          return `M${r2(ax)},${r2(ay)} C${r2(ax + 150)},${r2(ay - 30)} ${bx - 70},${by + 150} ${bx - 28},${by}`;
        })()
      : null;

  const sentTab = m.exercise.slug;
  const visitTitle = activeTab === sentTab ? "Set trimis:" : "Exercițiu:";

  return (
    <div className="h-dvh overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ background: helpCopy ? HELP_PAGE : planCopy || marketCopy ? "#f8fafb" : today ? TODAY.page : C.page }}>
      <div className="relative" style={{ width: SW * s, height: SH * s }}>
        <div className="absolute top-0 left-0 font-sans" style={{ width: SW, height: SH, transform: `scale(${s})`, transformOrigin: "0 0", color: C.ink }}>
          {today || planCopy || marketCopy || helpCopy ? (
            <>
              <TopBar view={view} initials={m.patient.initials} name={m.patient.name} />
              {today ? <TodayOverview m={m} /> : marketCopy ? <MarketScreen m={m} /> : helpCopy ? <HelpChat m={m} /> : <PlanWeek m={m} />}
            </>
          ) : (
          <>
          {/* ---- Top bar ---- */}
          {patientApp && !proto ? (
            <TopBar view={view} initials={m.patient.initials} name={m.patient.name} />
          ) : patientApp ? (
            <>
              {/* Only the logo here: the physio avatar and "+" repeated the contact row and the Prevention tab. */}
              <Link href="#overview" data-ref="logo-pill" aria-label="Lobby, Overview" className="flex items-center gap-3 rounded-full bg-white pl-[7px]" style={box(32, 16, LW, 56)}>
                <span className="grid size-[42px] place-items-center rounded-full" style={{ background: C.lime }}>
                  <PersonStanding className="size-[22px]" strokeWidth={1.8} aria-hidden />
                </span>
                <span className="text-[21px] font-bold tracking-[-0.02em]">lobby</span>
              </Link>
              {/* 203: React Bits Pill Nav, joined white bar; the lime pill glides to the open tab. */}
              <div data-ref="nav-pill" className="flex items-center" style={box(NAV_BOX.x, 16, NAV_BOX.w, 56)}>
                {/* 305: HeroUI full-width tabs (ported): grey track, six equal tabs, white pill slides to the open one. */}
                <SegmentTabs
                  items={PATIENT_NAV.map((n) => {
                    const Icon = n.icon;
                    return { label: n.label, href: `#${n.view}`, icon: <Icon strokeWidth={1.6} aria-hidden /> };
                  })}
                  activeHref={`#${view}`}
                  ariaLabel="Secțiuni"
                  height={56}
                  font={15}
                  inkColor={C.ink}
                  mutedColor={C.mute}
                />
              </div>
              {/* Bell and settings went: neither opened anything. The welcome pill takes their place. */}
              <div data-ref="welcome-pill" className="rounded-full" style={{ ...box(PW - 32 - LW, 16, LW, 56), background: "#ecece7" }}>
                <span className="absolute grid size-[56px] place-items-center rounded-full text-[16px] font-bold text-white" style={{ background: C.dark }}>
                  {m.patient.initials}
                </span>
                <div className="absolute leading-tight" style={{ left: 70, top: 10 }}>
                  <div className="text-[13px]" style={{ color: C.mute }}>
                    Bună ziua,
                  </div>
                  <div className="text-[15px] font-semibold">{m.patient.name}</div>
                </div>
              </div>
            </>
          ) : (
            <>
          {OVERVIEW_PATIENTS.map((id, i) => {
            const p = PATIENTS.find((x) => x.id === id)!;
            const on = id === pid;
            return (
              <button
                key={id}
                type="button"
                data-ref={`avatar-${i + 1}`}
                onClick={() => pickPatient(id)}
                aria-label={`Deschide ${p.name}`}
                aria-pressed={on}
                className="grid place-items-center rounded-full text-[15px] font-bold transition-colors"
                style={{ ...box(31 + i * 55, 16, 53, 53), background: on ? C.lime : "#c9c9c1", color: on ? C.ink : "#3b4040" }}
              >
                {p.initials}
              </button>
            );
          })}
          <Link href="/start" data-ref="avatar-plus" aria-label="Adaugă pacient" className="grid place-items-center rounded-full bg-white" style={box(250, 16, 53, 53)}>
            <Plus className="size-5" strokeWidth={1.6} />
          </Link>

          <nav data-ref="nav-pill" aria-label="Secțiuni" className="rounded-full bg-white" style={box(337, 16, 829, 53)}>
            {NAV.map((n, i) => {
              const Icon = n.icon;
              return (
                <Link
                  key={n.label}
                  href={n.href}
                  data-ref={n.on ? "nav-active" : undefined}
                  aria-current={n.on ? "page" : undefined}
                  className="absolute flex -translate-x-1/2 items-center justify-center gap-2 rounded-full text-[14px] font-medium whitespace-nowrap"
                  style={{ left: NAV_X[i] - 337, top: n.on ? 2 : 0, height: n.on ? 49 : 53, width: n.on ? 113 : undefined, padding: n.on ? 0 : "0 10px", background: n.on ? C.lime : undefined }}
                >
                  <Icon className="size-[17px]" strokeWidth={1.6} aria-hidden />
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div data-ref="welcome-pill" className="rounded-full" style={{ ...box(1196, 16, 219, 53), background: "#ecece7" }}>
            <span className="absolute grid size-[53px] place-items-center rounded-full text-[15px] font-bold text-white" style={{ background: C.dark }}>
              {THERAPIST.initials}
            </span>
            <div className="absolute leading-tight" style={{ left: 64, top: 11 }}>
              <div className="text-[11px]" style={{ color: C.grey }}>
                Bună ziua,
              </div>
              <div className="text-[13px] font-semibold">{THERAPIST.name}</div>
            </div>
          </div>
          <button type="button" data-ref="bell" aria-label="Notificări" className="grid place-items-center rounded-full bg-white" style={box(1397, 16, 53, 53)}>
            <Bell className="size-5" strokeWidth={1.5} />
          </button>
          <button type="button" data-ref="settings" aria-label="Setări" className="grid place-items-center rounded-full bg-white" style={box(1450, 16, 53, 53)}>
            <Settings className="size-5" strokeWidth={1.5} />
          </button>
            </>
          )}

          {/* ---- Left column: the patient ---- */}
          {/* Left column bubbles follow DESIGN.md: one L1 fill, a very small shadow, GAP between them (patient app).
              /terapeut keeps the picture's flat fills and spacing. */}
          <Bubble data-ref="patient-card" aria-label="Pacient" at={patientApp ? [32, 96, LW, 196] : [31, 85, 273, 202]} radius={34} flat={!patientApp} fill={patientApp ? undefined : C.card}>
            {/* The patient's own skeleton in place of a photo: Lobby never sends images. The patient app drops it (Alex, 2026-12-05: cleaner). */}
            {!patientApp && (
              <div className="absolute overflow-hidden" style={{ left: 0, top: 14, width: 150, height: 188 }} aria-hidden>
                <div style={{ position: "absolute", left: -30, top: -6, width: 210, height: 400 }}>
                  <MotionFigure exercise="rotatie-externa-cu-banda" paused tone="ink" weight={1.7} floor={false} />
                </div>
              </div>
            )}
            <div className="absolute" style={{ left: patientApp ? padL : 124, top: patientApp ? 30 : 28 }}>
              <h1 className={cn("font-extrabold tracking-[-0.015em]", patientApp ? "text-[27px] leading-[28px]" : "text-[22px] leading-[23px]")}>
                {m.firstName}
                <br />
                {m.lastName}
              </h1>
              <div className={cn("mt-2", patientApp ? "text-[15px]" : "mt-1.5 text-[13px]")} style={{ color: mute }}>
                {m.shortDiagnosis}
              </div>
            </div>
            {patientApp ? (
              // L2 pills, each number with its word, 8 px apart.
              <div className="absolute flex gap-2" style={{ left: padL, top: 126 }}>
                <Pill className="h-[44px] gap-1 px-4 text-[14px]" title="Sesiuni făcute din cele planificate, ultimele 14 zile">
                  <NumberFlow value={m.patient.adherence} format={{ style: "percent", maximumFractionDigits: 0 }} locales="ro-RO" />
                  <span className="font-normal" style={{ color: mute }}>
                    făcute
                  </span>
                </Pill>
                <Pill className="h-[44px] gap-1 px-4 text-[14px]">
                  {m.patient.week ? (
                    <>
                      săpt. {m.patient.week}
                      <span className="font-normal" style={{ color: mute }}>
                        din 12
                      </span>
                    </>
                  ) : (
                    `din ${m.patient.since?.slice(0, 5)}`
                  )}
                </Pill>
              </div>
            ) : (
              <>
                <span className="absolute grid size-[45px] place-items-center rounded-full bg-white/70 text-[12px] font-semibold tnum" style={{ left: 126, top: 101 }} title="Sesiuni făcute din cele planificate, ultimele 14 zile">
                  <NumberFlow value={m.patient.adherence} format={{ style: "percent", maximumFractionDigits: 0 }} locales="ro-RO" />
                </span>
                <span className="absolute flex h-[45px] items-center rounded-full bg-white/70 px-3.5 text-[12px] font-semibold tnum" style={{ left: 174, top: 101 }}>
                  {m.patient.week ? `săpt. ${m.patient.week} / 12` : `din ${m.patient.since?.slice(0, 5)}`}
                </span>
              </>
            )}
          </Bubble>

          {/* The patient app drops this row (Alex, 2026-12-05: cleaner); Diagnostic takes its 64 px. */}
          {!patientApp && (
          <div data-ref="vitals-row" className="flex items-center rounded-[26px]" style={{ ...box(32, 289, 272, 52), background: C.row }}>
            <span className={cn("font-medium", patientApp ? "text-[16px]" : "text-[15px]")} style={{ paddingLeft: padL }}>
              Săptămâna asta
            </span>
            <span
              data-ref="vitals-chip-dark"
              className={cn("absolute flex items-center justify-center gap-1 rounded-full font-semibold text-white tnum", patientApp ? "text-[15px]" : "text-[13px]")}
              style={{ ...(patientApp ? { left: 158, top: 10, width: 66, height: 36 } : { left: 138, top: 10, width: 58, height: 31 }), background: C.dark }}
              title="Repetări făcute"
            >
              <Activity className="size-[15px]" strokeWidth={1.8} aria-hidden /> <NumberFlow value={m.patient.repsWeek} />
            </span>
            <span data-ref="vitals-chip-light" className={cn("absolute flex items-center justify-center gap-1 rounded-full bg-white font-semibold tnum", patientApp ? "text-[15px]" : "text-[13px]")} style={patientApp ? { left: 228, top: 10, width: 62, height: 36 } : { left: 198, top: 10, width: 64, height: 31 }} title="Repetări cu o greșeală">
              <AlertCircle className="size-4" strokeWidth={1.8} aria-hidden /> <NumberFlow value={m.patient.badRepsWeek} />
            </span>
          </div>
          )}

          <Bubble data-ref="op-card" aria-label="Diagnostic" at={patientApp ? [32, 308, LW, 270] : [32, 345, 272, 241]} flat={!patientApp} fill={patientApp ? undefined : C.row}>
            <div className={cn("absolute font-semibold", patientApp ? "text-[17px]" : "text-[15px]")} style={{ left: padL, top: 18 }}>
              Diagnostic
            </div>
            {!patientApp && <Minimize2 className="absolute size-[18px]" strokeWidth={1.5} style={{ left: 230, top: 18 }} aria-hidden />}
            <div className={cn("absolute w-[150px]", patientApp ? "text-[15px] leading-[21px]" : "text-[15px] leading-[21px]")} style={{ left: padL, top: patientApp ? 54 : 50 }}>
              <div style={{ color: mute }}>{m.patient.week ? "Operat" : "Prima vizită"}</div>
              <div className="font-semibold tnum">{m.patient.since}</div>
            </div>
            <div className="absolute text-[13px]" style={{ left: padL, top: patientApp ? 112 : 108, color: mute }}>
              Repetări pe zi
            </div>
            <div className="absolute" style={{ left: 0, top: patientApp ? 136 : 133 }}>
              {patientApp ? <RepsArea days={m.days} width={172} height={92} /> : <RepsChart days={m.trend} />}
            </div>
            {patientApp ? (
              // Dates in words, as the day strip below writes them.
              <div className="absolute flex w-[150px] justify-between text-[13px] tnum" style={{ left: padL, top: 238, color: mute }}>
                <span>{fmtDay(dayDate(0))}</span>
                <span>{fmtDay(dayDate(m.days.length - 1))}</span>
              </div>
            ) : (
              <div className="absolute flex w-[133px] justify-between text-[11px] tnum" style={{ left: 18, top: 210, color: C.grey }}>
                <span>21.11</span>
                <span>4.12</span>
              </div>
            )}
            {(() => {
              // Bones of the zone being treated, rendered from the same anatomy model (dev/render-knee).
              const zone = m.program.zone === "umar" || m.program.zone === "spate" ? m.program.zone : "genunchi";
              const alt = { genunchi: "Genunchiul drept", umar: "Umărul drept", spate: "Coloana lombară și bazinul" }[zone];
              const fills = zone !== "genunchi";
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/renders/${zone}-bones.png`}
                  alt={`${alt}, oasele, din modelul anatomic`}
                  className={cn("absolute", fills ? "object-cover" : "object-contain")}
                  style={{
                    left: patientApp ? 176 : 150,
                    top: patientApp ? 22 : 26,
                    width: patientApp ? 124 : 122,
                    height: patientApp ? 248 : 215,
                    ...(fills && { maskImage: "radial-gradient(ellipse 70% 62% at 58% 55%, #000 55%, transparent 100%)" }),
                  }}
                />
              );
            })()}
          </Bubble>

          {/* The patient app shows recovery milestones here instead of the band card (Alex, 2026-12-05: "more of an overview of the patient"). */}
          {patientApp && <RecoveryCard at={[32, 594, LW, 210]} />}
          {!patientApp && (
          <Bubble data-ref="equip-card" aria-label="Echipament" at={patientApp ? [32, 594, LW, 210] : [32, 590, 272, 210]} flat={!patientApp} fill={patientApp ? undefined : C.surface}>
            <div className={cn("absolute", patientApp ? "leading-[22px]" : "leading-[21px]")} style={{ left: padL, top: patientApp ? 83 : 18 }}>
              <div className={patientApp ? "text-[15px]" : "text-[15px]"} style={{ color: mute }}>
                {m.equipment?.name ?? "Echipament"}
              </div>
              <div className={cn("font-semibold", patientApp ? "text-[17px]" : "text-[15px]")}>{m.usesEquipment ? `în ${m.usesEquipment} ${m.usesEquipment === 1 ? "exercițiu" : "exerciții"}` : "fără"}</div>
            </div>
            {patientApp ? (
              <div className="absolute" style={{ left: LW - padL - 124, top: 43 }} title="Zilele cu exerciții cu banda, ultimele patru săptămâni">
                <BandRadial used={used.filter(Boolean).length} total={used.length} size={124} />
              </div>
            ) : (
              <>
                <div className="absolute" style={{ left: 0, top: 100, width: 272, height: 45, background: "#e9e9e6" }} aria-hidden />
                <div className="absolute" style={{ left: 14, top: 58 }}>
                  <DayRing used={used} live={liveDays} />
                </div>
                <div className="absolute flex w-[96px] justify-between text-[11px] tnum" style={{ left: 30, top: 120, color: C.grey }}>
                  <span>7.11</span>
                  <span>21.11</span>
                  <span>4.12</span>
                </div>
              </>
            )}
            {/* The patient app drops the product photo (Alex, 2026-12-05: cleaner); the card still opens Marketplace. */}
            {m.product && !patientApp && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.product.image} alt={m.product.name} className="absolute object-contain mix-blend-multiply" style={{ left: 168, top: 40, width: 100, height: 150, filter: "brightness(1.08) contrast(1.06)" }} />
            )}
            {/* For the patient this card is what they need: it opens the shop. */}
            {patientApp && (
              <Link
                href="#marketplace"
                aria-label={`${m.equipment?.name ?? "Echipament"}: vezi în Marketplace`}
                className="absolute inset-0 rounded-[30px] transition-colors hover:bg-white/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#121818]"
              />
            )}
          </Bubble>
          )}

          {/* The patient app drops the safety counts (they meant nothing to the patient) and sets the contact row on the timeline's line. */}
          {!patientApp && (
          <div data-ref="safety-row" className="rounded-[26px]" style={{ ...box(32, 805, 272, 63), background: C.row }}>
            <span className="absolute text-[15px] font-medium" style={{ left: 18, top: 20 }}>
              Siguranță
            </span>
            <span
              className="absolute flex items-center gap-1 rounded-full pr-2.5 pl-1.5 text-[13px] font-semibold text-white tnum"
              style={{ left: 149, top: 15, height: 33, background: C.dark }}
              title={`${SAFETY_QUESTIONS.length} întrebări de siguranță, toate cu „nu”`}
            >
              <Check className="size-4" strokeWidth={1.8} aria-hidden /> {SAFETY_QUESTIONS.length}
            </span>
            <span className="absolute flex items-center gap-1 rounded-full bg-white pr-2.5 pl-1.5 text-[13px] font-semibold tnum" style={{ left: 204, top: 15, height: 33 }} title="Semnale de alarmă">
              <AlertCircle className="size-4" strokeWidth={1.8} aria-hidden /> 0
            </span>
          </div>
          )}

          <Bubble as="div" data-ref="contact-row" className="overflow-visible" at={patientApp ? [32, 820, LW, 64] : [32, 872, 272, 49]} radius={26} flat={!patientApp} fill={patientApp ? undefined : C.row}>
            <span className="absolute text-[15px] font-medium" style={{ left: padL, top: patientApp ? 21 : 14 }}>
              {patientApp ? THERAPIST.name : "Contact"}
            </span>
            <a href="tel:" aria-label={patientApp ? `Sună-o pe ${THERAPIST.name}` : `Sună-l pe ${m.patient.name}`} className={cn("absolute grid place-items-center rounded-full text-white", patientApp ? "size-[40px]" : "size-[35px]")} style={{ left: patientApp ? 188 : 173, top: patientApp ? 12 : 7, background: C.dark, boxShadow: patientApp ? ELEV.inner : undefined }}>
              <Phone className="size-4" strokeWidth={1.7} />
            </a>
            <Link href={patientApp ? "#help" : `/terapeut/analize/${m.review.id}`} aria-label={patientApp ? "Scrie-i kinetoterapeutului" : "Scrie-i un mesaj"} className={cn("absolute grid place-items-center rounded-full bg-white", patientApp ? "size-[40px]" : "size-[35px]")} style={{ left: patientApp ? 238 : 215, top: patientApp ? 12 : 7, boxShadow: patientApp ? ELEV.inner : undefined }}>
              <MessageCircle className="size-4" strokeWidth={1.7} />
            </Link>
          </Bubble>

          {/* Every tab but Overview owns the centre and the right panel. */}
          {/* Tabs are laid out in 1920 x 900 patient-stage px (frame.tsx AREA). */}
          {view !== "overview" && <TabView view={view} m={m} />}

          {view === "overview" && (
            <>
          {/* Centre column moves right with the tabs on the patient stage. */}
          <div className="absolute top-0" style={{ left: patientApp ? PATIENT_DX : 0 }}>
          {/* ---- Centre: the body ---- */}
          {/* On the 900-tall patient stage the canvas stops at the stage's foot, so the page doesn't scroll. */}
          <div data-ref="figure" style={box(FIG.x, FIG.y, FIG.w, patientApp ? PH - FIG.y : FIG.h)}>
            <MuscleFigure markers={markers} zoom={zoom} rotate={rotate} onPick={(k) => setFocus(k as BodyPoint)} onExpandedMove={onExpandedMove} />
          </div>
          {/* Lower legs fade into a frosted band, as in the picture. */}
          <div aria-hidden className="pointer-events-none absolute" style={{ left: 380, top: 738, width: 210, height: 74, backdropFilter: "blur(6px)", background: "linear-gradient(180deg, rgba(236,236,232,0) 0%, rgba(236,236,232,0.75) 35%, rgba(236,236,232,0.75) 70%, rgba(236,236,232,0) 100%)" }} />
          {connector && !patientApp && (
            <svg aria-hidden className="pointer-events-none absolute top-0 left-0" width={W} height={H} style={{ zIndex: 10 }}>
              <path data-connector d={connector} fill="none" stroke="#ffffff" strokeWidth={1.6} />
            </svg>
          )}
          <button type="button" data-ref="zoom-in" aria-label="Apropie" onClick={() => setZoom((z) => Math.min(2, z + 1))} className="grid place-items-center rounded-full" style={{ ...box(323, 582, 53, 53), background: C.row }}>
            <Plus className="size-5" strokeWidth={1.5} />
          </button>
          <button type="button" data-ref="zoom-out" aria-label="Depărtează" onClick={() => setZoom((z) => Math.max(0, z - 1))} className="grid place-items-center rounded-full" style={{ ...box(323, 635, 53, 53), background: C.row }}>
            <Minus className="size-5" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            data-ref="rotate"
            aria-label={rotate ? "Oprește rotirea" : "Rotește corpul"}
            aria-pressed={rotate}
            onClick={() => setRotate((r) => !r)}
            className="grid place-items-center rounded-full"
            style={{ ...box(463, 742, 52, 52), background: rotate ? C.lime : "rgba(240,240,236,0.92)", zIndex: 11 }}
          >
            <MoveHorizontal className="size-[18px]" strokeWidth={1.5} />
          </button>
          </div>

          {/* ---- Right: the sent set ---- */}
          {patientApp ? (
            <SentSetPanel m={m} activeTab={activeTab} onTab={setTab} />
          ) : (
          <>
          <Link href={patientApp ? "#plan" : "/terapeut"} data-ref="tab-home" aria-label="Toate exercițiile" className="grid place-items-center rounded-full bg-white" style={box(661, 104, 53, 53)}>
            <House className="size-[18px]" strokeWidth={1.5} />
          </Link>
          {/* Tabs: the picture's widths are the minimum; a longer exercise name widens its tab. */}
          <div className="absolute flex items-center gap-1" style={{ left: 716, top: 104, height: 53 }}>
            {m.tabs.map((slug, i) => {
              const on = slug === activeTab;
              const label = TAB_LABEL[slug] ?? slug;
              const minW = [94, 134, 119, 122][i] ?? 110;
              return (
                <button
                  key={slug}
                  type="button"
                  data-ref={on ? "tab-active" : `tab-${i + 2}`}
                  aria-pressed={on}
                  onClick={() => setTab(slug)}
                  className="flex h-[53px] shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-[13.5px] whitespace-nowrap"
                  style={{ minWidth: minW, background: on ? C.dark : C.row, color: on ? "#fff" : C.ink }}
                >
                  {slug === sentTab ? <FileText className="size-4" strokeWidth={1.5} aria-hidden /> : <Repeat className="size-4" strokeWidth={1.5} aria-hidden />}
                  {label}
                </button>
              );
            })}
            {/* The patient doesn't add exercises; the physio does. */}
            {!patientApp && (
              <Link href="/start" data-ref="tab-add" aria-label="Adaugă un exercițiu" className="ml-1.5 grid size-[53px] shrink-0 place-items-center rounded-full" style={{ background: C.lime }}>
                <Plus className="size-5" strokeWidth={1.6} />
              </Link>
            )}
          </div>

          <section data-ref="right-panel" aria-label="Setul trimis" className="rounded-l-[34px]" style={{ ...box(663, 168, 873, 644), background: C.panel }} />

          <div data-ref="visit-card" className="rounded-[30px]" style={{ ...box(663, 171, 295, 141), background: C.surface }}>
            <div className="absolute text-[14px] tnum" style={{ left: 73, top: 27 }}>
              {activeTab === sentTab ? m.date : "fără set nou"}
            </div>
            <h2 className="absolute text-[30px] leading-[33px] font-light tracking-[-0.01em]" style={{ left: 72, top: 54 }}>
              {visitTitle}
              <br />
              {TAB_LABEL[activeTab]}
            </h2>
          </div>
          <button
            type="button"
            data-ref="visit-close"
            aria-label={expandedPoint ? "Ascunde legătura cu corpul" : "Arată pe corp"}
            onClick={() => setFocus(expandedPoint ? null : "auto")}
            className="grid place-items-center rounded-full"
            style={{ ...box(659, 166, 56, 56), background: C.lime, zIndex: 12 }}
          >
            <X className="size-5" strokeWidth={1.5} />
          </button>

          <div data-ref="contact-pill" className="rounded-full" style={{ ...box(982, 190, 169, 54), background: C.surface }}>
            <span className="absolute grid size-[38px] place-items-center rounded-full text-[12px] font-bold" style={{ left: 8, top: 8, background: "#c9c9c1" }}>
              {patientApp ? THERAPIST.initials : m.patient.initials}
            </span>
            <div className="absolute leading-tight whitespace-nowrap" style={{ left: 54, top: 10 }}>
              <div className="text-[11px]" style={{ color: C.grey }}>
                {patientApp ? "Kinetoterapeutul tău" : "Trimis de"}
              </div>
              <div className="text-[13px] font-semibold">{patientApp ? THERAPIST.name : m.patient.name}</div>
            </div>
          </div>
          <a href="tel:" data-ref="contact-call" aria-label={patientApp ? `Sună-o pe ${THERAPIST.name}` : `Sună-l pe ${m.patient.name}`} className="grid place-items-center rounded-full" style={{ ...box(1154, 190, 53, 53), background: C.surface }}>
            <Phone className="size-[17px]" strokeWidth={1.5} />
          </a>
          <Link href={patientApp ? "#help" : `/terapeut/analize/${m.review.id}`} data-ref="contact-msg" aria-label={patientApp ? "Scrie-i kinetoterapeutului" : "Răspunde la set"} className="grid place-items-center rounded-full" style={{ ...box(1209, 190, 53, 53), background: C.surface }}>
            <MessageCircle className="size-[17px]" strokeWidth={1.5} />
          </Link>

          {!patientApp && (
            <div data-ref="meta-1" className="grid place-items-center rounded-b-[18px] text-center text-[12px] leading-tight tnum" style={{ ...box(1328, 172, 88, 61), background: "#f6f6f4" }}>
              {m.time ? `ora ${m.time}` : m.date}
            </div>
          )}
          <div data-ref="meta-2" className="grid place-items-center rounded-b-[18px] text-center text-[11.5px] leading-tight" style={{ ...box(1419, 172, 88, 61), background: "#f6f6f4", color: C.grey }}>
            Date
            <br />
            demonstrative
          </div>

          {(() => {
            const widths = [108, 112, 109, 148];
            return m.chips.map((c, i) => {
              const left = 982 + widths.slice(0, i).reduce((a, w) => a + w + 1, 0);
              return (
                <div
                  key={c.label}
                  data-ref={`chip-${i + 1}`}
                  className="flex items-center justify-center gap-2.5 rounded-full text-[14px] font-medium"
                  style={{ ...box(left, 257, widths[i], 52), background: c.on ? "#fefefe" : "#f5f5f2" }}
                >
                  {c.label}
                  <span className="grid size-[24px] place-items-center rounded-full text-[10.5px] font-semibold tnum" style={{ background: c.on ? C.lime : "#e6e6e2", color: c.on ? C.ink : C.grey }}>
                    <NumberFlow value={Number(c.value)} format={{ minimumIntegerDigits: 2 }} />
                  </span>
                </div>
              );
            });
          })()}

          <div className="absolute text-[13px] font-semibold" style={{ left: 682, top: 337 }}>
            {patientApp ? "Seturile tale" : "Seturi trimise"}
          </div>
          {m.sets.map((st, i) => (
            <Link
              key={st.date + st.exercise}
              href={patientApp ? "#plan" : st.newest ? `/terapeut/analize/${m.review.id}` : "/terapeut"}
              data-ref={`rec-${i + 1}`}
              className="rounded-[28px] text-white"
              style={{ ...box(685, [365, 511, 655][i], 146, i === 2 ? 142 : 139), background: "old" in st && st.old ? C.recOld : C.rec }}
            >
              <span className="absolute grid size-[40px] place-items-center rounded-full bg-white/25" style={{ left: 12, top: 12 }}>
                <PlayCircle className="size-[17px]" strokeWidth={1.5} aria-hidden />
              </span>
              <span className="absolute text-[11px] tnum" style={{ right: 14, top: 22 }}>
                {st.date.slice(0, 10)}
              </span>
              <span className="absolute w-[124px] text-[14.5px] leading-[17px] font-medium" style={{ left: 14, bottom: 40 }}>
                {st.exercise}
              </span>
              <span className="absolute flex items-center gap-3 text-[12px] tnum" style={{ left: 14, bottom: 14 }}>
                <span className="flex items-center gap-1">
                  <Activity className="size-3.5" strokeWidth={1.8} aria-hidden /> {st.reps}
                </span>
                <span className="flex items-center gap-1">
                  <AlertCircle className="size-3.5" strokeWidth={1.8} aria-hidden /> {st.bad}
                </span>
              </span>
            </Link>
          ))}

          <div className="absolute text-[13px] font-semibold" style={{ left: 880, top: 337 }}>
            Greșeli în set
          </div>
          {m.issues.map((it, i) => (
            <article key={it.rule} data-ref={`issue-${i + 1}`} className="rounded-[26px]" style={{ ...box(i === 0 ? 880 : 1183, 363, i === 0 ? 295 : 191, 190), background: C.issue }}>
              <h3 className={cn("absolute text-[17px] leading-[21px] font-medium", i === 0 ? "w-[180px]" : "w-[105px]")} style={{ left: 19, top: 18 }}>
                {it.title}
              </h3>
              <span className="absolute text-[11px] tnum" style={{ right: 17, top: 23 }}>
                {it.reps.length ? `rep. ${it.reps.join(", ")}` : "alte seturi"}
              </span>
              <p className="absolute text-[12.5px] leading-[19px]" style={{ left: 19, right: 17, top: i === 0 ? 70 : 70, color: "#3f4443" }}>
                {patientApp ? it.text.replace("Pacientul scrie:", "Ai scris:") : it.text}
              </p>
            </article>
          ))}
          {!patientApp && (
            <Link href={`/terapeut/analize/${m.review.id}`} data-ref="issue-add" aria-label="Adaugă o notă" className="grid place-items-center rounded-full" style={{ ...box(1383, 430, 53, 53), background: "#f4f4f2" }}>
              <Plus className="size-5" strokeWidth={1.5} />
            </Link>
          )}

          <div className="absolute text-[13px] font-semibold" style={{ left: 880, top: 570 }}>
            Recomandat
          </div>
          {(() => {
            const slots = [
              [880, 174],
              [1060, 149],
            ];
            return m.recommended.slice(0, 2).map((e, i) => {
              const label = TAB_LABEL[e.slug] ?? e.name;
              const [left, w] = slots[i];
              return (
                <Link key={e.slug} href={`/exercitiu/${e.slug}`} data-ref={`rec-chip-${i + 1}`} className="flex items-center justify-center rounded-full text-[15px]" style={{ ...box(left, 594, w, 53), background: "#f6f6f4" }}>
                  {label}
                </Link>
              );
            });
          })()}
          {!patientApp && (
            <Link href="/start" data-ref="rec-chip-add" aria-label="Adaugă în program" className="grid place-items-center rounded-full" style={{ ...box(1216, 594, 53, 53), background: C.surface }}>
              <Plus className="size-5" strokeWidth={1.5} />
            </Link>
          )}

          <div className="absolute text-[13px] font-semibold" style={{ left: 880, top: 664 }}>
            Repetări cu greșeli
          </div>
          {patientApp && (
            <div className="absolute" style={{ left: 880, top: 694 }}>
              <RepTracker reps={m.rec.reps} words={new Map(m.pins.map((p) => [p.n, p.word]))} width={620} />
            </div>
          )}
          {!patientApp && m.pins.slice(0, 4).map((p, i) => {
            const X = [882, 1018, 1174, 1306][i];
            const Y = [690, 732, 703, 747][i];
            return (
              <div key={p.n} data-ref={i === 0 ? "pin-1" : undefined}>
                <span className="absolute w-px" style={{ left: X + 18, top: Y + 18, height: 795 - Y - 18, background: "#3b4040" }} aria-hidden />
                <span data-ref={i === 0 ? "pin-1-label" : undefined} className="absolute flex items-center rounded-full bg-white pr-4 text-[13.5px] whitespace-nowrap" style={{ left: X + 9, top: Y - 2, height: 40, paddingLeft: 36 }}>
                  Rep. {p.n} · {p.word}
                </span>
                <span className="absolute grid size-[36px] place-items-center rounded-full" style={{ left: X, top: Y, background: C.dark }} aria-hidden>
                  <span className="size-[11px] rounded-full bg-white" />
                </span>
              </div>
            );
          })}
          {!patientApp && (
          <Link
            href={patientApp ? "#help" : `/terapeut/analize/${m.review.id}`}
            data-ref="pin-add"
            aria-label={m.pins.length > 4 ? `Încă ${m.pins.length - 4} repetări` : "Deschide analiza"}
            className="grid place-items-center rounded-full bg-white text-[13px] font-semibold"
            style={box(1449, 695, 51, 51)}
          >
            {m.pins.length > 4 ? `+${m.pins.length - 4}` : <Plus className="size-5" strokeWidth={1.5} />}
          </Link>
          )}
          {!patientApp && <span className="absolute w-px" style={{ left: 1474, top: 746, height: 49, background: "#d9d9d5" }} aria-hidden />}
          </>
          )}
            </>
          )}

          {/* ---- Bottom: days ---- */}
          {/* The patient app has no day strip (Alex removed it, 2026-12-05): the panels run down to the contact row instead. */}
          {patientApp ? null : (
          <>
          <div data-ref="timeline-track" className="rounded-full" style={{ ...box(335, 829, 1046, 60), background: C.row }} />
          <div data-ref="timeline-range" className="rounded-full" style={{ ...box(341, 831, Math.round(119 + step), 57), background: C.dark }}>
            <span className="absolute top-[16px] left-[11px] h-[25px] w-[2px] rounded-full bg-white/90" />
            <span className="absolute top-[16px] right-[11px] h-[25px] w-[2px] rounded-full bg-white/90" />
          </div>
          {timelineDays.map((d, i) => {
            const cx = 380 + i * step;
            const total = d.ok + d.bad;
            const inRange = i < 2;
            const n = total === 0 ? 1 : Math.min(4, 1 + Math.floor(total / 12));
            return (
              <div key={d.day}>
                <div className="absolute flex items-center" style={{ left: cx - n * 7 - 4, top: 840, height: 22 }} aria-hidden>
                  {Array.from({ length: n }, (_, k) => {
                    const size = total === 0 ? 8 : 12 + ((k * 5 + total) % 9);
                    return <span key={k} className="-mr-1.5 rounded-full" style={{ width: size, height: size, background: inRange ? "#5f6564" : "#d3d3cf" }} />;
                  })}
                </div>
                <span data-day-label className="absolute -translate-x-1/2 text-[12px] tnum" style={{ left: cx, top: 866, color: inRange ? "#ffffff" : C.grey }}>
                  {d.day}
                </span>
              </div>
            );
          })}
          <button type="button" data-ref="timeline-in" aria-label="Mai puține zile" onClick={() => setDayCount((c) => Math.max(7, c - 3))} className="grid place-items-center rounded-full bg-white" style={box(1379, 829, 60, 60)}>
            <Plus className="size-5" strokeWidth={1.5} />
          </button>
          <button type="button" data-ref="timeline-out" aria-label="Mai multe zile" onClick={() => setDayCount((c) => Math.min(14, c + 2))} className="grid place-items-center rounded-full bg-white" style={box(1440, 829, 60, 60)}>
            <Minus className="size-5" strokeWidth={1.5} />
          </button>
          </>
          )}
          </>
          )}
        </div>
      </div>
    </div>
  );
}
