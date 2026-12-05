"use client";

// 466 Motion Primitives Morphing Dialog (MIT, src/components/motion-primitives): a card in the big panel
// grows into a detail card with more about the patient (history, what is next); X or Escape shrinks it back.
import type { ReactNode } from "react";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogSubtitle,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/components/motion-primitives/morphing-dialog";
import { C, box } from "../frame";
import { ELEV, LAYER } from "../bubble";

export function MorphCard({
  at,
  title,
  sub,
  children,
  detail,
  detailWidth = 680,
  active = false,
  onPreview,
  dataRef,
}: {
  /** Stage box [x, y, w, h]. */
  at: [number, number, number, number];
  title: string;
  sub: string;
  /** The card's own content under the title. */
  children: ReactNode;
  /** What the grown card adds. */
  detail: ReactNode;
  detailWidth?: number;
  active?: boolean;
  /** Pointer or focus on the card (606 turns the body to that muscle). */
  onPreview?: () => void;
  dataRef?: string;
}) {
  return (
    <MorphingDialog transition={{ type: "spring", bounce: 0.05, duration: 0.35 }}>
      <div data-ref={dataRef} className="absolute" style={box(...at)} onPointerEnter={onPreview} onFocus={onPreview}>
        <MorphingDialogTrigger
          aria-label={`${title}: ${sub}. Deschide detaliile`}
          className="flex size-full flex-col overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#121818]"
          style={{ borderRadius: 26, padding: 22, background: LAYER.inner, boxShadow: active ? `inset 0 0 0 2px ${C.ink}, ${ELEV.inner}` : ELEV.inner }}
        >
          <MorphingDialogTitle className="text-[17px] leading-[23px] font-semibold" style={{ color: C.ink }}>
            {title}
          </MorphingDialogTitle>
          <MorphingDialogSubtitle className="text-[13px]" style={{ color: C.mute }}>
            {sub}
          </MorphingDialogSubtitle>
          <div className="mt-auto w-full">{children}</div>
        </MorphingDialogTrigger>
      </div>
      <MorphingDialogContainer>
        <MorphingDialogContent className="relative flex flex-col" style={{ width: detailWidth, borderRadius: 28, padding: 32, background: "#fff", boxShadow: "0 1px 2px rgb(18 24 24 / 0.08), 0 12px 40px -12px rgb(18 24 24 / 0.25)" }}>
          <MorphingDialogTitle className="pr-10 text-[24px] leading-[30px] font-semibold" style={{ color: C.ink }}>
            {title}
          </MorphingDialogTitle>
          <MorphingDialogSubtitle className="text-[14px]" style={{ color: C.mute }}>
            {sub}
          </MorphingDialogSubtitle>
          <MorphingDialogDescription disableLayoutAnimation variants={{ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 8 } }}>
            <div className="mt-6">{detail}</div>
          </MorphingDialogDescription>
          <MorphingDialogClose className="top-7 right-7" />
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>
  );
}
