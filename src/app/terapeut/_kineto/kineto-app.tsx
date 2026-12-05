"use client";

// The kineto (therapist) app at /terapeut, in the patient app's look (plan: docs/plan/kineto.md). Same 1920 x 900
// stage scaled by innerWidth/1920, the same top bar with the therapist's tabs, and the open tab in the URL hash.
// Built so far: Calendar (mock 1502). The other tabs wait for Alex's picks and say so in one line.
import "@/components/lobby/tokens.css";
import { ArrowRight, CalendarDays, LayoutGrid, MessageCircle, Users, Video } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { THERAPIST } from "@/lib/data/sample";
import { PH, PW } from "../_overview/frame";
import { BAR_H, TopBar, type BarTab } from "../_overview/today/top-bar";
import { AREA, ZOOM } from "../_overview/today/today";
import { T } from "../_overview/today/tokens";
import { KinetoCalendar } from "./calendar";
import { ROOM } from "./data";

const TABS: BarTab[] = [
  { view: "overview", label: "Overview", icon: LayoutGrid },
  { view: "pacienti", label: "Pacienți", icon: Users },
  { view: "calendar", label: "Calendar", icon: CalendarDays },
  { view: "meet", label: "Meet", icon: Video },
];
const CHAT: BarTab = { view: "chat", label: "Chat", icon: MessageCircle };
const VIEWS = [...TABS.map((t) => t.view), CHAT.view];
/** The built tab opens when the URL has no hash. */
const HOME = "calendar";
const MENU = [{ href: "/autentificare", label: "Schimbă contul" }];

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function subscribeResize(cb: () => void) {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
}
const scale = () => window.innerWidth / PW;

/** Tabs not built yet: what they will hold, and the working screen nearest to it. */
const SOON: Record<string, { title: string; line: string; link?: { href: string; label: string } }> = {
  overview: {
    title: "Overview",
    line: "Progresul și diagnosticul fiecărui pacient al tău, pe o singură pagină. În lucru.",
    link: { href: "/terapeut/pacient/andrei", label: "Deschide fișa unui pacient" },
  },
  pacienti: {
    title: "Pacienți",
    line: "Lista pacienților tăi și codul cu care se asociază cu tine. În lucru.",
    link: { href: "/terapeut/pacient/andrei", label: "Deschide fișa unui pacient" },
  },
  meet: {
    title: "Meet",
    line: "Pornești ședința de aici și pacienții primesc invitația în fereastra lor. În lucru.",
    link: { href: `/meeting/${ROOM}`, label: "Intră în camera ședințelor" },
  },
  chat: { title: "Chat", line: "Mesajele pe care pacienții ți le scriu din fereastra lor de Help. În lucru." },
};

function Soon({ view }: { view: string }) {
  const s = SOON[view];
  return (
    <div data-ref={`kineto-${view}`} className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      <div className="absolute" style={{ left: 44, top: 44 }}>
        <h1 className="text-[41px] leading-[45px] font-semibold tracking-[-0.025em] whitespace-nowrap" style={{ color: T.ink }}>
          {s.title}
        </h1>
        <p className="mt-[12px] text-[17px] tracking-[0.005em] whitespace-nowrap" style={{ color: T.mute }}>
          {s.line}
        </p>
        {s.link && (
          <Link href={s.link.href} className="lb-control lb-fill-outline mt-[28px] inline-flex h-[52px] items-center gap-[8px] rounded-full px-[22px] text-[16px] font-medium">
            {s.link.label}
            <ArrowRight className="size-[18px]" strokeWidth={1.8} aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}

export function KinetoApp() {
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash.slice(1), () => "");
  const view = VIEWS.includes(hash) ? hash : HOME;
  const s = useSyncExternalStore(subscribeResize, scale, () => 1);
  return (
    <div className="h-dvh overflow-x-hidden overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ background: T.page }}>
      <div className="relative" style={{ width: PW * s, height: PH * s }}>
        <div data-lobby="" data-app="kineto" className="absolute top-0 left-0 font-sans" style={{ width: PW, height: PH, transform: `scale(${s})`, transformOrigin: "0 0", color: T.ink }}>
          <TopBar view={view} initials={THERAPIST.initials} name={THERAPIST.name} tabs={TABS} help={CHAT} menuItems={MENU} home={`#${HOME}`} />
          {view === "calendar" ? <KinetoCalendar /> : <Soon view={view} />}
        </div>
      </div>
    </div>
  );
}
