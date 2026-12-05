# Critic brief: health prototypes 501-503 (Lobby patient Overview)

You judge three prototypes of the patient Overview screen of Lobby, a home physiotherapy app (Romanian UI, sample data). The owner, Alex, asked for the screen to be "health related as much" as possible and for "a cleaner design". Only the big right panel differs between the three; the left column, the 3D body in the centre and the top bar are the same and are the shipped app. Judge the WHOLE screen he sees, but your fixes may only touch the right panel.

You have not seen any earlier verdict. Judge only what is in the images.

## Read

- `C:\Users\cycla\Documents\Bussines\projects\spgen-lobby\docs\design-taste.md`: Alex's taste, as checkable rules. Every broken rule counts.
- `C:\Users\cycla\Documents\Bussines\projects\spgen-lobby\DESIGN.md`: the layering and type system (layers, shadows, gaps, the type scale 13 / 15 / 17 / 30, lime = now / you are here / mistake).
- References he chose for the app's look (small copies): `C:\Users\cycla\AppData\Local\Temp\claude\s\969183244306\scratchpad\proto\refs\` (`goal-patient-dashboard.jpg` is the picture the app copies; the other three are inspiration).
- The prototypes, at his real window (1528 x 716 CSS at 125 % Windows scaling): `<round folder>\<n>-screen.jpg` (whole screen) and `<n>-panel.jpg` (right panel, sharper) for n = 501, 502, 503. The round folder is given in your task.

The idea behind each:
- 501 "Semnele genunchiului": a radial chart of six signs of the knee's recovery around a band that marks the normal range for week 6; the patient's values form one shape; signs outside the band get the lime mark; the centre counts the signs in the band.
- 502 "Cât îndoi genunchiul": a goniometer of the knee (straight leg = 0°, now 118°, week 1 faded, target 130° dashed) and plain tracks for pain and thigh strength (lime dot = now, tick = week 1).
- 503 "Genunchiul tău": three goal rings side by side (knee bend toward the 130° target, thigh strength vs the other leg, reps without a mistake), lime cap where each ring stands now.
Every prototype keeps the same lower part: exercise switch, the last set's result, and its two mistakes.

## Score each prototype

For each of 501, 502, 503:
- `score` 1-10 for the whole screen against the references and the taste file (10 = could ship in a Linear/Notion-grade product; 7 = good with visible flaws; 5 = average).
- `clean` 1-10: how clean the right panel is (clear hierarchy, nothing repeated, enough space, aligned edges, one idea per area).
- `health` 1-10: how well it shows the patient's health and recovery at a glance.
- `broken`: each taste/DESIGN rule broken, by name, with where.
- `fixes`: the 3-5 most valuable concrete fixes inside the right panel, most valuable first, each specific enough to implement (what moves where, what goes, what size). Prefer removing and simplifying to adding.

Measure before you claim a size: captures are at 1.25 device pixels per CSS pixel, and the stage is scaled by 0.796 (stage px = CSS px / 0.796), so a 15 px label is about 15 device px tall in the capture. Don't guess "too small" from the image alone.

Reply with a short table of the three scores, then the detail per prototype. No preamble.
