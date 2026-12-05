# Scout brief: the coolest React components and graph types for Lobby (board 401+)

## The app

Lobby is a home physiotherapy app (hackathon demo, Romanian UI, sample data). The patient app (`/app`) has six tabs: Overview, Plan, Marketplace, Prevention, Help, Meet. Look at `app-now.jpg` (Overview) and `app-plan.jpg` (Plan) in this folder before searching.

What it shows today:
- Overview: patient card (name, "86 % făcute", "săpt. 6 din 12"), Diagnostic card (operated date, reps-per-day area chart, a bone render of the knee), "Recuperare" milestone card (12-week strip, done and next milestone), contact row with call/message, a 3D anatomy figure in the centre (muscles, numbered markers on problem spots, zoom and rotate buttons), and a big panel: "Progresul tău" (knee bend in degrees over 6 weeks toward a 130° target; pain 0-10 after sessions), exercise tabs, "Set trimis: Genuflexiune · 4 din 8 repetări corecte", and mistake cards ("Genunchiul cade spre interior") with "Te ajută" exercise links.
- Plan: exercise cards (some locked, needing equipment), steps, what the camera checks, targets (knee 0° → 60°), equipment.
- Marketplace: equipment products (Decathlon) with prices. Prevention: questions and exercises to avoid injury. Help: record a short video for the physio, upload. Meet: calendar to book a video session.
- Data the app has or can plausibly have (sample): reps per day with correct/mistake split, mistakes per rep, joint angles from camera pose tracking (MediaPipe, 13 body points), knee bend over weeks, pain 0-10, adherence %, weeks of a 12-week plan, milestones, equipment, appointments.

Look: warm stone greys (page #dfdfd7, cards #f0f0ec, white pills), ink #121818, one acid lime #f3ff47 that means "now / you are here / mistake". Instrument Sans. Everything rounded (30 px cards, pill buttons). Very small shadows. Light theme only.

## What Alex wants

"The most wow and coolest" components, "graph types and everything original cool and new, find a lot and propose ideas". He judges from still screenshots, so a component must look striking AT REST, not only on hover. He likes: bold scale (big numbers, big light titles), dense information like Okara/Linear, personality from real data, smooth purposeful motion.

He rejects as "AI slop": sparkle icons, glows, neon, gradient blobs, beams, meteors, aurora backgrounds, tinted card fills, rainbow colours, decorative particles, stock photos, chips/badges stacked everywhere, dark-theme-only effects that can't live on a light stone page. Skip these, however popular.

## Exclusions

Already shown to him (don't bring again): every item on `../components-2026-12-05/index.html` (201-235) and `../topbar-components-2026-12-05/index.html` (301-319). Read both files first. Already in the app: shadcn area + radial charts, Tremor Tracker (ported), NumberFlow, HeroUI tabs, ui-sdk Segmented Control, shadcn Calendar, Ark File Upload.

## Where to look (not a limit)

Any React-usable source: Magic UI, Aceternity UI (free items), React Bits, Animate UI, Motion Primitives, Cult UI, Kokonut UI, Eldora UI, Skiper UI, Origin UI / coss.com, Kibo UI, shadcn blocks and charts, Tremor, Untitled UI React, HeroUI, Mantine, Chakra, Ark, Park UI, Base UI, React Aria examples, Motion (motion.dev) examples, visx, Nivo, Recharts, ECharts for React, Unovis, MUI X Charts, AG Charts, Observable Plot (via React), react-three-fiber / drei examples, Paper Shaders, Rive / Lottie React players, Vercel / Linear / Stripe open-source pieces, new 2025-2026 libraries you find by searching ("new react component library 2026", GitHub trending, X/Reddit posts). Prefer things released recently and things few apps use yet.

## Output (save after EVERY item, the app may restart)

Append one JSON object per line to `scouts/<your-lens>.jsonl` (create it). Fields:

```
{"name": "...", "library": "...", "part": "which Lobby part it is for",
 "demo_url": "page where the live demo renders", "selector": "CSS selector of the demo element on that page, or null",
 "code_url": "component source / registry item", "licence": "MIT | Apache-2.0 | MIT + Commons Clause | paid | ...",
 "licence_source": "URL where you read the licence", "deps": "motion, gsap, three, recharts, ...",
 "use": "drop in | read and port", "paid": false, "released": "year or 'unknown'",
 "at_rest": "one line: what makes it striking in a still screenshot",
 "idea": "one or two sentences: exactly where it goes in Lobby and which of the app's data it shows (Romanian labels welcome)"}
```

Rules: only real pages you opened (WebFetch or a browser) and saw the component on; never invent URLs, licences or release years ("unknown" is fine). "drop in" only when the code can be copied as is (CLI/registry/source file) and recoloured; otherwise "read and port". Aim for 8-12 candidates for your lens, quality over count. End with a 3-line summary of your best finds.
