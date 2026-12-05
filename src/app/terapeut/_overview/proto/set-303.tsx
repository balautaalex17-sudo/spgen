"use client";

// 303 "Un singur pas": the head card stays; the score sits beside it with the reps as cells; one big card
// for the mistake to fix first, its reps marked and the two exercises that help as large tiles;
// the second mistake and the sets in a narrow column on the right.
import NumberFlow from "@number-flow/react";
import { ArrowUpRight } from "lucide-react";
import { AppLink as Link, C, box } from "../frame";
import { TAB_LABEL } from "../model";
import { ExerciseSwitch, PX, PanelBg, RepCells, X0, X1, type ProtoProps } from "./shared";

const MAIN_W = 720;
const SIDE_X = X0 + MAIN_W + 20;
const SIDE_W = X1 - SIDE_X;

export function Set303(props: ProtoProps) {
  const { m, activeTab } = props;
  const sent = activeTab === m.exercise.slug;
  const total = m.rec.reps.length;
  const ok = total - m.pins.length;
  const [first, second] = m.issues;

  return (
    <>
      <ExerciseSwitch {...props} />
      <PanelBg />

      <div data-ref="visit-card" className="rounded-[30px]" style={{ ...box(PX, 171, 360, 141), background: C.surface }}>
        <div className="absolute text-[14px] tnum" style={{ left: 32, top: 24, color: C.mute }}>
          {sent ? m.date : "fără set nou"} · date demonstrative
        </div>
        <h2 className="absolute text-[34px] leading-[38px] font-light tracking-[-0.015em] whitespace-nowrap" style={{ left: 31, top: 50 }}>
          {sent ? "Set trimis:" : "Exercițiu:"}
          <br />
          <span className="font-normal">{TAB_LABEL[activeTab]}</span>
        </h2>
      </div>

      {sent ? (
        <>
          <div data-ref="summary" className="absolute" style={{ left: PX + 410, top: 194 }}>
            <p className="text-[64px] leading-none font-light tracking-[-0.035em] whitespace-nowrap">
              <span className="font-semibold tnum">
                <NumberFlow value={ok} />/{total}
              </span>{" "}
              repetări corecte
            </p>
            <p className="mt-3 text-[16px]" style={{ color: C.body }}>
              {!m.pins.length ? "Fără greșeli în acest set." : m.issues.length > 1 ? "Două lucruri de corectat, în ordinea asta." : "Un lucru de corectat."}
            </p>
          </div>

          {first && (
            <article className="absolute rounded-[34px] px-10 py-9" style={{ ...box(X0, 352, MAIN_W, 442), background: C.surface }}>
              <p className="text-[15px]" style={{ color: C.mute }}>
                De corectat întâi
              </p>
              <h3 className="mt-2 text-[38px] leading-[44px] font-normal tracking-[-0.025em]">{first.title}</h3>
              {first.reps.length > 0 && (
                <div className="mt-7">
                  <ol className="flex gap-2" aria-label={`La repetările ${first.reps.join(", ")}`}>
                    {m.rec.reps.map((r) => {
                      const hit = first.reps.includes(r.n);
                      return (
                        <li key={r.n} className="grid h-[52px] flex-1 place-items-center rounded-[14px] text-[17px] font-medium tnum" style={{ background: hit ? C.dark : "#e4e4df", color: hit ? "#fff" : C.mute }}>
                          {r.n}
                        </li>
                      );
                    })}
                  </ol>
                  <p className="mt-3 text-[15px] tnum" style={{ color: C.body }}>
                    La repetările {first.reps.join(", ")} din {total}
                  </p>
                </div>
              )}
              {m.recommended.length > 0 && (
                <div className="absolute flex gap-3" style={{ left: 40, right: 40, bottom: 36 }}>
                  {m.recommended.slice(0, 2).map((e) => (
                    <Link key={e.slug} href={`/exercitiu/${e.slug}`} className="group relative h-[132px] flex-1 rounded-[26px] bg-white px-6 py-5 transition-colors hover:bg-[#fbfbf9]">
                      <span className="block text-[14px]" style={{ color: C.mute }}>
                        Te ajută
                      </span>
                      <span className="mt-1 block text-[21px] font-medium tracking-[-0.01em]">{TAB_LABEL[e.slug] ?? e.name}</span>
                      <span className="absolute bottom-5 left-6 text-[14px]" style={{ color: C.body }}>
                        {e.dose.split(",")[0]}
                      </span>
                      <ArrowUpRight className="absolute right-5 bottom-5 size-[20px]" strokeWidth={1.5} aria-hidden />
                    </Link>
                  ))}
                </div>
              )}
            </article>
          )}

          {second && (
            <article className="absolute rounded-[30px] px-8 py-7" style={{ ...box(SIDE_X, 352, SIDE_W, 188), background: C.surface }}>
              <p className="text-[14px]" style={{ color: C.mute }}>
                Apoi
              </p>
              <h3 className="mt-1.5 text-[23px] leading-[28px] font-medium tracking-[-0.01em]">{second.title}</h3>
              <p className="absolute bottom-7 left-8 flex items-center gap-3 text-[14px] tnum" style={{ color: C.body }}>
                {second.reps.length ? (
                  <>
                    <RepCells total={total} on={(n) => second.reps.includes(n)} size={12} gap={4} />
                    rep. {second.reps.join(", ")}
                  </>
                ) : (
                  "în alte seturi, săptămâna asta"
                )}
              </p>
            </article>
          )}
        </>
      ) : (
        <div data-ref="summary" className="absolute" style={{ left: X0, top: 360, width: MAIN_W }}>
          <p className="text-[38px] leading-[44px] font-light tracking-[-0.025em]">Încă niciun set trimis.</p>
          <Link href="#plan" className="mt-6 inline-flex h-[46px] items-center rounded-full bg-white px-6 text-[15px] font-medium">
            Deschide Planul
          </Link>
        </div>
      )}

      <div className="absolute rounded-[30px] px-8 py-6" style={{ ...box(SIDE_X, 556, SIDE_W, 238), background: C.surface }}>
        <h3 className="text-[15px] font-semibold">Seturile tale</h3>
        <ul className="mt-2 flex flex-col">
          {m.sets.map((st) => (
            <li key={st.date + st.exercise}>
              <Link href={st.newest ? "#overview" : "#plan"} aria-current={st.newest ? "true" : undefined} className="flex h-[50px] items-center gap-3 text-[15px]" style={st.newest ? undefined : { borderTop: "1px solid #e4e4df" }}>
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
