# Verifier brief: board 401+ (Lobby, "the most wow and coolest React components")

You check one group of scout candidates and write the board's text for them. You did not scout them; trust nothing a scout wrote until you have seen it in a capture or on the page today (5 December 2026).

## Read first

- `brief.md` (this folder): the app, its data, its look, what Alex wants and calls slop, what is excluded.
- `../../design-taste.md`: Alex's taste rules. Apply the "Don't" list strictly.
- `app-now.jpg` and `app-plan.jpg` show the app today (make thumbs first, see below).

## Files

- Candidates: `scouts/<lens>.jsonl`. Each was given a key `<lens>-NN` (NN = line order after dedupe); `captures/manifest.json` maps key to name, URL and files.
- Per key in `captures/`: `<key>.jpg` (the demo element, cropped: `how` in the manifest says whether the crop came from the scout's selector, an override, or an automatic pick of the biggest svg/canvas), `<key>-page.jpg` (top of the page as loaded), and for moving components `<key>-f1.jpg` / `-f2.jpg` (0.3 s and 1.2 s after load).
- Image viewing: a Read hook blocks any file with more than 1500 newline bytes, so view the small copies already made for every capture in `C:\Users\cycla\AppData\Local\Temp\claude\s\969183244306\scratchpad\thumbs\all\` (same file names). After a recapture, make new ones with
  `powershell -File "C:\Users\cycla\AppData\Local\Temp\claude\s\969183244306\scratchpad\pw\thumb.ps1" -Paths "<file1>,<file2>" -OutDir "C:\Users\cycla\AppData\Local\Temp\claude\s\969183244306\scratchpad\thumbs\<group>" -Width 900 -Quality 70`
  (if a thumb is still blocked, redo it at `-Width 700 -Quality 60`).

## For each key in your group

1. Look at `<key>.jpg` (and the frames for moving ones). If it does not clearly show the component (wrong element, a code block, a nav, an empty or loading box, a cookie wall, a sign-in wall), look at `<key>-page.jpg`, then recapture with a better CSS selector: put `{ "<key>": "<selector>" }` into `verified/selectors-<group>.json` and run, from any folder,
   `node "C:\Users\cycla\AppData\Local\Temp\claude\s\969183244306\scratchpad\pw\capture-board.mjs" "C:\Users\cycla\Documents\Bussines\projects\spgen-lobby\docs\reviews\wow-components-2026-12-05" <key1,key2> "<absolute path to verified\selectors-<group>.json>" "<absolute path to verified\manifest-<group>.json>"`.
   The last argument gives your recaptures a manifest of their own (never write `captures/manifest.json`; other verifiers run at the same time). Playwright is installed next to that script (Edge channel). To find a selector you may write a small Playwright probe script in that same `pw` folder (name it `probe-<group>.mjs`). Only recapture your own keys. If after two tries the demo still cannot be shown, drop the item (reason: "no visible demo").
   Dark pages: the script already asks sites for their light theme (it sets `localStorage.theme = "light"` and similar keys before load). If a capture is still dark, keep it with `use_note` "recolour to light" and list the key in your report.
   Crops: `how: auto` crops are a heuristic. They can be too tight (a metric card cropped to its chart, losing the big number) or land on the wrong box; widen them with a selector for the whole component when that matters. Never pick a selector that lands on an install/code block.
2. Licence: open the licence file or licence page yourself today (GitHub `LICENSE`, the library's licence page, or the npm page). Record exactly what it says (MIT, Apache-2.0, MIT + Commons Clause, custom "free for personal and commercial use", paid, attribution required...) and the URL you read. If you cannot open it, say "not checked: <why>".
3. Use: "drop in" only if the code can be copied as is (CLI, registry item or a single source file you saw) and recoloured; otherwise "read and port". Paid or account-walled items: say so in `use_note`.
4. Keep or drop. Alex asked to "find a lot", so `keep: false` is only for hard reasons:
   - no visible demo after two capture tries;
   - slop per the brief and design-taste.md (glows, neon, beams, meteors, aurora, gradient blobs, sparkles, particles, tinted fills, rainbow palettes, chips everywhere);
   - effects that only work on a dark page and cannot live on a light stone page (a dark-themed demo of a good chart type is fine: keep it and note "recolour to light");
   - repeats of items on `../components-2026-12-05/index.html` (201-235) or `../topbar-components-2026-12-05/index.html` (301-319), or of what the app already uses (shadcn area and radial charts, Tremor Tracker, NumberFlow, HeroUI tabs, ui-sdk Segmented Control, shadcn Calendar, Ark File Upload);
   - near-duplicates inside your group (keep the stronger one).
   Everything else stays; things that look ordinary at rest (Alex judges still screenshots; hover-only "cool" does not count) or fit the app poorly get fit 1-2 instead of a drop.
5. Section, one of: `progress` (charts over time: knee bend, pain, reps per day), `graphs` (new graph types: angles, mistakes per rep, adherence), `numbers` (big numbers and titles), `figure` (around the 3D body: markers, zoom, rotate), `cards` (mistake cards, exercise cards), `timeline` (12-week recovery, milestones, booking in Meet), `shop` (Marketplace), `help` (Help video recording, Prevention questions/quizzes), `motion` (transitions between states), `new` (recent or rarely used, original).
6. Caption (Romanian, one sentence, plain words): what the component is and what makes it striking AT REST, written only from what you see in the capture. If it is not in the image, do not write it.
7. Idea (Romanian, one or two sentences): exactly where it goes in Lobby and which of the app's data it shows (from `brief.md`'s data list), with sample numbers if useful ("118° din 130°", "4 din 8 repetări corecte"). Plain words, every number with its word, no em dashes, no stats jargon.
8. Fit 1-5 (how well it suits Alex's bar and the app, after recolouring) and one short `fit_note` (English is fine). This only orders items inside a section; the board does not recommend anything.
   Health first: Alex asked for things "health related as much" as possible. Raise fit by one when the component shows health or recovery data naturally (knee bend toward 130°, pain 0-10, reps with mistakes, adherence, the 12-week recovery, or plausible sample health data such as swelling, steps or sleep), and write every idea around the patient's health and progress, not around generic app chrome.

## Output (save after EVERY item: the app may restart)

Append one JSON object per line to `verified/<group>.jsonl`:

```
{"key": "graph-types-03", "keep": true, "section": "graphs", "fit": 4, "fit_note": "...",
 "caption": "...", "idea": "...",
 "licence": "MIT", "licence_source": "https://github.com/.../LICENSE", "use": "drop in | read and port", "use_note": "recolour to light; needs motion",
 "image": "crop | page", "frames": true, "drop_reason": null, "checked": "what you looked at (files, pages)"}
```

`image` = which capture the board shows (`crop` = `<key>.jpg`, `page` = `<key>-page.jpg`). `frames` = whether the two small frames add anything (false for static items). For a dropped item fill `drop_reason` and leave caption/idea empty.

Do not edit anything outside `verified/` and the `pw` scratch folder. Other sessions are editing the app; do not touch `src/`.

Finish with a short report: kept / dropped counts, items you recaptured, licences you could not check, and your three strongest finds with one line each.
