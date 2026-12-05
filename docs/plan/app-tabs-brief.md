# Brief: the patient app's tabs inside the copied screen

Worktree `C:\Users\cycla\Documents\Bussines\projects\spgen-lobby` (branch `feat/lobby-app`). Read `CLAUDE.md` and `AGENTS.md` there first (Next.js 16 with Cache Components, React 19, Tailwind 4). Dev server already runs on http://localhost:3217 (do not start another; do not run `next build`). Run npm/npx from PowerShell, not the Bash tool.

## What exists
- `/app` is the patient's app: `src/app/app/page.tsx` renders `PatientOverview who="pacient"` from `src/app/terapeut/_overview/overview.tsx`. It is a one-to-one copy of `docs/plan/inspo/goal-patient-dashboard.png`: a fixed 1536 x 921 stage scaled to the window, every element absolutely placed in stage px.
- The nav pill holds six tabs: Overview, Plan, Marketplace, Prevention, Help, Meet. The open tab is the URL hash (`/app#plan`), read with `useView()` from `_overview/frame.tsx`.
- The frame stays the same on every tab: the top bar (y 16-69), the left column (x 31-304: patient card, "Săptămâna asta", Diagnostic, equipment card, Siguranță, Kinetoterapeut) and the timeline (y 829-889). Overview fills the rest with the 3D body and the set's panel.
- Every other tab renders `TabView` (`_overview/tabs/index.tsx`), which calls one component per tab from `_overview/tabs/<tab>.tsx`. Those files are placeholders now. You replace yours.

## What a tab owns
- Centre column: x 305-663, y 75-826.
- Right panel: x 663-1536, y 168-812 (draw it with `<Panel>`), with the pill row above it at y 104.
- Inside the panel, use the copy's own pieces from `_overview/frame.tsx`, at their picture positions: `PillRow` (home circle 661 + pills from 716 + lime plus), `HeadCard` (663,171, 295 x 141, lime badge circle on its corner; title is 30px light on two lines and must fit 295 px), `ContactPill` (982,190 plus call and message circles), `MetaBoxes` (1328 and 1419), `Chips` (982, y 257), `SectionLabel`, `ScrollBox` (scrolls with the bar hidden). Free space for your content: x 682-1515, y 330-800 (`AREA.body`).
- Nothing you draw may cross into the left column (x < 305), the top bar, or the timeline (y >= 826). No page scroll: content that does not fit scrolls inside a `ScrollBox`.
- Use `box(x, y, w, h)` for absolute positions, like `overview.tsx` does. Look at `overview.tsx` (the Overview's right side, lines with `data-ref="rec-1"`, `issue-1`, `rec-chip-1`, `pin-1`) and copy its card styles exactly: sent-set cards (146 wide, radius 28, `C.rec` / `C.recOld`, white text), issue cards (radius 26, `C.issue`, 17px medium title, 12.5px/19px body in `C.body`), chips and round 53 px buttons.

## Look rules (from Alex's standing rules)
- Only the copy's colours in `C`: greys, `C.dark` for the selected/active thing, lime `C.lime` only for small marks that mean something (counts, the one primary action). No new hues, no gradients, no shadows beyond what the copy has.
- Keep every rounded corner. Text-first: no badge clutter, no icon boxes, no decorative AI-sparkle icons; plain lucide line icons only.
- Romanian UI copy in plain words, short sentences, no em dashes, no jargon. Tab names stay exactly as given (English).
- Sample data stays labelled ("Date demonstrative" in `MetaBoxes` b, as Overview does). Never claim something happened that did not (no "trimis terapeutului" when it only stayed in the browser).
- Numbers from the data files, never typed by hand: `src/lib/data/catalog.ts` (ZONES with 3D anchors, PROGRAMS, PREVENTION_PROGRAM, EXERCISES, EQUIPMENT, SAFETY_QUESTIONS, SOURCES, groupByEquipment, exercitii()), `src/lib/data/products.ts` (PRODUCTS: Decathlon pages read 2026-12-04, with image, price, rating, url), `src/lib/data/sample.ts` (THERAPIST, LIVE_SESSIONS, PLAN, DEMO_ROOM), `src/lib/store.ts` (`usePatient`, `setPatient`: the patient's equipment, used live hours, kept in localStorage), and `m: OverviewModel` (`_overview/model.ts`: the patient Andrei Popa, his program `m.program`, `m.equipment`, `m.product`, ...).
- Reusable pieces: `MotionFigure` (`src/components/skeleton/motion-figure.tsx`, the animated stick figure for any exercise slug), `MuscleFigure` (`src/components/three/muscle-figure.tsx`, the 3D body with markers; see how `overview.tsx` uses it and draws the white connector line from the expanded marker to the head card's badge at (687,194)).
- Links out of the frame that already exist: `/exercitiu/<slug>` (demo), `/exercitiu/<slug>/camera` (camera set), `/live` (live room). Links to other tabs: `#plan`, `#marketplace`, `#prevention`, `#help`, `#meet`, `#overview`.

## Files
- Edit only your own tab files (`_overview/tabs/<tab>.tsx`) and any new helper files you create named `_overview/tabs/<tab>-*.tsx|ts`. Do not edit `frame.tsx`, `overview.tsx`, `model.ts`, `tabs/index.tsx`, other tabs, or anything outside. If the frame needs a change, say so in your report instead.
- Save as you go: the app may restart and kill background agents.

## Check before you report
1. `npx tsc --noEmit -p .` shows no error in your files; `npx eslint <your files>` is clean.
2. Capture your tab and look at it: from `C:\Users\cycla\AppData\Local\Temp\claude\s\128236054174\scratchpad\pw` run `node measure.mjs <outDir> 1536x921 "http://localhost:3217/app#<tab>"` (it prints console errors; there must be none besides the THREE.Clock warning). Make a small copy to view, because a Read hook refuses big files: `& "C:\Users\cycla\AppData\Local\Temp\claude\s\128236054174\scratchpad\cmp\.venv\Scripts\python.exe" -c "from PIL import Image; im=Image.open(r'<outDir>\app-1536x921.png').convert('RGB'); im.thumbnail((1100,1100)); im.save(r'<outDir>\view.jpg', quality=75)"`. Compare it against `C:\Users\cycla\Documents\Bussines\projects\spgen-lobby\work\goal\final\send\1-andrei-app.jpg` (the Overview tab): same frame, same card language, nothing overlapping or clipped, no empty holes.
3. Click every control you added with a small Playwright script (copy the pattern of `scratchpad\pw\interact.mjs`), and check it does what it says.
4. Report: what the tab shows and does, the capture path, the checks you ran with their results, and anything you could not do.
