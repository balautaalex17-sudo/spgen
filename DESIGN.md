---
name: "Lobby"
description: "Home physio with camera correction: the patient's app (/app) and the physio's app (/terapeut) and its view of one patient (/terapeut/pacient/[id])."
colors:
  page: "#f9f7f8"
  card: "#ffffff"
  well: "#ebeaea"
  track: "#e3e5e7"
  hair: "#eeedee"
  ink: "#15191c"
  dark: "#1d2226"
  mute: "#56595d"
  soft: "#68676e"
  yellow: "#fcf23b"
  nav-on: "#fcf9d2"
typography:
  family: "Instrument Sans, sans-serif (weights 400-700)"
---

<!-- Rewritten 2026-12-05 in the repo cleanup, from the shipped code. Older versions (the grey "stones on a
warm desk" frame, prototypes 301-606) are in the archive: Documents\Bussines\projects\spgen-archive. -->

# Design System: Lobby

## What is on screen

| Screen | Code | Look |
| --- | --- | --- |
| `/app` Overview, Plan, Marketplace, Help | `src/app/terapeut/_overview/today/` | Copies of Alex's pictures (`docs/refs/*.webp`): near-white page, white bubbles, one yellow |
| `/app` Meet | `_overview/today/meet-list.tsx` | The month's sessions as one card (mocks 1402 + 1412), camera check before joining |
| `/terapeut` (kineto app) | `src/app/terapeut/_kineto/` | The patient app's stage, top bar (its own tabs) and look; Calendar is mock 1502, the other tabs wait for picks |
| `/terapeut/pacient/[id]` | `_overview/overview.tsx` | One-to-one copy of `docs/plan/inspo/goal-patient-dashboard.png`; don't restyle |
| `/exercitiu/<slug>`, `/camera`, `/live`, `/start`, `/profil`, `/programari` | `src/app/(pacient)/` | Older shell (`components/shell/patient-shell.tsx`), reached from the new screens and the sign-up flow. Plans live here, not on `/app` (Alex, 2026-12-05) |

## The patient app look

- **Stage:** 1920 x 900 (`PW`, `PH` in `frame.tsx`), scaled by `innerWidth / 1920`, so at Alex's 125% Windows scaling a 15 px label shows at 15 device px. Everything is absolutely placed in stage px.
- **Top bar** (`today/top-bar.tsx`, all tabs): logo circle 52 and wordmark 33; Overview, Plan, Marketplace, Meet at centres 566 / 745 / 938 / 1135, 20 px medium ink; Help apart on the right as a pill (outlined when closed, pale yellow when open); a hairline at x 1535, then the account.
- **Surfaces:** page `page`, bubbles `card` (white, radius about 28, rows 24), grey `well` for number circles, pills and empty bars. Keep every rounded corner through any restyle.
- **Colour:** one yellow for the logo, the open item (plan row, today's bar, knobs) and the one primary button. The open tab sits in `nav-on`. Everything else is ink and greys.
- **Text:** Instrument Sans. Secondary text is one darker grey (`mute`, 7:1 on white); never a pale grey. Every number has its word beside it on screen.
- **Shadows** (`SH` in `today/tokens.ts`): y-only, light from above. Bubbles get a contact plus a short ambient shadow (`SH.card`), controls a smaller pair (`SH.control`), wells are inset (`SH.well`). The open row and the yellow button carry a warm yellow shadow. The gap between stacked cards fades back to the page within about 10 px.
- **Background (Overview):** a faint posture grid of fine lines that fades out from the body, the camera frame around the body with a scan line gliding up and down, and a turning floor ring with a ripple (`bg-grid`, `bg-frame`, `bg-floor` in `today/today.tsx`), added on Alex's ask 2026-12-05. Plan and Marketplace share the line grid.
- **Marketplace body:** grey, with the picked item's muscles in colour, owned zones green, missing ones yellow, and a wire from each list card to its dot on the body (`today/market.tsx`).
- **Body:** the Blender turntable (`today/body.tsx`, frames in `public/renders/body-turn/`, data in `today/turntable-data.ts`), one body only.
- **Locked on Basic** (2026-12-06): what Pro adds stays on screen, blurred and inert, with one way to unlock. Exercises 5 to 8 sit blurred under the open 4 with an "Încă 4 exerciții · Pro" pill; the camera section and the Plan, Help and Meet tabs are blurred behind one white lock card (dark lock circle, title, one line, yellow "Fă upgrade pentru a debloca"; `today/pro-lock.tsx`). Never redirect away from a tab.
- **Sign-up steps** (`src/app/(auth)/`, `/inregistrare` → `/date-corporale` → `/ce-te-doare`): one 420 px white card per step with the same heading, choice rows and yellow button; a step of sign-up never looks like the app.

## Known drift (to settle when a screen is touched next)

Each copy kept its picture's own values: yellow is `#fcf23b` (Overview), `#ffe904` (Plan), `#ffea19` (Marketplace, Help); secondary grey is `#56595d`, `#45474b` (Plan) or `#55585c`; the page is `#f9f7f8`, `#f8fafb` (Plan, Marketplace) or `#f4f6f8` (Help). Move them onto `T` in `today/tokens.ts` only with Alex's OK, since each screen was matched to its picture.

## Rules (from Alex's picks and rejections, full list in `docs/design-taste.md`)

- No decoration that says nothing: no sparkle icons, stock photos, extra chips, badges or coloured rules.
- No down chevrons on switchers, no visible scrollbars beside panes, no em dashes in UI copy.
- Sample data is labelled as sample on screen.
- `/terapeut/pacient/[id]` stays pixel-identical to its picture.
