// Every number on the plan screen, computed from the sample data (nothing typed in by hand).
import { DIAGNOSES, PREVENTION_PROGRAM, PROGRAMS, SOURCES, ZONES, exercitii, type Diagnosis, type Program, type ZoneKey } from "@/lib/data/catalog";
import { LIVE_SESSIONS, PLAN, REPS_14_DAYS, type LiveSession } from "@/lib/data/sample";
import type { PatientState } from "@/lib/store";

/** The sample month is December 2026 and the sample history ends on 4 December. */
export const TODAY = new Date(2026, 11, 4);
export const MONTH = new Date(2026, 11, 1);

/** "2026-12-05" from a local date (never toISOString: it shifts the day in UTC+2). */
export function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function fromKey(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Romanian count with "de" where the language needs it: "7 repetări", "229 de repetări", "o repetare". */
export function nr(n: number, one: string, many: string) {
  if (n === 1) return one;
  const r = n % 100;
  return n !== 0 && (r === 0 || r >= 20) ? `${n} de ${many}` : `${n} ${many}`;
}

/** "a, b și c" */
export function andList(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} și ${items[items.length - 1]}`;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// ---- reps over the last 14 days ----

type Day = (typeof REPS_14_DAYS)[number];
const sum = (days: Day[], k: "ok" | "bad") => days.reduce((a, d) => a + d[k], 0);
const active = (d: Day) => d.ok + d.bad > 0;

export function repStats() {
  const days = REPS_14_DAYS;
  const half = Math.floor(days.length / 2);
  const prev = days.slice(0, half);
  const last = days.slice(half);
  const lastOk = sum(last, "ok");
  const lastBad = sum(last, "bad");
  const prevOk = sum(prev, "ok");
  const prevBad = sum(prev, "bad");
  const lastTotal = lastOk + lastBad;
  const prevTotal = prevOk + prevBad;
  const share = lastTotal ? Math.round((lastOk / lastTotal) * 100) : 0;
  const prevShare = prevTotal ? Math.round((prevOk / prevTotal) * 100) : 0;
  const activeDays = days.filter(active).length;
  const skipped = days.filter((d) => !active(d)).map((d) => d.day);
  const firstDay = days.find(active);
  const lastDay = [...days].reverse().find(active);
  return {
    days,
    lastOk,
    lastBad,
    lastTotal,
    prevBad,
    prevTotal,
    share,
    prevShare,
    /** Out of ten, for plain sentences ("9 din 10"). */
    shareOfTen: Math.round(share / 10),
    activeDays,
    totalDays: days.length,
    skipped,
    badDrop: prevBad - lastBad,
    firstDay,
    lastDay,
  };
}

export type RepStats = ReturnType<typeof repStats>;

/** One-line takeaway for the chart, written from the first and last day with exercises. */
export function chartTakeaway(s: RepStats) {
  if (!s.firstDay || !s.lastDay || s.firstDay === s.lastDay) return "Încă nu sunt destule zile cu exerciții ca să vedem o schimbare.";
  const move = (a: number, b: number) => (b > a ? `au crescut de la ${a} la ${b}` : b < a ? `au scăzut de la ${a} la ${b}` : `au rămas la ${a}`);
  return `Din ${s.firstDay.day} până pe ${s.lastDay.day}, repetările corecte pe zi ${move(s.firstDay.ok, s.lastDay.ok)}, iar cele cu greșeli ${move(s.firstDay.bad, s.lastDay.bad)}.`;
}

/** The page lead: what the last week shows, in one sentence. */
export function leadLine(s: RepStats) {
  const fewer =
    s.badDrop > 1
      ? `, cu ${nr(s.badDrop, "", "greșeli")} mai puține decât în săptămâna dinainte`
      : s.badDrop === 1
        ? ", cu o greșeală mai puțin decât în săptămâna dinainte"
        : "";
  return `În ultimele 7 zile ai făcut ${nr(s.lastTotal, "o repetare", "repetări")}, ${s.shareOfTen} din 10 fără greșeli${fewer}.`;
}

// ---- the patient's case ----

export type PatientCase = {
  mode: "preventie" | "recuperare";
  zone: ZoneKey;
  zoneName: string;
  diagnosis: Diagnosis | null;
  program: Program;
  /** Week after surgery, only when the diagnosis says it ("săptămâna 6"). */
  week: number | null;
  /** Only known for the sample case shown on the 3D knee. */
  side: string | null;
  knee: boolean;
  callout: { title: string; detail: string } | null;
  subtitle: string;
  chip: string;
  sourceTitle: string;
  sourceUrl: string;
};

export function patientCase(s: PatientState): PatientCase {
  const diagnosis = s.mode === "recuperare" && s.diagnosis ? (DIAGNOSES.find((d) => d.key === s.diagnosis) ?? null) : null;
  const zone = diagnosis?.zone ?? s.zone;
  const program = diagnosis ? PROGRAMS[diagnosis.program] : PROGRAMS[PREVENTION_PROGRAM[zone]];
  const zoneName = ZONES.find((z) => z.key === zone)?.name ?? "";
  const weekMatch = diagnosis?.detail.match(/săptămâna (\d+)/);
  const week = weekMatch ? Number(weekMatch[1]) : null;
  const isSample = diagnosis?.key === "lia-s6";
  const knee = !!diagnosis && zone === "genunchi";
  const callout = !knee
    ? null
    : isSample
      ? { title: "Ligament încrucișat anterior, dreapta", detail: "Săptămâna 6 după operație" }
      : { title: diagnosis.name, detail: cap(diagnosis.detail) };
  const source = SOURCES[program.source];
  return {
    mode: diagnosis ? "recuperare" : "preventie",
    zone,
    zoneName,
    diagnosis,
    program,
    week,
    side: isSample ? "Dreapta" : null,
    knee,
    callout,
    subtitle: diagnosis ? `${diagnosis.name}, ${diagnosis.detail}` : `Prevenție pentru ${zoneName.toLowerCase()}, ${exercitii(program.exercises.length)}`,
    chip: diagnosis ? "În recuperare" : "Prevenție",
    sourceTitle: `${source.title}, ${source.publisher}`,
    sourceUrl: source.url,
  };
}

// ---- subscription ----

export function planLeft(s: PatientState) {
  return { live: Math.max(0, PLAN.liveHours - s.usedLive), reviews: Math.max(0, PLAN.reviews - s.usedReviews) };
}

export function planIncludes() {
  return `Include exerciții nelimitate, ${nr(PLAN.liveHours, "o oră live", "ore live")} și ${nr(PLAN.reviews, "o analiză", "analize")} pe lună.`;
}

// ---- live sessions ----

export const SESSION_DAYS = [...new Set(LIVE_SESSIONS.map((l) => l.date))].map(fromKey);

export function sessionsOn(d: Date | undefined): LiveSession[] {
  if (!d) return [];
  const k = dayKey(d);
  return LIVE_SESSIONS.filter((l) => l.date === k).sort((a, b) => a.time.localeCompare(b.time));
}

/** The first session on or after the given day. */
export function nextSessionFrom(d: Date) {
  const k = dayKey(d);
  return [...LIVE_SESSIONS].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).find((l) => l.date >= k) ?? null;
}

const fmtDay = new Intl.DateTimeFormat("ro-RO", { weekday: "long", day: "numeric", month: "long" });

/** "Sâmbătă, 5 decembrie" */
export function longDay(d: Date) {
  return cap(fmtDay.format(d));
}

/** "azi", "mâine" or null, relative to the sample's today. */
export function relativeDay(d: Date) {
  const diff = Math.round((fromKey(dayKey(d)).getTime() - TODAY.getTime()) / 86_400_000);
  return diff === 0 ? "azi" : diff === 1 ? "mâine" : null;
}
