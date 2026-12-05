"use client";

import { ArrowLeft } from "lucide-react";
import { Drawer, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer";
import { SAFETY_QUESTIONS } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

export type SafetyKey = (typeof SAFETY_QUESTIONS)[number]["key"];

/** Why each "Da" needs a doctor first, in one plain sentence. */
export const SAFETY_WHY: Record<SafetyKey, string> = {
  durere: "O durere foarte mare, care nu trece nici în repaus, poate ascunde o leziune pe care exercițiile o pot agrava.",
  amorteala: "Amorțeala sau furnicăturile pot veni de la un nerv iritat, iar exercițiile pot agrava problema.",
  umflatura: "O zonă umflată, roșie sau caldă poate fi semnul unei inflamații sau al unei infecții, care trebuie văzută înainte de orice exercițiu.",
};

export type SafetyState = { step: number; stop: SafetyKey | null };
export const SAFETY_START: SafetyState = { step: 0, stop: null };

const answerBtn =
  "h-12 rounded-full border border-hair bg-white text-[15px] font-bold text-ink transition-colors hover:border-ink/40 hover:bg-sunken focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring active:translate-y-px";

/**
 * The 3 safety questions, one at a time. Any "Da" ends on the doctor screen and saves nothing;
 * three "Nu" call `onClear`, which saves the choice.
 */
export function SafetyDrawer({
  open,
  onOpenChange,
  state,
  onState,
  onClear,
  programName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  state: SafetyState;
  onState: (s: SafetyState) => void;
  onClear: () => void;
  programName: string;
}) {
  const q = SAFETY_QUESTIONS[Math.min(state.step, SAFETY_QUESTIONS.length - 1)];
  const stop = state.stop ? SAFETY_QUESTIONS.find((x) => x.key === state.stop) : null;

  const answer = (yes: boolean) => {
    if (yes) return onState({ step: state.step, stop: q.key });
    if (state.step + 1 >= SAFETY_QUESTIONS.length) return onClear();
    onState({ step: state.step + 1, stop: null });
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="mx-auto w-full max-w-lg bg-white data-[swipe-direction=down]:rounded-t-3xl data-[swipe-direction=down]:border-hair">
        <div className="px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7 sm:pb-7" data-testid="siguranta">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-hair" aria-hidden />

          {stop ? (
            <div data-testid="ecran-medic">
              <DrawerTitle className="text-[24px] leading-tight font-bold tracking-[-0.03em] text-ink">Mergi întâi la un medic</DrawerTitle>
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-[13px] font-bold text-ink">
                Ai răspuns „Da”: {stop.short.toLocaleLowerCase("ro")}
              </p>
              <DrawerDescription className="mt-3 text-[15px] leading-relaxed text-pretty text-ink">{SAFETY_WHY[stop.key]}</DrawerDescription>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">
                Nu am salvat programul „{programName}”. Când medicul îți spune că poți face mișcare, revino aici.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={() => onOpenChange(false)} className="h-12 rounded-full bg-ink text-[15px] font-bold text-white transition-colors hover:bg-ink/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring">
                  Am înțeles
                </button>
                <button type="button" onClick={() => onState({ step: 0, stop: null })} className={answerBtn}>
                  Răspunde din nou
                </button>
              </div>
            </div>
          ) : (
            <div data-testid={`intrebare-${state.step + 1}`}>
              <div className="flex h-10 items-center justify-between gap-3">
                <DrawerTitle className="text-[13px] font-semibold text-ink-2">Trei întrebări de siguranță</DrawerTitle>
                <div className="flex items-center gap-1">
                  {state.step > 0 && (
                    <button
                      type="button"
                      onClick={() => onState({ step: state.step - 1, stop: null })}
                      className="inline-flex h-10 items-center gap-1 rounded-full px-2.5 text-[12.5px] font-semibold text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                    >
                      <ArrowLeft className="size-3.5" aria-hidden />
                      Înapoi
                    </button>
                  )}
                  <span className="text-[12.5px] font-semibold text-ink-2 tnum">
                    {state.step + 1} din {SAFETY_QUESTIONS.length}
                  </span>
                </div>
              </div>
              <div className="mt-1 flex gap-1.5" aria-hidden>
                {SAFETY_QUESTIONS.map((x, i) => (
                  <span key={x.key} className={cn("h-1 flex-1 rounded-full transition-colors duration-300", i <= state.step ? "bg-ink" : "bg-sunken")} />
                ))}
              </div>
              <p className="mt-5 text-[22px] leading-[1.2] font-bold tracking-[-0.02em] text-ink text-balance" aria-live="polite">
                {q.question}
              </p>
              <DrawerDescription className="mt-2 text-[13.5px] text-pretty text-ink-2">Un „Da” la oricare întrebare te trimite întâi la un medic.</DrawerDescription>
              <div className="mt-6 grid grid-cols-2 gap-2">
                <button type="button" data-testid="raspuns-nu" onClick={() => answer(false)} className={answerBtn}>
                  Nu
                </button>
                <button type="button" data-testid="raspuns-da" onClick={() => answer(true)} className={answerBtn}>
                  Da
                </button>
              </div>
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
