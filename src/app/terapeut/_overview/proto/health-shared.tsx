"use client";

// Health prototypes 501-503 for the patient Overview's right panel (2026-12-05, Alex: "health related as much",
// then "create prototypes and self improve to a cleaner design"). Each one is built on one idea from the
// 401+ component board; pick one with /app?proto=501. All numbers are sample data and say so on screen.
import { House } from "lucide-react";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { AppLink as Link, C, PATIENT_DX, PW, box } from "../frame";
import { Bubble, ELEV, LAYER } from "../bubble";
import { RULE_HELPS, TAB_LABEL } from "../model";
import { exerciseBySlug } from "@/lib/data/catalog";
import type { ProtoProps } from "./shared";

// The panel: same box as the shipped one (DESIGN.md "The Overview's right panel").
export const P = { x: 663 + PATIENT_DX, y: 96, r: PW - 32, b: 884 };
export const IN = P.x + 40;
export const IN_R = P.r - 40;
export const IW = IN_R - IN;
export const TOP = P.y + 40;
export const BOT = P.b - 40;

/** Sample health picture for week 6 of 12 (knee ligament surgery, right knee). */
export const HEALTH = {
  week: 6,
  weeks: 12,
  bend: [95, 102, 108, 111, 115, 118],
  bendGoal: 130,
  pain: [6, 5, 5, 4, 3, 3],
  strength: [52, 58, 63, 69, 74, 78], // right thigh strength, % of the left one
  done: [71, 80, 78, 88, 83, 86], // % of planned exercises done, per week
  correct: [48, 55, 61, 64, 68, 70], // % of reps with no mistake, per week
  score: [58, 61, 65, 68, 71, 74],
};

/** The panel bubble every prototype sits on. */
export function PanelBubble({ label }: { label: string }) {
  return <Bubble data-ref="right-panel" aria-label={label} at={[P.x, P.y, P.r - P.x, P.b - P.y]} radius={34} />;
}

/** "Section title · date demonstrative" line. */
export function Head({ x, y, title, note = "date demonstrative" }: { x: number; y: number; title: string; note?: string }) {
  return (
    <div className="absolute flex items-baseline gap-3 whitespace-nowrap" style={{ left: x, top: y }}>
      <h3 className="text-[15px] leading-[23px] font-semibold">{title}</h3>
      <span className="text-[13px]" style={{ color: C.mute }}>
        {note}
      </span>
    </div>
  );
}

/** Lime "now" dot with an ink ring, the one colour mark (DESIGN.md: lime = now / you are here / mistake). */
export function NowDot({ cx, cy, r = 7 }: { cx: number; cy: number; r?: number }) {
  return <circle cx={cx} cy={cy} r={r} fill={C.lime} stroke={C.ink} strokeWidth={2} />;
}

/**
 * The sent set, compact: exercise switch, one sentence with the result, the set's mistakes in two white cards.
 * Same content as the shipped panel, less chrome: the exercise name is the open tab, not a second title.
 */
export function SetBlock({ m, activeTab, onTab, top }: ProtoProps & { top: number }) {
  const sent = activeTab === m.exercise.slug;
  const total = m.rec.reps.length;
  const bad = m.pins.length;
  const line = top + 72;
  const cards = line + 33 + 32; // DESIGN.md: 32 from a title line to its cards
  // What helps, per mistake: card 1 keeps the model's picks, card 2 gets its own rule's exercises not shown yet,
  // so both cards share one structure and neither leaves a hole (critic round 2).
  const shown = new Set([m.exercise.slug, ...m.recommended.slice(0, 2).map((e) => e.slug)]);
  const helps = (i: number, rule: string) =>
    i === 0
      ? m.recommended.slice(0, 2).map((e) => ({ slug: e.slug, name: e.name }))
      : (RULE_HELPS[rule as keyof typeof RULE_HELPS] ?? [])
          .filter((s) => !shown.has(s))
          .slice(0, 2)
          .map((s) => ({ slug: s, name: exerciseBySlug(s)?.name ?? s }));
  return (
    <>
      <Link
        href="#plan"
        data-ref="tab-home"
        aria-label="Toate exercițiile"
        className="grid place-items-center rounded-full transition-colors hover:bg-[#f7f7f4]"
        style={{ ...box(IN, top, 48, 48), boxShadow: ELEV.inner, background: LAYER.inner }}
      >
        <House className="size-[18px]" strokeWidth={1.5} />
      </Link>
      <div className="absolute" style={{ left: IN + 56, top, height: 48 }}>
        <SegmentedControl aria-label="Exercițiu" value={activeTab} onValueChange={(v) => v && onTab(v)} className="relative isolate flex h-[48px] gap-2">
          <SegmentedControlIndicator
            className="absolute -z-10 rounded-full transition-[left,width] duration-200 data-[activation-direction=none]:transition-none not-data-visible:hidden"
            style={{ top: 0, height: 48, left: "var(--segmented-control-indicator-left)", width: "var(--segmented-control-indicator-width)", background: C.dark }}
          />
          {m.tabs.map((slug) => (
            <SegmentedControlItem
              key={slug}
              value={slug}
              className="h-[48px] rounded-full px-5 text-[15px] whitespace-nowrap transition-colors data-checked:font-medium data-checked:text-white data-unchecked:bg-white data-unchecked:shadow-[0_1px_2px_rgb(18_24_24/0.07)] data-unchecked:hover:bg-[#f7f7f4]"
            >
              {TAB_LABEL[slug] ?? slug}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      <p data-ref="summary" className="absolute flex items-baseline gap-3 whitespace-nowrap" style={{ left: IN, top: line }}>
        {sent ? (
          <>
            <span className="text-[30px] leading-[33px] tracking-[-0.015em]">
              <span className="font-semibold tnum">
                {total - bad} din {total}
              </span>{" "}
              repetări corecte în ultimul set
            </span>
            <span className="text-[13px] tnum" style={{ color: C.mute }}>
              {m.date}
            </span>
          </>
        ) : (
          <span className="text-[15px] leading-[21px]" style={{ color: C.body }}>
            Nu ai trimis încă un set pentru {TAB_LABEL[activeTab] ?? "acest exercițiu"}. Îl găsești în Plan.
          </span>
        )}
      </p>

      {sent && (
        <div className="absolute flex" style={{ left: IN, top: cards, width: IW, gap: 16 }}>
          {m.issues.map((it, i) => (
            <article key={it.rule} className="flex flex-1 flex-col rounded-[26px] px-6 py-4" style={{ background: LAYER.inner, boxShadow: ELEV.inner }}>
              <h4 className="text-[17px] leading-[23px] font-semibold">{it.title}</h4>
              {/* What the camera saw, one sentence; the patient's own note stays in the set's detail page. */}
              <p className="mt-1.5 text-[15px] leading-[21px]" style={{ color: C.body }}>
                {it.text.split("Pacientul scrie:")[0].trim()}
              </p>
              {helps(i, it.rule).length > 0 && (
                <div className="mt-auto flex items-center gap-2 pt-3.5">
                  <span className="mr-1 text-[13px]" style={{ color: C.mute }}>
                    Te ajută
                  </span>
                  {helps(i, it.rule).map((e) => (
                    <Link key={e.slug} href={`/exercitiu/${e.slug}`} className="flex h-[36px] items-center rounded-full px-4 text-[14px] font-medium transition-colors hover:bg-[#e8e8e3]" style={{ background: LAYER.bubble }}>
                      {TAB_LABEL[e.slug] ?? e.name}
                    </Link>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}

/** Polar helper: angle in degrees, 0 = right, clockwise (screen y down). */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

/** SVG arc path from a0 to a1 degrees (clockwise). */
export function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r, a0);
  const [x1, y1] = polar(cx, cy, r, a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}
