"use client";

import { ChevronLeft, Lock, Video } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { SectionTitle } from "@/components/shell/bits";
import { SESSION_MINUTES, SESSION_PRICE_RON, SESSION_STATUS_LABEL, sessionWhen, type LiveSession } from "@/lib/plans";
import { planApi } from "@/lib/profile-api";
import { usePlanState } from "@/lib/use-plan";
import { cn } from "@/lib/utils";

const dayKey = (iso: string) => new Intl.DateTimeFormat("ro-RO", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Bucharest" }).format(new Date(iso));
const hour = (iso: string) => new Intl.DateTimeFormat("ro-RO", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Bucharest" }).format(new Date(iso));
const card = "rounded-3xl border border-hair bg-white";

/** Pro: book an online session with a physiotherapist (paid per session) and see the ones booked. */
export function Booking() {
  const plan = usePlanState();
  const sub = plan.status === "ready" ? plan.subscription : null;
  const isPro = sub?.status === "active" && sub.plan === "pro";

  if (plan.status === "loading") return <p className="py-16 text-center text-[14px] text-ink-2">Un moment…</p>;
  if (!isPro) return <Locked signedOut={plan.status === "none" && plan.reason === "signed-out"} />;
  return <BookingPro />;
}

function BookingPro() {
  const [sessions, setSessions] = useState<LiveSession[] | null>(null);
  const [slots, setSlots] = useState<string[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await planApi.sessions();
    if (!r.ok) return setError(r.error.message);
    setSessions(r.data.sessions);
    setSlots(r.data.slots);
  }, []);

  useEffect(() => {
    // Loads once on open; setState happens after the request returns.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const days = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const s of slots) m.set(dayKey(s), [...(m.get(dayKey(s)) ?? []), s]);
    return [...m.entries()];
  }, [slots]);

  const [day, setDay] = useState<string | null>(null);
  const shownDay = day ?? days[0]?.[0] ?? null;

  async function book() {
    if (!pick) return;
    setBusy(true);
    setError(null);
    const r = await planApi.book({ startsAt: pick, note: note.trim() || undefined });
    setBusy(false);
    if (!r.ok) return setError(r.error.message);
    toast(`Cerere trimisă pentru ${sessionWhen(r.data.session.startsAt)}`);
    setPick(null);
    setNote("");
    await load();
  }

  async function cancel(id: string) {
    const r = await planApi.cancelSession(id);
    if (!r.ok) return toast(r.error.message);
    toast("Ședința a fost anulată");
    await load();
  }

  const upcoming = (sessions ?? []).filter((s) => s.status !== "canceled");

  return (
    <div className="pt-3 sm:pt-6">
      <Link href="/profil" className="-ml-1 inline-flex h-10 items-center gap-1 rounded-full pr-3 pl-1 text-[13px] font-semibold text-ink-2 hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden />
        Profil
      </Link>
      <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em] text-ink sm:text-[32px]">Ședință live cu fizioterapeutul</h1>
      <p className="mt-1 max-w-[62ch] text-[14px] leading-snug text-ink-2">
        {SESSION_MINUTES} de minute online, în care fizioterapeutul îți verifică progresul recuperării și îți ajustează exercițiile. {SESSION_PRICE_RON} lei ședința, în plus față de abonamentul Pro.
      </p>

      <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section className={cn(card, "p-5")} aria-labelledby="alege-ora">
          <SectionTitle>
            <span id="alege-ora">Alege ziua și ora</span>
          </SectionTitle>
          {sessions === null && !error ? (
            <p className="mt-4 text-[14px] text-ink-2">Un moment…</p>
          ) : days.length === 0 ? (
            <p className="mt-4 text-[14px] text-ink-2">Nu mai sunt ore libere în următoarele două săptămâni.</p>
          ) : (
            <>
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Ziua">
                {days.map(([d]) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setDay(d);
                      setPick(null);
                    }}
                    aria-pressed={d === shownDay}
                    className={cn("h-10 shrink-0 rounded-full border px-3.5 text-[13px] font-semibold capitalize", d === shownDay ? "border-ink bg-ink text-white" : "border-hair bg-white text-ink hover:border-ink/30")}
                  >
                    {d}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="Ora">
                {(days.find(([d]) => d === shownDay)?.[1] ?? []).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPick(s)}
                    aria-pressed={pick === s}
                    data-testid="ora"
                    className={cn("h-11 rounded-xl border text-[14px] font-bold tnum", pick === s ? "border-brand bg-brand-soft text-brand-ink" : "border-hair bg-white text-ink hover:border-ink/30")}
                  >
                    {hour(s)}
                  </button>
                ))}
              </div>
            </>
          )}
          <label className="mt-5 block text-[13px] font-semibold text-ink" htmlFor="nota">
            Ce vrei să discutăm? <span className="font-normal text-ink-2">(opțional)</span>
          </label>
          <textarea
            id="nota"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            maxLength={500}
            className="mt-1.5 w-full resize-y rounded-xl border border-hair bg-page/40 px-3.5 py-2.5 text-[14.5px] text-ink outline-none focus:border-ink/40 focus:bg-white focus:ring-3 focus:ring-ink/10"
          />
          {error && (
            <p role="alert" className="mt-3 rounded-xl bg-brand-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-brand-ink">
              {error}
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={book}
              disabled={!pick || busy}
              data-testid="programeaza"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-[15px] font-bold text-white transition-colors hover:bg-brand-ink disabled:opacity-50"
            >
              <Video className="size-4" aria-hidden />
              {busy ? "Un moment…" : pick ? `Programează, ${SESSION_PRICE_RON} lei` : "Alege o oră"}
            </button>
            <p className="text-[12.5px] text-ink-2">Plata nu e încă activă: trimitem cererea, iar fizioterapeutul o confirmă.</p>
          </div>
        </section>

        <section className={cn(card, "p-5")} aria-labelledby="sedintele-tale">
          <SectionTitle count={upcoming.length}>
            <span id="sedintele-tale">Ședințele tale</span>
          </SectionTitle>
          {upcoming.length === 0 ? (
            <p className="mt-3 text-[14px] text-ink-2">Nu ai nicio ședință programată.</p>
          ) : (
            <ul className="mt-2 divide-y divide-hair">
              {upcoming.map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-ink first-letter:uppercase">{sessionWhen(s.startsAt)}</p>
                    <p className="text-[12.5px] text-ink-2">
                      {SESSION_STATUS_LABEL[s.status]} · {s.priceRon} lei
                    </p>
                    {s.note && <p className="mt-1 text-[12.5px] text-ink-2">„{s.note}”</p>}
                  </div>
                  <button type="button" onClick={() => cancel(s.id)} className="shrink-0 text-[13px] font-semibold text-ink-2 underline decoration-hair underline-offset-4 hover:text-ink">
                    Anulează
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Locked({ signedOut }: { signedOut: boolean }) {
  return (
    <div className="mx-auto max-w-md pt-16 text-center">
      <Lock className="mx-auto size-6 text-ink-2" aria-hidden />
      <h1 className="mt-3 text-[24px] font-bold tracking-[-0.02em] text-ink">Ședințele live sunt în Pro</h1>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
        Cu Pro te poți programa la o ședință online cu un fizioterapeut, care îți verifică progresul. Fiecare ședință costă {SESSION_PRICE_RON} lei.
      </p>
      <Link href={signedOut ? "/autentificare" : "/alege-plan"} className="mt-5 inline-flex h-11 items-center rounded-full bg-brand px-5 text-[14px] font-bold text-white hover:bg-brand-ink">
        {signedOut ? "Intră în cont" : "Vezi Pro"}
      </Link>
    </div>
  );
}
