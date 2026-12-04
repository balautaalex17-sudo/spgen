# Lobby: final implementation plan

2026-12-04. Source of truth for what the app does: the doc "Lobby: ideea finală" (claude.ai artifact A1Gu5FnYxxJoMCeUsfZKYJ). Look: the three pictures Alex picked (the anatomy dashboard pin, Motus, Musemind KINETIC). Components: board 2, cards 101 to 144 (`docs/reviews/lobby-components-2026-12-04` in the main checkout).

Where the code lives: worktree `spgen-lobby`, branch `feat/lobby-app`, cut from `main`. The main checkout `spgen` belongs to the motion-demo session (branch `feat/motion-demo`), which is building a camera tracking demo with a Kemtai-style skeleton at the same time. The two never touch the same files; its skeleton can be merged in later.

Scale: 11 screens (8 patient, 3 therapist), about 70 files.

## The look

| Picture | What it gives Lobby |
|---|---|
| 1, anatomy dashboard | The therapist dashboard layout: patient card on the left, a 3D muscle body in the centre with numbered round badges on the joints, cards on the right, a timeline along the bottom. |
| 2, Motus | The landing page and the patient app: warm white, one orange-red accent, a glowing glass knee as the hero, a big bold headline, a row of four numbers, a dark card with a ring. |
| 3, KINETIC | The plan screen: a 3D knee with a glowing hotspot and a callout card, a row of three numbers, a soft recovery chart, a patient info card. |

Tokens: page `#F6F4F0`, card `#FFFFFF`, sunken `#EEEBE6`, hairline `#E3DFD8`, ink `#1A1814`, one secondary grey `#57524B`, accent `#F0532B` (the only colour), accent tint `#FDE7DF`, dark card `#1A1814`. Radius 24 px for cards, 16 px inside them, full pills for tabs and buttons. Font Manrope (bold headings, tabular numbers). Romanian UI copy taken from the idea doc; no em dashes in UI text.

## Component picks (board 2 numbers)

| Part | Pick | How |
|---|---|---|
| 3D body and knee | 111, 120, 121 | open-anatomy-3d male model (one 7.6 MB GLB, every muscle, bone and joint is a named mesh, 12 joint anchors). Own React Three Fiber scene. Glass skin with drei MeshTransmissionMaterial, the hurt part glowing with Bloom. Hotspots as numbered badges and white callout cards (pictures 1 and 3). The credit line "Anatomy: BodyParts3D (c) DBCLS, CC BY 4.0..." shows wherever the model is on screen. |
| Base kit | 122 | shadcn/ui for everything, so the charts (132, 134, 136, 139), drawer (129) and toasts (128, Sonner) come from one kit. Tabs and slider are shadcn's, styled like HeroUI's (127, 131). |
| Shell | 125, 122 | Patient: a floating pill top bar like your Nexus NavPill. Therapist: sidebar and big-number cards like dashboard-01. |
| Body screen | 129, 130, 131 | Drawer for the 3 safety questions, one at a time like your JourneyShowcase steps, slider for pain level. |
| Plan | 132, 134, 136, 139, 138 | Recovery chart, sessions ring, knee angle half ring, month calendar, stat cards with one sentence each. |
| Review | 141, 144 | Own stick-figure player on canvas with your Format Lab transport (previous rep, back, play, forward, next wrong rep, speed) and a rep strip. Video.js (140) is not needed: a review is a skeleton recording, not video. |
| Live | 143, 142 | Light tile grid; click a tile for a focus view. Each tile draws a skeleton on canvas. |

## Screens

Patient (phone first, also fine on a laptop):

1. `/` **Landing.** Motus hero: the glass knee turning slowly with the ligament glowing, headline, "Începe" and "Intră în ora live" buttons, a row of four product facts (13 puncte pe corp, 10 cadre pe secundă, 0 video trimis, până la 8 pacienți live), the phone app beside it.
2. `/start` **Alegi ce te doare.** Tabs Prevenție / După accidentare. Prevenție: the 3D muscle body with tappable badges on genunchi, umăr, spate, gleznă. După accidentare: diagnosis list ("Operație de ligament încrucișat, săptămâna 6", "Entorsă de gleznă", ...). Then the 3 safety questions (durere foarte mare, amorțeală, umflătură) in a bottom drawer; a yes sends you to a doctor screen, all no opens your program. Each program shows its source.
3. `/program` **Exercițiile, grupate după echipament.** Equipment checklist (nimic, scaun, saltea, bandă elastică, rolă de masaj, pernă de echilibru). "Poți face acum" on top; under it one group per missing item: "Cu o bandă elastică deblochezi încă 4 exerciții pentru genunchi", linking to the shop.
4. `/exercitiu/[slug]` **Vezi cum se face.** The stick figure doing the movement on a calm stage, the target angles beside it, "Pornește camera".
5. `/exercitiu/[slug]/camera` **Faci exercițiul cu camera pornită.** MediaPipe in the browser, 13-point skeleton over the dimmed camera image. A joint turns orange-red only when you go wrong, with a short spoken cue ("Genunchiul spre exterior"). Rep count, hold timer ring, live knee angle. End of set: summary and "Trimite terapeutului". The camera image never leaves the device.
6. `/plan` **Abonamentul și progresul** (picture 3): 3D knee with the glowing ligament and a callout, three numbers (recuperare, flexie, ședințe), recovery chart, "Mai ai 3 ore live și 2 analize luna asta" as two rings, month calendar of sessions.
7. `/magazin` **Magazinul.** Decathlon-style cards: photo, name, price, stars, what it unlocks ("Bandă elastică 5 kg: 6 exerciții pentru genunchi și umăr din programul tău"), "link afiliat" label. Filters by equipment and body zone.
8. `/live/[cod]` **Patient in the live hour.** Join by link or 4-digit code; own camera and skeleton; cues from the therapist arrive as text and voice.

Therapist (laptop):

9. `/terapeut` **Dashboard** (picture 1 layout): patient card, that patient's 3D body with pain zones as badges, program, sets waiting for review with the wrong reps counted, the month's sessions as a timeline.
10. `/terapeut/live` **Ora live.** Up to 8 high-contrast skeletons, "Cine are nevoie de tine acum" queue on the side (anyone out of the correct angle turns red and moves to the top), "deconectat" after a few seconds of silence, click a skeleton to send a spoken cue to that phone, and a small meter: kilobytes per second for the whole room next to a video call's estimate.
11. `/terapeut/analize/[id]` **Analiză.** Stick-figure replay, scrubber with the wrong reps marked, rep strip, list of cues, reply by text or voice note.

## Shared core

- `lib/pose`: MediaPipe PoseLandmarker (`@mediapipe/tasks-vision`, Apache-2.0) in the browser. 13 points (MediaPipe 0, 11 to 16, 23 to 28), smoothing, joint angles, a rep counter with hysteresis, rules per exercise (depth, knee falling inward, pelvis drop, hip level, trunk lean, hold).
- `lib/recording`: one format for everything, as the doc says: 13 points, 10 frames per second, quantised to 16-bit integers. Encode, decode, play back. Feeds the demo (4), the correction (5), the live hour (10) and the reviews (11).
- `lib/realtime`: one interface, three transports. BroadcastChannel (several tabs on one laptop), Supabase Realtime broadcast (switched on when the project keys are set; 2 frames per message, 5 messages a second, inside the free plan's 100 messages a second), and a simulator (7 sample patients played from recordings with noise, one drifts out of angle, one disconnects). Snapshot interpolation draws 100 ms behind so motion stays smooth on a weak network.
- `components/skeleton`: one canvas renderer used by the demo, the camera overlay, the live tiles and the review player.
- `components/three`: the anatomy scene (load the GLB once), body map mode, knee hero mode, badge, callout card, credit line.
- `lib/data`: zones, diagnoses, safety questions, equipment, exercises, products, sources.

Exercises (from the motion-demo session's final sets):
- Set 1, knee, return to sport after ACL surgery: **single-leg half squat** (star, mirror comparison of the operated and healthy leg), single-leg balance with a sway map, glute bridge.
- Set 2, shoulder, later-stage frozen shoulder or impingement: **plank shoulder taps** (star, live hip level bar), goalpost rotation, hand up the back.
- Equipment groups add band and balance-cushion exercises so "Poți face acum" and the locked groups both have content.

## What is sample, and what needs you

- Patients, history, charts and the therapist's sessions are sample data, marked "date demonstrative" on screen.
- The stick-figure demos are generated from keyframes until a therapist records real ones with the camera screen.
- Live across devices needs a Supabase project (your account). Its two keys go in `.env.local`, which Claude never reads. Without it, the live hour runs across tabs on one laptop plus the simulator.
- Phones need HTTPS to open the camera: localhost works on the laptop, a phone needs a tunnel.
- Shop links go to decathlon.ro product searches; the real 2Performant affiliate ID comes later. Prices are the ones in the doc (19,99 / 29,99 / 24,99 lei, 4 Dec 2026).

## Build order

- **A. Foundation (this session):** dependencies (three, @react-three/fiber 9, drei 10, postprocessing 3, @mediapipe/tasks-vision, shadcn/ui with recharts and sonner), tokens and fonts, data, pose, recording, realtime, skeleton renderer, 3D scene.
- **B. Screens, in parallel:** one agent per group, each owning its own route folders: patient onboarding (2, 3), exercise (4, 5, 8), plan and shop (6, 7), therapist (9, 10, 11). Landing (1) last, by me, once the 3D scene is proven.
- **C. Integration and checks (this session):** `npm run build` and lint clean; Playwright on every route at 1536 x 864 with device scale 1.25 and the patient screens at 390 x 844; no console errors; scripted checks: tabs, safety questions both ways, equipment toggles move groups, simulator queue reorders and shows "deconectat", review scrub jumps to marked reps, camera page with a fake camera shows its "nu te văd" state; 3D checked on the GPU (Playwright with ANGLE d3d11), since the hidden browser pane freezes WebGL.

## Open choices and the defaults used

- Accent: orange-red from pictures 2 and 3 (picture 1's lime-yellow dropped).
- Kit: shadcn/ui (HeroUI left out).
- Camera skeleton: white lines with a thin dark outline over the dimmed camera, the wrong joint in the accent; replaced by the motion-demo session's Kemtai-style skeleton if you pick it.
- Font: Manrope.
