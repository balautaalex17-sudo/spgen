"use client";

import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { VIDEO_720P_BYTES_PER_S } from "@/lib/realtime/room";
import { pacienti, times } from "../../analize/_components/shared";

/** "21,7 KB", "1,05 MB" */
function fmtBytes(b: number) {
  if (b < 1000) return `${Math.round(b)} B`;
  if (b < 1_000_000) return `${(b / 1000).toFixed(1).replace(".", ",")} KB`;
  return `${(b / 1_000_000).toFixed(2).replace(".", ",")} MB`;
}

/** What the whole room costs on the network, next to the same number of video calls. */
export function Bandwidth({ rate, people, kind }: { rate: number; people: number; kind: "supabase" | "local" }) {
  const video = people * VIDEO_720P_BYTES_PER_S;
  const ratio = rate > 0 && video > 0 ? Math.round(video / rate) : 0;
  const share = video > 0 ? Math.max(0.006, Math.min(1, rate / video)) : 0;
  return (
    <div className="rounded-2xl bg-sunken p-3.5" data-meter data-rate={Math.round(rate)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[13px] font-bold text-ink">Ce trece prin rețea</h3>
        <Tooltip>
          <TooltipTrigger
            render={
              <button type="button" aria-label="De unde vine estimarea pentru video" className="grid size-7 place-items-center rounded-full text-ink-2 outline-none hover:bg-white focus-visible:ring-3 focus-visible:ring-ring/50">
                <Info className="size-3.5" aria-hidden />
              </button>
            }
          />
          <TooltipContent side="left" className="max-w-64 text-[12px] leading-snug">
            Zoom cere 1,2 megabiți pe secundă pentru video 720p HD într-un apel unu la unu (Zoom, cerințele de sistem: lățime de bandă). Adică 150 KB pe secundă de persoană.
          </TooltipContent>
        </Tooltip>
      </div>
      {people > 0 ? (
        <>
          <p className="mt-1 text-[13px] leading-snug text-ink">
            Toată camera primește <span className="font-bold tnum">{fmtBytes(rate)} pe secundă</span> pentru {pacienti(people)}.
            {ratio > 1 && (
              <>
                {" "}
                {people === 1 ? "Un apel video 720p ar cere" : `${people} apeluri video 720p ar cere`} <span className="font-bold tnum">{fmtBytes(video)}</span>, {times(ratio)} mai mult.
              </>
            )}
          </p>
          <div className="mt-2.5 flex flex-col gap-1.5" aria-hidden>
            <div className="flex items-center gap-2">
              <span className="w-16 shrink-0 text-[11.5px] font-semibold text-ink-2">Schelete</span>
              <span className="h-2 flex-1 rounded-full bg-white">
                <span className="block h-2 rounded-full bg-ink" style={{ width: `${share * 100}%` }} />
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-16 shrink-0 text-[11.5px] font-semibold text-ink-2">Video</span>
              <span className="h-2 flex-1 rounded-full bg-ink-2" />
            </div>
          </div>
        </>
      ) : (
        <p className="mt-1 text-[13px] text-ink-2">Măsurăm imediat ce intră primul pacient.</p>
      )}
      <p className="mt-2.5 text-[12px] leading-snug text-ink-2">
        Legătura: <span className="font-semibold text-ink">{kind === "supabase" ? "Supabase Realtime" : "în același browser (demo)"}</span>. Pacienții demonstrativi sunt numărați după mărimea mesajelor lor.
      </p>
    </div>
  );
}
