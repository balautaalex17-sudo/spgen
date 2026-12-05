# Critic brief: Plan tab copy

You judge how closely a running web app screen copies a target picture. You have not seen any earlier round.

Files (read them as images):
- Target picture: `docs/reviews/plan-copy-2026-12-05/ref.webp` (1536 x 864). Also `ref-1920.png`.
- This round: `<ROUND>/side.jpg` (picture scaled to 900 px high on top, the app capture below) and `<ROUND>/app.png` (1920 x 900).
- Box list of the app: `<ROUND>/boxes.txt` (name, x, y, w, h in 1920 x 900 stage px).
- Owner's taste rules: `docs/design-taste.md`.

Known, intended differences (do not score them as faults):
- The app is 1920 wide, the picture is the same scale but only 1600 wide at 900 high. The side columns keep the picture's sizes and the calendar card is wider to fill the page.
- The top bar is shared with the other tabs (nav spacing, no divider before the avatar).
- The subtitle adds "date demonstrative" (sample data must be labelled).
- Counts come from the data ("12 din 20 făcute" where the picture says "15 din 22").

Score 1-10 for each: overall likeness, layout and spacing, type (sizes, weights, colours), calendar cells, left cards (ring, bars, area chart, week dots), right cards, icons, depth and shadows. Then list at most 10 concrete differences, most visible first, each with where it is, what the picture has, what the app has, and a fix in px or colour where you can measure it. Measure from the images; do not guess. A 1.25x capture means 1 stage px = 1 image px in app.png.
