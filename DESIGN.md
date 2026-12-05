---
name: "Lobby"
description: "Home physio with camera correction: the patient's app and the physio's view of one patient."
colors:
  page: "#dfdfd7"
  bubble: "#f0f0ec"
  inner: "#ffffff"
  sunken: "#e4e4de"
  ink: "#121818"
  dark: "#272d2d"
  body: "#3f4443"
  mute: "#5c605d"
  lime: "#f3ff47"
typography:
  name:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "27px"
    fontWeight: 800
    lineHeight: "28px"
    letterSpacing: "-0.015em"
  head:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "30px"
    fontWeight: 300
    lineHeight: "33px"
  card-title:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "17px"
    fontWeight: 600
  body:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "21px"
  label:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "13px"
    fontWeight: 400
  pill:
    fontFamily: "Instrument Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 600
rounded:
  page-pane: "34px"
  bubble: "30px"
  row: "26px"
  pill: "999px"
spacing:
  bubble-gap: "16px"
  bubble-inset: "22px"
  pill-gap: "8px"
  stage-edge: "32px"
components:
  bubble:
    backgroundColor: "{colors.bubble}"
    textColor: "{colors.ink}"
    rounded: "{rounded.bubble}"
    padding: "{spacing.bubble-inset}"
  row:
    backgroundColor: "{colors.bubble}"
    textColor: "{colors.ink}"
    rounded: "{rounded.row}"
    height: "60px"
  pill:
    backgroundColor: "{colors.inner}"
    textColor: "{colors.ink}"
    typography: "{typography.pill}"
    rounded: "{rounded.pill}"
    height: "44px"
    padding: "0 16px"
  action-dark:
    backgroundColor: "{colors.dark}"
    textColor: "{colors.inner}"
    rounded: "{rounded.pill}"
    size: "40px"
  action-light:
    backgroundColor: "{colors.inner}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "40px"
  tab-active:
    backgroundColor: "{colors.lime}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
---

<!-- Written 2026-12-05 from the shipped patient app (`src/app/terapeut/_overview/`) after Alex said the bubbles "have no substance and logic to the layering and follow no rules". The layering model comes from his Second Brain app (`Documents\ChatGPT\Second Brain\operator-experience-v1`, `app/design-tokens.css` elevation tokens). So far only the patient app's left column follows it; the rest of the stage is listed under "Not yet on the system". -->

# Design System: Lobby

## Overview

**Creative North Star: "Stones on a warm desk"**

Every surface is a rounded bubble resting on one warm grey page. A bubble's depth says what it is, not its colour: the page is flat, a bubble sits on it and is lifted just enough to be seen, a pill inside a bubble is one notch higher and white, and anything that holds a value (a track, a ring's empty part) is pressed in. One light comes from above, so every shadow falls straight down and stays very small. Colour is kept for meaning: lime marks "now" or "you are here", dark ink marks the one action in a row.

The screens are dense and read like a dashboard of the patient's own week: a name, a few numbers with their words, the body, the set. Text carries meaning; icons only help.

**Key Characteristics:**

- One page colour, one bubble colour, white pills: the layer decides the fill.
- Very small y-only shadows; no glows, no borders around bubbles.
- 16 px between bubbles (and 24 px under the top bar, 16 px above the stage foot), 22 px inside them, 8 px between pills.
- Every number has its word beside it on screen, never only in a tooltip.
- Rounded everywhere: bubbles 30 px, rows 26 px, pills fully round.

## Colors

A warm stone neutral set with one acid lime that means "now".

### Primary

- **Lime** (`lime`): the open tab, today, the selected count; and in charts, the reps with a mistake. Never a fill for a whole bubble.

### Neutral

- **Page stone** (`page`): the desk under everything (L0). Nothing is drawn on it directly except bubbles.
- **Bubble** (`bubble`): every rounded surface that sits on the page (L1). Cards and rows share it; a card is not lighter or darker because of what it holds.
- **White** (`inner`): pills and light controls inside a bubble (L2).
- **Sunken** (`sunken`): the empty part of a ring or bar, a track. Holds a value.
- **Ink** (`ink`), **dark** (`dark`): text, and the one dark action per row (call).
- **Body** (`body`): long text in notes.
- **Mute** (`mute`): every secondary line (labels, dates, units). One grey only, 5.4:1 on the bubble.

### Named Rules

**The Layer Decides The Fill Rule.** A surface's fill comes from its layer (page, bubble, inner, sunken), never from the element. Three greys for three cards in one column is the bug this file exists to stop.

**The One Grey Rule.** Secondary text uses `mute` only. The copied therapist picture's lighter grey (#787b78, 3.6:1) stays on `/terapeut` and nowhere new.

## Typography

**Font:** Instrument Sans (with sans-serif), `--font-instrument`; Geist Mono is loaded but not used on the stage.

**Character:** a plain grotesque, heavy for the patient's name, light for the big set title, regular for everything else.

### Hierarchy

- **Name** (800, 27 px / 28 px): the patient's name, once per screen.
- **Head** (300, 30 px / 33 px): the head card's two-line title on the right panel.
- **Card title** (600, 17 px): "Diagnostic", the band's "în 2 exerciții".
- **Body** (400, 15 px / 21 px): values and their labels inside bubbles.
- **Label** (400, 13 px, `mute`): dates, units, the word after a number.
- **Pill** (600 for the number, 400 `mute` for its word, 14 px).

**The Word Beside The Number Rule.** A number on screen is followed by its word ("86 % făcute", "săpt. 6 din 12", "21 din 28 zile"). A `title` tooltip may add detail but never carries the meaning.

## Layout

A fixed stage scaled to the window's width (patient app: 1920 × 900, `PW`/`PH` in `frame.tsx`; therapist: 1536 × 921). Everything is absolutely placed in stage px with `box()`; the stage scrolls rather than shrinking text.

- The left column runs at x 32, 300 px wide; its bubbles are stacked from y 96 with `GAP` (16 px): patient card 196, Diagnostic 270, Recuperare 210 (patient app; the band card on `/terapeut`), contact row 64, ending at y 884.
- Text inside a bubble starts at `PAD` (22 px) from its left edge, the same x for cards and rows.
- When a bubble is removed, the space goes to a neighbour that has something to show with it (Diagnostic took the week row's height for a taller chart); never leave a hole.

## Elevation & Depth

Hybrid: tonal layers plus very small shadows, one light from above (Second Brain's elevation model). All values live in `ELEV` in `src/app/terapeut/_overview/bubble.tsx`.

### Shadow Vocabulary

- **Raised** (`0 1px 1px rgb(18 24 24 / 0.04), 0 1px 3px -1px rgb(18 24 24 / 0.08)`): a bubble on the page.
- **Inner** (`0 1px 2px rgb(18 24 24 / 0.07)`): a pill or 40 px action inside a bubble.
- **Sunken** (`inset 0 1px 2px rgb(18 24 24 / 0.06)`): a field or track that holds a value.

**The Straight Down Rule.** Shadows have y offset only, no x, no colour, no glow, and never get bigger than Raised. If you can see the shadow before you see the bubble, it is too strong.

**The Notch Rule.** Depth goes up one notch per nesting: page, bubble, pill. A bubble never sits inside a bubble; put a pill or plain text there instead.

## Shapes

Everything is round. Bubbles 30 px, the patient card and big panes 34 px, rows 26 px, pills and actions fully round. Keep every bubble and rounded corner through any restyle (Alex's standing rule). No borders around bubbles; edges come from the fill step and the Raised shadow.

## Components

All in `src/app/terapeut/_overview/bubble.tsx`; use them instead of hand-styled divs.

### Bubble

- **What:** any rounded surface on the page (`<Bubble at={[x, y, w, h]}>`).
- **Fill / shadow:** `bubble` + Raised by default. `/terapeut` passes `flat` and its picture's old fill, so the copied screen stays pixel-identical.
- **Radius:** `radius` prop, 30 by default, 26 for rows, 34 for the patient card.
- **Clickable bubble:** a full-size link inside it, `hover:bg-white/40`, a 2 px ink focus outline inset.

### Pill

- **What:** a number with its word, inside a bubble (`<Pill>`), 44 px tall, 16 px side padding, 8 px apart.
- **Style:** white, Inner shadow, number 600, word 400 in `mute`.

### Actions (call / message)

- 40 px circles: call in `dark` with white icon, message in white; both Inner shadow, 10 px apart, the pair 22 px from the row's right edge.

## Do's and Don'ts

### Do:

- **Do** build every new rounded surface with `Bubble` and every inner chip with `Pill`.
- **Do** keep 16 px between bubbles and 8 px between pills.
- **Do** write the word next to every number.
- **Do** keep lime for "now / you are here" and the chart's mistakes.

### Don't:

- **Don't** give cards in one column different greys.
- **Don't** add shadows stronger than Raised, coloured shadows, glows or borders.
- **Don't** put a bubble inside a bubble.
- **Don't** add decoration that says nothing (the stick figure, the product photo and the icon-only week row were removed for this, 2026-12-05).
- **Don't** change `/terapeut`'s look: it is a one-to-one copy of a picture.

## The Overview's right panel (on the system since 2026-12-05)

`sent-set.tsx`: the panel is one L1 `Bubble` (radius 34) at x 710-1888, y 96-884: the left column's top and bottom and the top bar's 32 px right edge. Inside it, a 40 px pane inset, and only plain text or L2 white surfaces with the Inner shadow (exercise tabs, the newest set row, the mistake cards); pills inside a white card take the bubble fill. Correct reps are sunken tracks, mistakes dark. Content (2026-12-05, "more of an overview of the patient"): "Progresul tău" first (knee bend and pain cards, `progress.tsx`, sample data), then the exercise tabs, the set title and result on one line, and the set's mistake cards, all on two equal columns 16 px apart. 16 px from a heading to its cards, 56 px between the two groups, 32 px from the title line to its cards; the mistakes end on the bottom inset. The sets list and rep bars are gone (past sets live in Plan).

**The Type Scale Rule.** The patient app uses only 13 (label), 14 (pill), 15 (body and section heads), 17 (card title), 27 (name, ring count) and 30 (head and the set's summary). The top nav's logo (21) is the one exception.

## The patient Overview from Alex's picture (2026-12-05)

Alex sent a finished picture of the Overview ("Azi ai 4 exerciții", `docs/reviews/overview-copy-2026-12-05/ref.webp`) and asked for a copy "with more visual depth and shadows to the bubbles and components". It replaces the sections above for the patient Overview only (`_overview/today/`, tokens in `today/tokens.ts`). The rules there:
- Near-white page `#f9f7f8`, white bubbles (radius 28, plan rows 24), one yellow `#fcf23b` for the logo, the open item (plan row, number, today's bar, knobs) and the one primary button. The open tab sits in a pale `#fcf9d2` pill. No lime on this screen.
- **Two-step shadows (overrides "Don't add shadows stronger than Raised" for this screen):** every bubble has a contact shadow plus a short ambient one (`SH.card`), every control inside a smaller pair (`SH.control`), wells are inset (`SH.well`). The open plan row and the yellow button carry a warm yellow shadow. Keep the gap between stacked cards fading back to the page within about 10 px: a longer shadow filled the gaps with a grey trough (critic round 2).
- Secondary text `#56595d`, the heading's second line `#68676e`: halfway between the picture's lighter grey and the "no pale grey" rule.

## Not yet on the system

The other patient tabs (Plan, Marketplace, Prevention, Help, Meet) still use `Panel`, `PillRow` and `HeadCard` from `frame.tsx`: a panel from y 168 running to the window edge, tabs floating above it and a head card pushed into its corner. They should move to the Overview's geometry.
