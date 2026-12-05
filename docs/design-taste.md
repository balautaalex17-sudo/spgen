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
- 2026-12-05: "spacing font size hierarchy and overall continuity cleanness and polish is still behind ... components feel cheap and are not actual react components ... nav bar feels a bit too big and some things a bit too tight". Picks: 16 px body (scale 13/14/16/20/28/40), 68 px top bar, Overview's palette for every tab, real components with real layout (screens may shift a few px from his pictures). Pilot on the top bar and Overview: 3 critic rounds, polish 6 / 6.5 / 7 (verdict pending). Open at the cap: empty middle of the right card, 7-day bars too tall and dark, rows could be denser, body not centred in its column.
- 2026-12-05: circled the empty band in the Overview's right card (between the camera table and the dose line): "this space needs fixing". Fixed by moving the dose under the title, adding the camera's correction as a table row and sharing the spare height evenly between the groups; a block pinned to a card's foot must never leave one hole above it.
- 2026-12-05: shown the rebuilt Overview beside the earlier one, he sent the earlier capture back: "this is the best layout so far and add some bg details to this ... with this exact spacing". The copy of his picture was restored untouched and the rebuild set aside. A systematised rebuild that shifts an approved screen loses to the approved screen; polish it in place. Background details added: dot grid fading from the body, floor rings under the feet (verdict pending).
- 2026-12-05: the restored Overview in his own Chrome "still feels a bit too big and not enough spacing", and the body between the cards "is crowded make things a bit smaller". A capture shown small in chat hides size: he judges at real size. Fix: content at 90% under a 68 px bar, the freed room spent on gaps (85 around the body, 32 between cards, 56 margins); verdict pending.
- 2026-12-05: "make them just a very little bigger ... bg details ... animated", then "not only dots create some ideas": board 1201-1204 (ghost turns, camera frame, orbit floor, muscle glow) mocked into the live page. He sent 1204 then 1202 back; built both, then "without the glow and something else instead of the dots maybe some line". Kept: content at 0.94, a posture line grid, the camera frame with a gliding scan line (1202), the turning floor ring with a ripple. Verdict pending.
- 2026-12-05: Overview background "perfect"; "now move onto plan". Plan got the Overview's size (0.94 under the 68 bar), its 44 edges and 48 column gaps (calendar widened), its page colour and the line grid. Verdict pending.
- 2026-12-05: Plan "perfect" after the title moved up twice (he wants page titles close under the bar, about 15 px on screen, with room before the cards). "Now focus on marketplace": same size, 44 edges, page colour and line grid; heading aligned with the list edge. Verdict pending.
- 2026-12-05: Marketplace body: from three ideas (1301 zones, 1302 wires, 1303 floating products) he picked 1301 and 1302 together (grey body, coloured zones, wires to dots, key under the feet). Yellow dates on Plan stay as they are ("nothing").
- 2026-12-05: "improve the design and make it more logical for meet and whole connection to the local design": Meet mocks 1401 (calendar + next session), 1402 (session list + camera preview), 1403 (tomorrow's session as the page + camera check), and the meeting inside Lobby (1404 pre-join, 1405 in call), all on the Plan skeleton under the real top bar (`work/polish/meet-ideas.js`). Pick pending.
- 2026-12-05: on pre-join 1404 the camera preview's grid plus viewfinder corners inside the rounded card read as "square lines inside square lines": no boxes or grids inside a rounded card. Redone as 1411 (light studio, floor ring), 1412 (dark camera), 1413 (dashed head/feet lines). Pick pending.
- 2026-12-05: pre-join pick: 1412 (dark camera preview, floor ring, status pill bottom left, round mic/camera bottom right; right card with spaced avatars and the "Azi:" exercise line): "this is best".
- 2026-12-05: Meet tab pick: 1402 (heading + hours + therapist on the left, one card listing the month's sessions with date tiles and seat dots, the picked session on the right with the yellow join button): "1402 list". Built with 1412 as its camera check. Same day, from a crop of the list card: "just this on the whole screen", so the heading, hours, therapist and right-hand session cards went; the list card fills the screen and its pills are the actions.
- 2026-12-05: from a screenshot of the Overview / Plan / Marketplace tabs: "make the switch between these three have more consistency sizes and spacings". I first read it as the tab buttons and made them hug their labels (20 px padding, 8 px gap, resizing pill); that change is still in, with no verdict. He meant "the contents inside": the pages. Rule: Overview is the reference and the other tabs take its title, subtitle, eyebrow, section title, radius, card gap and primary button sizes (CLAUDE.md "Shared sizes"). Then "make both plan and marketplace have the title higher": both titles level, 24 down the area (91 on screen), then "titlurile putin mai jos totusi": 44 (109 on screen), still above the Overview's 76.
- 2026-12-05: kineto account (plan `docs/plan/kineto.md`, "start design"): mocks 1501-1507 (Calendar week / month, Meet list / started, Chat, patient PIN and invite) under the real bar relabelled Overview, Pacienți, Calendar, Meet + Chat pill, and reference board 1601-1621 for Overview and Pacienți (`docs/reviews/kineto-2026-12-05/`, scripts `work/kineto/`). Picks pending. The mocks place titles at the old Plan spot; the build follows CLAUDE.md "Shared sizes".
- 2026-12-05: kineto Calendar pick: 1502 (the month, every session as a chip with hour and seats, the next one dark; the right card lists the booked patients above the yellow "Trimite linkul participanților"): "this is good". Built at `/terapeut`; "Ședință nouă" left out until creating sessions exists.
- 2026-12-05: kineto Meet (built from mock 1503, never picked) and Calendar showed the same sessions twice ("care dif dintre calendar si meet"), so "combina calendar si meet intr-unul": Calendar keeps its look and gains the room link top right and "Pornește ședința" on today's session; the Meet tab is gone. Two tabs over the same data read as one too many.
- 2026-12-05: from a screenshot of the sign-in page: "still orange" (after "remove red bright colour", which he then dropped with "nvm"). The old orange-red brand (#f0532b) is gone from every older screen: `--brand` is now the Lobby yellow, a fill only with ink text on it; text that was orange is ink or ink-2; the header logo is the app's runner mark.
- 2026-12-05: camera intro of the 5 tracked exercises: dropped the 3D Blender body ("quit this idea") for YouTube demo clips (embedded, never downloaded). Of the intro "video is too small and layout is poorly thought": mocks 2201-2203 (`work/exercise-intro/`), picked 2203, "this is best": the clip fills the dark stage, a bottom fade carries "Uită-te o dată, apoi e rândul tău", the camera line and both buttons; the right card says what the camera checks (`src/lib/motion-checks.ts`) instead of empty readings. On phones the buttons stack full width.
- 2026-12-05: Overview needs "un buton cu care poti inlocui ex si vedea ex generale": built in place, no mock round: an "Înlocuiește" pill on the exercise card opens a panel in the same box (similar / all 27). Row actions are white pills; yellow stays on "Începe" only. Verdict pending.
- 2026-12-05: sign-up: "/start before alege plan", and "daca nu e un diagnostic e un middle question zona avariata din care recomanda exercitii". First built on `/start` in the old app shell (two white cards under the app nav): "arata rau si e legat de sign up". Rebuilt as `/ce-te-doare` inside the sign-up card (same 420 card, heading, choice rows and yellow button as `/date-corporale`), one step at a time. Rule: a step of sign-up looks like sign-up, never like the app. Verdict pending.
- 2026-12-06: "combina asta cu cea mai noua varianta de pe main a post sign up" + "fa si lista pe overview si blureaza chestiile cu pro". Vlad's main sent Basic to `/upgrade` from Plan/Help/Meet and hid exercises 5 to 8 behind "Afișează mai multe". Now Basic sees what Pro adds instead of a redirect: exercises 5 to 8 blurred under the open 4 with one "Încă 4 exerciții · Pro" pill, and Plan/Help/Meet blurred behind one white lock card with the yellow button (the camera lock's look, which was already on main). Rule: show the locked thing blurred in place with one way to unlock, never a jump to another page. Verdict pending.
