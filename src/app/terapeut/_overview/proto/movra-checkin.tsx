"use client";

// 407 (shadcn.io "How are you today?" mood check) for the knee. Its code is paid and closed, so it is put
// together from library parts only: shadcn Dialog, ToggleGroup, Textarea and Button (Base UI), lucide faces,
// and the 470 Scrubber. Opens from the knee card; nothing is sent anywhere in this demo.
import { Angry, Check, Frown, Laugh, Meh, Smile } from "lucide-react";
import { useState } from "react";
import { Scrubber } from "@/components/scrubber";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { C } from "../frame";
import { painWord } from "./movra-shared";

const FACES = [
  { v: "foarte-rau", label: "Foarte rău", Icon: Angry },
  { v: "rau", label: "Rău", Icon: Frown },
  { v: "asa-si-asa", label: "Așa și așa", Icon: Meh },
  { v: "bine", label: "Bine", Icon: Smile },
  { v: "foarte-bine", label: "Foarte bine", Icon: Laugh },
];
const TAGS = ["Umflătură", "Rigiditate", "Oboseală", "Doare pe scări", "Am dormit prost"];
const MAX = 200;

export function CheckInDialog({ pain, onSend, sent }: { pain: number; onSend: (pain: number) => void; sent: boolean }) {
  const [open, setOpen] = useState(false);
  const [face, setFace] = useState<string[]>(["bine"]);
  const [p, setP] = useState(pain);
  const [tags, setTags] = useState<string[]>(["Rigiditate"]);
  const [note, setNote] = useState("");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button data-ref="checkin-open" className="h-12 w-full rounded-full text-[15px] font-semibold" style={{ background: sent ? "#fff" : C.ink, color: sent ? C.ink : "#fff" }}>
            {sent ? (
              <>
                <Check className="size-[18px]" strokeWidth={2} aria-hidden /> Check-in trimis azi
              </>
            ) : (
              "Cum se simte azi?"
            )}
          </Button>
        }
      />
      <DialogContent data-ref="checkin-dialog" className="gap-5 rounded-[28px] p-7 sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-[22px] leading-[28px] font-semibold">Cum se simte genunchiul azi?</DialogTitle>
          <DialogDescription className="text-[14px]" style={{ color: C.mute }}>
            Irina Pavel citește înainte de ședința de joi. Date demonstrative.
          </DialogDescription>
        </DialogHeader>

        <ToggleGroup aria-label="Cum te simți" value={face} onValueChange={(v) => v.length && setFace(v.slice(-1))} spacing={8} className="grid w-full grid-cols-5">
          {FACES.map(({ v, label, Icon }) => (
            <ToggleGroupItem key={v} value={v} aria-label={label} className="h-auto flex-col gap-2 rounded-2xl py-3 text-[13px] aria-pressed:bg-[#121818] aria-pressed:text-white data-[pressed]:bg-[#121818] data-[pressed]:text-white">
              <Icon className="size-7" strokeWidth={1.5} aria-hidden />
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div>
          <p className="mb-2 flex justify-between text-[14px]">
            <span className="font-semibold">Cât de tare doare?</span>
            <span style={{ color: C.mute }}>{painWord(p)}</span>
          </p>
          <Scrubber data-ref="checkin-pain" label="Durere" min={0} max={10} step={1} ticks={9} value={p} onValueChange={setP} valueText={`${p} din 10`} />
        </div>

        <div>
          <p className="mb-2 text-[14px] font-semibold">Ce simți?</p>
          <ToggleGroup aria-label="Ce simți" multiple value={tags} onValueChange={setTags} spacing={6} className="flex-wrap">
            {TAGS.map((t) => (
              <ToggleGroupItem key={t} value={t} variant="outline" className="h-9 rounded-full px-4 text-[14px] aria-pressed:border-[#121818] aria-pressed:bg-[#121818] aria-pressed:text-white data-[pressed]:border-[#121818] data-[pressed]:bg-[#121818] data-[pressed]:text-white">
                {t}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="relative">
          <Textarea aria-label="Notă pentru Irina" placeholder="Ceva ce vrei să știe Irina?" maxLength={MAX} value={note} onChange={(e) => setNote(e.target.value)} className="min-h-24 resize-none rounded-2xl text-[15px]" />
          <span className="pointer-events-none absolute right-3 bottom-2 text-[12px] tnum" style={{ color: C.mute }}>
            {note.length}/{MAX}
          </span>
        </div>

        <DialogFooter>
          <Button
            data-ref="checkin-send"
            className="h-11 w-full rounded-full text-[15px] font-semibold"
            style={{ background: C.ink, color: "#fff" }}
            onClick={() => {
              onSend(p);
              setOpen(false);
            }}
          >
            Trimite check-in-ul
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
