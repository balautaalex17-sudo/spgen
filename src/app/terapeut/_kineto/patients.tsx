"use client";

// Kineto Pacienți as a table (Alex, 2026-12-05: mock 2003 "like this without code"; after comp 1954 and ref 1906).
// There is no code: every patient gets an assigned therapist ("fără cod, pacientul primește un terapeut desemnat").
// Same geometry as Calendar: a 2043 x 885 area at ZOOM under the 68 bar, 44 edges, one card from y 133 (44 under the title, Alex: "fix spacing gap") to 759 across
// the whole width. The toolbar searches by name or diagnosis, "Zonă" filters by body zone, "Cu tine din" flips the
// order (newest or oldest first). Rows open the patient's file where one exists (the four sample files, as in Chat).
// All of it is sample data, and the screen says so.
import { ChevronRight, CirclePlus, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { box } from "../_overview/frame";
import { BAR_H } from "../_overview/today/top-bar";
import { AREA, ZOOM } from "../_overview/today/today";
import { SH, T } from "../_overview/today/tokens";
import { ZONE_LABEL, type Zone } from "./data";
import { ASSIGNED, isToday, type Assigned } from "./roster";

const MONTHS = ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"];
const hm = (d: Date) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const ZONES = Object.keys(ZONE_LABEL) as Zone[];

const CW = AREA.w - 88;
const ROW = 60;
/** Column widths in area px; 0 takes the rest. */
const COLS: { label: string; w: number; cell: (p: Assigned) => React.ReactNode }[] = [
  {
    label: "Nume",
    w: 270,
    cell: (p) => (
      <span className="flex items-center gap-[12px]">
        <span className="grid size-[36px] shrink-0 place-items-center rounded-full text-[12px] font-semibold" style={{ background: isToday(p.since) ? T.yellow : T.well }}>
          {p.initials}
        </span>
        <b className="font-semibold">{p.name.split(" ").slice(1).join(" ")}</b>
      </span>
    ),
  },
  { label: "Prenume", w: 170, cell: (p) => p.name.split(" ")[0] },
  { label: "Vârstă", w: 120, cell: (p) => `${p.age} de ani` },
  { label: "Diagnostic", w: 0, cell: (p) => p.diagnosis },
  { label: "Zonă", w: 150, cell: (p) => ZONE_LABEL[p.zone] },
  {
    label: "Cu tine din",
    w: 190,
    cell: (p) => (isToday(p.since) ? <b className="font-semibold">azi, {hm(p.since)}</b> : `${p.since.getDate()} ${MONTHS[p.since.getMonth()]}`),
  },
  { label: "Ultimul antrenament", w: 210, cell: (p) => <span style={{ color: T.mute }}>{p.lastWorkout}</span> },
];
const cellStyle = (w: number): React.CSSProperties => (w ? { width: w, flex: "none" } : { flex: 1 });

export function KinetoPatients() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [zone, setZone] = useState<Zone | null>(null);
  const [zoneOpen, setZoneOpen] = useState(false);
  const [oldest, setOldest] = useState(false);

  const rows = ASSIGNED.filter((p) => (!zone || p.zone === zone) && (!q.trim() || fold(`${p.name} ${p.diagnosis}`).includes(fold(q.trim()))));
  if (oldest) rows.reverse();
  const open = (p: Assigned) => p.hasFile && router.push(`/terapeut/pacient/${p.id}`);

  return (
    <div data-ref="kineto-pacienti" className="absolute" style={{ left: 0, top: BAR_H, width: AREA.w, height: AREA.h, transform: `scale(${ZOOM})`, transformOrigin: "0 0" }}>
      {/* The Overview's line grid, fading out from the table. */}
      <div
        aria-hidden
        data-ref="bg-grid"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.1) 1px, transparent 1px), linear-gradient(rgb(21 25 28 / 0.045) 1px, transparent 1px), linear-gradient(90deg, rgb(21 25 28 / 0.045) 1px, transparent 1px)",
          backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
          maskImage: "radial-gradient(ellipse 1100px 640px at 1000px 470px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 1100px 640px at 1000px 470px, #000 0%, rgb(0 0 0 / 0.55) 45%, transparent 100%)",
        }}
      />

      {/* ---- Heading: the tabs' shared title, 44 down the area ---- */}
      <div data-ref="pacienti-lead" className="absolute" style={{ left: 44, top: 44 }}>
        <h1 className="text-[41px] leading-[45px] font-semibold tracking-[-0.025em] whitespace-nowrap" style={{ color: T.ink }}>
          Pacienți
        </h1>
      </div>

      {/* ---- The table ---- */}
      <section data-ref="pacienti-table" aria-label="Pacienții tăi" style={{ ...box(44, 133, CW, 626), background: T.card, borderRadius: 28, boxShadow: SH.card, color: T.ink }}>
        {/* Toolbar */}
        <label
          data-ref="pacienti-search"
          className="absolute flex items-center gap-[10px] rounded-full px-[18px] focus-within:outline-2 focus-within:outline-offset-2"
          style={{ ...box(24, 20, 380, 46), boxShadow: `inset 0 0 0 1px ${T.hair}, ${SH.control}`, color: T.mute, outlineColor: T.ink }}
        >
          <Search className="size-[18px] shrink-0" strokeWidth={1.8} aria-hidden />
          <span className="sr-only">Caută un pacient</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Caută după nume sau diagnostic"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#56595d]"
            style={{ color: T.ink }}
          />
        </label>
        <div className="absolute flex gap-[10px]" style={{ left: 420, top: 21 }}>
          <div className="relative">
            <button
              type="button"
              data-ref="zone-filter"
              aria-expanded={zoneOpen}
              onClick={() => setZoneOpen((o) => !o)}
              className="lb-control lb-fill-outline flex h-[44px] items-center gap-[8px] rounded-full px-[18px] text-[15px] font-medium"
            >
              <CirclePlus className="size-[17px]" strokeWidth={1.8} aria-hidden />
              {zone ? ZONE_LABEL[zone] : "Zonă"}
            </button>
            {zoneOpen && (
              <div role="menu" data-ref="zone-menu" className="absolute z-10 mt-[8px] flex w-[200px] flex-col rounded-[20px] p-[6px]" style={{ background: T.card, boxShadow: SH.cardHover }}>
                {[null, ...ZONES].map((z) => (
                  <button
                    key={z ?? "all"}
                    type="button"
                    role="menuitemradio"
                    aria-checked={zone === z}
                    onClick={() => {
                      setZone(z);
                      setZoneOpen(false);
                    }}
                    className="lb-control lb-fill-ghost flex h-[40px] items-center justify-between rounded-[14px] px-[14px] text-left text-[15px]"
                    style={zone === z ? { fontWeight: 600 } : undefined}
                  >
                    {z ? ZONE_LABEL[z] : "Toate zonele"}
                    <span className="text-[14px]" style={{ color: T.mute }}>
                      {z ? ASSIGNED.filter((p) => p.zone === z).length : ASSIGNED.length}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {zone && (
            <button type="button" data-ref="zone-clear" onClick={() => setZone(null)} aria-label="Toate zonele" className="lb-control lb-fill-outline grid size-[44px] place-items-center rounded-full">
              <X className="size-[16px]" strokeWidth={1.8} aria-hidden />
            </button>
          )}
          <button
            type="button"
            data-ref="order"
            onClick={() => setOldest((o) => !o)}
            aria-label={oldest ? "Cei mai vechi primii" : "Cei mai noi primii"}
            className="lb-control lb-fill-outline flex h-[44px] items-center gap-[8px] rounded-full px-[18px] text-[15px] font-medium"
          >
            <CirclePlus className="size-[17px]" strokeWidth={1.8} aria-hidden />
            Cu tine din{oldest ? ": cei mai vechi" : ""}
          </button>
        </div>
        <p className="absolute flex items-center gap-[10px] text-[15px]" style={{ right: 40, top: 32, color: T.mute }}>
          {rows.length === ASSIGNED.length ? `${ASSIGNED.length} pacienți` : `${rows.length} din ${ASSIGNED.length} pacienți`}
          <Dot />
          date demonstrative
          <Dot />
          apasă un rând ca să-i deschizi fișa
        </p>

        {/* Header and rows */}
        <div className="absolute flex gap-[20px] text-[14px]" style={{ left: 40, right: 40, top: 90, color: T.mute }} role="row">
          {COLS.map((c) => (
            <span key={c.label} role="columnheader" style={cellStyle(c.w)}>
              {c.label}
            </span>
          ))}
          <span style={cellStyle(36)} />
        </div>
        {rows.map((p, k) => (
          <div
            key={p.id}
            data-ref="patient-row"
            role={p.hasFile ? "link" : "row"}
            tabIndex={p.hasFile ? 0 : undefined}
            aria-label={p.hasFile ? `${p.name}, ${p.diagnosis}. Deschide fișa` : undefined}
            onClick={() => open(p)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), open(p))}
            className={`absolute flex items-center gap-[20px] rounded-[16px] px-[16px] text-[16px] ${p.hasFile ? "lb-fill-row lb-focus cursor-pointer" : ""}`}
            style={{ left: 24, right: 24, top: 122 + k * ROW, height: ROW, boxShadow: `0 -1px 0 ${T.hair}` }}
          >
            {COLS.map((c) => (
              <span key={c.label} className="min-w-0 truncate" style={cellStyle(c.w)}>
                {c.cell(p)}
              </span>
            ))}
            <span className="flex justify-end" style={{ ...cellStyle(36), color: T.mute }}>
              {p.hasFile && <ChevronRight className="size-[20px]" strokeWidth={1.8} aria-hidden />}
            </span>
          </div>
        ))}
        {rows.length === 0 && (
          <p data-ref="pacienti-empty" className="absolute text-[17px]" style={{ left: 40, top: 140, color: T.mute }} aria-live="polite">
            Niciun pacient nu se potrivește.
          </p>
        )}
      </section>
    </div>
  );
}

const Dot = () => <span aria-hidden className="inline-block size-[4px] shrink-0 rounded-full" style={{ background: T.mute }} />;
