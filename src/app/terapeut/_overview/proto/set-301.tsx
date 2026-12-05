"use client";

// 301 "Scorul": one giant score beside the eight reps as tiles (the mistake named on each bad tile),
// the sets as one row of pills, and the mistakes as two full-width rows with the reps they hit.
import NumberFlow from "@number-flow/react";
import { AppLink as Link, C, box } from "../frame";
import { TAB_LABEL } from "../model";
import { CW, ExerciseSwitch, PanelBg, RepCells, X0, X1, type ProtoProps } from "./shared";

const TILE_W = (582 - 3 * 12) / 4;

export function Set301(props: ProtoProps) {
  const { m, activeTab } = props;
  const sent = activeTab === m.exercise.slug;
  const total = m.rec.reps.length;
  const ok = total - m.pins.length;
  const word = new Map(m.pins.map((p) => [p.n, p.word]));

  return (
    <>
      <ExerciseSwitch {...props} />
      <PanelBg />

      <p className="absolute text-[15px] tnum" style={{ left: X0, top: 214, color: C.mute }}>
        {sent ? `${TAB_LABEL[activeTab]} · ${m.date}` : TAB_LABEL[activeTab]} · date demonstrative
      </p>

      {sent ? (
        <>
          <div data-ref="summary" className="absolute leading-none tracking-[-0.04em] whitespace-nowrap" style={{ left: X0 - 8, top: 238, fontSize: 150, fontWeight: 300 }}>
            <NumberFlow value={ok} />
            <span style={{ color: "#b9bbb6" }}>/{total}</span>
          </div>
          <p className="absolute text-[24px] tracking-[-0.01em]" style={{ left: X0, top: 408 }}>
            repetări corecte
          </p>

          <ol aria-label="Repetările setului" className="absolute grid grid-cols-4 gap-3" style={{ left: X1 - 582, top: 222, width: 582 }}>
            {m.rec.reps.map((r) => (
              <li
                key={r.n}
                className="relative rounded-[22px]"
                style={{ width: TILE_W, height: 104, background: r.ok ? "#e4e4df" : C.dark, color: r.ok ? C.ink : "#fff" }}
                aria-label={r.ok ? `Repetarea ${r.n}: corectă` : `Repetarea ${r.n}: ${word.get(r.n)}`}
              >
                <span className="absolute text-[26px] font-medium tnum" style={{ left: 18, top: 12 }}>
                  {r.n}
                </span>
                {!r.ok && (
                  <span className="absolute text-[14px]" style={{ left: 18, bottom: 14 }}>
                    {word.get(r.n)}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </>
      ) : (
        <div data-ref="summary" className="absolute" style={{ left: X0, top: 250, width: 700 }}>
          <p className="text-[56px] leading-[62px] font-light tracking-[-0.03em]">Încă niciun set trimis.</p>
          <Link href="#plan" className="mt-5 inline-flex h-[46px] items-center rounded-full bg-white px-6 text-[15px] font-medium">
            Deschide Planul
          </Link>
        </div>
      )}

      <ul aria-label="Seturile tale" className="absolute flex gap-2" style={{ left: X0, top: 484 }}>
        {m.sets.map((st) => (
          <li key={st.date + st.exercise}>
            <Link
              href={st.newest ? "#overview" : "#plan"}
              aria-current={st.newest ? "true" : undefined}
              className="flex h-[44px] items-center gap-3 rounded-full px-5 text-[14px] transition-colors hover:bg-white"
              style={{ background: st.newest ? "#fefefe" : "#e4e4df" }}
            >
              <span className="tnum" style={{ color: C.mute }}>
                {st.date.slice(0, 5)}
              </span>
              <span className="font-medium">{st.exercise}</span>
              <span className="tnum">
                {st.reps - st.bad}/{st.reps}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {sent && (
        <>
          <h3 className="absolute text-[15px] font-semibold" style={{ left: X0, top: 566 }}>
            De corectat
          </h3>
          <div className="absolute flex flex-col rounded-[30px]" style={{ ...box(X0, 598, CW, 196), background: C.surface }}>
            {m.issues.map((it, i) => (
              <div key={it.rule} className="flex flex-1 items-center px-8" style={i ? { borderTop: "1px solid #e4e4df" } : undefined}>
                <span className="w-[440px] text-[22px] font-medium tracking-[-0.01em]">{it.title}</span>
                <span className="flex w-[300px] items-center gap-3 text-[14px] tnum" style={{ color: C.mute }}>
                  {it.reps.length ? (
                    <>
                      <RepCells total={total} on={(n) => it.reps.includes(n)} />
                      rep. {it.reps.join(", ")}
                    </>
                  ) : (
                    "în alte seturi"
                  )}
                </span>
                {i === 0 && m.recommended.length > 0 && (
                  <span className="ml-auto flex gap-2">
                    {m.recommended.slice(0, 2).map((e) => (
                      <Link key={e.slug} href={`/exercitiu/${e.slug}`} className="flex h-[40px] items-center rounded-full bg-white px-4 text-[14px] font-medium transition-colors hover:bg-[#ecece7]">
                        {TAB_LABEL[e.slug] ?? e.name}
                      </Link>
                    ))}
                  </span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
