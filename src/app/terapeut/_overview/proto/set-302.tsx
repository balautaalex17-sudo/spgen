"use client";

// 302 "Repetările": the eight reps as tall columns across the panel, each bad one naming its mistake;
// the title and the score on one line above; mistakes and sets as two quiet cards below.
import NumberFlow from "@number-flow/react";
import { AppLink as Link, C, box } from "../frame";
import { TAB_LABEL } from "../model";
import { CW, ExerciseSwitch, PanelBg, RepCells, X0, X1, type ProtoProps } from "./shared";

const LEFT_W = 740;

export function Set302(props: ProtoProps) {
  const { m, activeTab } = props;
  const sent = activeTab === m.exercise.slug;
  const total = m.rec.reps.length;
  const ok = total - m.pins.length;
  const word = new Map(m.pins.map((p) => [p.n, p.word]));

  return (
    <>
      <ExerciseSwitch {...props} />
      <PanelBg />

      <p className="absolute text-[15px] tnum" style={{ left: X0, top: 206, color: C.mute }}>
        {sent ? `Set trimis ${m.date}` : "Fără set nou"} · date demonstrative
      </p>
      <h2 className="absolute text-[46px] leading-[52px] font-light tracking-[-0.025em] whitespace-nowrap" style={{ left: X0 - 2, top: 232 }}>
        {TAB_LABEL[activeTab]}
      </h2>

      {sent ? (
        <>
          <p data-ref="summary" className="absolute text-right text-[46px] leading-[52px] font-light tracking-[-0.025em] whitespace-nowrap" style={{ right: 1920 - X1, top: 232 }}>
            <span className="font-semibold tnum">
              <NumberFlow value={ok} /> din {total}
            </span>{" "}
            corecte
          </p>

          <ol aria-label="Repetările setului" className="absolute flex gap-3" style={{ ...box(X0, 318, CW, 232) }}>
            {m.rec.reps.map((r) => (
              <li
                key={r.n}
                className="relative flex-1 rounded-[26px]"
                style={{ background: r.ok ? "#e4e4df" : C.dark, color: r.ok ? C.ink : "#fff" }}
                aria-label={r.ok ? `Repetarea ${r.n}: corectă` : `Repetarea ${r.n}: ${word.get(r.n)}`}
              >
                {!r.ok && (
                  <span className="absolute text-[15px] leading-[19px]" style={{ left: 18, right: 14, top: 18 }}>
                    {word.get(r.n)}
                  </span>
                )}
                <span className="absolute text-[30px] font-medium tnum" style={{ left: 18, bottom: 14 }}>
                  {r.n}
                </span>
              </li>
            ))}
          </ol>

          <div className="absolute flex flex-col rounded-[30px]" style={{ ...box(X0, 576, LEFT_W, 218), background: C.surface }}>
            {m.issues.map((it, i) => (
              <div key={it.rule} className="flex flex-1 flex-col justify-center px-8" style={i ? { borderTop: "1px solid #e4e4df" } : undefined}>
                <div className="flex items-center">
                  <span className="text-[21px] font-medium tracking-[-0.01em]">{it.title}</span>
                  <span className="ml-auto flex items-center gap-3 text-[14px] tnum" style={{ color: C.mute }}>
                    {it.reps.length ? (
                      <>
                        <RepCells total={total} on={(n) => it.reps.includes(n)} size={12} gap={4} />
                        rep. {it.reps.join(", ")}
                      </>
                    ) : (
                      "în alte seturi"
                    )}
                  </span>
                </div>
                {i === 0 && m.recommended.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="mr-1 text-[14px]" style={{ color: C.mute }}>
                      Te ajută
                    </span>
                    {m.recommended.slice(0, 2).map((e) => (
                      <Link key={e.slug} href={`/exercitiu/${e.slug}`} className="flex h-[36px] items-center rounded-full bg-white px-4 text-[14px] font-medium transition-colors hover:bg-[#ecece7]">
                        {TAB_LABEL[e.slug] ?? e.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      ) : (
        <div data-ref="summary" className="absolute" style={{ left: X0, top: 330 }}>
          <p className="text-[20px]" style={{ color: C.body }}>
            Nu ai trimis încă un set pentru acest exercițiu.
          </p>
          <Link href="#plan" className="mt-5 inline-flex h-[46px] items-center rounded-full bg-white px-6 text-[15px] font-medium">
            Deschide Planul
          </Link>
        </div>
      )}

      <div className="absolute rounded-[30px] px-7 py-6" style={{ ...box(X0 + LEFT_W + 16, 576, CW - LEFT_W - 16, 218), background: C.surface }}>
        <h3 className="text-[15px] font-semibold">Seturile tale</h3>
        <ul className="mt-3 flex flex-col">
          {m.sets.map((st) => (
            <li key={st.date + st.exercise}>
              <Link href={st.newest ? "#overview" : "#plan"} aria-current={st.newest ? "true" : undefined} className="flex h-[44px] items-center gap-3 text-[15px]">
                <span className="w-[44px] text-[14px] tnum" style={{ color: C.mute }}>
                  {st.date.slice(0, 5)}
                </span>
                <span className={st.newest ? "font-semibold" : undefined}>{st.exercise}</span>
                <span className="ml-auto tnum">
                  {st.reps - st.bad}/{st.reps}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
