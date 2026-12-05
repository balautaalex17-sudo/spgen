// Tokens for the patient Overview copied from Alex's picture (2026-12-05, "Azi ai 4 exerciții"): a near-white
// page, white bubbles, one yellow. Colours are sampled from docs/reviews/overview-copy-2026-12-05/ref-1920.png.
// Alex asked for more depth than the picture: every bubble gets a two-step y-only shadow (contact + ambient),
// every control inside one a smaller pair. /terapeut and the other tabs keep frame.tsx's C and bubble.tsx's ELEV.

export const T = {
  page: "#f9f7f8",
  bar: "#ffffff",
  hair: "#eeedee",
  card: "#ffffff",
  /** Grey fill of number circles, pills and bars' empty state. */
  well: "#ebeaea",
  track: "#e3e5e7",
  ink: "#15191c",
  dark: "#1d2226",
  /** Secondary text: 7:1 on white, halfway between the picture's grey and Alex's "no pale grey" rule. */
  mute: "#56595d",
  /** The heading's second line. */
  soft: "#68676e",
  yellow: "#fcf23b",
  yellowEdge: "#eadc1f",
  yellowWash: "#fcfbef",
  navOn: "#fcf9d2",
} as const;

/** y-only shadows, light from above. Deeper than the picture, on Alex's ask. */
export const SH = {
  card: "0 1px 3px rgb(20 24 28 / 0.025), 0 4px 10px -3px rgb(20 24 28 / 0.05), 0 12px 24px -10px rgb(20 24 28 / 0.10)",
  cardHover: "0 1px 2px rgb(20 24 28 / 0.06), 0 10px 20px -6px rgb(20 24 28 / 0.10), 0 30px 56px -18px rgb(20 24 28 / 0.20)",
  control: "0 1px 2px rgb(20 24 28 / 0.08), 0 3px 8px -3px rgb(20 24 28 / 0.10)",
  well: "inset 0 1px 2px rgb(20 24 28 / 0.07)",
  selected: "0 0 0 2px #e6dc78, 0 1px 2px rgb(120 110 0 / 0.08), 0 16px 34px -16px rgb(170 150 0 / 0.32)",
  cta: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 2px 4px rgb(140 125 0 / 0.18), 0 14px 28px -10px rgb(190 170 0 / 0.55)",
  dark: "0 2px 4px rgb(20 24 28 / 0.18), 0 8px 16px -6px rgb(20 24 28 / 0.30)",
} as const;
