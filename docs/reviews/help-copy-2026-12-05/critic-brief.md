# Critic brief: Help tab copy

The goal is a one-to-one copy of Alex's picture `ref.webp` (scaled to the 1920 x 900 stage as `ref-1920.png`) in the running app (`/app#help`), including its top bar.

Open these images in the round folder (the Read tool refuses the full-size PNGs):
- `side-check.jpg`: whole screen, reference on top, app below.
- `crop-bar.jpg` (reference above, app below), `crop-left.jpg`, `crop-middle.jpg`, `crop-right.jpg` (reference left, app right, 1:1 stage px).
- `boxes.txt`: the app's boxes in stage px (`data-ref x y w h`).

Score 0-10 how close the app is to the reference, as a copy (layout, sizes, spacing, type size and weight, colours, icons, imagery). Then list the concrete differences that cost the most, largest first, each with the stage-px position and what to change (numbers, not adjectives). Fonts differ on purpose (the app uses Instrument Sans); judge size, weight and wrap, not the typeface. The captures are 1:1 stage px: measure, don't guess. Ignore the small "N" dev badge bottom left and the small grey "Conversație cu date demonstrative." line under the chat (a required sample-data label).

Also check the house rules in `docs/design-taste.md` (no nested bubbles, no pale grey text, no em dashes in copy, no visible scrollbars) and name any broken one.

Reply with: score, then up to 10 fixes. Keep it under 400 words.
