// What the camera checks per tracked exercise, in plain words for the intro screen (mock 2203, Alex
// 2026-12-05: "this is best"). Each line matches a rule in SQUAT_LIMITS / TAP_LIMITS (motion.ts) or
// BALANCE_ / BRIDGE_ / TKE_LIMITS (motion-extra.ts): change both together.
import type { TrackedKind } from "./motion-trackers";

export type Check = { title: string; detail: string };

export const CAMERA_CHECKS: Record<TrackedKind, Check[]> = {
  squat: [
    { title: "Piciorul de sprijin", detail: "cel pe care stai, celălalt ridicat" },
    { title: "Coborârea", detail: "până la jumătate, cam 60° în genunchi" },
    { title: "Genunchiul", detail: "rămâne deasupra labei piciorului" },
    { title: "Bazinul și trunchiul", detail: "drepte, fără înclinare" },
  ],
  taps: [
    { title: "Poziția de plank", detail: "corpul aproape orizontal, pe palme" },
    { title: "Atingerea", detail: "mâna ajunge pe umărul opus" },
    { title: "Linia corpului", detail: "umeri, șolduri și glezne în linie dreaptă" },
    { title: "Șoldurile", detail: "nu se leagănă la fiecare atingere" },
  ],
  balance: [
    { title: "Piciorul ridicat", detail: "nu atinge jos cât ții" },
    { title: "Menținerea", detail: "secundele cât stai pe un picior" },
    { title: "Oscilația", detail: "șoldurile stau pe loc, fără legănat" },
    { title: "Trunchiul", detail: "drept, fără înclinare în lateral" },
  ],
  bridge: [
    { title: "Înălțimea", detail: "umeri, șolduri și genunchi aproape în linie" },
    { title: "Sus", detail: "ții 2 secunde înainte să cobori" },
  ],
  tke: [
    { title: "Piciorul cu banda", detail: "cel care împinge în bandă" },
    { title: "Genunchiul", detail: "se întinde complet la fiecare repetare" },
    { title: "Trunchiul", detail: "drept, fără aplecare înainte sau înapoi" },
  ],
};
