# Critic brief: one-to-one copy of a reference screen

You are judging how closely a built web screen copies a reference picture. The goal is a picture-perfect
copy of the reference's look (layout, geometry, colour, type, components, the 3D body), while the
*content* is deliberately replaced with the product's own information (a Romanian physiotherapy app,
the therapist's view of one patient's sent exercise set).

Files in the round folder you are given (all 1536 x 921 CSS px frames, or crops of them):
- `target.jpg`: the reference screen.
- `app.jpg`: the built screen, captured at the same frame.
- `side-by-side.jpg`: target left, app right.
- `pair-top.jpg`, `pair-bottom.jpg`: target above, app below, top and bottom halves at higher scale.
- `overlay.jpg`: 50% blend of both (misaligned edges show doubled).
- `rect-diff.txt`: measured box differences per element (x, y, w, h in px, and fill colour).

Open every image. Judge the whole screen, not one region.

## Deliberate deviations: do not count these as defects
Only penalise them if their size, position or visual weight differs from the element they replace.
- All text content differs (Romanian, physiotherapy).
- Patient avatars are initials, not photos.
- The patient card shows the patient's stick-figure skeleton instead of a portrait photo (the product never sends images).
- The 3D body's arms hang down (the model cannot be re-posed); its head shows the skull.
- The implants card shows a bone render of the treated zone (the knee, for this patient) instead of a knee implant; the second card shows a product photo (an elastic band) instead of a tooth implant.
- The accent is the reference's lime.

## Score (0 to 10 each, 10 = indistinguishable from the reference at a glance)
1. Layout and geometry (positions, sizes, gaps, alignment)
2. Colour and surfaces (fills, contrast, the light/dark balance)
3. Typography (sizes, weights, line height, hierarchy)
4. Components and detail (radii, chips, badges, icons, buttons, the pins, timeline)
5. The 3D figure and its markers (framing, scale, colour, markers, connector line)
6. Overall: would a viewer say it is the same screen?

Then list the **top 8 concrete fixes**, most visible first. Each fix names the element, what is wrong,
and the exact change (px, colour hex, weight), measured from the images. Do not suggest content changes
or anything in the deviation list.

Reply with:
SCORES: layout=<n> colour=<n> type=<n> components=<n> figure=<n> overall=<n>
FIXES:
1. ...
