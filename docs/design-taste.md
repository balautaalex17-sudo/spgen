# Design taste (Alex)

What Alex has picked and rejected, as rules a builder or a critic can check a screen against. Distilled 2026-12-05 from the global `~/.claude/CLAUDE.md` UI rules, this repo's `CLAUDE.md` and `DESIGN.md`, and the 2026 insights report. `DESIGN.md` is the system (tokens, layers); this file is the taste that judges it. Add a line to the log at the bottom after every pick or rejection, with his words and the date.

## The bar

- Business-grade software with a Linear / Notion calm, plus personality (a graphic, a motion, the content's own data). Not editorial posters, not magazine layouts.
- Dense like Okara: 13-15 px text, several short parts side by side, a lot of real information. Calm is not empty.
- Boldness comes from scale, weight and section structure (a lead line, a big number with its word), never from boxes, inverted cards or pill buttons.
- For a new look, copy an exact finished screen from a real product. Composing your own layout around picked components has failed every time.

## Do

- Text first: a bold lead line, then plain text. One conclusion per card, in plain words ("de obicei", "de 22 de ori mai multe"), no stats jargon.
- Every number has its word beside it on screen.
- Colour only where it means something: a few marks (one yellow = now / you are here / the one primary button). Black, white and ink for everything else; white or ink for the primary action.
- One secondary grey, dark enough to read (`mute` in `today/tokens.ts`, 7:1 on white). Never pale grey text.
- Keep every bubble and rounded corner through any restyle.
- Line icons for actions, real object icons (folders, brand logos) for things. Small marks drawn as SVG with a clear silhouette.
- When something is removed, give its space to a neighbour with something to show. Never leave a hole, never a short side card beside a long list.
- Fill loading moments with skeletons or the planned list, never an empty column.
- Sibling tabs share one surface language: if one is in rounded cards, all are; if one has a chart palette, all do.
- Shared x for icons, text starts and trailing counts, measured from the render.

## Don't (each one was called "AI-ish", "slop" or "terrible")

- Chips, count badges, pill tags, coloured rules, label columns, grey boxes, faint underlines, status colours and decorated rows stacked together.
- Tinted card fills, a rainbow of hues, one loud accent taking over, amber/red status text.
- Sparkle icons for AI, stock photos, decorative pixel art, stick figures or product photos that say nothing.
- Nested cards (a bubble inside a bubble), glows, borders around bubbles, long soft shadows that fill the gap between cards with a grey trough.
- Down chevrons on title switchers or status buttons (a hover fill shows they open).
- Visible native scrollbars beside a pane (`scrollbar-width: none`).
- Em dashes in UI copy, generic subtitles, lone action rows.
- Hover-only effects as the "cool" part: he judges from still screenshots.

## How to iterate

- Fix the complaint he named and keep the rest. Flattening the stacked folder tabs "removed the coolness and personality": order a metaphor, don't remove it.
- "Add colour" = a few meaningful marks. "In between" two versions = every knob set midway between those exact two.
- "X is useless" = change what X does, not delete its look or replace it with a big panel.
- A verdict on one screen is not a standing ban: if he says "switch back", switch back.
- Show mocks of the whole screen, at his real size (1528 x 716 CSS at 1.25 scale), as images.

## Checking a screen

A critic scores the whole screen he sees, not a region, against the references in `docs/plan/inspo/` and this file, lists each broken rule above by name, and does not see the previous round's score. Cap at 3 rounds and report the plateau with the open fixes; never call it top tier unless the scores say so.

## Log (picks and rejections in this project)

- 2026-12-05: picked font 234 Instrument Sans, top tabs 305 (HeroUI full-width tabs, grey track, sliding white pill), NumberFlow 204, shadcn charts 207 / 210, Tremor Tracker 221, shadcn Calendar 226, Ark File Upload 225.
- 2026-12-05: right panel "remove the slop, simpler and cleaner"; "less aglomerat" (the Recomandat row folded into the first mistake card).
- 2026-12-05: left column board 300-307 "remove all of these" (no stick figure, no week row, no band photo).
- 2026-12-05: bubbles "have no substance and logic to the layering and follow no rules" led to `DESIGN.md`.
- 2026-12-05: a fixed stage fitted to the window height shrank text to 78% and read as bad fonts and slop; fit the width.
- 2026-12-05: circled the Overview's empty corner beside the exercise tabs, the panel bleeding past the right edge and the empty band under the reps: "fix the layering flaws and spacing and standardization of text size". Every surface now shares the stage edges and the type scale in `DESIGN.md`.
- 2026-12-05: after two spacing rounds, "still overcrowded and not enough spacing": more gap alone didn't fix it on a fixed stage; removing things did (sets list, rep bars, band card). He also wants the Overview to be "more of an overview of the patient", with progress and health (picked: knee bend over weeks, pain after sessions, recovery milestones).
- 2026-12-05: set-panel prototypes 301-303 asked for "wow clean less text more space" (pick pending).
- 2026-12-05: components board 401-486 asked for "health related as much"; health prototypes 501-503 built from it. Verdict on all three: "a bit too boring and the layout and hierarchy doesnt make a lot of sense" (3 critic rounds had plateaued at 6-7). His diagnosis: "doesn't attract attention with the components and charisma enough", and "everything including and below the new nav bar makes no sense" (the exercise switch moved mid-panel, the set result and mistake cards under it). He chose: copy a real app's screen, with motion and interaction. Critic lessons from those rounds: measure the knee, not habits (sleep and steps repeated other cards); one rule per ring or axis, stated once; no unexplained score in the centre; number sizes on the type scale.
- 2026-12-05: picked board 604 (Movra, "A clearer view of recovery") for the Overview: cards on the left, a line to the knee, the body in the middle, a big card on the right; 470 Scrubber for the check-in; "keep old colours only for cards", the body brings its own colours. A new white Blender mannequin was rejected ("use the one from other chat"), and a second figure in the panel next to the centre body was "two human skeletons": one body per screen. Prototypes 604-606 built (pick pending).
- 2026-12-05: Plan tab ideation, mocks 801-803 in `spgen-archive/reviews/plan-ideas-2026-12-05/` (801 Movexa ACL protocol, 802 Alveo care-plan calendar, 803 Runna week list), pick pending.
- 2026-12-05: sent a finished picture of the Overview (yellow, near-white page, white cards, today's 4 exercises with the body showing the picked one's muscles, its steps on the right) and asked to "loop until it copies everything", with one change: "more visual depth and shadows to the bubbles and components". Copied in `_overview/today/`. Shadows must read as depth in a still, but a long soft shadow between stacked cards read as a grey trough, so keep it short.
- 2026-12-05: Prevention tab ideation, mocks 1001-1003 in `spgen-archive/reviews/prevention-ideas-2026-12-05/` (1001 Prehab body scan, 1002 Prehab Discover zone tiles, 1003 Bend labelled body + player), pick pending.
- 2026-12-05: Help tab ideation, mocks 1101-1103 in `spgen-archive/reviews/help-ideas-2026-12-05/` (1101 Marco Polo video back-and-forth, 1102 Sword care-team chat, 1103 PhysiApp pain check that answers with today's plan), pick pending.
- 2026-12-05: picked Help idea 1102 (Sword-style chat) and sent a refined picture: "loop help until like this and make nav bar like this too" (Help moved out of the tabs to its own pill on the right, before the account). Copied in `today/help-chat.tsx`; 3 critic rounds plateaued at 8.5 (icons and imagery, not layout).
- 2026-12-05: "clean up the repo ... many versions with different colours and layouts": prototypes 301-606, the old grey Plan/Marketplace/Help tabs and the pre-/app patient routes were deleted; boards moved to `Documents\Bussines\projects\spgen-archive`. The four picked pictures are in `docs/refs/`.
