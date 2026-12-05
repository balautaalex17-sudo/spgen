"use client";

import { House } from "lucide-react";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@ui-sdk/react/segmented-control";
import { AppLink as Link, C, PATIENT_DX, PW, box } from "./frame";
import { Bubble, ELEV, LAYER } from "./bubble";
import { TAB_LABEL, type OverviewModel } from "./model";
import { ProgressRow } from "./progress";
import { useProto } from "./proto/shared";
import { Set301 } from "./proto/set-301";
import { Set302 } from "./proto/set-302";
import { Set303 } from "./proto/set-303";
import { Health501 } from "./proto/health-501";
import { Health502 } from "./proto/health-502";
import { Health503 } from "./proto/health-503";
import { Movra604 } from "./proto/movra-604";
import { Movra605 } from "./proto/movra-605";
import { Movra606 } from "./proto/movra-606";

// The patient's Overview panel: their progress (knee bend, pain), then the exercise tabs and the sent set's
// result and mistakes, with what to do next. The contact pill, call and message circles, count chips,
// meta boxes, lime close button, sets list and rep bars are gone: each repeated something else on the screen.
// Laid out on the 1920 patient stage (shown at 0.8 in a 1536 window). Since the 2026-12-05 layering pass
// the panel is one L1 bubble (DESIGN.md) with the same top, bottom and 32 px stage edge as the left column
// and the top bar: x 710-1888, y 88-889. Everything inside is plain text or an L2 white surface, never a
// second bubble. Type uses DESIGN.md's scale only: 13 label, 15 body, 17 card title, 30 head.
const PX = 663 + PATIENT_DX; // panel left
const PY = 96; // panel top = left column top (24 below the top bar)
const PR = PW - 32; // panel right = top bar's right edge
const PB = 884; // panel bottom = contact row's foot (16 above the stage foot, as the top bar is 16 below its head)
const IN = PX + 40; // content left (pane inset 40)
const IN_R = PR - 40; // content right
const CG = 16; // gap between the two columns
const CW = (IN_R - IN - CG) / 2; // one column
const COL2 = IN + CW + CG;
// Patient overview first (progress, the same for every exercise), then the exercise tabs and the set they pick.
// 16 from a heading to its cards, 56 between the two groups, 32 between a title line and its cards; the
// mistakes end on the bottom inset. (2026-12-05: the sets list, the rep bars and the band card went.)
const Y = { progHead: PY + 40, prog: 175, progH: 200, tabs: 431, date: 515, title: 537, issues: 602 };

/** The shipped panel, or prototype 301-303 when the URL has ?proto= (Alex's redesign round, 2026-12-05). */
export function SentSetPanel(props: { m: OverviewModel; activeTab: string; onTab: (slug: string) => void }) {
  const proto = useProto();
  if (proto === "301") return <Set301 {...props} />;
  if (proto === "302") return <Set302 {...props} />;
  if (proto === "303") return <Set303 {...props} />;
  // Health prototypes 501-503 (2026-12-05, "health related as much"), see proto/health-shared.tsx.
  if (proto === "501") return <Health501 {...props} />;
  if (proto === "502") return <Health502 {...props} />;
  if (proto === "503") return <Health503 {...props} />;
  // Movra prototypes 604-606 (2026-12-05, Alex picked board 604), see proto/movra-shared.tsx.
  if (proto === "604") return <Movra604 {...props} />;
  if (proto === "605") return <Movra605 {...props} />;
  if (proto === "606") return <Movra606 {...props} />;
  return <ShippedSetPanel {...props} />;
}

function ShippedSetPanel({ m, activeTab, onTab }: { m: OverviewModel; activeTab: string; onTab: (slug: string) => void }) {
  const sent = activeTab === m.exercise.slug;
  const total = m.rec.reps.length;
  const bad = m.pins.length;

  return (
    <>
      {/* L1: the panel, one bubble on the page like the left column's cards. */}
      <Bubble data-ref="right-panel" aria-label="Progresul tău și setul trimis" at={[PX, PY, PR - PX, PB - PY]} radius={34} />

      <div className="absolute flex items-baseline gap-3" style={{ left: IN, top: Y.progHead }}>
        <h3 className="text-[15px] leading-[23px] font-semibold">Progresul tău</h3>
        <span className="text-[13px]" style={{ color: C.mute }}>
          date demonstrative
        </span>
      </div>
      <ProgressRow x={IN} y={Y.prog} w={IN_R - IN} h={Y.progH} gap={CG} />

      {/* Exercise tabs pick the set shown under them. L2 white, the open one dark. */}
      <Link
        href="#plan"
        data-ref="tab-home"
        aria-label="Toate exercițiile"
        className="grid place-items-center rounded-full bg-white transition-colors hover:bg-[#f7f7f4]"
        style={{ ...box(IN, Y.tabs, 48, 48), boxShadow: ELEV.inner, background: LAYER.inner }}
      >
        <House className="size-[18px]" strokeWidth={1.5} />
      </Link>
      <div className="absolute" style={{ left: IN + 56, top: Y.tabs, height: 48 }}>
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

      {/* Title as plain text in the panel, one line, with the answer to "how did it go" in the second column. */}
      <div data-ref="visit-card" className="absolute" style={{ left: IN, top: Y.date, width: CW }}>
        <div className="text-[13px] leading-[18px] tnum" style={{ color: C.mute }}>
          {sent ? m.date : "fără set nou"} · date demonstrative
        </div>
        <h2 className="mt-1 text-[30px] leading-[33px] font-light tracking-[-0.015em] whitespace-nowrap">
          {sent ? "Set trimis: " : "Exercițiu: "}
          <span className="font-normal">{TAB_LABEL[activeTab]}</span>
        </h2>
      </div>

      <div data-ref="summary" className="absolute" style={{ left: COL2, top: Y.title, width: CW }}>
        {sent ? (
          <p className="text-[30px] leading-[33px] font-normal tracking-[-0.015em]">
            <span className="font-semibold tnum">
              {total - bad} din {total}
            </span>{" "}
            repetări corecte.
          </p>
        ) : (
          <p className="text-[15px] leading-[21px]" style={{ color: C.body }}>
            Nu ai trimis încă un set pentru acest exercițiu. Îl găsești în Plan.
          </p>
        )}
      </div>

      {/* The set's mistakes, in the same two columns as the progress cards. What helps sits inside the mistake it fixes. */}
      <div className="absolute flex" style={{ left: IN, top: Y.issues, width: IN_R - IN, height: PB - 40 - Y.issues, gap: CG }}>
        {m.issues.map((it, i) => (
          <article key={it.rule} className="flex flex-1 flex-col rounded-[26px] p-6" style={{ background: LAYER.inner, boxShadow: ELEV.inner }}>
            <h4 className="text-[17px] leading-[23px] font-semibold">{it.title}</h4>
            <p className="mt-2 max-w-[52ch] text-[15px] leading-[21px]" style={{ color: C.body }}>
              {it.text.replace("Pacientul scrie:", "Ai scris:")}
            </p>
            {i === 0 && m.recommended.length > 0 && (
              <div className="mt-auto flex flex-wrap items-center gap-2">
                <span className="mr-1 text-[13px]" style={{ color: C.mute }}>
                  Te ajută
                </span>
                {m.recommended.slice(0, 2).map((e) => (
                  <Link key={e.slug} href={`/exercitiu/${e.slug}`} className="flex h-[40px] items-center rounded-full px-4 text-[14px] font-medium transition-colors hover:bg-[#e8e8e3]" style={{ background: LAYER.bubble }}>
                    {TAB_LABEL[e.slug] ?? e.name}
                  </Link>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
