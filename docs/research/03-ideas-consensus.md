# 03 · Idea consensus (PoliHack v.20 Junior, "Next-Gen Sports Tech")

Status: done 2026-12-04 while the hackathon runs; all 7 judges returned 30 verdicts each and the tally script reported no problems. Ideas only: nothing here has been built or tested with users. Every money or time figure keeps the basis tag its agent gave it (sourced / measured / assumption); see the re-check section for the ones we checked.

Board: [board/index.html](board/index.html) (serve the `board` folder over local http). Raw data: `board/data/` (r1 = ideas per lens, r2 = clusters and the blind shuffled copies the judges saw, r3 = verdicts per lens, tally.json = counts from `board/scripts/tally.py`).

## Method

Round 1, generate: 7 blind Opus agents, one lens each (1 Romanian kinetoterapeut / clinician, 2 computer-vision and motion-tracking engineer, 3 teen athlete and school PE teacher / coach as the user with the design:user-research skill, 4 UTCN professor on the jury, 5 startup investor at the Gala with the market-sizing skill, 6 contrarian / cross-domain transfer, 7 accessibility and para-sport). Identical inputs: research files 01 and 02, Alex's request verbatim ("focus on originality and fresh ideas and think of things like kinethropary sites and motion tracking and even better ideas"), the constraints (3 to 5 high-school students, about 40 hours left, laptops and phones, no hardware from the organisers, Next.js already set up), the team assets marked unconfirmed, and the judging weights Alex gave from the room. No direction and none of the coordinator's conclusions. Each agent wrote 4 or 5 ideas to its own JSON file. Round 2, cluster: one Opus agent merged duplicates (same core mechanism and same primary user) and kept every distinct idea; a script checked that every round 1 idea id sits in exactly one cluster. Round 3, verdicts: 7 fresh Opus agents, one per lens, each saw the clusters in its own shuffled order without the proposing lens or the number of proposers, and gave keep / change / drop, originality 1 to 5 (against the recurring Devpost types in file 02) and 40-hour feasibility 1 to 5, with one line of reason. tally.py counted the verdicts; no agent tallied.

**Agreement is inflated.** All 14 agents read the same two research files and the same rules, so ideas several lenses share partly echo those files. "Agreed" means no lens objected, not independent proof.

**Groups.** Rule fixed before any verdict existed, then refined after clustering, at a point when the coordinator had seen partial verdict counts from 3 of the 7 judges (it changes only the group label, never a verdict or a score). One-agent original: only one round 1 lens came up with the core mechanism, whatever the verdicts. Agreed: the mechanism came from 2 or more lenses and at least 4 of 7 judges say keep. Split: the rest. Why the refinement: the clusterer (correctly, by its rule) kept ideas apart when the primary user differed, which left 26 of 30 clusters single-lens although several mechanisms came from 2 to 4 lenses. The coordinator therefore grouped close siblings (same core mechanism, different user) in `board/data/families.json`; a cluster counts as multi-lens when it or a sibling came from another lens. Verdicts were not touched.

**Close-sibling families (coordinator's):** Phone accelerometer measures jump height = #1, #2, #5; Phones as camera timing gates = #3, #4, #5; Camera screens landings or hops for knee control and left-right symmetry = #8, #9, #10, #11; Phone motion sensors measure balance sway = #12, #13; Body movement turned into continuous sound = #14, #15; Measuring manual wheelchair pushing = #18, #19; One therapist sees several patients' skeletons live = #16, #17.

**Judging weights in the room** (from Alex, 4 Dec): technical 50%, pitch 25%, validation 12.5%, market 12.5%. Every agent got these.

## Tally

Sorted by keep votes, then mean originality. Scores are means over the judges (1 to 5). Proposed by = round 1 lenses whose ideas are in the cluster.

| # | Cluster | Group | Keep | Change | Drop | Originality | Feasibility | Proposed by | Close siblings | Undoes Next.js |
|---|---|---|---|---|---|---|---|---|---|---|
| 14 | Vario | Agreed | 7 | 0 | 0 | 4.0 (4 to 4) | 4.6 (4 to 5) | Cross-domain | #15 | no |
| 17 | Lobby | Agreed | 7 | 0 | 0 | 3.7 (3 to 4) | 3.1 (3 to 4) | Cross-domain | #16 | no |
| 22 | Tempo: the home tendon coach with no camera | One-agent original | 7 | 0 | 0 | 3.3 (3 to 4) | 4.3 (4 to 5) | Clinician |  | no |
| 30 | Licurici | One-agent original | 6 | 1 | 0 | 5.0 (5 to 5) | 3.1 (3 to 4) | Cross-domain |  | no |
| 24 | Partitura | One-agent original | 6 | 1 | 0 | 4.0 (4 to 4) | 3.1 (3 to 4) | Cross-domain |  | no |
| 6 | Semnal | One-agent original | 6 | 1 | 0 | 3.7 (3 to 4) | 4.0 (4 to 4) | Accessibility |  | no |
| 11 | HopLab | Agreed | 6 | 0 | 1 | 2.9 (2 to 3) | 4.1 (4 to 5) | Investor | #8, #9, #10 | no |
| 27 | Puseu | One-agent original | 5 | 2 | 0 | 5.0 (5 to 5) | 3.4 (3 to 4) | Teen athlete / PE |  | no |
| 18 | PushLab | Agreed | 5 | 0 | 2 | 4.9 (4 to 5) | 2.7 (2 to 3) | CV engineer | #19 | no |
| 15 | Ecou | Agreed | 5 | 2 | 0 | 3.9 (3 to 4) | 4.4 (4 to 5) | Accessibility | #14 | no |
| 23 | Andon | One-agent original | 4 | 3 | 0 | 3.4 (3 to 4) | 4.0 (4 to 4) | Cross-domain |  | no |
| 3 | Photo-finish timing gates from phones | Agreed | 4 | 2 | 1 | 3.3 (3 to 4) | 3.7 (3 to 4) | CV engineer, UTCN professor | #4, #5 | no |
| 12 | Echilibru: the phone in your waistband is a balance lab | Agreed | 4 | 1 | 2 | 2.9 (2 to 4) | 4.6 (4 to 5) | Clinician | #13 | no |
| 29 | Dovada: tamper-evident remote skill tests | One-agent original | 3 | 3 | 1 | 5.0 (5 to 5) | 3.0 (3 to 3) | UTCN professor |  | no |
| 1 | Phone on the hip as a jump force plate for return-to-sport tests | Split | 3 | 3 | 1 | 3.1 (3 to 4) | 3.9 (3 to 4) | CV engineer, UTCN professor | #2, #5 | no |
| 2 | Săritura din buzunar | Split | 3 | 4 | 0 | 3.1 (3 to 4) | 4.0 (3 to 5) | Teen athlete / PE | #1, #5 | no |
| 16 | Sala x4 | Split | 3 | 4 | 0 | 3.0 (3 to 3) | 3.7 (3 to 4) | Investor | #17 | no |
| 7 | Two-phone stereo 3D pose for knee screening | Split | 2 | 2 | 3 | 3.9 (3 to 4) | 2.3 (2 to 3) | CV engineer, UTCN professor |  | no |
| 21 | Live ball position as spatial audio for blind spectators | Split | 2 | 2 | 3 | 3.9 (3 to 4) | 2.6 (2 to 3) | UTCN professor, Accessibility |  | no |
| 10 | Înapoi pe teren | Split | 2 | 4 | 1 | 2.7 (2 to 3) | 4.0 (4 to 4) | Teen athlete / PE | #8, #9, #11 | no |
| 19 | PushPrint | Split | 1 | 4 | 2 | 4.3 (3 to 5) | 2.6 (2 to 3) | Accessibility | #18 | no |
| 20 | Volum | One-agent original | 1 | 5 | 1 | 4.1 (3 to 5) | 3.9 (3 to 4) | Accessibility |  | no |
| 4 | Sertarul | Split | 1 | 6 | 0 | 3.1 (3 to 4) | 3.6 (3 to 4) | Teen athlete / PE | #3, #5 | no |
| 13 | Sideline Baseline | Split | 1 | 4 | 2 | 3.0 (3 to 3) | 3.1 (3 to 4) | CV engineer | #12 | no |
| 5 | Poarta | Split | 1 | 4 | 2 | 2.9 (2 to 3) | 3.6 (3 to 4) | Investor | #1, #2, #3, #4 | no |
| 9 | Aviz+ | Split | 1 | 3 | 3 | 2.9 (2 to 4) | 3.3 (3 to 4) | Investor | #8, #10, #11 | no |
| 26 | Barem | One-agent original | 1 | 2 | 4 | 2.1 (2 to 3) | 4.6 (4 to 5) | Teen athlete / PE |  | no |
| 25 | Scoliometru la ora de sport: spine screening for the PE class | One-agent original | 0 | 5 | 2 | 3.0 (2 to 4) | 5.0 (5 to 5) | Clinician |  | no |
| 28 | Fișa vorbită: say the evaluation, get the sheet and the coach note | One-agent original | 0 | 2 | 5 | 2.3 (2 to 3) | 3.9 (3 to 4) | Clinician |  | no |
| 8 | Aterizare: knee landing screen for a whole youth squad | Split | 0 | 5 | 2 | 2.1 (2 to 3) | 3.7 (3 to 4) | Clinician | #9, #10, #11 | no |

## Verdicts per judge

K = keep, C = change, D = drop, then originality/feasibility. Each judge saw the clusters in its own shuffled order, without the proposing lens or the number of proposers.

| # | Clinician | CV engineer | Teen athlete / PE | UTCN professor | Investor | Cross-domain | Accessibility |
|---|---|---|---|---|---|---|---|
| 1 | K 3/4 | C 3/4 | C 3/3 | K 3/4 | C 4/4 | D 3/4 | K 3/4 |
| 2 | C 3/4 | C 3/5 | C 3/3 | K 3/4 | C 4/4 | K 3/4 | K 3/4 |
| 3 | D 3/4 | K 3/4 | K 3/4 | K 4/4 | C 4/3 | K 3/4 | C 3/3 |
| 4 | C 3/3 | C 3/4 | K 4/4 | C 3/4 | C 3/3 | C 3/4 | C 3/3 |
| 5 | D 3/3 | C 3/4 | C 3/4 | C 3/4 | K 3/3 | C 3/4 | D 2/3 |
| 6 | K 3/4 | K 4/4 | K 4/4 | K 4/4 | C 4/4 | K 3/4 | K 4/4 |
| 7 | D 4/2 | K 4/3 | D 3/2 | K 4/3 | C 4/2 | C 4/2 | D 4/2 |
| 8 | C 2/4 | C 2/4 | C 2/4 | C 2/4 | C 3/3 | D 2/3 | D 2/4 |
| 9 | C 3/3 | C 3/4 | C 3/3 | D 2/4 | K 4/3 | D 2/3 | D 3/3 |
| 10 | K 3/4 | C 3/4 | C 3/4 | C 2/4 | C 3/4 | D 2/4 | K 3/4 |
| 11 | K 3/4 | K 3/5 | K 3/4 | K 3/4 | K 3/4 | D 2/4 | K 3/4 |
| 12 | K 3/5 | K 2/5 | D 2/4 | K 3/5 | K 4/4 | D 3/4 | C 3/5 |
| 13 | C 3/3 | K 3/4 | C 3/3 | C 3/3 | D 3/3 | D 3/3 | C 3/3 |
| 14 | K 4/4 | K 4/5 | K 4/5 | K 4/5 | K 4/4 | K 4/5 | K 4/4 |
| 15 | K 4/4 | K 4/5 | K 4/4 | K 4/5 | C 4/4 | K 4/5 | C 3/4 |
| 16 | C 3/4 | K 3/4 | K 3/4 | C 3/4 | K 3/4 | C 3/3 | C 3/3 |
| 17 | K 4/3 | K 4/3 | K 3/3 | K 3/4 | K 4/3 | K 4/3 | K 4/3 |
| 18 | K 5/3 | K 5/3 | D 5/2 | K 5/3 | D 5/2 | K 4/3 | K 5/3 |
| 19 | K 5/3 | C 4/3 | D 4/2 | C 5/2 | D 5/2 | C 3/3 | C 4/3 |
| 20 | C 4/4 | C 4/4 | C 4/4 | C 4/4 | D 5/3 | K 3/4 | C 5/4 |
| 21 | D 4/2 | C 4/3 | D 4/2 | K 4/3 | D 4/2 | C 3/3 | K 4/3 |
| 22 | K 4/4 | K 3/5 | K 4/4 | K 3/5 | K 3/4 | K 3/4 | K 3/4 |
| 23 | K 4/4 | C 3/4 | C 3/4 | K 4/4 | C 3/4 | K 4/4 | K 3/4 |
| 24 | K 4/3 | K 4/4 | K 4/3 | K 4/3 | K 4/3 | K 4/3 | C 4/3 |
| 25 | C 3/5 | C 2/5 | C 3/5 | D 3/5 | C 4/5 | D 3/5 | C 3/5 |
| 26 | D 2/4 | D 2/5 | K 3/5 | D 2/5 | C 2/5 | D 2/4 | C 2/4 |
| 27 | K 5/3 | C 5/3 | K 5/4 | C 5/4 | K 5/4 | K 5/3 | K 5/3 |
| 28 | C 3/4 | D 2/4 | D 2/3 | D 2/4 | C 3/4 | D 2/4 | D 2/4 |
| 29 | D 5/3 | K 5/3 | C 5/3 | K 5/3 | C 5/3 | K 5/3 | C 5/3 |
| 30 | K 5/3 | K 5/4 | K 5/3 | K 5/3 | C 5/3 | K 5/3 | K 5/3 |

## Originality check (ours)

Done by the coordinator, not by an agent, for all 30 clusters (the brief asked for the top 8; the searches were cheap enough to cover every cluster, some only by pointing to a sibling cluster's search). Four methods, each first tested on a product we already knew exists: (1) Exa semantic search aimed at Devpost project pages: the query for a laptop-camera physiotherapy coach returned RecoverX (a winner listed in file 02) as the first hit, so the method passes. (2) Apple App Store search API (itunes.apple.com/search, US store, top 12): 'tennis line calling' returned SwingVision first and 'basketball shot tracking' returned HomeCourt, so it passes. (3) General web search: it found OpenCap and SprintTimer, both known to us beforehand, so it passes. (4) Web search restricted to devpost.com FAILED its known positive (it did not return RecoverX) and was dropped. Results are worded as 'found' or 'not found in these searches', never 'does not exist'. After the full tally, the clusters named in the board's lead (Tempo, Lobby and Sala x4, Dovada, Partitura) got a second Exa search; it found close prior art for Tempo (Reload, a Garmin watch app) and Dovada (PRAMAAN on Devfolio, Verified on Devpost), checked by fetching each page, and Partitura's second search hit Exa's rate limit. The judges never saw these searches. Google Play was not searched.

**#1 Phone on the hip as a jump force plate for return-to-sport tests.** Exists. Airtime on Devpost (2026) times jump flight from the phone accelerometer and compares it with your own baseline; biomex.studio already computes jump height two ways (flight time and impulse) from a phone accelerometer file in the browser; the App Store has My Jump 2, Metric Jump, Vert and more. New here: live capture with a video cross-check, framed for clinic return-to-sport.
- `Exa, Devpost`: "phone accelerometer measures vertical jump height in a web app" → Airtime (devpost.com/software/airtime-xdt0ae), VerticAI, Talent Track, biomex.studio/accel-jump
- `App Store API`: "jump height accelerometer / vertical jump test" → 24 hits, all jump apps, incl. My Jump 2, Metric Jump, Vert

**#2 Săritura din buzunar.** Same mechanism as #1, so the same prior art: Airtime on Devpost (phone accelerometer flight time with a personal baseline) and many App Store jump apps.
- `see #1`: "" → same searches

**#3 Photo-finish timing gates from phones.** Exists as shipping apps: SprintTimer builds a photo-finish strip from the finish line, Photo Finish: Automatic Timing links several phones, plus Photocells, Runsnapper and TrackSpeed.
- `Web search`: "app turns phones into sprint timing gates using the camera photo finish" → SprintTimer, Photo Finish, Photocells, Runsnapper, SprintCap
- `App Store API`: "photo finish sprint timer / sprint timing gates camera" → 23 hits, nearly all timing apps

**#4 Sertarul.** The timing-gate part exists (see #3). The reaction-light drill on old phones was not searched.
- `see #3`: "" → same searches

**#5 Poarta.** The timing-gate part exists (see #3) and phone jump meters exist (see #1).
- `see #1 and #3`: "" → same searches

**#6 Semnal.** Partly exists: starter apps flash the phone torch on GO (Pro Starter, Sprint Watch PRO), a StarterApp for hearing-impaired athletes is listed, Photo Finish links phones, and Cue on Devpost turns a coach's voice into visual cues for deaf athletes. Not found: one whistle that flashes many phones in measured sync.
- `Web search`: "app that synchronizes phones to flash the starting signal for deaf sprinters start light" → Pro Starter, Sprint Watch PRO, StarterApp for HearingImpaired, HaptStarter paper
- `App Store API`: "flash whistle deaf / deaf athlete start signal" → whistle and hearing-aid apps, no sync flash

**#7 Two-phone stereo 3D pose for knee screening.** Exists: Stanford's OpenCap measures 3D kinematics from two or more synced iPhones (cloud processing), AIMoCap on Devpost does multi-phone 3D, and Move AI Multi-Cam is on the App Store. New here: live, in the browser, on any two phones.
- `Web search`: "markerless 3D motion capture with two smartphones free web app knee angle" → OpenCap (Stanford), validation papers
- `Exa, Devpost`: "two phone cameras triangulate pose landmarks into 3D skeleton" → AIMoCap, Multi Sensor Pose Estimation for VR/AR
- `App Store API`: "markerless motion capture" → Move Multi-Cam, Move AI, MobileCap

**#8 Aterizare: knee landing screen for a whole youth squad.** Single-person landing screens already exist on Devpost: Vertlytics (front-view jump video, knee valgus, risk score) and FieldMD (single-leg squat and balance, left vs right). Not found: ranking a whole squad from one multi-person capture.
- `Exa, Devpost`: "drop jump landing knee valgus screening ACL injury risk camera for youth team" → Vertlytics, KneeLand (brace), ACL Movement Analytics Lab, FieldMD

**#9 Aviz+.** The landing-screen part has prior art (see #8). The medical-visa tracking part was not searched.
- `see #8`: "" → same search

**#10 Înapoi pe teren.** Camera hop and landing checks exist on Devpost (Vertlytics, FieldMD; KneeLand compares the operated leg with the other by brace). App Store search for hop symmetry found nothing relevant.
- `see #8`: "" → same search
- `App Store API`: "hop test symmetry" → 8 hits, none about sport

**#11 HopLab.** Same as #10: camera landing and symmetry screens exist on Devpost (Vertlytics, FieldMD).
- `see #8`: "" → same search

**#12 Echilibru: the phone in your waistband is a balance lab.** Exists: Sway Medical runs balance tests with the phone's motion sensors; FieldMD on Devpost scores single-leg balance sway from a camera.
- `App Store API`: "balance sway test" → Sway Medical first, plus 10 balance apps

**#13 Sideline Baseline.** Exists: Sway Medical, ImPACT Passport, HEADCHECK and XLNTBrain all do concussion baselines on a phone.
- `App Store API`: "concussion baseline test" → Sway Medical, ImPACT Passport, XLNTBrain SCAT6, HEADCHECK

**#14 Vario.** Partly exists: research systems turn joint angles into sound for stroke rehab (Strathclyde, 2022), and Devpost has audio-guided exercise for blind users (MoveMate; Vhysio, 1st place DurHack 2019) using spoken cues, not a continuous tone. App Store: no movement-sonification app found.
- `Exa, Devpost`: "webcam pose tracking turns joint angle into sound so blind users can exercise by ear" → MoveMate, FormCoach AI, AllAboutThatPose, Vhysio, AIDEN: all spoken feedback
- `Web search`: "real-time movement sonification joint angle sound feedback physiotherapy app blind athletes" → research only (Strathclyde, reviews)
- `App Store API`: "movement sonification / range of motion audio feedback blind" → music and hearing apps only

**#15 Ecou.** Same evidence as #14: spoken-cue exercise apps for blind users exist on Devpost; continuous sonification exists only in research.
- `see #14`: "" → same searches

**#16 Sala x4.** Partly exists: Devpost projects run pose on the patient's device and send only angles, and Bend With Us (ShellHacks 2026) gives the therapist a live view of one session in progress plus a caseload dashboard. TherapEase (TreeHacks 2024) compares one trainee with a trainer live. Not found: one therapist watching several patients' skeletons live at once.
- `Web search`: "physiotherapist monitors several patients at once live pose tracking dashboard group telerehabilitation camera" → VIRTUAL-PHYSIO, patents, eFisioTrack: single-patient views
- `Exa (Devpost-aimed)`: "one physiotherapist sees several remote patients' live pose skeletons at once, keypoints not video" → Bend With Us (one live session, angles only), PhysioSync and PhysioBeat (no video sent), TherapEase (1 to 1 room), Remo-Rehab (1 to 1)

**#17 Lobby.** Same evidence as #16: live single-patient views with angles only exist on Devpost (Bend With Us); not found: a live room of many patients' skeletons for one therapist. Group movement scoring exists for dance (SyncMe, see #30).
- `see #16`: "" → same search

**#18 PushLab.** Partly exists: research counts pushes and speed with a phone on the armrest or a wheel gyroscope (G-WRM), and Apple Watch counts wheelchair pushes. The App Store has only wheelchair fitness video apps (Wheel With Me, Push Zones).
- `Web search`: "smartphone app measures manual wheelchair propulsion push rate stroke pattern" → research papers, Apple Watch push tracking
- `App Store API`: "wheelchair propulsion / wheelchair push rate" → fitness and transport apps

**#19 PushPrint.** Not found as a camera tool: the same search found sensor-based push counting only, no camera stroke-pattern analysis.
- `see #18`: "" → same searches

**#20 Volum.** Not found as an app: classifiers score the Volume of Action test by eye; research compared an inclinometer app, 2D video and IMUs (2021).
- `Web search`: "app measures seated trunk control range camera wheelchair athletes classification volume of action" → research papers only

**#21 Live ball position as spatial audio for blind spectators.** Partly exists: OneCourt and Field of Vision are haptic devices fed by installed cameras or data; Buzzboard on Devpost tracks the ball with OpenCV into a vibration grid; SoundPitch and CupVoice make stereo or spatial audio from match event data, not from a camera. Not found: one phone camera driving live spatial audio.
- `Web search`: "app tracks ball with phone camera and turns it into spatial audio so blind fans can follow a live match" → OneCourt, Field of Vision, Seeing AI
- `Exa, Devpost`: "blind fans follow a live game through spatial audio of the ball position tracked by camera" → CupVoice, Buzzboard, MatchVision, SoundPitch (GitHub)

**#22 Tempo: the home tendon coach with no camera.** Close prior art found in a second search: Reload, a Garmin watch app released 30 Nov 2026, buzzes the tempo of isometric holds and eccentric heel drops, counts holds and sets, and uses the morning pain score (the tendon pain-monitoring model) to suggest one step up, keep or one step back. Tendon Tracker on iOS recommends the day's load from morning stiffness and pain, without timing reps. Not found: a phone on the shin that times each rep itself.
- `Web search`: "app phone strapped to shin times eccentric tendon exercise tempo reps patellar tendinopathy accelerometer" → research and trial protocols only
- `Exa (Devpost-aimed)`: "phone strapped to the leg times slow eccentric reps for tendon rehab and adjusts load from pain score" → Reload - Tendon Load Coach (apps.garmin.com, released 30 Nov 2026), Tendon Tracker (App Store), RepRight and Bend on Devpost (phone sensors, no tempo)

**#23 Andon.** Close prior art: DriftGuard on Devpost (Next.js, in the browser) learns a baseline from the first four reps and scores every later rep's drift with a median and MAD z-score. Not found: control-chart rules or a stop-the-line signal.
- `Exa, Devpost`: "two phone cameras triangulate pose landmarks (result also surfaced DriftGuard)" → DriftGuard
- `Web search`: "statistical process control chart applied to exercise repetitions fatigue detection rehab app" → no product; adjacent research and patents

**#24 Partitura.** Not found: no tool turns a recorded exercise into a readable score. Nearby: PhysioSync on Devpost learns a new exercise from a demo video; Physitrack lets a therapist film a custom exercise for the patient.
- `Web search`: "record an exercise once on camera and convert it into readable notation score like sheet music" → research and Medbridge motion capture, no notation
- `Web search`: "physiotherapist records a custom exercise once and patient follows it with karaoke style timing feedback" → Physitrack PhysiAssistant, Physio2Go, Rehab Guru: no scoring
- `Exa (Devpost-aimed)`: "therapist records an exercise once, it becomes a movement score, patient follows it with karaoke-style scoring" → not run: Exa's free rate limit was hit; only the two web searches above cover this cluster

**#25 Scoliometru la ora de sport: spine screening for the PE class.** The phone scoliometer exists (Scoliometer: Scoliosis Test, Scoliometer by Spiral Spine, ScoliCheck and more). The whole-class sorting flow was not searched.
- `App Store API`: "scoliosis scoliometer" → 11 scoliosis apps

**#26 Barem.** Partly exists: Count Pushups with Camera (single user), Fitness Tests by ConnectedPE (class testing, manual entry), and a Singapore Polytechnic camera rep counter for mass fitness tests. Not found: camera jump distance in a class roster flow.
- `Web search`: "PE teacher app camera counts push-ups and measures standing long jump for whole class fitness testing" → Count Pushups with Camera, Fitness Tests, Singapore Polytechnic ICA II

**#27 Puseu.** Partly exists: Maturo, a phone app prototype that tracks growth and maturation of young athletes with computer vision (Frontiers in Psychology, 2026). The App Store search found height predictors only.
- `Web search`: "phone app biological maturation bio-banding youth football peak height velocity sitting height camera" → Maturo prototype paper, bio-banding research
- `App Store API`: "maturity offset peak height velocity / growth spurt youth athlete" → height predictor apps

**#28 Fișa vorbită: say the evaluation, get the sheet and the coach note.** Exists in English: AI scribes for physical therapists (Fownd, Athelas Ambient AI, Heidi Health) fill evaluation notes from speech. Not found: Romanian clinical speech or a camera angle snapshot in the same note.
- `Web search`: "physiotherapy voice dictation app fills evaluation form from spoken notes AI scribe for physical therapists" → Fownd, Athelas, Heidi Health, Abridge, APTA advisory

**#29 Dovada: tamper-evident remote skill tests.** Close prior art found in a second search: PRAMAAN on Devfolio (Oct 2026) makes remote sports trials tamper-evident with physics checks on slowed or sped-up clips, a signed session manifest and a witness co-sign; Verified on Devpost hash-chains a recorded session and has a live AI witness ask for extra proof; The Flake Fund uses random on-camera prompts as liveness. Not found: audio chirps checked with a matched filter.
- `Web search`: "tamper-proof self-recorded athletic skill test video verification random prompts audio watermark" → patents and US Figure Skating handbook
- `App Store API`: "verified video skill test remote trial" → remote desktop and proctoring apps
- `Exa (Devpost-aimed)`: "anti-cheat verification for self-recorded sports skill test videos using random prompts or audio chirps" → PRAMAAN (Devfolio), Verified (Devpost), The Flake Fund (Devpost)

**#30 Licurici.** Partly exists: SyncMe on Devpost (HackPrinceton 2019) scores group synchrony from the spread of limb angles; AI Dancing Coach compares timing between two dancers. Not found: a phase-based (Kuramoto) group sync score.
- `Exa, Devpost`: "camera measures how synchronized a group of people move together" → SyncMe, BeatJam, Choreolyzer, AI Dancing Coach
- `App Store API`: "group exercise sync score" → fitness trackers only

## Money and time claims re-checked

- **HC Kinetic (Cluj) prices, cited by 9 ideas**: Confirmed on https://www.hckinetic.ro/lista-preturi/ (fetched 4 Dec, 18:25): kinetoterapie de grup 120 RON, individual 170 RON, Evaluare GPS 100 RON. The page shows no session length, so "50 minutes" in some claims is not confirmed.
- **Kinomed (Bucharest) prices, cited by 8 ideas**: Confirmed on https://kinomed.ro/tarife/: Walker View gait or running analysis 15 min 500 RON; evaluare kinetica 35 min 300 RON; kinetoterapie individuala 45 min 400 RON (group 45 min 180 RON).
- **Physitrack pricing, cited by 7 ideas**: Confirmed on https://www.physitrack.com/pricing: Home Exercise Program $23.99 per practitioner per month; EMR $39.99 founder rate (was $59.99); Telehealth Pro $11.99 per practitioner per month.
- **Centrokinetic online kinetoterapie (400 lei first 30 days, 200 lei per month, max 4 revisions), cited by 5 ideas**: Not re-checked: the terms PDF fails a TLS certificate check, and file 02 already marks it as read by a research agent only. Treat as assumption.
- **Romania: over 418,000 registered athletes and over 9,300 affiliated sports structures in 2025 (ZF), cited by 2 ideas**: Confirmed on the ZF article https://www.zf.ro/business-sportiv/business-sportiv-sportul-romanesc-creste-numarul-sportivilor-23157019.
- **Cluj has almost 600 sports clubs (ZF), cited by 2 ideas**: Not confirmed: the ZF page did not load for our script. Treat as assumption.
- **Colegiul Fizioterapeutilor: 9,134 members for 2025, 719 in Salaj-Cluj-Bistrita-Nasaud, cited by 2 ideas**: The numbers 9,134 (TOTAL row) and 719 (Salaj row) appear in the table of the 2025 activity report PDF; the column header was not read, so whether this column means licensed (avizati) members is not confirmed.
- **VALD, Hawkin Dynamics: no public price (sales call), cited by 8 ideas**: Not re-checked here; file 02 records the same from its own fetch.
- **Time claims**: Every build-hour estimate in every idea is an agent assumption: nobody on the team has timed these builds.

## Clusters with judges' reasons

### 1. Phone on the hip as a jump force plate for return-to-sport tests (Split; keep 3, change 3, drop 1)

A phone worn at the hip or on a belt measures two-leg and single-leg jump height from its accelerometer two ways (flight time and take-off velocity) for a kinetoterapeut's return-to-sport test, and checks each jump against video from a second phone.

- **User and pain:** Kinetoterapeuți in small Romanian clinics who decide when a teen or amateur athlete plays again after an ACL or ankle injury, plus the youth coaches who get the athlete back. The call rests on the eye and the calendar because force plates are sold only through a sales call, and a wrong call can mean a re-injury.
- **Demo moment:** A jury member puts the team's phone in a waist pouch (or holds it to the hip) and jumps three times. Each height appears on the laptop a moment after landing. A second phone filmed the same jumps, and the app counts the airborne frames in that video and prints both numbers side by side, so the jury sees the instrument check itself. Then one jump on the left leg and one on the right: a symmetry gauge shows, for example, 84 percent and stays red under the 90 percent return-to-sport line.
- **Members:** L2-1, L4-1. L2-1 (PocketPlate) also reads the gyroscope, finds take-off and landing frames in the video automatically, adds drop-jump reactive strength and a coach view of today's jump against the athlete's usual level, and its wow ends on a single-leg symmetry gauge against a 90 percent return-to-sport line. L4-1 (SaltLab) clips the phone to a belt, shows the jump phases on the acceleration curve, uses hand-marked slow-motion frames as the reference, and makes a Bland-Altman chart of 60 plus jumps the hero, framed as an instrument with a stated error.
- **Needs beyond the stack:** Browser DeviceMotion over HTTPS (iOS permission tap); a second phone that records slow-motion video; a phone-to-laptop realtime relay (WebSocket or hosted realtime) and Wi-Fi or a hotspot; a belt or waist pouch; a tape measure. No paid API, no extra electronics.
- **Closest:** [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com): VALD sells proprietary force plates and testers by sales call with no public price, to teams, schools and clinics; this uses the phone the athlete already has, runs in a browser, and is built for one small clinic or a youth coach.
- **Closest:** [Hawkin Dynamics](https://www.hawkindynamics.com): Hawkin needs wireless force-plate hardware with no public price; this estimates the same jump height from the phone's accelerometer and states its own error against video.
- **Closest:** [Kinvent](https://www.kinvent.com): Kinvent's value depends on buying several proprietary sensors; this needs no sensor beyond the phone and targets the return-to-sport decision directly.
- *Clinician:* keep, 3/4. Single-leg jump asymmetry is a return-to-sport number I cannot get in a small clinic without a force plate; a hip phone that checks itself against slow-motion video and shows its own error is credible enough to put in a report.
- *CV engineer:* change, 3/4. Free fall on a hip phone is easy to detect and flight time at about 60 Hz gives roughly 1 to 2 cm error, fine for two-leg jumps, but on 10 to 15 cm single-leg jumps it moves the symmetry index by about 10 points, the size of the 90 percent line; report symmetry with its measured error band from the slow-motion cross-check and average the best of 3.
- *Teen athlete / PE:* change, 3/3. Single-leg jumps are small, so show on screen that the phone's error is smaller than the left-right gap it judges before a red gauge tells a teen they cannot play yet.
- *UTCN professor:* keep, 3/4. Flight time and impulse from the accelerometer with a Bland-Altman plot against frame-counted video is exactly the measured, explainable physics I want; the team must state the error that the browser sample rate imposes.
- *Investor:* change, 4/4. A return-to-sport jump test is billed only a few times per injured patient, too rarely to carry a product: bundle it with hop and balance tests into one clinic return-to-sport battery priced per clinic, where an evaluation already sells for 100 to 500 RON.
- *Cross-domain:* drop, 3/4. A cheaper force plate for the same return-to-sport symmetry decision VALD, Hawkin and Kinvent already serve in file 02, with nothing borrowed from outside sport; the video cross-check is good metrology for validation but not a product.
- *Accessibility:* keep, 3/4. Serves people in long rehab after ACL or ankle injury with an instrument that checks itself against video on screen; for my lens the symmetry gauge is best hidden for a jumper with a prosthesis, where a 90 percent line means nothing.

### 2. Săritura din buzunar (Split; keep 3, change 4, drop 0)

At the start of training each player presses their own phone to the hip and does three countermovement jumps; the web app reads the phone's accelerometer, finds the free-fall gap between take-off and landing, turns that flight time into jump height, and shows the coach who is jumping clearly below their own usual level today, a sign of tiredness, before the hard drills start.

- **User and pain:** A youth coach with about 20 players and no staff, and the 16-year-old who trains for a club, a school team and PE in the same week. Nobody sees a teen's total load: club practice, school-team practice, PE and a match can land in the same week, and the teen will not say they are exhausted because saying it risks the bench.
- **Demo moment:** A juror is handed a phone, opens the link, presses it to the hip and jumps. The laptop draws the acceleration trace live with the flat free-fall gap highlighted and shows the jump height, then the juror's dot drops into the squad board next to sample players labelled as sample, where three of them sit clearly below their own baseline with a lighter-session note. The team then shows its validation table: app against frame-counted slow-motion video for the same jumps.
- **Members:** L3-4. 
- **Needs beyond the stack:** The browser DeviceMotion API (HTTPS required; iOS Safari needs a user tap to grant motion permission; sampling rate differs per phone and must be measured); a realtime channel for the live squad board (for example Supabase Realtime on a free project); a phone with slow-motion video for validation only. No paid API, no native app, no hardware.
- **Closest:** [VALD (ForceDecks force plates)](https://valdperformance.com): Force plates and cloud software sold to pro teams and institutes by sales call with no public price. This uses the phones the players already carry and tests a whole squad at once.
- **Closest:** [Hawkin Dynamics](https://www.hawkindynamics.com): Wireless force plates, no public price, one athlete on the plate at a time. Here 20 players jump at the same moment on their own phones.
- **Closest:** [Kinvent](https://www.kinvent.com): Proprietary force plates and sensors for clinics and clubs. This needs no sensor beyond the phone's own accelerometer.
- *Clinician:* change, 3/4. Teen overload across club, school team and PE is real, but a day-to-day drop of a few centimetres can be phone noise, so measure the test-retest spread first and flag only drops larger than it.
- *CV engineer:* change, 3/5. Phone flight-time jump height at about 60 Hz is a solid 1 to 2 cm measurement, but a fatigue drop of 2 to 3 cm on a 35 cm jump is close to that error, so set the below-baseline flag from the measured test-retest spread (best of 3 against each player's own variation), not a fixed percentage.
- *Teen athlete / PE:* change, 3/3. Teens control how hard they jump, so a player who wants a lighter session can jump low on purpose; add a one-tap how-did-you-sleep question and flag only when both agree, or the board measures motivation rather than tiredness.
- *UTCN professor:* keep, 3/4. Accelerometer flight time validated against slow-motion video is solid physics; before flagging fatigue the team must show the smallest change it can detect from test-retest, or a juror will ask how they know a drop is not noise.
- *Investor:* change, 4/4. A coach with no staff is a user, not a buyer: sell the daily jump check to the club as a per-squad season subscription, so the buyer is the club and not an unpaid coach.
- *Cross-domain:* keep, 3/4. Crowd-sensing with the players' own phones plus a per-person baseline anomaly flag (as in fraud detection) is a decision no file 02 product makes without plates; flight time from the accelerometer is a known, measurable signal and a juror can jump with their own phone.
- *Accessibility:* keep, 3/4. Each player uses their own phone so no shared kit is needed and the live free-fall trace is a strong juror moment; wheelchair players cannot do the jump, and a seated throw read by the same accelerometer would be a natural inclusive extension.

### 3. Photo-finish timing gates from phones (Agreed; keep 4, change 2, drop 1)

Two or more phones become camera timing gates that stack a narrow strip of the finish line from every frame into a photo-finish image, giving sprint and shuttle times with the image as proof, for teachers and coaches who time by stopwatch.

- **User and pain:** PE teachers timing a class of about 30 on sprint and shuttle tests, and youth coaches who test speed a few times a season. A grade or selection rests on a hand-stopwatch number with reaction error and no way to re-check a disputed time, because electronic gates are pro equipment sold by sales call.
- **Demo moment:** Two jury members race 10 metres down the hallway. A second later the laptop shows both times and a photo-finish style picture built from strips of the finish line, frame after frame: the runners laid out along a time axis with a vertical line at the moment each torso crossed, the kind of image sports fans know from athletics finals, made by a phone camera. A teammate's stopwatch time is shown next to it for contrast.
- **Members:** L2-3, L4-3. L2-3 (PhotoFinish) uses a strip about as wide as a runner moves per frame with pose torso detection, claims about two hundredths of a second, adds an acoustic or start-gate start, shirt-colour identification and a class mode that exports a grade sheet, and its wow is two jurors racing 10 m live. L4-3 (Fotofiniș) uses a one-pixel column against a background, centres on a clock-sync error bound (Cristian's algorithm) shown live, adds a middle gate for splits and a CSV student list, and its wow is a short run with a clock-agreement badge followed by a recorded corridor race against three hand stopwatches.
- **Needs beyond the stack:** Two or three phones on stands or taped at hip height; a laptop hub with a realtime relay and Wi-Fi or a phone hotspot; HTTPS for camera and microphone; about 10 m of hallway or a recorded backup run; a tape measure; requestVideoFrameCallback support varies by browser. No paid API.
- **Closest:** [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com): VALD's SmartSpeed timing gates are proprietary hardware sold by sales call with no public price; this uses phones the school already has and adds a photo-finish style image as proof.
- **Closest:** [My Jump Lab](https://play.google.com/store/apps/details?hl=en&id=com.my.jump.lab): Read only as a search extract: a native app whose test list includes sprinting and change of direction from the phone camera, so phone sprint timing already exists. This idea differs in using several synchronised phones as separate start and finish gates in a browser, in the photo-finish image, and in a class mode that times 30 students in a queue for grading.
- **Closest:** [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt): Trophy is a network of phones that settles close calls in casual sports; Fotofiniș is a timing instrument whose core is a measured clock-synchronisation error and sub-frame timing, aimed at school sprint tests.
- *Clinician:* drop, 3/4. No patient or clinician use: grading school sprints does not touch health, and phone sprint timing already exists (My Jump Lab, as the cluster itself notes), so the photo-finish image is the only new part.
- *CV engineer:* keep, 3/4. Slit-scan from one pixel column per frame is cheap, the photo-finish image is visual proof, and sub-frame interpolation gives about 10 to 15 ms per gate at 30 fps; clock sync is the easy part, so add a per-phone camera latency calibration (both gates film one flash) or the gate-to-gate bias will exceed the shown error bound.
- *Teen athlete / PE:* keep, 3/4. In a PE class the argument that I was faster than that is constant and the grade rests on the teacher's thumb, so a photo-finish image as proof settles it in front of everyone, and the class mode fits a queue of 30 students.
- *UTCN professor:* keep, 4/4. Slit-scan photo finish, sub-frame interpolation and a stated clock-sync error bound are textbook measurement engineering with a result the jury can compare to a stopwatch on the spot.
- *Investor:* change, 4/3. Teachers time with a free stopwatch and have no software budget; pitch it as the timing module of a club test day the club pays for, with the photo-finish image as the proof that sells it.
- *Cross-domain:* keep, 3/4. The job is VALD's timing gates moved onto phones, but the slit-scan image is a self-proving artifact that turns a disputed stopwatch number into evidence; strip-stacking and crossing detection are simple computations.
- *Accessibility:* change, 3/3. Fair timing for every pupil is good, but a sound start leaves deaf and hard-of-hearing students reacting late; add a synced visual start on a phone at the start line, otherwise it is one more phone-timing variant next to My Jump Lab.

### 4. Sertarul (Split; keep 1, change 6, drop 0)

Old phones from the family drawer become a school's or club's training kit: laid on cones and synced over Wi-Fi, they act as camera timing gates for the 50 m sprint and the 5x10 m shuttle and as reaction lights for agility drills, with every time logged per player on the coach's laptop.

- **User and pain:** A PE teacher or youth coach with no equipment budget, and the teen who trains hard but cannot see progress measured in tenths of a second. Timing gates and light-reaction kits are bought by pro clubs; a Romanian school gym has a stopwatch and the teacher's thumb, so sprint and shuttle times carry the teacher's reaction error, nobody trusts a small improvement, and the teen who worked all month sees the same number and gets bored of drills.
- **Demo moment:** Four phones lie on the demo table. One click and they light up in random order; a juror slaps each one as it lights, and the laptop shows each reaction time live and a final score. Then a team member sprints past a phone set as the finish gate: the start phone heard the whistle, the finish phone saw the body cross its line, and the time appears on the laptop with the measured clock difference between the two phones shown beside it.
- **Members:** L3-5. 
- **Needs beyond the stack:** 3 to 5 spare phones and a shared Wi-Fi or hotspot; HTTPS for camera and microphone access; a realtime channel between phones (for example Supabase Realtime or a small WebSocket server, since serverless routes do not hold sockets); the Web Audio API for whistle detection; screen wake lock so the phones stay lit. No paid API, no native app.
- **Closest:** [VALD (SmartSpeed timing gates)](https://valdperformance.com): Pro timing gates sold by sales call with no public price. Sertarul builds the same job out of phones a family already owns, and logs times per student for a whole class.
- **Closest:** [HomeCourt (NEX Team)](https://www.homecourt.ai/pricing): One phone camera runs basketball drills for one player on a subscription. Sertarul is a network of several phones acting as equipment for a coach and a group.
- **Closest:** [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt): A network of phones that referees close calls in casual sports. Sertarul uses a phone network for timing and reaction training, tied to the school's official sprint and shuttle tests.
- *Clinician:* change, 3/3. Sprint grading for PE has no clinical user, but random reaction lights are a drill I would use in late ACL rehab for reactive agility; make the light drill for clinics the core and drop the sprint gate.
- *CV engineer:* change, 3/4. Line crossing by frame differencing and touch-timed reaction lights are easy, but the whistle start adds microphone input latency that differs per phone by tens of ms and the finish adds camera capture latency, both the size of the claimed precision; start from a tap on the shared clock or a start-gate camera, and calibrate each phone's latency on one filmed flash.
- *Teen athlete / PE:* keep, 4/4. A PE teacher with only a stopwatch and a teen who cannot see a tenth-of-a-second gain are the exact pair, slapping random reaction lights is a drill teens will ask to repeat, and the phones are already in the family drawer.
- *UTCN professor:* change, 3/4. Touch and display latency differ by tens of ms between old phones, so measure and subtract each device's latency or the reaction times are not comparable across the kit.
- *Investor:* change, 3/3. Its buyer is defined by having no equipment budget; sell the reaction-light drills and gates to youth clubs as a per-club training kit used every session, since a teacher with a stopwatch will not pay.
- *Cross-domain:* change, 3/4. The borrowed part is real (phones as a distributed sensor network with NTP-style clock sync, from networking) but the job is VALD's timing gates; change it to one product that leads with the reaction-light grid a juror can play, with the measured clock offset on screen, instead of gates plus lights split across a small team.
- *Accessibility:* change, 3/3. Light pads already suit deaf players, but blind and low-vision athletes cannot use them; add a sound and vibration cue per phone, and cut to either the reaction lights or the gates, since both plus clock sync is a lot for 40 hours.

### 5. Poarta (Split; keep 1, change 4, drop 2)

Two to four ordinary phones, clock-synchronised over the web, become timing gates and a jump meter for a club's test day: 20 m sprint, 5-10-5 agility and countermovement jump for a whole age group, with a ranked squad report for the coach and a progress card for every parent.

- **User and pain:** Coaches and technical directors of youth clubs on selection days and twice-a-year physical tests (buyer: the club), with parents as the readers of the progress cards. Our reading, not yet checked with clubs: youth test and selection days run on a hand stopwatch and a tape, so the numbers depend on who presses the button, the coach cannot defend why one child was picked over another, and parents who pay club fees see no proof their child is progressing.
- **Demo moment:** A teammate sprints 10 m between two phones on stands (or a jury member, if one volunteers). The time appears on the projector the moment they cross, '1.87 s ± 0.02 s', next to the hand stopwatch reading another teammate called out; then the third teammate jumps in front of a third phone and '34 cm' appears, and both names land in a ranked table with a recorded squad.
- **Members:** L5-4. 
- **Needs beyond the stack:** 2 to 4 phones on stands, a WebSocket relay on the laptop, a shared hotspot, HTTPS for the camera. Browser camera frame rate varies by phone and is not guaranteed at 60 fps. One phone with native slow-motion video for the validation. No paid API.
- **Closest:** [VALD (SmartSpeed timing gates)](https://valdperformance.com): VALD's SmartSpeed gates are dedicated hardware sold by sales call to pro teams, institutes and colleges; Poarta uses phones the coach and parents already own.
- **Closest:** [aiScout (ai.io)](https://ai.io): aiScout has kids film drills alone for an AI score that users doubt ever leads to a trial; Poarta is run by the club itself on its own test day, so the data feeds a real selection decision.
- **Closest:** [SciSports (Elevate)](https://www.scisports.com/pricing): SciSports sells parents a player profile for recruiters at up to 325 EUR a year; Poarta charges the club and gives parents the progress card as part of the club's service.
- *Clinician:* drop, 3/3. No patient or kinetoterapeut in it: selection-day sprint and jump testing for coaches, and the plus or minus 0.02 s claim is hard to back with browser camera frame rates the plan itself says vary by phone.
- *CV engineer:* change, 3/4. Phone timing gates are sound, but a countermovement jump from ankle landmarks at browser frame rates steps 33 ms per frame, about 4 cm of height on a 0.5 s flight, too coarse to rank a squad; take the jump from a phone accelerometer or native slow-motion video, and calibrate each gate's camera latency on one filmed flash.
- *Teen athlete / PE:* change, 3/4. Replace the ranked squad table and the ranking on the parent card with each kid's progress against their own last test day, since a public ranking is what makes the slowest 13-year-olds quit before they grow.
- *UTCN professor:* change, 3/4. Drop the camera jump test, because at 30 fps each frame of flight-time error is about 4 cm of height, and keep the clock-synced gates with their measured sync error as the technical core.
- *Investor:* keep, 3/3. A named payer (the club) with a twice-a-year test day and parents as readers of the progress card, replacing timing hardware sold by sales call (VALD) with phones the club already owns.
- *Cross-domain:* change, 3/4. VALD gates and jump testing moved onto phones with nothing borrowed from outside sport; change it by dropping the jump and agility modes and putting the measured clock-sync error and a strip image of each crossing at the centre.
- *Accessibility:* drop, 2/3. Phone timing gates plus a jump test with little new beyond selection-day packaging, and a clock-sync core that is risky for what it adds; it also has no reach to deaf, blind or para athletes.

### 6. Semnal (One-agent original; keep 6, change 1, drop 0)

A web app that turns sport's sound signals (the start command, the referee's whistle, the end buzzer) into a full-screen flash, and vibration where the phone supports it, on any phone in the hall, synchronised across phones to within about 20 ms, with a finish-line phone that times each runner from its camera.

- **User and pain:** Deaf and hard-of-hearing students and athletes in mainstream school sport and hearing clubs (sprint, swimming, team games); the PE teacher or race starter who runs the start line. A deaf sprinter starts by watching the others move, so they give away reaction time on every start, and in team games they keep playing after a whistle they did not hear.
- **Demo moment:** Three phones lie on the judging table as lanes and a fourth is the starter. The starter calls the start and blows a real whistle or claps: all three lane phones flash together, and a 240 fps slow-motion clip from a fifth phone lets the jury count how many frames apart they light up. The screen shows the measured sync error between phones in milliseconds, the same figure the team measured in testing. Then a teammate runs past a finish-line phone and gets a time, shown with its measured accuracy (a 30 fps camera steps every 33 ms), which the jury can compare with their own stopwatch.
- **Members:** L7-3. 
- **Needs beyond the stack:** A realtime channel between phones: a small Node WebSocket server on a team laptop or a hosted realtime service with a free tier, because a plain Next.js deploy on Vercel does not keep WebSocket connections open. HTTPS for microphone and camera on phones (deployed site or a tunnel). Web vibration works on Android Chrome but likely not on iPhone Safari (to be checked in hour 2), so the flash is the main signal and vibration is a bonus. 4 to 6 phones borrowed within the team, and the shared Wi-Fi or a phone hotspot.
- **Closest:** [Cue](https://devpost.com/software/cue-xkumyc): Cue turns a coach's spoken instructions into visual cues for deaf athletes. Semnal handles the time-critical signals (start, whistle, buzzer) across many phones with a measured sync error in milliseconds, and adds finish timing.
- **Closest:** [Cue (second project of the same name)](https://devpost.com/software/cue-h8dqa4): Same idea as the first Cue, a coach's spoken instructions turned into visual cues; file 02 describes no synchronised start signal or timing.
- **Closest:** [Trophy](https://devpost.com/software/trophy-5cv7wt): Trophy is a network of phones that referees close calls in casual sports; Semnal is a network of phones that delivers signals and times races, built for deaf athletes.
- *Clinician:* keep, 3/4. Outside clinic practice, but kinetoterapeuți in special schools work with deaf children who miss start signals in PE, and a synced flash with a measured millisecond error is a clean, honest demo.
- *CV engineer:* keep, 4/4. Scheduled firing on an NTP-style shared clock can reach about 20 ms flash sync, and filming it at 240 fps is an honest live check; the finish camera's own capture latency per phone is not modelled, so calibrate it by filming one of the synced flashes before timing runs.
- *Teen athlete / PE:* keep, 4/4. A deaf student who starts every sprint late because the start is a sound faces a quiet exclusion in PE, the full-screen flash also lets a teacher start several lanes in a loud gym, and the jury can count the sync on slow motion themselves.
- *UTCN professor:* keep, 4/4. Clock sync between phones with a sync error in ms checked on 240 fps video is real distributed-systems engineering a team can defend line by line, and the deaf start signal gives it a reason to exist.
- *Investor:* change, 4/4. Deaf athletes alone are too few payers (count not in the inputs); sell it to school race organisers as the start and finish kit for every runner, with the deaf-accessible start as the reason it is fairer.
- *Cross-domain:* keep, 3/4. Scheduled firing on a shared clock is a distributed-systems mechanism applied to the start signal, a real step beyond the Cue projects in file 02 that only turn coach speech into visuals; the 240 fps sync proof is a self-checking demo.
- *Accessibility:* keep, 4/4. Deaf and hard-of-hearing students start every hearing race late or by watching the starter; a synced flash on a lane phone at the crouched sprinter's eye line, with the sync error measured, fixes that cheaply, and a single flash rather than a strobe also keeps it safe for photosensitive users.

### 7. Two-phone stereo 3D pose for knee screening (Split; keep 2, change 2, drop 3)

Two ordinary phones each run in-browser pose detection and the laptop triangulates their landmarks into a true 3D skeleton, so a kinetoterapeut gets knee angles, including valgus, that are meant to stay stable when the athlete is not square to one camera.

- **User and pain:** Kinetoterapeuți and club physios screening the squats and landings of youth athletes and knee patients for the knee collapsing inward. A single camera gets the angle wrong as soon as the patient turns, and 3D motion capture is a lab referral that none of the checked Romanian clinic sites names.
- **Demo moment:** A jury member does a slow single-leg squat while turning about 45 degrees. Two knee-angle traces run side by side: the one from a single phone drifts by tens of degrees as they turn, the two-phone 3D one stays flat. Then the presenter grabs the live 3D skeleton on the laptop and orbits it while the jury member is still moving.
- **Members:** L2-2, L4-2. L2-2 (TwinCam 3D) calibrates with a checkerboard through OpenCV.js, tracks knee, hip and trunk angles across landings, squats and gait, and its wow is a live juror squat while turning plus an orbitable skeleton. L4-2 (Doi Ochi) calibrates by DLT with a measured cardboard box, focuses on knee valgus, and leads with a hinged ruler phantom at a known 90 degrees whose stereo angle holds while the single-camera angle drifts.
- **Needs beyond the stack:** Two phones plus a laptop, phone stands or books at hip height; a realtime relay (WebSocket or WebRTC) and Wi-Fi or a hotspot; HTTPS for the camera; a calibration target (printed checkerboard or a measured cardboard box) and a ruler-and-protractor phantom; OpenCV.js or a small linear-algebra package, and three.js. No paid API.
- **Closest:** [Sportsbox AI (Sportsbox 3D Golf)](https://www.sportsbox.ai/pricing): Sportsbox infers 3D from one phone camera and its users report impossible metrics; this measures 3D geometrically from two views and shows its own reprojection error on screen.
- **Closest:** [Ochy](https://www.ochy.io): Ochy does running gait from one phone camera for consumers; this is a two-camera clinic tool for rehab screening, in the browser.
- **Closest:** [Kemtai](https://kemtai.com): Kemtai guides exercises with one webcam for care providers; Doi Ochi is an assessment instrument that reports an angle with a stated error, not an exercise coach.
- *Clinician:* drop, 4/2. In the clinic I place the patient square to the camera, so the turning error it fixes rarely matters in a squat screen, and calibrating two phones is a setup no therapist will repeat between patients.
- *CV engineer:* keep, 4/3. Two-view DLT triangulation is real geometry and the single versus stereo drift chart is a strong technical showpiece, but the risks stack: calibration on site, unsynchronised 30 fps frames (fine only for slow squats) and MediaPipe landmarks that are not the same anatomical point in both views, so expect several cm of 3D error and show the reprojection error.
- *Teen athlete / PE:* drop, 3/2. No club physio or youth coach will calibrate two phones with a checkerboard before screening a squad, and the wow is an error chart for engineers rather than a moment a teen or coach would recognise.
- *UTCN professor:* keep, 4/3. Calibrated two-view triangulation with reprojection error and an error-versus-rotation chart is the deepest engineering on this list and answers a known weakness of single cameras; use a measured box for DLT and slow movements to limit sync error.
- *Investor:* change, 4/2. An instrument, not a product: no clinic buys calibration, so use the two-phone 3D only as the accuracy proof inside a clinic screening product with a named payer, or cut it.
- *Cross-domain:* change, 4/2. Stereo triangulation from photogrammetry attacks the single-camera accuracy limit file 02 names, but live calibration, frame sync and triangulation in 40 hours is too much; change it to two recorded clips synced by a clap, calibrated with a measured box, with the single versus stereo error chart as the demo and live orbiting as a stretch.
- *Accessibility:* drop, 4/2. Calibration plus clock sync between two phones is a risky core for 40 hours and the jury sees another knee-angle tool; it also serves no adaptive user.

### 8. Aterizare: knee landing screen for a whole youth squad (Split; keep 0, change 5, drop 2)

A laptop webcam or a phone on a stand watches several players do drop jumps from a bench at once, measures from pose landmarks how far each knee caves inward on landing, ranks the squad so the club kinetoterapeut knows who needs the prevention group, and for injured players runs a single-leg hop test with left vs right symmetry as a return-to-sport check the coach can read.

- **User and pain:** The kinetoterapeut who works with a youth club (girls' handball and basketball, volleyball, football) and the coach who runs the warm-up and decides who plays. The knee injuries I treat in teenage athletes, ACL tears above all, mostly happen with no contact, on a landing or a cut, and the pattern that comes before them is visible: the knee collapses inward when they land.
- **Demo moment:** Three team members jump off a chair side by side; the screen freezes on the landing frame, draws each skeleton, outlines the one knee that caved inward in red with its angle, and a second later shows the squad list sorted by risk with a 'prevention group' and the exercises assigned to it.
- **Members:** L1-4. 
- **Needs beyond the stack:** MediaPipe Pose Landmarker in the browser (multi-person mode); a laptop webcam or a phone on a stand; a sturdy chair or bench and floor tape. No paid API. Camera pose is the most repeated hackathon category, so the pitch must lead with the squad screening and the return-to-sport decision, not with the skeleton.
- **Closest:** [Ragnor (Devpost winner, injury prevention for high schools without athletic trainers)](https://devpost.com/software/ragnor-xw2ejl): File 02 gives only its tagline, so read its page before the pitch; Aterizare measures the landing pattern itself with a camera, for a squad at once, and hands the result to a named clinician.
- **Closest:** [KneeLand (Devpost, post-ACL knee brace)](https://devpost.com/software/kneeland): Needs a sensor brace on one injured athlete; Aterizare needs no hardware and screens the healthy squad before the injury.
- **Closest:** [Cadence (Devpost winner, pressure insoles for high-school runners)](https://devpost.com/software/cadence-rsoatd): Hardware per runner; Aterizare is one camera for the whole team.
- *Clinician:* change, 2/4. Knee valgus on one drop jump predicts poorly who will tear an ACL, and every girl in the squad should do the prevention warm-up anyway, so use the camera to teach and track landing technique for the whole squad rather than to rank who gets prevention.
- *CV engineer:* change, 2/4. Several people landing side by side at 30 fps means occlusion, swapped identities and only 2 to 3 frames of the landing; make the plan's one-jumper fallback the default with 60 fps or native slow-motion capture, and keep the camera frontal so the 2D knee angle means something.
- *Teen athlete / PE:* change, 2/4. Turn the risk ranking into a prevention group the whole squad does in the warm-up, because a teen labelled high risk on a ranked list fears the bench and learns to land carefully only while the camera watches.
- *UTCN professor:* change, 2/4. Drop the multi-person claim and validate the landing knee angle against 240 fps slow motion, since peak valgus lasts well under 100 ms and a 30 fps webcam can miss the frame that matters.
- *Investor:* change, 3/3. The plan names users but no payer: route flagged players to a partner kineto clinic that pays per referral instead of asking a youth club to fund screening.
- *Cross-domain:* drop, 2/3. A camera knee-valgus landing screen ranked by risk is the injury-prevention type file 02 lists as worn, with nothing borrowed; multi-person landing frames at browser frame rates are also shaky.
- *Accessibility:* drop, 2/4. The most worn hackathon type, a camera landing check on healthy players, with a squad ranking added; the hop-test add-on is not new either, and nothing in it reaches adaptive athletes.

### 9. Aviz+ (Split; keep 1, change 3, drop 3)

A club web app built around the compulsory medical visa every legitimated athlete renews each semester: it tracks who expires before the next match, and on the same day runs a 10-minute phone screen of the whole squad's drop-jump landings that flags kids for a kineto evaluation and books it at a partner clinic, which pays per booked evaluation.

- **User and pain:** Coaches and administrators of youth and amateur clubs (free users), and partner kineto clinics (the paying customer, which gets booked evaluations from young athletes). For the club: a player whose aviz medico-sportiv has expired cannot be put on the official match sheet (sourced, FRB rules).
- **Demo moment:** Three teammates line up, each holds a printed QR card to the phone and drops off a chair, while a pre-recorded squad of 15 fills the rest of the table. The squad table fills live, ranked by landing knee angle and left-right asymmetry; one row turns red with the freeze frame of the knee caving in, marked 'recomandat pentru evaluare'. One tap books the evaluation, the partner clinic's dashboard on the second laptop receives the booking with the clip, and a banner on the club screen reads '3 sportivi au avizul expirat înainte de meciul de sâmbătă'.
- **Members:** L5-3. 
- **Needs beyond the stack:** Printed QR cards, a chair or 30 cm box, a phone stand; HTTPS for the camera. BarcodeDetector is Chromium-only (jsQR fallback). Real bookings with real clinics and minors' video consent are needed after the hackathon, not for the demo.
- **Closest:** [Zone7](https://www.zone7.ai): Zone7 forecasts injury risk for elite clubs like Liverpool FC from their existing monitoring data, sold by demo; Aviz+ is free for amateur and youth clubs, needs only a phone, and makes no prediction claim: it flags kids for a human evaluation.
- **Closest:** [Plantiga](https://plantiga.com/): Plantiga needs sensor insoles per athlete; Aviz+ screens a whole squad with one phone in 10 minutes.
- **Closest:** [Teamworks AMS (Smartabase)](https://www.teamworks.com): Teamworks is an athlete management system for pro, college and Olympic teams sold by sales call; Aviz+ handles the one admin task every Romanian amateur club must do (the semestrial aviz) and earns from clinics instead of clubs.
- *Clinician:* change, 3/3. Landing screens for youth squads are useful, but clinics paying per booked minor reads as buying patients and the aviz is a doctor's job, so charge clubs or clinics a flat fee and treat the aviz list as a hook, not a second product.
- *CV engineer:* change, 3/4. A frontal knee angle at landing at 30 fps sees only 2 to 3 blurred frames of the landing, so the flag will be noisy; capture each drop at 60 fps or upload the phone's native slow-motion clip and process it in the browser, one athlete at a time.
- *Teen athlete / PE:* change, 3/3. Remove the clinic's pay-per-booking fee from the flag, because parents will read a free screen that earns a clinic money each time it flags their kid as a sales funnel; the aviz expiry list is the part every club admin truly needs.
- *UTCN professor:* drop, 2/4. The only engineering is the same landing angle as the knee-screen idea, buried under visa tracking, QR cards and a booking ledger that a technical jury will score as forms.
- *Investor:* keep, 4/3. Clearest money in the set: the compulsory semestrial aviz brings every squad in twice a year, and the clinic that gains booked evaluations (100 to 500 RON each in file 02) pays per booking.
- *Cross-domain:* drop, 2/3. The aviz expiry hook and pay-per-booking are a business wrapper around a camera landing screen, the injury-screen type file 02 lists as worn; nothing is borrowed from another field, and the build spreads over five separate parts.
- *Accessibility:* drop, 3/3. Three products in one (aviz admin, a camera landing screen, clinic booking) built around the worn camera landing check; disabled athletes need the aviz too, yet a drop-jump screen cannot be done by wheelchair or many amputee players.

### 10. Înapoi pe teren (Split; keep 2, change 4, drop 1)

A 10-minute phone-camera check on the pitch for a teen coming back from an ankle or knee injury: single-leg hops for distance on each leg, a single-leg squat and a landing, turned into a left-right symmetry score and a card that the coach and the kinetoterapeut both see, which can only say "not yet" or "go see your kinetoterapeut", never "cleared".

- **User and pain:** A 15 to 17-year-old club or school-team player back from a sprain or knee injury, their youth coach (no physio at the club), and the kinetoterapeut who treated them. The teen wants Saturday's match because missing it means losing their place, so they say "it doesn't hurt any more", and that sentence is all the coach has.
- **Demo moment:** A team member hops on each leg across the taped scale in front of the laptop. The screen shows the two distances and the symmetry percentage in red, then replays the weaker side's landing as a skeleton with the knee caving inward highlighted. At the same moment the coach's phone, held by another team member, receives the card: not yet, retest in a week, three exercises from the kinetoterapeut. A juror can hop too and get their own left-right numbers.
- **Members:** L3-2. 
- **Needs beyond the stack:** MediaPipe Pose Landmarker (npm @mediapipe/tasks-vision, browser); HTTPS for phone camera access; a realtime channel so the coach's page updates (for example Supabase Realtime on a free project, since serverless routes do not hold WebSockets); masking tape and a tape measure. No paid API, no native app. Medical wording must be checked by a kinetoterapeut before the pitch.
- **Closest:** [Centrokinetic (return-to-sport assessments, clinic)](https://centrokinetic.ro): Return-to-sport and post-ACL assessments happen inside the clinic with isokinetic machines. This is a 10-minute screen on the club pitch between clinic visits, whose output goes to the coach as a decision card and sends the teen back to the clinic when the numbers are off.
- **Closest:** [Kemtai](https://kemtai.com): Camera exercise guidance sold to care providers for one patient's home programme. This is a test that produces a decision for a youth coach, not an exercise programme.
- **Closest:** [Exer (Exer Health / Exer Scan)](https://www.exer.ai): Clinical camera MSK assessment behind a provider access code and a sales call. This one is free to the teen and the coach and built around the team decision, in Romanian.
- *Clinician:* keep, 3/4. The teen saying 'nu mă mai doare' before Saturday's match is the exact moment I lose patients to re-injury; a pitch-side check that can only say 'not yet' or 'see your kinetoterapeut' bridges coach and clinic without making a clearance claim.
- *CV engineer:* change, 3/4. Hop distance needs a side view and knee caving needs a frontal view, so one phone cannot give both; calibrate the floor with 4 tape corners (homography) from one front-oblique phone or use two phones, because the 2-marker side scale adds parallax error whenever the hop leaves the marker plane.
- *Teen athlete / PE:* change, 3/4. Compare against a pre-injury baseline from a routine squad test, because a teen desperate for Saturday's match can fake symmetry by hopping short on the good leg, and only their own healthy numbers catch that.
- *UTCN professor:* change, 2/4. Keep only the hop distance with a calibrated floor and a measured error in cm against tape; the three-test card for coach and therapist is the worn report-to-care-team loop with little engineering of its own.
- *Investor:* change, 3/4. Free to the teen and the coach means no payer: make the treating clinic the subscriber and use the card to bring the teen back for paid retests.
- *Cross-domain:* drop, 2/4. A camera hop and squat test with a card to the coach and therapist is the worn prescription, camera and care-team report loop; the one-way output that can only say not yet is good safety wording, not a new mechanism.
- *Accessibility:* keep, 3/4. Serves teens in rehab with a card that can only say not yet or see your kinetoterapeut, which protects them, and a guided flow on a cheap Android that is inclusive; the one-leg tests assume two biological legs, which is worth saying.

### 11. HopLab (Agreed; keep 6, change 0, drop 1)

A phone on a stand plus four tape marks on the floor turns any small kineto clinic into a return-to-sport testing lab: it measures hop distance in centimetres (single hop first, triple and crossover hops later), the knee angle on landing and the left-right symmetry, and produces a clearance report the clinic can sell as a computerised evaluation.

- **User and pain:** Small Romanian kineto clinics with sports patients (buyer: clinic owner) and their patients after an ACL or ankle injury who ask 'can I play again?'. The clinic has nothing objective to sell or to show at the moment of 'can I go back to the pitch?': measuring hardware (force plates, dynamometers) is sold by sales call with no public price, and a dedicated gait machine is what lets a Bucharest clinic charge 500 RON for 15 minutes.
- **Demo moment:** A teammate hops on the left leg, then the right. The screen shows 1.62 m and 1.38 m, a symmetry of 85 percent and 'Nu este gata de teren' in red, with the landing frame where the knee drops inward. A jury member then checks the same hop with a tape measure on the floor, and the one-page clinic report opens on screen as a PDF seconds later.
- **Members:** L5-2. 
- **Needs beyond the stack:** A phone stand, masking tape and a tape measure; HTTPS for the camera on the phone. No printer (the report is a PDF). No paid API, no dataset.
- **Closest:** [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com): VALD sells force plates and testers by sales call to pro teams and hospitals; HopLab needs a phone and tape, so a 3-person Cluj clinic can offer return-to-sport testing.
- **Closest:** [Hawkin Dynamics](https://www.hawkindynamics.com): Hawkin requires buying force-plate hardware; HopLab measures the clinically used hop tests with a phone camera and floor calibration.
- **Closest:** [Kinvent](https://www.kinvent.com): Kinvent's value depends on buying several proprietary sensors with no public price; HopLab has no hardware cost.
- *Clinician:* keep, 3/4. Hop tests with a left-right symmetry index are the return-to-sport battery I already run with a tape measure; the camera earns its place through the landing knee angle and a dated report a small clinic can sell, as long as the verdict stays the clinician's.
- *CV engineer:* keep, 3/5. Floor homography from 4 tape corners is the right method for hop distance and should give a few cm on a 1.5 m hop, enough for a 90 percent symmetry line; it holds only for points on the floor, so read the landed heel after the foot settles and treat the 2D knee angle at landing as secondary at 30 fps.
- *Teen athlete / PE:* keep, 3/4. A teen after an ACL asking can I play again gets a number they can watch rise week by week instead of a guess, tape and a phone cost a small clinic nothing, and a therapist watching the hop spots a sandbagged good leg.
- *UTCN professor:* keep, 3/4. A floor homography from four tape corners turns landmarks into centimetres with a clear method and a tape-measure check the jury can repeat, which is real computer vision rather than a skeleton overlay.
- *Investor:* keep, 3/4. A named buyer (the clinic owner) and a direct return: one extra computerised evaluation sold at the 100 to 500 RON prices in file 02 pays for the tool, with no hardware to buy.
- *Cross-domain:* drop, 2/4. A camera hop-distance test with a floor homography is camera measurement standing in for the force-plate makers in file 02; it borrows nothing from outside sport and the money story is the clinic selling a report.
- *Accessibility:* keep, 3/4. Serves rehab patients with a clear clinic buyer and a tape-measure check the jury can see; the left-right symmetry index assumes two biological legs, a limit worth naming in the pitch.

### 12. Echilibru: the phone in your waistband is a balance lab (Agreed; keep 4, change 1, drop 2)

A phone tucked into a belt at the lower back reads its own motion sensors in the browser and turns a standard balance test (both legs, one leg, tandem, eyes open and closed) into a sway score, compared with the other leg and with the athlete's own pre-season baseline, streamed live to the therapist's laptop.

- **User and pain:** A kinetoterapeut in a small Romanian clinic or working with an amateur or school club (handball, basketball, football, volleyball), plus the coach who receives a clear yes or not yet. After an ankle sprain, ACL surgery or a knock to the head in a match, I have to say when balance is back, and in a small clinic I judge it by eye with a stopwatch because I have no force plate or posturograph.
- **Demo moment:** A jury member (or a teammate, as fallback) tucks a phone into their waistband and stands on one leg with eyes closed; the projector draws their sway path live, it visibly balloons when they close their eyes, then the other leg is tested and the app prints a left vs right symmetry score and a one-page report for a coach, all from a phone the jury member could have brought themselves.
- **Members:** L1-1. 
- **Needs beyond the stack:** Browser motion sensor APIs (DeviceMotion and DeviceOrientation; HTTPS required, iOS Safari asks for permission on a tap); a realtime channel from phone to laptop (Supabase Realtime free tier or WebRTC); a belt or elastic band to hold the phone. No paid API, no extra hardware.
- **Closest:** [Kinvent (force plates, IMU and other connected sensors)](https://www.kinvent.com): Kinvent sells several proprietary sensors with no public hardware price; Echilibru uses the phone the patient already owns and needs nothing bought.
- **Closest:** [VALD (ForceDecks and other testing hardware)](https://valdperformance.com): Force plates sold by sales call to pro teams and hospitals; Echilibru targets the small clinic and the amateur club that will never buy a force plate.
- **Closest:** [HC Kinetic posturotest GPS 600 evaluation (Cluj)](https://www.hckinetic.ro/lista-preturi/): An in-clinic device used once per paid evaluation; Echilibru repeats the test every session and keeps a baseline, so the trend is visible, not one snapshot.
- *Clinician:* keep, 3/5. Single-leg balance after an ankle sprain or ACL surgery is something I judge by eye with a stopwatch, and a phone at the lower back giving sway, left-right symmetry and a baseline every session beats one 100 RON posturograph snapshot.
- *CV engineer:* keep, 2/5. The most dependable demo in the set: lower-back phone sway at about 60 Hz visibly balloons with eyes closed, but Sway Medical (named in cluster 13) already sells phone accelerometer sway with baselines, so the new part is only the live laptop trace and left-right symmetry.
- *Teen athlete / PE:* drop, 2/4. Standing on one leg for a clinic gives the teen nothing new and the coach a single line, and Sway Medical, named in the inputs, already does this phone-at-the-lower-back sway core.
- *UTCN professor:* keep, 3/5. Sway RMS, ellipse area and the eyes-closed ratio from the phone's own sensors are established posturography a team can explain, and foam and eyes-closed trials show the score moves the right way with test-retest spread.
- *Investor:* keep, 4/4. Small clinics without a posture device can sell a test like the posturotest evaluation HC Kinetic charges 100 RON for, using the patient's own phone, and repeat it every session for a trend.
- *Cross-domain:* drop, 3/4. A phone replacing the clinic's posturotest or Kinvent hardware with nothing borrowed from outside sport; the sway score is easy to build and validate, but the decision is the same one Cluj clinics already make with a device.
- *Accessibility:* change, 3/5. A phone in place of the posturograph a Cluj clinic charges for is a fair twist, but a sway score alone is thin; turn the sway into live sound biofeedback so the athlete hears their own sway with eyes closed, which serves blind and low-vision athletes and vestibular rehab.

### 13. Sideline Baseline (Split; keep 1, change 4, drop 2)

A laptop-and-phone sideline check for youth sport that records each player's pre-season baseline (a balance-error test scored by the camera, body sway from a phone at the lower back, and reaction time) and, after a knock to the head, re-runs the same 3-minute test and shows how far the player is from their own baseline as a 'stop and see a doctor' flag, never a diagnosis.

- **User and pain:** Youth and school team coaches and PE teachers in contact sports (handball, football, rugby, basketball) who have no doctor or trained medic at the sideline. After a head knock a 15-year-old says 'I'm fine' and the coach has nothing to compare against.
- **Demo moment:** A jury member stands on one leg, hands on hips, eyes closed, for 20 seconds. The laptop counts balance errors live (hands off hips, eyes opening, a step, a stumble) and draws the sway trace from the phone at their lower back. Then they spin around ten times, a safe stand-in for a knock, and redo it: the screen shows the jump in errors and sway against the baseline they set one minute earlier.
- **Members:** L2-4. 
- **Needs beyond the stack:** HTTPS origin for camera and motion sensors; the iOS motion-permission prompt; a realtime relay between the phone and the laptop and stable Wi-Fi or a hotspot; a belt or waist pouch for the phone at the lower back; a medical-safety review of the wording, because anything that sounds like a diagnosis is a regulated medical claim.
- **Closest:** [Sway Medical](https://swaymedical.com/): Close twin: an FDA-cleared phone app that measures postural sway with the phone's accelerometer for concussion management, used by athletic trainers, schools and clubs (per its home page). This idea adds camera scoring of the balance-error test (hands, eyes, steps) and is a browser tool aimed at European youth clubs with no trained medic; it would not be a cleared medical device.
- **Closest:** [Ragnor (Devpost winner)](https://devpost.com/software/ragnor-xw2ejl): Ragnor targets injury prevention for high schools without athletic trainers; this is a specific post-knock check against each player's own measured baseline.
- **Closest:** [HC Kinetic (posturotest GPS 600 evaluation)](https://www.hckinetic.ro/lista-preturi/): HC Kinetic sells a posture evaluation on a dedicated device in its Cluj clinic; this moves a balance measurement to the sideline with a phone and a laptop.
- *Clinician:* change, 3/3. A near-baseline score must never send a teen back on after a head knock, so make any knock an automatic 'off the field and to a doctor' and use the baseline comparison only during the graded return after the doctor's review.
- *CV engineer:* keep, 3/4. Counting balance errors (hands off hips, steps, trunk tilt) from pose landmarks is reliable and the lower-back phone sway is robust; drop the webcam blink check, since with the whole body in frame the face is about 40 px and blink blendshapes fail, and note that Sway Medical already covers the sway half.
- *Teen athlete / PE:* change, 3/3. Make the pre-season baseline a group station the whole squad runs in one practice, because a coach with no staff will not test 20 players one by one, and without a baseline the after-knock check has nothing to compare against.
- *UTCN professor:* change, 3/3. Cut the blink and smooth-pursuit parts and present it as a balance baseline with test-retest numbers, because spinning ten times is not a concussion model and I would ask exactly that.
- *Investor:* drop, 3/3. No Romanian buyer is obliged to run a concussion baseline, a cleared US product (Sway Medical) already owns the job, and anything near a diagnosis is a regulated claim.
- *Cross-domain:* drop, 3/3. A camera-scored balance test against an own baseline is an injury-prevention twist with nothing borrowed, the cluster itself names a cleared phone-sway twin, and a head-knock check for minors carries a medical claim a spin stand-in cannot carry.
- *Accessibility:* change, 3/3. Its own entry names Sway Medical as a close twin for phone sway, so the camera error count is the new part; the reaction dot test assumes sight, so let it answer to a sound as well so blind football players, who take head knocks too, can be baselined, and drop the fragile blink detection.

### 14. Vario (Agreed; keep 7, change 0, drop 0)

Stealing the audio variometer from aviation (gliding), which lets pilots fly by ear with their eyes outside the cockpit, plus the beep-rate mapping of car parking sensors, Vario turns the angle of the joint being trained into sound, so a patient lying on the floor with the screen out of sight hears the knee approach the angle the therapist prescribed, hears a steady lock tone while holding it, and hears a stall horn when they cheat with the hip or shoulder.

- **User and pain:** A patient doing a prescribed home programme after knee or shoulder surgery (heel slides on the back, prone hamstring curls, shoulder raises) whose kinetoterapeut set a target angle and a hold time; also blind and low-vision patients and para athletes, for whom every screen-based form coach is useless. At home nobody tells the patient 'a bit more' or 'stop there'.
- **Demo moment:** A jury member is blindfolded and asked to bend the elbow to exactly 90 degrees. Without sound they stop at, say, 104 degrees and the projector reveals the error. Then Vario's tone is switched on: the beeps speed up as they approach, the tone locks, they stop, and the screen shows 91 degrees. Same person, same blindfold, ten seconds apart. Then they shrug the shoulder to cheat and the stall horn sounds. The team then shows the chart from 15 to 20 hackathon participants who did the same test overnight.
- **Members:** L6-1. 
- **Needs beyond the stack:** Web Audio API and MediaPipe Pose in the browser (both standard); phone mode needs HTTPS and, on iPhone, a user permission prompt for DeviceOrientation; a sock or elastic band to hold the phone on the limb; a speaker or earphones; a blindfold for the demo. No paid API.
- **Closest:** [Action Audio (AKQA / Tennis Australia / Monash)](https://action-audio.com/how-it-works): Action Audio sonifies a tennis ball for blind spectators and needs Hawk-Eye installations; Vario sonifies the user's own joint for the person doing the movement and needs only a phone.
- **Closest:** [Sword Health](https://apps.apple.com/us/app/sword-health/id1468523447): Sword tracks motion but is gated by employer or insurer and its users complain the tracking needs perfect conditions; Vario's phone-on-limb mode needs no camera framing and gives continuous sound instead of a screen.
- **Closest:** [Kemtai](https://kemtai.com): Kemtai is camera exercise guidance sold to providers with visual feedback; Vario is designed for exercises where the patient cannot see a screen.
- *Clinician:* keep, 4/4. Patients lying down for heel slides cannot see a screen and hike the hip to cheat, so a tone that locks on my target angle and a horn for compensation is the cue I now give by voice; the phone-on-shin goniometer mode avoids camera framing.
- *CV engineer:* keep, 4/5. Sound biofeedback from joint angle runs easily in the browser, and the phone-on-limb mode reads segment angle from the gravity vector to about 1 to 2 degrees, better than camera angles and free of framing for lying exercises; the blindfold A/B test gives a measured effect, and compensation checks such as shoulder hike are simple landmark rules.
- *Teen athlete / PE:* keep, 4/5. Teens rehabbing a knee at home already have earphones in and the phone in hand, so a tone that says a bit more or stop there with the screen out of sight fits how they really exercise, and the blindfold demo lets a juror feel it in seconds.
- *UTCN professor:* keep, 4/5. Angle-to-sound feedback with a phone-on-limb goniometer, a One Euro filter and a blindfold test on 15 to 20 people gives a measured result, provided the order of sound on and off is counterbalanced.
- *Investor:* keep, 4/4. The market is every clinic's home patient doing floor exercises with the screen out of sight, not only blind users, and the blindfold before and after test gives a measured result an investor can believe.
- *Cross-domain:* keep, 4/5. The gliding variometer and parking-sensor beep rate are a precise transfer that changes the feedback loop to eyes-off control, which no file 02 coach offers; angle to tone works in hours, and the blindfold A/B is a measured demo the jury can join.
- *Accessibility:* keep, 4/4. The strapped-phone mode removes the step blind users fail at in every camera coach, framing themselves, and the blindfold A/B gives a measured result; one real blind or low-vision tester would make the evidence stronger than a sighted blindfold.

### 15. Ecou (Agreed; keep 5, change 2, drop 0)

A browser app that turns movement seen by a laptop or phone camera into continuous sound, so a blind or low-vision athlete or kinetoterapie patient can reach the right joint angle, depth, hold time and left-right balance without ever looking at a screen.

- **User and pain:** Blind and low-vision athletes (goalball, blind football and para athletics players doing their strength, mobility and injury-prevention work) and visually impaired kinetoterapie patients exercising at home; the kinetoterapeut or coach who sets the targets is the second user. The home-exercise apps in file 02 are video players (PhysiApp, Medbridge, Limber) and the camera coaches return their analysis as metrics and stats in an app; none is described as working for someone who cannot see.
- **Demo moment:** A jury member puts on a sleep mask and wired headphones and is asked to lift one arm to exactly 90 degrees, then sink into a half squat to the knee angle the 'therapist' set. A tone rises as the arm lifts, turns into a steady chord when it is on target, and the left-right balance in the headphones tells them when the hips are level. The screen they cannot see shows the error in degrees: first the task with sound off, then the same task with sound on, so practice cannot explain the gap. The jury watches the error shrink with sound, and the team shows the camera-to-sound delay in milliseconds measured live on the laptop, a number the jury can question.
- **Members:** L7-1. 
- **Needs beyond the stack:** Wired headphones (Bluetooth adds audio delay that would break a live sound loop) or laptop speakers in a quiet corner; a sleep mask or scarf; HTTPS if a phone is the camera (localhost on the laptop works without it); a Romanian SpeechSynthesis voice depends on the operating system, with pre-recorded clips as fallback. Everything else (MediaPipe Pose Landmarker from npm, Web Audio API) runs in Chrome or Edge.
- **Closest:** [RecoverX (Devpost winner)](https://devpost.com/software/recoverx): RecoverX watches post-surgery physio with a laptop camera and gives voice feedback (file 02). Ecou is designed for people who cannot see the screen at all and steers the movement with continuous non-verbal sound, with left-right balance in stereo, rather than with words.
- **Closest:** [PhysioGuard (Devpost winner)](https://devpost.com/software/physioguard): Same loop as Ecou: the therapist's prescription connected to home exercise tracking. File 02 calls this loop the most worn project type, so the loop itself is not new; Ecou's difference is the sound-only output built and tested for people who cannot see.
- **Closest:** [Haven (Devpost winner)](https://devpost.com/software/haven-xuzh06): Armband plus camera rehab coach that keeps the care team in the loop; same therapist loop, while Ecou needs no armband and its whole interface is sound.
- *Clinician:* keep, 4/4. I do see visually impaired patients, and every home-exercise app is a screen they cannot use; continuous sound that guides angle, hold and left-right balance is a real feedback channel, and the blindfold A/B test gives a number I would trust.
- *CV engineer:* keep, 4/5. A camera-to-tone loop of about 100 to 150 ms is fine for slow targets and the blindfold test with and without sound yields a measured effect the jury can see; single-camera angles drift when the limb leaves the camera plane, so pick targets in that plane (shoulder abduction from the front, knee from the side) and check against a goniometer.
- *Teen athlete / PE:* keep, 4/4. A blind or low-vision athlete is shut out by every screen-based coach, a continuous tone with left-right balance in the ears is something they can use alone at home, and the sound-off then sound-on blindfold test gives the jury its own proof.
- *UTCN professor:* keep, 4/5. Continuous sonification with a measured camera-to-sound delay and a controlled blindfold test is a defensible experiment, but counterbalance the order of sound on and off, because doing the silent trial first does not rule out practice.
- *Investor:* change, 4/4. Blind athletes in Romania are too few to pay (count not in the inputs); widen the buyer to every clinic's home patients who cannot watch a screen mid-exercise.
- *Cross-domain:* keep, 4/5. Continuous sonification with stereo pan for left-right balance moves the feedback into hearing, which no camera coach in file 02 does for someone who cannot see; the base loop is worn, but angle to sound is quick to build and the sound on versus off test is measurable live.
- *Accessibility:* change, 3/4. Sound-only guidance for blind athletes is the right idea on a worn camera loop, but a blind user cannot check whether the camera sees their whole body; add an audio framing guide or a phone-on-limb mode so setup works without sight.

### 16. Sala x4 (Split; keep 3, change 4, drop 0)

A kineto clinic tool where one therapist runs three or four patients at once, each on their own individual programme filmed by a phone on a stand, while a laptop wall shows every patient's live skeleton, counts reps and holds, and lights up the patient who needs the therapist right now.

- **User and pain:** Kinetoterapeuți and the owners of small private kineto clinics in Romania (buyer: the clinic owner; daily user: the therapist; patients in the later, active stage of rehab). A clinic's income is capped by the therapist's hours.
- **Demo moment:** Two teammates exercise live in front of two phones, each on a different programme (squat, shoulder hold), while two more tiles play recorded patient streams; the third teammate plays the therapist. The laptop wall shows four live skeletons with rep and hold counters; one live teammate lets his knee cave in, his tile turns red with the angle on screen, the 'therapist's' phone buzzes with 'Pacient 3: genunchiul stâng intră spre interior', and the corner of the wall shows what that hour earned the clinic compared with one individual session.
- **Members:** L5-1. 
- **Needs beyond the stack:** Phones need HTTPS to open the camera in the browser (a local certificate or a tunnel), a small WebSocket relay process running on the laptop, a phone hotspot or shared Wi-Fi, and 2 phone stands. Vibration alerts work on Android Chrome only. No paid API.
- **Closest:** [Physitrack (PhysiApp / Physitrack clinician app)](https://www.physitrack.com/pricing): Physitrack sends video exercise programmes home and gives no form feedback; Sala x4 works inside the clinic, watches the movement live and raises the therapist's capacity rather than the patient's homework.
- **Closest:** [Kemtai](https://kemtai.com): Kemtai is one person in front of one webcam, sold to US care providers by demo; Sala x4 is many patients for one therapist in the same room, priced per therapist for Romanian clinics.
- **Closest:** [Centrokinetic "Kinetoterapie Online"](https://centrokinetic.ro/kinetoterapie-online): Centrokinetic resells a foreign home-video app to its own diagnosed patients; Sala x4 is a Romanian in-clinic tool any small clinic can use on its existing patients.
- *Clinician:* change, 3/4. Watching three or four active-stage patients at once is how my gym already runs, so a 'who needs me now' wall helps; pitch it as better-supervised group sessions (HC Kinetic sells group at 120 RON) and not as four individual sessions in one hour, which no honest clinic can invoice.
- *CV engineer:* keep, 3/4. Pose on each phone and landmarks at 15 Hz over a laptop relay is a proven low-bandwidth design that will run with 2 live and 2 recorded tiles; the sensing is the common camera form check, so the originality rests on one therapist watching four, and 2D valgus needs each phone squarely facing its patient.
- *Teen athlete / PE:* keep, 3/4. A family paying out of pocket for a teen's later-stage rehab can afford more sessions in a small group, the teen trains beside others instead of alone, and the team's own phones carry the live demo; pitch the lower price to families, not only the clinic's revenue.
- *UTCN professor:* change, 3/4. The per-patient form check is the most repeated hackathon project; the depth must come from the multi-stream system, so report end-to-end alert latency and alert precision against a therapist's own marks with four streams.
- *Investor:* keep, 3/4. Clear clinic math: one therapist with four patients at the 120 RON group rate earns far more per hour than one 170 RON individual session (HC Kinetic), and the owner who gains it is the buyer.
- *Cross-domain:* change, 3/3. Stripped of the wall, this is four camera form coaches feeding a therapist, the worn rehab loop made synchronous; change the core to the ICU central-monitor mechanism (alarm priority, escalation, acknowledge and alarm-fatigue limits), so the novelty is triage and not pose.
- *Accessibility:* change, 3/3. Only the therapist gets the alert while the patient keeps going wrong; give each patient a spoken cue on their own phone so people facing away from the screen, low-vision patients included, correct themselves, since the wall alone is the worn camera rehab loop times four.

### 17. Lobby (Agreed; keep 7, change 0, drop 0)

Stealing netcode from multiplayer video games, where a match is kept in sync by sending each player's compressed position state many times a second instead of video, Lobby is a live group kinetoterapie room in which every patient's phone runs pose tracking locally and sends only its skeleton, so one therapist sees and corrects eight patients at once, each with live joint angles, at a few kilobytes per second and without any image of anyone's home leaving the phone.

- **User and pain:** A kinetoterapeut who already runs group classes (back pain, post-op knees, seniors) and wants to run them online; the patients are people in small towns or villages, or students and workers who cannot reach a clinic three times a week. A video call does not solve it: the therapist gets a small, laggy, badly framed picture in which a 10 degree difference is invisible, rural connections drop, and patients do not want their bedroom on a screen.
- **Demo moment:** The team puts a QR code on the projector and asks the jury to scan it. Within about 20 seconds four or five skeletons, one per jury member, stand side by side on the screen as a class. The 'therapist' says 'arms up to 90 degrees': each skeleton shows its shoulder angle live and the ones below 80 glow. A meter in the corner shows the whole room using a few tens of kilobytes per second, next to an estimate for a video call of the same size. The team then throttles the laptop to a 2G profile in the browser dev tools and the class keeps moving. Finally the therapist clicks one skeleton and a private spoken cue plays only on that jury member's phone.
- **Members:** L6-2. 
- **Needs beyond the stack:** A realtime relay that keeps WebSocket or WebRTC connections open (Vercel serverless will not): a small Node server on a laptop behind an HTTPS tunnel, or a free tier of a hosted realtime service, which means one account. Phones need HTTPS to open the camera. A phone hotspot as backup for venue Wi-Fi.
- **Closest:** [Centrokinetic Kinetoterapie Online (PhysiApp)](https://centrokinetic.ro/kinetoterapie-online): Centrokinetic sells asynchronous video exercises reviewed at most 4 times per 30 days; Lobby is a live class where the therapist sees every patient's joints in real time.
- **Closest:** [Physitrack (Telehealth Pro add-on)](https://www.physitrack.com/pricing): Physitrack's telehealth is a video call for one patient; Lobby sends no video, measures angles, and is built for one therapist with many patients.
- **Closest:** [Exer (Exer Health / Exer Scan)](https://www.exer.ai): Exer analyses one patient's movement from a camera for assessment; Lobby synchronises many patients live into one room for a group session.
- *Clinician:* keep, 4/3. Since telerehab became legal in July 2026 I could run back-pain and senior groups online, and skeleton-only streaming solves village bandwidth and patient privacy; for frail seniors I would later want an opt-in video view to spot falls.
- *CV engineer:* keep, 4/3. Quantised skeletons with delta compression and snapshot interpolation are a genuinely technical design and the bandwidth meter makes it measurable; the risk is the QR moment, since unknown jury phones may run pose at 10 fps or fail camera permissions, so default to team phones and treat jury phones as a bonus.
- *Teen athlete / PE:* keep, 3/3. A teen in a small town after knee surgery who cannot reach the clinic three times a week gets a live class without showing their bedroom on camera, the privacy point teens care about most; the jurors' own phones joining by QR are the risk to rehearse.
- *UTCN professor:* keep, 3/4. Quantised landmarks, delta compression and snapshot interpolation borrowed from game netcode, measured in bytes per second under a throttled profile, give a rehab class a real networking idea; keep team phones ready in case jury phones fail.
- *Investor:* keep, 4/3. One therapist billing a whole group online (HC Kinetic charges 120 RON a head for groups) multiplies clinic revenue per hour, telerehab only became legal in July 2026, and the only local online offer found is asynchronous video (Centrokinetic).
- *Cross-domain:* keep, 4/3. Game netcode (quantised state, delta compression, snapshot interpolation) is a real transfer that makes a live many-patient class possible at kilobytes per second; the base is rehab pose, and juror phones joining over venue Wi-Fi with HTTPS is the risk.
- *Accessibility:* keep, 4/3. Live classes that send skeletons, not video, reach patients who cannot travel to a clinic three times a week, many of them disabled, and the private spoken cue already reaches a patient not looking at a screen; a caption of the same cue would cover deaf patients as well.

### 18. PushLab (Agreed; keep 5, change 0, drop 2)

A phone clipped to each rear wheel turns any manual wheelchair into a training sensor: the gyroscope gives speed, push count, push rhythm and left/right asymmetry live, and the laptop camera adds an arm-pose view of each push stroke for the athlete and their kinetoterapeut.

- **User and pain:** Wheelchair basketball players and other para-athletes, and new manual wheelchair users in rehab who are learning to push, together with their kinetoterapeut or coach. Manual wheelchair users push thousands of times a day, and a poor stroke (short, fast, uneven between arms) wears out the shoulders they depend on for everything else; nobody can see their technique in numbers outside a lab.
- **Demo moment:** A team member in a borrowed wheelchair, with a phone taped to each wheel hub, pushes 10 metres down the hallway. The laptop shows live speed, the count of pushes, and a left-versus-right bar that leans when they push harder with one arm on purpose. The camera overlay then replays the hand path on the rim for each push.
- **Members:** L2-5. 
- **Needs beyond the stack:** A manual wheelchair to borrow for building and for the demo (the organisers provide no hardware, so this is a hard external dependency); tape or phone mounts for the wheel hubs; HTTPS origin for motion sensors and camera; the iOS motion-permission prompt; a realtime relay and stable Wi-Fi or a hotspot; a clear 10 m stretch of floor at the demo.
- **Closest:** [Wheel With Me Adapt Fit](https://wheelwithmeadaptfit.com/): Wheel With Me is a paid library of pre-recorded workouts for wheelchair users with no sensors; this measures the user's own pushing with phones they already own.
- **Closest:** [Adapt to Perform](https://adapttoperform.co.uk/): Adapt to Perform is a subscription workout library with no live data; this gives live speed, push and symmetry numbers.
- **Closest:** [ParaMatch (Devpost)](https://devpost.com/software/paramatch): ParaMatch builds fair matchups in Para-Taekwondo from athlete data; this measures wheelchair propulsion, and file 02's Devpost 'wheelchair' query found no sports project at all.
- *Clinician:* keep, 5/3. Push count, rhythm and left-right asymmetry from hub phones are the shoulder-load numbers I would track in a new wheelchair user, more robust than camera wrist tracking; the borrowed wheelchair is a hard dependency the plan rightly gates at hour 2.
- *CV engineer:* keep, 5/3. The wheel gyroscope is the cleanest signal in the set: angular rate is the same anywhere on the rigid wheel, about 400 deg/s sits well inside phone gyro range, and pushes show as clear bursts at 60 Hz; the real risk is borrowing a wheelchair, and the camera arm overlay should stay a stretch goal.
- *Teen athlete / PE:* drop, 5/2. Taping phones to wheel hubs needs a borrowed wheelchair the cluster itself calls a hard dependency, and with no wheelchair athlete in the room the demo is a teammate playing a user nobody present can check against.
- *UTCN professor:* keep, 5/3. A gyroscope on the hub measures wheel angular speed directly, so speed, push count and left-right asymmetry come from clean physics with an easy tape check, and the plan already stops at hour 2 if no wheelchair is found.
- *Investor:* drop, 5/2. Romanian rehab units and wheelchair clubs are few (count not in the inputs), file 02 quotes wheelchair users who cannot afford 15 dollars a month, and the demo needs a borrowed wheelchair plus two phones on the hubs.
- *Cross-domain:* keep, 4/3. Wheel odometry from robotics (gyroscope on the axle, as on an FTC drive train) turned into propulsion metrics for a group file 02 shows served only by video libraries; borrowing a manual wheelchair is a hard go or no-go at hour 2.
- *Accessibility:* keep, 5/3. Shoulder wear from pushing is the long-term threat to every manual wheelchair user and file 02 shows no tool measuring it, only paid video libraries; the build depends on borrowing a chair by hour 2, and a wheelchair athlete doing the demo push would carry far more weight than a teammate.

### 19. PushPrint (Split; keep 1, change 4, drop 2)

A phone filming a manual wheelchair user from the side tracks the hand on the push rim and reports push rate, contact angle and stroke pattern, the propulsion habits that load the shoulders, with a coach and kinetoterapeut view that shows change over weeks.

- **User and pain:** Wheelchair basketball, wheelchair tennis and para athletics players, and new manual wheelchair users in spinal cord injury rehab; their coach or kinetoterapeut is the second user. Short, fast, choppy pushes repeat the load on the shoulders thousands of times a day, and a worn-out shoulder can cost independence, not just a season.
- **Demo moment:** A team member in a borrowed manual wheelchair pushes across the judging room past a phone on a tripod. Seconds later the laptop draws his hand path around the wheel and shows push rate per minute, contact angle in degrees and the stroke pattern. He then pushes on purpose with short choppy strokes: the contact angle drops, the push rate climbs and the app flags it. A jury member can call out how he should push next and watch the numbers follow, and the team shows its measured error against a frame-by-frame hand count of the same clip.
- **Members:** L7-2. 
- **Needs beyond the stack:** A manual wheelchair for the live demo: the organisers provide no hardware, so it must be borrowed; fallback is recorded clips of the team pushing it earlier, which weakens the wow. A phone tripod or a steady teammate. HTTPS for the phone camera page (deployed site or a tunnel). Optional OpenCV.js for automatic wheel detection; the plan uses two taps instead.
- **Closest:** [Wheel With Me Adapt Fit](https://wheelwithmeadaptfit.com/): A paid library of seated workout videos with no sensors; PushPrint measures how the person actually moves the chair.
- **Closest:** [Adapt to Perform](https://adapttoperform.co.uk/): Adapted workout library only, no live data; PushPrint is measurement, not content.
- **Closest:** [Ochy](https://www.ochy.io): Ochy does phone-camera gait analysis for runners; PushPrint is the same idea for the athletes Ochy cannot serve, people who move on wheels. File 02 notes the Devpost wheelchair query returned no sports project.
- *Clinician:* keep, 5/3. Shoulder overuse from years of pushing is what I worry about in new manual wheelchair users, and push rate, contact angle and stroke pattern are what I coach; the hard part is borrowing a wheelchair over a Friday-to-Sunday event.
- *CV engineer:* change, 4/3. The hub and rim are set by two taps on the first frame but the chair rolls past the tripod, so the reference moves; tape a coloured marker on the hub and track it every frame (or film the chair on a fixed roller), and expect fast pushes to blur the wrist and hide the far arm.
- *Teen athlete / PE:* drop, 4/2. The cluster rests the demo on a borrowed manual wheelchair, and with no wheelchair athlete in the room an able-bodied teen pushing badly on purpose is a stand-in that no coach or PE teacher present can judge.
- *UTCN professor:* change, 5/2. Go only if a wheelchair is confirmed by hour 2, and add a phone gyroscope on the hub as independent truth for push timing, because contact angle from a side-view pose with the far arm hidden is the claim I would attack first.
- *Investor:* drop, 5/2. File 02 quotes wheelchair users who cannot afford 15 dollars a month, Romanian rehab units are few (count not in the inputs), and the demo depends on borrowing a wheelchair in time.
- *Cross-domain:* change, 3/3. Camera gait analysis moved to wheelchair users is a real niche but the same mechanism; change it to make the wheel the sensor (a phone gyroscope on the hub gives push timing with no occlusion) and keep the camera hand path only as the overlay, since a hidden far arm breaks camera-only.
- *Accessibility:* change, 4/3. Stroke pattern is the propulsion habit clinicians care about and nothing in file 02 measures it, but one push past a tripod shows only a few strokes and the far arm is hidden; film a longer loaded run with a teammate walking alongside holding the phone, or add hub phones for push rate.

### 20. Volum (One-agent original; keep 1, change 5, drop 1)

A browser app that measures a seated athlete's trunk control with a laptop camera (how far they can lean forward, sideways and rotate and still come back upright without using their hands) and draws it as a live 'volume of action' map, for wheelchair sport training, spinal cord injury rehab progress and an indicative, clearly unofficial, explanation of wheelchair basketball classes.

- **User and pain:** Wheelchair basketball players and newcomers to wheelchair sport, people in spinal cord injury rehab whose kinetoterapeut tracks sitting balance, and the coaches and families who need to understand what a player's class means. For someone who just started using a wheelchair, trunk control decides what they can do: reach a ball, sit without holding on, play a sport at all.
- **Demo moment:** A jury member sits on a stool in front of the laptop and leans forward, left, right and twists, the way a classifier would ask. A map grows on screen in real time, in degrees per direction. When they lean too far and put a hand on their knee to get back up, the app notices the hand support and pulls that direction back in. In 30 seconds they get their own map; the team then shows a map recorded from a wheelchair basketball player or a rehab patient, if one could be reached, and a history view of two weeks of sessions labelled on screen as sample data.
- **Members:** L7-5. 
- **Needs beyond the stack:** A stool or armless chair and room to film from the front and the side; a second camera (a phone, which needs HTTPS for camera access) or a protocol where the person turns 90 degrees. No wheelchair is needed for the demo. A real wheelchair player or patient for validation is optional but makes the pitch much stronger.
- **Closest:** [ParaMatch](https://devpost.com/software/paramatch): ParaMatch builds fair matchups in Para-Taekwondo from athlete data; Volum measures the athlete's body directly with a camera and serves training and rehab.
- **Closest:** [Exer](https://www.exer.ai): Clinical movement analysis from any camera, sold to providers behind an access code; Volum is free, targets seated trunk control and wheelchair sport, which file 02 does not show Exer covering.
- **Closest:** [Kemtai](https://kemtai.com): Camera exercise guidance and movement measurement for physiotherapy, MSK and rehab, sold to care providers with no public price; Volum is a free seated trunk-control test tied to wheelchair sport, with a class explainer.
- *Clinician:* change, 4/4. Seated trunk control with hand-support detection is a progress measure I want in spinal cord injury rehab; drop the wheelchair basketball class explainer, because even an indicative class from a stool test will be misread by athletes and families.
- *CV engineer:* change, 4/4. Side lean from a front camera is fine, but forward lean and rotation depend on MediaPipe depth, which is unreliable from one camera; strap a phone to the sternum for all three trunk angles from its orientation sensors, and keep the camera only to detect a hand pushing on the knee or seat.
- *Teen athlete / PE:* change, 4/4. Drop the wheelchair basketball class explainer, since an unofficial class label beside a player's name invites the very disputes classifiers exist to settle, and keep the sitting-balance trend for the rehab patient and their kinetoterapeut.
- *UTCN professor:* change, 4/4. MediaPipe depth from one camera is unreliable for forward lean and rotation, so measure trunk angles with a phone IMU on the sternum or two calibrated views, and keep the class explainer clearly unofficial.
- *Investor:* drop, 5/3. The buyers are a few rehab units and wheelchair clubs (count not in the inputs) and file 02 quotes wheelchair users who cannot afford 15 dollars a month, so there is no Romanian payer to switch.
- *Cross-domain:* keep, 3/4. Borrows nothing from outside sport (it digitises the wheelchair-basketball classifier's own lean test), but file 02 found no para-sport classification tool, and trunk lean plus hand-support detection is a tractable build.
- *Accessibility:* change, 5/4. Seated trunk control is new in file 02 and needs no wheelchair, but drop the indicative class: classification belongs to trained classifiers, and an app that estimates a class teaches players how to look lower, which para-sport rules treat as intentional misrepresentation; keep the reach map for spinal cord injury rehab and training.

### 21. Live ball position as spatial audio for blind spectators (Split; keep 2, change 2, drop 3)

A phone filming an amateur or school game tracks the ball, maps it onto the court or pitch with a perspective transform, and turns its position into spatial sound in a blind or low-vision spectator's headphones, without stadium tracking hardware.

- **User and pain:** Blind and low-vision people who want to follow a live school or amateur game, often a parent, sibling or classmate of the players, and the school or club that hosts it. Live audio for blind fans exists only at top events with Hawk-Eye-class tracking or a human describer per match, so at a school game they get nothing.
- **Demo moment:** A juror puts on headphones and closes their eyes while two team members play a slow table-tennis rally. The juror points left or right as the sound moves and says when the ball bounces; the screen shows the tracked trajectory on a top-down court and the measured end-to-end delay from camera to ear (target under 150 ms).
- **Members:** L4-4, L7-4. L4-4 (Auzi Mingea) is camera-only, built around table tennis, futsal or basketball with a Kalman tracker, HRTF bounce ticks and the score read aloud, and its wow is a juror following a live rally by ear. L7-4 (Tribuna) streams to fans' own phones, adds a fallback where one volunteer taps the ball's position on a phone pitch map with one-tap event buttons, pitch rising near goal, and a deaf-fan mode with captions and a buzz on goals; its demo scores a juror's taps against the ball in centimetres.
- **Needs beyond the stack:** A phone on a stand or high shelf above the play area; headphones (wired preferred, Bluetooth adds delay); a realtime channel to fans' phones (small Node WebSocket server or hosted realtime free tier, since a plain Vercel deploy does not hold WebSockets); HTTPS for the camera; a table-tennis set or coloured ball and a paper or taped court; a second phone to record the latency test; vibration on Android only for deaf mode. No paid API.
- **Closest:** [Action Audio (AKQA / Tennis Australia / Monash)](https://action-audio.com/how-it-works): Action Audio turns Hawk-Eye electronic line-calling data into spatial audio, so it exists only where that hardware is installed; Auzi Mingea gets the ball position from one phone camera at any amateur venue.
- **Closest:** [Connect Me Too](https://www.connectmetoo.it/?lang=en): Connect Me Too streams a live human describer, priced per venue by proposal and Italian only; Auzi Mingea needs no describer and carries position through sound, not words.
- **Closest:** [Hear Sport](https://www.hearsport.com/): Hear Sport relies on human commentators per match; Auzi Mingea is automatic and works where no commentator would ever be booked.
- *Clinician:* drop, 4/2. Nothing for my patients, the audience is spectators, and tracking a small fast ball at browser frame rates with under 150 ms to the ear is the riskiest core on this list.
- *CV engineer:* change, 4/3. A coloured table-tennis ball at 30 fps is a blurred streak and 2D image height cannot tell a bounce, so time bounces from the microphone click and keep the claim to table-top games; a school football or basketball game filmed by one phone means a ball about 15 px wide, often hidden behind players.
- *Teen athlete / PE:* drop, 4/2. A blind classmate or sibling at a school match is a real but rare listener, the cluster contacts a blind association only late in the build, and its fallback (a bigger, slower, coloured ball) moves the demo away from any real school game.
- *UTCN professor:* keep, 4/3. Ball tracking, a court homography, spatial audio and a measured camera-to-ear latency make a full signal chain with numbers, and replacing Hawk-Eye hardware with one phone is a claim the team can demonstrate live.
- *Investor:* drop, 4/2. No payer at school level, the buyers that exist (tournaments) already have Hawk-Eye feeds for Action Audio, and in-browser ball tracking is the riskiest build in the set.
- *Cross-domain:* change, 3/3. Spatial-audio ball sonification is Action Audio's own mechanism in file 02, so the only new part is one phone plus a homography; change the demo to a slow coloured ball on a taped court that a browser camera can follow, and make ear latency and blindfolded pointing accuracy the proof.
- *Accessibility:* keep, 4/3. This is the gap file 02 names: blind fans get live audio only where Hawk-Eye or a human describer exists, and a blindfolded juror pointing at the ball is a moment they will remember; tracking a small fast ball at phone frame rate is the risk, which the plan's bigger, slower ball fallback covers.

### 22. Tempo: the home tendon coach with no camera (One-agent original; keep 7, change 0, drop 0)

For athletes with jumper's knee or Achilles pain, a phone strapped to the shin in a sock or sports armband times every rep of the prescribed slow exercise (seconds down, seconds held, seconds up) with a spoken Romanian count, and the next morning's pain score automatically keeps, raises or lowers tomorrow's load according to rules the therapist set.

- **User and pain:** Young athletes with tendon pain (volleyball, basketball and handball jumpers, runners) doing their programme at home, and the kinetoterapeut who prescribed it and wants to know what was really done. Tendon rehab works only if the dose is right: slow lowering, real holds, enough reps, and pain kept in a tolerable range.
- **Demo moment:** A team member does slow single-leg squats on a decline (a book under the heel) with a phone in a sock on the shin; the projector shows each rep as a bar of lowering time against the 3-second target, the phone counts aloud in Romanian, and one deliberately rushed rep turns red at about 1 second. Then the presenter enters 'morning pain 6 out of 10' and tomorrow's plan visibly drops a level, with a note sent to the therapist, all without any camera.
- **Members:** L1-2. 
- **Needs beyond the stack:** Browser motion sensor APIs (HTTPS required, iOS permission tap); Web Speech API or prerecorded audio for the Romanian count; a sock, elastic band or sports armband to hold the phone. No paid API, no camera, no extra hardware.
- **Closest:** [Medbridge (Medbridge GO)](https://www.medbridge.com/pricing): A video player with no form feedback; a reviewer quits because there is no support for holds. Tempo measures each lowering and each hold and counts them aloud.
- **Closest:** [Hinge Health](https://www.hingehealth.com): Camera-based, reached only through an employer or health plan, and users complain the routines run at 'warp speed'; Tempo paces the athlete to the prescribed tempo and needs no camera or insurer.
- **Closest:** [Physitrack (PhysiApp)](https://www.physitrack.com/pricing): Prescription plus video library; a patient complains there is no advice when pain scores are high. Tempo turns the next-morning pain into a rule-based change in load that the therapist set in advance.
- *Clinician:* keep, 4/4. Tendon rehab lives or dies on dose (slow lowering, real holds, next-morning pain), which I can never check between sessions; a shin phone that times each rep and applies my own pain rules is exactly the missing feedback, with no camera framing.
- *CV engineer:* keep, 3/5. Shin tilt from the accelerometer gravity vector at about 60 Hz times lowering, hold and rising phases far more finely than the 1-second tempo errors it must catch, with no framing or lighting risk; the twist on the prescription loop is sensor tempo plus a pain rule, technically modest but very likely to work live.
- *Teen athlete / PE:* keep, 4/4. Young jumpers with knee or Achilles tendon pain rush their slow reps at home, a phone in a sock counting aloud in Romanian works in a teen's bedroom with no camera pointed at them, and the next-morning pain rule answers the should-I-do-more question they never ask.
- *UTCN professor:* keep, 3/5. Rep phase timing from a phone on the shin is modest but honest engineering, checkable against video, and the pain-monitoring rules should cite the published tendon protocol they come from.
- *Investor:* keep, 3/4. Zero hardware cost and a narrow, common pain a clinic can bill as a home programme, and the pain rule answers the Physitrack complaint of no advice when pain scores are high.
- *Cross-domain:* keep, 3/4. A metronome-paced tempo from music plus rule-based dose titration from medicine, which answers the high-pain complaint about Physitrack in file 02; the base is the rehab tracking loop, but shin-tilt phase timing needs no camera and is easy to validate.
- *Accessibility:* keep, 3/4. Voice-first with the screen out of sight makes it usable by low-vision patients at no extra cost, and the pain rule answers a sourced Physitrack complaint; a voice-operable morning check-in would make it fully eyes-free.

### 23. Andon (One-agent original; keep 4, change 3, drop 0)

Stealing statistical process control from manufacturing (Shewhart control charts, the Western Electric rules and Toyota's Andon cord that stops the line), Andon treats every rep as a part coming off a production line, learns the athlete's own normal variation from the first reps, plots each new rep on a live control chart, and ends the set the moment movement quality drifts out of statistical control instead of at a fixed number like 3 x 12.

- **User and pain:** A kinetoterapeut who prescribes strengthening sets for home, and the patient or young athlete who does them alone; also high-school athletes training without an athletic trainer. Prescriptions are written as fixed counts, but the last reps of a set, done tired and unwatched, are the ones where the knee caves in, the trunk leans and the patient compensates, which is how home exercise turns into pain or a setback.
- **Demo moment:** A team member, pre-tired, does single-leg squats in front of the laptop while the projector draws each rep as a dot on three control charts (depth, knee drift toward the midline, tempo). The first reps set the limits. At rep 11 or so the screen turns red, an Andon chime sounds, and the app says 'set stopped: knee drift, 2 of 3 reps beyond 2 sigma', then replays the out-of-control rep's skeleton over the athlete's own average rep. A jury member then does 8 squats and gets a capability score (Cpk) against the therapist's spec, for example 'knee tracking Cpk 0.8: not yet capable'.
- **Members:** L6-3. 
- **Needs beyond the stack:** none (MediaPipe Pose and Web Audio run in the browser; a laptop camera or a phone on a stand).
- **Closest:** [Lightweight (Devpost)](https://devpost.com/software/lightweight): Lightweight senses muscle activity with hardware to call cheat reps; Andon needs no sensor and decides from statistics of the athlete's own reps, not a fixed cheat definition.
- **Closest:** [FormCoach (Devpost)](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video): FormCoach checks form with MediaPipe in the browser against form rules; Andon uses per-person control limits, so a constant camera bias cancels out and only change is flagged.
- **Closest:** [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse): Rehabverse counts the reps on a therapist's sheet; Andon replaces the fixed count with a stop rule and reports process capability against the therapist's spec limits.
- *Clinician:* keep, 4/4. The last tired reps of an unwatched home set are where the knee caves and pain starts, so stopping on the patient's own drift instead of a fixed 3 x 12 matches how I want to dose, with my spec limits on top.
- *CV engineer:* change, 3/4. Rep segmentation and per-rep features from one camera are routine and per-person limits cancel fixed camera bias, but sigma from 4 to 5 reps with 3 to 5 degrees of landmark jitter is so uncertain that 2-sigma rules will false-fire on stage; estimate sigma from moving ranges over at least 8 reps or a previous session.
- *Teen athlete / PE:* change, 3/4. A teen alone at home reads 'Cpk 0.8' and '2 sigma' as noise; keep the statistics under the hood and tell them in plain words to stop the set because the knee is caving, the exact moment they would otherwise push through.
- *UTCN professor:* keep, 4/4. Statistical process control on reps is a genuine transfer from engineering that a UTCN teacher will recognise; the team must answer that sigma from 4 or 5 reps is noisy, so report the false-alarm rate on rested sets next to the agreement with a human.
- *Investor:* change, 3/4. A clever stop rule is a feature, not a company: sell it inside a clinic home-programme subscription (Centrokinetic charges 200 lei a month for one) rather than on its own.
- *Cross-domain:* keep, 4/4. The best kind of transfer: Shewhart control limits, Western Electric run rules and Cpk from manufacturing change the decision (stop the set on statistical drift, per person) even though the sensor is the worn camera pose, and it runs in one browser with no network.
- *Accessibility:* keep, 3/4. Learning each person's own normal instead of textbook form is what adaptive athletes need, since fixed form rules would flag a prosthesis or an atypical gait on every rep; the chime plus one big status light already reaches both deaf and blind users.

### 24. Partitura (One-agent original; keep 6, change 1, drop 0)

Stealing automatic music transcription (software that listens to a melody and writes the sheet music) and karaoke score-following from music, Partitura lets a kinetoterapeut perform a custom exercise once in front of the camera, transcribes it into a readable movement score (one line per joint that moved, bars for phases, tempo, fermatas for holds) that the therapist can edit, and the patient then follows it at home as a scrolling karaoke lane scored against the therapist's own performance.

- **User and pain:** The kinetoterapeut who adapts exercises to each patient in the clinic, and the patient who has to repeat exactly that version at home. The exact exercise the therapist shaped for this patient in the clinic (this angle, this slow lowering, a 5-second hold) is lost on the way home: home programmes are generic library videos (Kaia and Hinge users call them generic or preset), holds are not supported (a Medbridge user quit over it), adding a custom exercise means filming and editing a video, and Centrokinetic's online service allows at most 4 programme revisions per 30 days.
- **Demo moment:** A jury member invents any odd movement on the spot (an arm sweep with a knee lift and a pause) and performs it for 8 seconds. About 3 seconds later the projector shows it as a score: two lines (shoulder and knee) over 4 bars, a tempo mark and a fermata where they paused. The team drags the fermata longer to show it is editable. A second jury member then performs it from the scrolling lane on a phone and gets a per-bar score, with 'early' and 'late' marks like a rhythm game, measured against the first jury member's own movement.
- **Members:** L6-4. 
- **Needs beyond the stack:** none (MediaPipe Pose in the browser; a phone or laptop camera). A real kinetoterapeut for one hour makes the validation credible but is not needed to build.
- **Closest:** [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse): Rehabverse reads a PT's written exercise sheet and counts reps; Partitura needs no sheet: the therapist performs the exercise and the app writes the notation, so any custom exercise exists in seconds.
- **Closest:** [Physitrack (PhysiApp)](https://www.physitrack.com/pricing): Physitrack prescribes from a video library with no feedback; Partitura's exercise is the therapist's own movement and the patient is scored against it.
- **Closest:** [Medbridge (Medbridge GO)](https://www.medbridge.com/pricing): Medbridge's patient app is a video player whose users miss support for holds; in Partitura a hold is a fermata in the score that the player waits for and checks.
- *Clinician:* keep, 4/3. The custom version of an exercise I shape in the clinic is lost at home, and today patients just film me on WhatsApp; an editable score with holds the player waits for, scored against my own movement, beats that clip if the patient side stays a simple follow-along lane.
- *CV engineer:* keep, 4/4. DTW scoring against a recorded template and phase cuts at velocity minima are well within reach, and using the same camera for template and follower cancels much of the 2D angle bias; keep the jury's invented movement roughly in the camera plane, because out-of-plane joints give unstable single-camera angles and noisy bar cuts.
- *Teen athlete / PE:* keep, 4/3. Teens already know rhythm-game lanes, so following the therapist's exact movement as a scrolling lane with early and late marks is instantly readable, and a juror inventing a move live makes the demo impossible to fake.
- *UTCN professor:* keep, 4/3. Segmentation at velocity minima, hold detection and dynamic time warping against the therapist's own take are real algorithms with a measurable agreement test; rehearse prepared movements since a juror's invented one is the risky part.
- *Investor:* keep, 4/3. Gives a Romanian clinic its own home programme to sell, the product Centrokinetic resells from a foreign app at 200 lei a month, and a custom exercise exists in seconds, which a video library cannot match.
- *Cross-domain:* keep, 4/3. Automatic music transcription plus score-following (segmentation into bars and fermatas, then dynamic time warping) changes who authors the exercise, the therapist by performing it; the base is the worn rehab loop, and a readable score from noisy landmarks is the core risk.
- *Accessibility:* change, 4/3. Transcribing the therapist's own movement into a score is new, but patients lying down or turned away cannot watch a scrolling lane; play the score as sound as well, which also lets blind and low-vision patients follow it.

### 25. Scoliometru la ora de sport: spine screening for the PE class (One-agent original; keep 0, change 5, drop 2)

A web app turns the PE teacher's phone into a scoliometer: laid on a child's back during the forward-bend test it measures the angle of trunk rotation, a back photo adds shoulder and pelvis tilt from pose landmarks, and the app sorts a whole class into green, amber and red, writes the Romanian letter for parents of the red ones and gives the kinetoterapeut a semester-by-semester trend.

- **User and pain:** The profesor de educație fizică who runs the sports class, the parents who get a clear next step, and the kinetoterapeut who receives early referrals with numbers attached. Teenagers arrive at my clinic at 15 with a curve that someone could have seen at 11; by then exercise can only slow it, and the family asks why nobody told them.
- **Demo moment:** On stage the phone slides down a volunteer's back during a forward bend and a live needle settles at a small, normal angle (green); the same pass over a demo board built with a known 8-degree hump (labelled as a simulation) turns red, and within 30 seconds the app shows a class overview and a printable letter for the parents with a QR code to the referral page.
- **Members:** L1-3. 
- **Needs beyond the stack:** Browser orientation sensor API (HTTPS required, iOS permission tap); MediaPipe Pose Landmarker in the browser for the photo mode; a cardboard or foam board for the simulated hump in the demo. Data about minors needs consent and should stay on the teacher's device. No paid API.
- **Closest:** [Scoliometer: Scoliosis Test (Kevin Lau), Scoliometer by Spiral Spine, ScoliCheck and other phone scoliometer apps](https://itunes.apple.com/search?entity=software&term=scoliometer&limit=5): Single-user measuring apps with 0 to 14 ratings each in the App Store search; none offers a class workflow, a Romanian parent letter, a referral path to a kinetoterapeut or a trend over semesters, and they must be installed while this runs in the browser.
- **Closest:** [Centrokinetic Moti Physio 3D spine posture analysis](https://centrokinetic.ro/en-services/evaluations/moti-physio): A radiation-free 3D scan inside one clinic chain, one paid evaluation at a time; this screens a whole class in a PE lesson and sends only the children who need the scan.
- **Closest:** [MedLife manual postural evaluation](https://www.medlife.ro/kinetoterapeut-lixandru-florin): A paid in-clinic evaluation the family must think of booking; this brings the first check to every child at school for free.
- *Clinician:* change, 3/5. Curves found at 15 that were visible at 11 are a real clinic story, but a PE teacher running a bare-back forward-bend test on teens in class raises consent and dignity problems, so give the screen to the school doctor's office and keep the teacher out of the touch step.
- *CV engineer:* change, 2/5. The phone inclinometer is accurate to about a degree, enough for a 5 to 7 degree referral line, but phone scoliometer apps already do this; drop the pose-based pelvis tilt because MediaPipe hip landmarks sit inside the pelvis rather than on the iliac crests, and centre the technical case on validation against an angled board.
- *Teen athlete / PE:* change, 3/5. Have the forward-bend test done over a thin T-shirt by the school doctor or a same-gender adult, never bare-backed in front of the class, because that moment is what a 12-year-old remembers and what parents refuse consent for.
- *UTCN professor:* drop, 3/5. The technical core is one orientation sensor reading that existing scoliometer apps already do, the rest is a class roster and a letter, and the link to sport is weak for this theme.
- *Investor:* change, 4/5. Schools and PE teachers will not pay; charge the kineto clinics that receive the referred children per referral, where a postural evaluation already sells for 400 lei (MedLife).
- *Cross-domain:* drop, 3/5. The whole measurement is a phone inclinometer, which the cluster's own listed scoliometer apps already do, and the rest is a roster and a parent letter; thin for a 50 percent technical score, with consent work for screening minors' backs.
- *Accessibility:* change, 3/5. Reaches every child for free, but the core is a phone inclinometer, thin for a 50 percent technical score, and the standing bend excludes wheelchair users, who often have neuromuscular scoliosis; add a seated bend mode so the referral path covers them too.

### 26. Barem (One-agent original; keep 1, change 2, drop 4)

A phone on a tripod turns the school PE control tests into a self-running station: the teacher taps the next name on the class roster, the camera counts the strength-test reps or measures a jump against a taped floor scale, and the result lands in the class table next to the student's initial test and progress, while only skeleton points are kept, never video.

- **User and pain:** A Romanian high-school PE teacher testing a class of about 30, and the 16-year-old student being tested in front of classmates. One teacher, one lesson, about 30 students: the teacher runs each control test with a stopwatch, a tape and a paper sheet while 29 students stand and wait, then has to work out each student's progress against an initial test written down months earlier, because progress is part of the grade.
- **Demo moment:** Three team members step up in turn. The teacher taps a name, the student does push-ups or a standing jump, and about a second later the count or the distance in cm appears in that student's row, next to the initial test and the computed progress. The teacher opens one row and plays the skeleton replay of the jump beside a reference, the evidence for the technique part of the grade, and the jury sees that no video file exists anywhere. Then a juror steps in and gets their own number on the spot.
- **Members:** L3-1. 
- **Needs beyond the stack:** MediaPipe Pose Landmarker through the npm package @mediapipe/tasks-vision (Apache-2.0, officially packaged for the browser per file 02); HTTPS so a phone may open its camera (Vercel deploy or a tunnel); a small database (for example a Supabase free project or SQLite); a tripod or a stack of books; masking tape for the floor scale. No paid API, no native app.
- **Closest:** [HomeCourt (NEX Team)](https://www.homecourt.ai/pricing): One player tracks their own basketball shots on a consumer subscription. Barem's unit is a class of 30 tested in turn by one teacher, its output is the teacher's grading decision with progress since the initial test, and the student sees only their own result.
- **Closest:** [FormCoach (Devpost)](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video): A browser MediaPipe form coach for one person, the most worn hackathon pattern per file 02. Barem is a throughput station for a whole class tied to the Romanian PE test system and the teacher's grade scale, and it is built around the social problem of public testing.
- **Closest:** [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse): Counts one patient's reps from a therapist's exercise sheet. Barem measures many students one after another for a grade, not a therapy programme.
- *Clinician:* drop, 2/4. No patient or therapist in it, and camera push-up counting is the most worn hackathon type; the class table is grading admin, not health.
- *CV engineer:* drop, 2/5. Rep counting and jump distance from one camera are the most repeated Devpost type and the class station adds workflow rather than new sensing; the side-view heel read against a taped scale also carries parallax error unless the floor is calibrated with a homography.
- *Teen athlete / PE:* keep, 3/5. It is the PE teacher's real lesson (30 students, one stopwatch, progress counted in the grade), each student sees only their own result instead of having it read out, and keeping no video means no clip of a failed push-up ends up in the class group chat.
- *UTCN professor:* drop, 2/5. Camera rep counting is the most worn project type and the class station adds roster and grading screens, not a technical idea a teacher has not seen many times.
- *Investor:* change, 2/5. Ordinary schools buy no software and teachers will not pay; name a payer that tests often, such as sports high schools or a county school inspectorate, before building.
- *Cross-domain:* drop, 2/4. Camera rep counting and jump distance is the most worn type in file 02 (48 of 213 projects); the class queue and grade sheet are a local workflow, not a borrowed mechanism.
- *Accessibility:* change, 2/4. Camera rep counting for a PE class is the most worn type, but students with a disability are often exempted rather than tested; add adapted test versions graded on each student's own progress, which the progress model already supports, and it gains a user nobody serves.

### 27. Puseu (One-agent original; keep 5, change 2, drop 0)

Once a month each youth player stands and then sits in front of the coach's phone, the app measures standing height, sitting height and leg length against a marker on the wall, estimates how far each teen is from their growth spurt, and re-sorts the squad by biological age instead of birth year, so the coach stops cutting late developers and cuts jumping volume for players in the middle of their spurt.

- **User and pain:** A youth coach of a 13 to 16 age group, and the late-developing teen who is smaller and slower than teammates born the same year. Youth teams are grouped by birth year, so a 14-year-old who has not hit the growth spurt yet plays against teammates who look two years older, gets benched or cut as "too weak", and quits, while a teammate in the middle of the spurt gets knee pain below the kneecap and is told to toughen up.
- **Demo moment:** The squad table, a sample squad labelled as sample plus the team members measured live, is sorted by birth year with one player marked as a cut candidate. One click re-sorts it by estimated biological age: the cut candidate turns out to be among the least mature in the group, and a second player lights up as being in the spurt right now with a reduce-jumps-this-month note. Then a juror stands against the wall marker and gets their standing height read by the camera and checked against a tape measure in front of everyone.
- **Members:** L3-3. 
- **Needs beyond the stack:** MediaPipe Pose Landmarker with segmentation masks (npm @mediapipe/tasks-vision, browser); HTTPS for phone camera access; a small database; an A4 sheet, a box of known height and a tape measure. The maturity-offset equation comes from published research and must be read from the paper itself during the build. No paid API, no native app.
- **Closest:** [Zone7](https://www.zone7.ai): Forecasts injury risk for elite clubs from data they already collect, by sales call. Puseu serves an amateur youth coach and works on maturation, which no product in file 02 measures, with one phone.
- **Closest:** [Teamworks AMS (Smartabase)](https://www.teamworks.com): An athlete management system for pro and college teams. Puseu does one job for a youth squad: show biological age next to birth year so selection and load change.
- **Closest:** [aiScout (ai.io)](https://ai.io): Scores a player's filmed drills to put them in front of clubs, and its users doubt anyone gets picked. Puseu works on the other side of selection, protecting the late developer inside their own club.
- *Clinician:* keep, 5/3. Teens in the growth spurt with pain below the kneecap and late developers benched by birth year are a seasonal pattern in sports kineto, and nothing in file 02 measures maturation; camera height is the risky part, but the plan's tape fallback keeps the core.
- *CV engineer:* change, 5/3. Monthly growth in the spurt is under 1 cm, about the same as camera height error from a segmentation mask (hair, posture, mask edge), so growth speed cannot come from the camera; take heights from a wall tape typed in and keep the camera only for the sitting height to leg length ratio, validated against tape.
- *Teen athlete / PE:* keep, 5/4. Being cut as too weak when you simply have not grown yet is exactly why 14-year-olds quit, a coach can measure the squad once a month with one phone, and the private weight page already keeps the most embarrassing number away from the coach; never show the maturity column to teammates.
- *UTCN professor:* change, 5/4. Fresh idea, but the only live measurement is one height that a tape does better, so the team must show camera height error under about 1 cm on 20 people or the engineering is a published formula in a table.
- *Investor:* keep, 5/4. Academies lose future player value when they cut a late developer, so the decision has money behind it, and no product in file 02 measures maturation; the re-sorted squad is the product, the camera is optional.
- *Cross-domain:* keep, 5/3. Transfers paediatric growth medicine (maturity-offset equations from body proportions) into youth selection, a decision no product in file 02 touches; the camera reading height to about 1 cm is the risk, and the typed-tape fallback keeps the decision but thins the technical demo.
- *Accessibility:* keep, 5/3. Protecting late developers is a fairness idea nothing in file 02 touches and the re-sort is a clear jury moment; the camera height read is the risky core, and the published maturity equation does not hold for children with growth-related conditions, a limit worth stating on screen.

### 28. Fișa vorbită: say the evaluation, get the sheet and the coach note (One-agent original; keep 0, change 2, drop 5)

During an evaluation the kinetoterapeut speaks normal clinical Romanian ('genunchi drept, flexie 95, durere 6 din 10, Lachman negativ'), a camera snapshot measures the joint angle, and the app fills the structured evaluation sheet, the session log and the progress chart, then writes a plain-Romanian note for the athlete's coach or parent saying what is allowed this week and what is not yet.

- **User and pain:** A kinetoterapeut in a private clinic or a CNAS-contracted practice, often also the physio of a local sports club; the readers of the note are coaches and parents. After a full day of patients I spend the evening writing evaluation sheets, session records and progress notes, by hand or in a program that was not built for movement, and CNAS-referred patients add their own documentation on top.
- **Demo moment:** A team member plays the therapist and speaks a 30-second evaluation in Romanian; on the projector the sheet fills field by field as they talk, each field showing the phrase it came from; they take one photo of a bent knee and the flexion angle drops into the right field; one click prints the sheet and a coach note in plain Romanian ('poate alerga ușor, fără sărituri 2 săptămâni').
- **Members:** L1-5. 
- **Needs beyond the stack:** An LLM API key (paid) for extraction and the coach note; Romanian speech recognition (Chrome-only Web Speech API, or a paid transcription API); MediaPipe Pose Landmarker in the browser. Patient data is health data, so the demo uses labelled sample patients only. The sports link is the club physio and the coach note, which is weaker than the other ideas for a 'Next-Gen Sports Tech' theme.
- **Closest:** [Zarina CRM (kinetoterapie profile)](https://www.zarinacrm.ro/crm-cabinet-medical/kinetoterapie/): Romanian on-premise CRM with typed forms and, per its own page, no native mobile app; Fișa vorbită is filled by voice and camera and produces a note for people outside the clinic.
- **Closest:** [Jane App (AI Scribe add-on)](https://jane.app/pricing): Canadian clinic software priced in CAD; file 02 shows nothing about Romanian or about notes for coaches. Fișa vorbită is built around the Romanian evaluation sheet and the sports return decision.
- **Closest:** [Physitrack (AI-powered EMR)](https://www.physitrack.com/pricing): An international EMR priced in USD; no camera goniometer or coach note is described in file 02.
- *Clinician:* change, 3/4. Evening paperwork is my biggest unpaid cost and I would pay for this, but a clinic scribe is what Jane App and Physitrack already sell and the sports link is thin, so make the club physio's return-to-play note for the coach the product and the voice sheet its input.
- *CV engineer:* drop, 2/4. The motion part is a single-photo joint angle and the core is Romanian speech recognition plus LLM extraction, an AI scribe that Jane App already sells per file 02, with the weakest sports link in the set.
- *Teen athlete / PE:* drop, 2/3. The teen and the coach only see a note at the end of a clinic paperwork tool, the cluster itself calls its sports link weak, and the core depends on a paid LLM key.
- *UTCN professor:* drop, 2/4. Speech to text plus an LLM filling a schema is a wrapper with little engineering the team owns, it needs a paid key, and its own plan admits the sports link is weak.
- *Investor:* change, 3/4. The best recurring software case here (every therapist, every day, and Zarina has no mobile app), but theme fit gates the Gala: make the sports injury evaluation and the coach note the whole demo.
- *Cross-domain:* drop, 2/4. The ambient clinical scribe has already been transferred into clinic software (Jane App AI Scribe in file 02), the core is a paid LLM doing extraction, and the sports link is only a note to a coach.
- *Accessibility:* drop, 2/4. AI scribes already exist (Jane App) and the sports link is weak; the plain-language note for coaches and parents is the only part families would feel, which is not enough to carry the theme.

### 29. Dovada: tamper-evident remote skill tests (One-agent original; keep 3, change 3, drop 1)

A web app that makes a self-filmed skill test (juggling count, agility drill, timed exercise) trustworthy for a coach far away: the server issues a fresh session with random prompts at random times (raise your left hand, raise your right hand) announced by audio chirps the filming phone plays, the player must answer each prompt on camera, and the verifier checks the chirps with a matched filter and the answers with pose estimation, so an old, replayed or sped-up video fails; the file hash is signed with a key kept in the phone's browser.

- **User and pain:** Young players outside the big cities who want a club academy or a sports high school to look at them without travelling to a trial, and the coaches who receive their videos. A coach cannot tell whether a phone clip is live, the player's own, or sped up, so self-filmed tests are ignored and the player must travel, or is never seen.
- **Demo moment:** The team plays three clips of the same juggling drill: the genuine one passes, one sped up by 5 percent fails because the chirp spacing and pitch no longer match the issued session, and an old file re-submitted fails because its session expired. Then a juror tries to cheat live by playing an old clip on a laptop screen in front of the phone: the phone calls out new prompts, the person in the replayed clip does not raise the right hands at the right moments, and the verdict comes back rejected within seconds, with a timeline of prompts issued against answers seen.
- **Members:** L4-5. 
- **Needs beyond the stack:** Phones with working speakers and microphones, a ball for the demo drill, HTTPS (camera, microphone and WebCrypto need a secure context), MediaRecorder support, which differs between iOS Safari and Android Chrome (to be checked in the spike). No paid API.
- **Closest:** [aiScout (ai.io)](https://ai.io): aiScout scores phone-filmed drills with AI to put players in front of clubs; Dovada does not score talent, it proves the clip is live, unedited and at real speed, which any scoring needs first.
- **Closest:** [SciSports (Elevate)](https://www.scisports.com/pricing): Elevate sells players a video profile for recruiters; Dovada adds verification evidence to each test clip rather than hosting a profile.
- **Closest:** [Onform](https://www.getonform.com/pricing): Onform is a video analysis tool for athletes and coaches with no claim about whether a clip is genuine; Dovada's product is the proof.
- *Clinician:* drop, 5/3. Original, but no patient or clinician is in it; it serves remote scouting, a field file 01 says a UTCN-promoted football hackathon already worked on.
- *CV engineer:* keep, 5/3. Matched-filter chirp detection and wrist-above-shoulder checks are simple and robust, and fresh random prompts are a sound liveness design; the core risk is the phone's own audio path (echo cancellation must be off, and iOS can route playback to the quiet earpiece while the mic is open), which the hour-3 spike and the screen-flash fallback correctly target.
- *Teen athlete / PE:* change, 5/3. Tie the verified clip to a test that leads somewhere, such as a sports high school aptitude test or a club trial pre-screen, because a teen outside a big city is ignored for not being seen at all, not for being doubted.
- *UTCN professor:* keep, 5/3. Fresh random prompts, matched-filter chirps and signed hashes with a written threat model and a measured detection versus false-rejection curve combine cyber and signal processing as the Junior brief invites, and every part survives hard questions.
- *Investor:* change, 5/3. Romanian academies do not take remote clips today, so nobody switches; sell verification per clip to platforms that already take phone-filmed player clips (aiScout scores drills, SciSports hosts video profiles) as the paying customer.
- *Cross-domain:* keep, 5/3. A clean transfer from security (fresh nonce, challenge-response liveness, matched-filter detection, signed hash) into remote skill tests; nothing in file 02 proves a clip is live and at real speed, and the core risk (chirps surviving phone audio processing) has a fallback in the spike.
- *Accessibility:* change, 5/3. Remote verified tests help players who cannot travel to trials, disabled players among them, but spoken prompts and chirps exclude deaf players; show each prompt on screen too, the planned flash fallback, and the proof still holds.

### 30. Licurici (One-agent original; keep 6, change 1, drop 0)

Stealing the coupled-oscillator mathematics biologists use to measure how fireflies come to flash together (the Kuramoto order parameter and phase locking), Licurici films a group routine with one laptop or phone camera, turns every athlete's movement into a phase, and shows how in sync the group is and exactly who is early or late on which count, and the same math measures left and right limb coordination in a single rehab patient.

- **User and pain:** Coaches of events judged on synchronisation (aerobic gymnastics groups and trios, cheer, formation dance, synchronised diving or swimming on dry land, rowing crews on ergometers), PE teachers preparing a class routine for a school contest; secondarily kinetoterapeuti working on bilateral coordination (stroke, children with coordination disorders). Synchronisation errors cost points, but at full speed they are too fast to see from the floor, and the coach replays phone videos frame by frame to guess who was off.
- **Demo moment:** Three or four jury members stand in front of the laptop and do 8 counts of jumping jacks to a beat. Each appears on the projector as a firefly that flashes at the top of every jack; the group's sync score rises and falls live, and the replay says 'juror 3: 140 ms late on counts 5 to 8'. Then the team, after rehearsing overnight, does the same routine and scores visibly higher. Finally one team member does arm circles alone and the same screen shows left-arm versus right-arm lag, the rehab use.
- **Members:** L6-5. 
- **Needs beyond the stack:** Enough floor space for 3 to 4 people in camera view and a speaker for the beat; multi-person pose in the browser may run slower than single-person (to be measured in hour 0 to 4). No paid API.
- **Closest:** [Nacsport](https://www.nacsport.com/): Nacsport tags events in match video by hand or with AI insights; Licurici computes a synchrony measure between athletes automatically from one camera.
- **Closest:** [Onform](https://www.getonform.com/pricing): Onform lets a coach compare two videos side by side by eye; Licurici gives the lag in milliseconds per athlete per count.
- **Closest:** [Hudl (Hudl / Assist / Focus)](https://www.hudl.com/pricing): Hudl records and shares team video sold by sales call; Licurici measures one thing Hudl does not, how together the group moves, on a laptop.
- *Clinician:* keep, 5/3. Group sync is outside my field, but the single-patient left versus right lag is a bilateral coordination measure I only judge by eye in stroke patients and children with coordination disorders, and the phase math is sound.
- *CV engineer:* keep, 5/4. Phase from a smoothed joint signal via the Hilbert transform gives sub-frame lag even at 15 fps for 1 to 2 Hz jumping jacks, so 140 ms lags are measurable; the risk is multi-person pose and identity in the browser, where MoveNet MultiPose with its built-in tracker is a safer fallback than MediaPipe with 4 people.
- *Teen athlete / PE:* keep, 5/3. A PE class rehearsing a routine for a school contest, or an aerobic or cheer group, always argues about who was off the beat, a live sync score turns that into a game teens want to replay, and jurors can step into the demo.
- *UTCN professor:* keep, 5/3. Borrowing the Kuramoto order parameter for group synchrony is the kind of real mathematical idea that surprises a teacher, and the per-athlete lag in ms can be checked against 240 fps frame counts; compute lag from peak times first and keep the Hilbert phase as the headline.
- *Investor:* change, 5/3. The rehab half has no buyer: sell only to dance, cheer and aerobic gymnastics clubs whose scores depend on sync, as a per-club subscription.
- *Cross-domain:* keep, 5/3. Kuramoto phase locking from biology measures a quantity nothing in file 02 measures, group synchrony per athlete per count, and the jury-joins demo is unscripted; multi-person pose speed and identity tracking in the browser are the real risks.
- *Accessibility:* keep, 5/3. Group sync is new in file 02 and the firefly view is a strong jury moment; deaf and hard-of-hearing performers keep time by sight, so a visual beat in practice mode would give it a second user group cheaply.

## Every round 1 idea, in full

Closest-existing links are marked *in file 02* when the URL appears verbatim in 02-competitive-analysis.md, otherwise *agent-added* (not checked by us).

### Lens 1: Romanian kinetoterapeut / clinician

#### L1-1 Echilibru: the phone in your waistband is a balance lab (cluster 12)

A phone tucked into a belt at the lower back reads its own motion sensors in the browser and turns a standard balance test (both legs, one leg, tandem, eyes open and closed) into a sway score, compared with the other leg and with the athlete's own pre-season baseline, streamed live to the therapist's laptop.

- **User:** A kinetoterapeut in a small Romanian clinic or working with an amateur or school club (handball, basketball, football, volleyball), plus the coach who receives a clear yes or not yet.
- **Deepest pain:** After an ankle sprain, ACL surgery or a knock to the head in a match, I have to say when balance is back, and in a small clinic I judge it by eye with a stopwatch because I have no force plate or posturograph. So 'stable enough' is my opinion against the coach's and the parents', the athlete goes back with a hidden deficit, and I see the same ankle again two months later. The clinics that do measure it charge separately for each evaluation, so most patients never get a number at all.
- **Demo wow:** A jury member (or a teammate, as fallback) tucks a phone into their waistband and stands on one leg with eyes closed; the projector draws their sway path live, it visibly balloons when they close their eyes, then the other leg is tested and the app prints a left vs right symmetry score and a one-page report for a coach, all from a phone the jury member could have brought themselves.
- **Needs beyond the stack:** Browser motion sensor APIs (DeviceMotion and DeviceOrientation; HTTPS required, iOS Safari asks for permission on a tap); a realtime channel from phone to laptop (Supabase Realtime free tier or WebRTC); a belt or elastic band to hold the phone. No paid API, no extra hardware.
- **40-hour plan:**
  - hours 0-3: member C builds a bare phone page that reads DeviceMotion and DeviceOrientation over HTTPS and logs the real sample rate on every team phone (iOS needs a permission tap); member A sets up the phone to laptop live channel (Supabase Realtime or WebRTC with PeerJS); member B sketches the therapist dashboard; member D phones 3 Cluj clinics (HC Kinetic, Physiomedica, Kinetomed) to ask how they test balance today, what it costs and what they would want on the report
  - hours 3-12: C writes the signal code (gravity removal, filtering, RMS sway in the front-back and side-to-side axes, 95 percent ellipse area, jerk) and a protocol runner with Romanian voice prompts (6 stances of 20 s); A pipes the stream into a live trace chart on the laptop; B builds athlete profiles and baseline storage
  - hours 12-20: comparisons and rules: left vs right symmetry, eyes closed vs open ratio, today vs baseline; red, amber and green thresholds that the therapist can edit; PDF report for the therapist and a plain-language line for the coach
  - hours 20-28: measured validation: 5 people x 3 repeats for test-retest spread, plus deliberately harder trials (standing on a folded jacket as foam, eyes closed) to show the score moves the right way; D turns the numbers into one slide and drafts the market slide from the clinic calls
  - hours 28-34: polish, record-on-phone-then-upload fallback for bad Wi-Fi, recorded backup video of the full demo
  - hours 34-40: push to GitHub, upload slides as Junior_TeamName, two full rehearsals of the 5-minute demo and the 5-minute pitch; with a 5th member, E owns testing on iPhone and Android from hour 3 onward
- **Closest existing:**
  - [Kinvent (force plates, IMU and other connected sensors)](https://www.kinvent.com) *(in file 02)*: Kinvent sells several proprietary sensors with no public hardware price; Echilibru uses the phone the patient already owns and needs nothing bought.
  - [VALD (ForceDecks and other testing hardware)](https://valdperformance.com) *(in file 02)*: Force plates sold by sales call to pro teams and hospitals; Echilibru targets the small clinic and the amateur club that will never buy a force plate.
  - [HC Kinetic posturotest GPS 600 evaluation (Cluj)](https://www.hckinetic.ro/lista-preturi/) *(in file 02)*: An in-clinic device used once per paid evaluation; Echilibru repeats the test every session and keeps a baseline, so the trend is visible, not one snapshot.
  - [KINOMED Huber 360 and Walker View analysis (Bucuresti)](https://kinomed.ro/tarife/) *(in file 02)*: Expensive installed machines in one Bucharest clinic; Echilibru travels to the pitch side and the school gym.
  - [Praxis (Devpost winner, rehab tracing exercise with stability metrics)](https://devpost.com/software/praxis-41b68v) *(in file 02)*: Praxis scores stability inside a tracing exercise; Echilibru runs a standard clinical balance protocol with a leg-to-leg and pre-season comparison that a therapist can defend to a coach.
  - [StillPoint (Devpost, vestibular rehab)](https://devpost.com/software/stillpoint-8kioqf) *(in file 02)*: StillPoint is a VR rehab exercise; Echilibru is a measurement with no headset, built for return-to-sport decisions.
- **Claims:**
  - [sourced] HC Kinetic in Cluj lists an 'Evaluare GPS' posture evaluation at 100 RON (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] KINOMED lists a 15-minute computerised gait and running analysis (Walker View) at 500 RON (https://kinomed.ro/tarife/)
  - [sourced] VALD shows no public price for its testing hardware (sales call only) (https://valdperformance.com)
  - [assumption] A full 6-stance balance test with the phone takes about 2 to 3 minutes per athlete (6 x 20 s plus changes)
  - [assumption] Browser motion sensors on mid-range phones deliver roughly 50 to 60 samples per second, enough for sway; to be measured in hours 0-3
  - [assumption] A pre-season baseline for a squad of 20 players takes about one hour with one phone
  - [assumption] The build fits in about 34 working hours for 4 people, leaving 6 hours for rehearsal and upload

#### L1-2 Tempo: the home tendon coach with no camera (cluster 22)

For athletes with jumper's knee or Achilles pain, a phone strapped to the shin in a sock or sports armband times every rep of the prescribed slow exercise (seconds down, seconds held, seconds up) with a spoken Romanian count, and the next morning's pain score automatically keeps, raises or lowers tomorrow's load according to rules the therapist set.

- **User:** Young athletes with tendon pain (volleyball, basketball and handball jumpers, runners) doing their programme at home, and the kinetoterapeut who prescribed it and wants to know what was really done.
- **Deepest pain:** Tendon rehab works only if the dose is right: slow lowering, real holds, enough reps, and pain kept in a tolerable range. At home my athletes rush the lowering, skip the holds, do double on good days and stop completely after one painful morning, and I find out a week later at the next session, when the tendon is either flared or unchanged. The home apps I could use are video players: they cannot tell a 3-second lowering from a 1-second drop, they do not support holds well, and they give no advice when pain goes up.
- **Demo wow:** A team member does slow single-leg squats on a decline (a book under the heel) with a phone in a sock on the shin; the projector shows each rep as a bar of lowering time against the 3-second target, the phone counts aloud in Romanian, and one deliberately rushed rep turns red at about 1 second. Then the presenter enters 'morning pain 6 out of 10' and tomorrow's plan visibly drops a level, with a note sent to the therapist, all without any camera.
- **Needs beyond the stack:** Browser motion sensor APIs (HTTPS required, iOS permission tap); Web Speech API or prerecorded audio for the Romanian count; a sock, elastic band or sports armband to hold the phone. No paid API, no camera, no extra hardware.
- **40-hour plan:**
  - hours 0-4: member C reads DeviceMotion and DeviceOrientation on the team's phones at the shin and records 30 labelled reps (slow, rushed, held) as a test set; member A sets up the Next.js app, data model (programme, sets, reps, pain entries) and storage; member B designs the athlete screen for use with the phone out of sight (big text, voice first); member D asks 2 to 3 Cluj kinetoterapeuți which tendon protocols and pain rules they actually use
  - hours 4-14: C writes rep segmentation from the shin tilt angle (lowering, hold, rising phases, tilt range as a range-of-motion proxy) and checks it against the labelled set; A adds the Romanian voice counter with the Web Speech API or prerecorded audio; B builds the live rep bars and the session summary
  - hours 14-22: the rule engine: the therapist sets the programme (holds, tempo, sets, reps) and pain rules (for example: pain during exercise up to a set limit is allowed, pain the next morning above the limit means step down); morning pain check-in; automatic keep, step up or step down; therapist dashboard with prescribed vs done time under load per day
  - hours 22-30: measured validation: compare phone phase times with a stopwatch on video for 40 reps and report the mean error; test with the phone in a sock, an armband and a pocket
  - hours 30-36: polish, offline mode (the session runs with no network and syncs later), recorded backup demo video; D builds the pitch around one athlete's two-week story with sample data labelled as sample
  - hours 36-40: GitHub push, slides uploaded as Junior_TeamName, two full rehearsals
- **Closest existing:**
  - [Medbridge (Medbridge GO)](https://www.medbridge.com/pricing) *(in file 02)*: A video player with no form feedback; a reviewer quits because there is no support for holds. Tempo measures each lowering and each hold and counts them aloud.
  - [Hinge Health](https://www.hingehealth.com) *(in file 02)*: Camera-based, reached only through an employer or health plan, and users complain the routines run at 'warp speed'; Tempo paces the athlete to the prescribed tempo and needs no camera or insurer.
  - [Physitrack (PhysiApp)](https://www.physitrack.com/pricing) *(in file 02)*: Prescription plus video library; a patient complains there is no advice when pain scores are high. Tempo turns the next-morning pain into a rule-based change in load that the therapist set in advance.
  - [Sword Health](https://apps.apple.com/us/app/sword-health/id1468523447) *(in file 02)*: Users say its motion tracking needs 'impossibly perfect' conditions; Tempo works in a dark room with the phone in a sock because it does not look at the athlete at all.
  - [re.flex (Kineto Tech Rehab)](https://www.forbes.ro/?p=302722) *(in file 02)*: Romanian company using dedicated wearable sensors, sold in Germany as a DiGA for knee, hip and back pain; Tempo uses the athlete's own phone and targets sports tendon load, which re.flex does not name.
  - [Lightweight (Devpost, muscle-sensing cheat-rep caller)](https://devpost.com/software/lightweight) *(in file 02)*: Needs a muscle sensor and targets gym cheating; Tempo needs no hardware and ties each rep to a clinician's prescription and pain rule.
- **Claims:**
  - [sourced] Physitrack charges 23.99 USD per practitioner per month for its home exercise programme tool (https://www.physitrack.com/pricing)
  - [sourced] Centrokinetic's online kinetoterapie costs 400 lei for the first 30 days and 200 lei per month after, with at most 4 programme revisions per 30 days (https://centrokinetic.ro/html/docs/termeni-si-conditii-physitrack.pdf)
  - [sourced] An individual kinetoterapie session costs 150 RON at Recumed (https://recuperare-medicala.ro/preturi-recuperare-medicala/)
  - [sourced] An individual 45-minute kinetoterapie session costs 400 RON at KINOMED (https://kinomed.ro/tarife/)
  - [assumption] Tendon programmes run for weeks to months with daily home sessions, so most of the dose happens out of the therapist's sight
  - [assumption] Phone phase timing can be within about 0.3 s of a stopwatch on video; to be measured in hours 22-30
  - [assumption] The rule engine and rep segmentation fit in about 18 hours for 2 people

#### L1-3 Scoliometru la ora de sport: spine screening for the PE class (cluster 25)

A web app turns the PE teacher's phone into a scoliometer: laid on a child's back during the forward-bend test it measures the angle of trunk rotation, a back photo adds shoulder and pelvis tilt from pose landmarks, and the app sorts a whole class into green, amber and red, writes the Romanian letter for parents of the red ones and gives the kinetoterapeut a semester-by-semester trend.

- **User:** The profesor de educație fizică who runs the sports class, the parents who get a clear next step, and the kinetoterapeut who receives early referrals with numbers attached.
- **Deepest pain:** Teenagers arrive at my clinic at 15 with a curve that someone could have seen at 11; by then exercise can only slow it, and the family asks why nobody told them. The PE teacher sees every child bend and run every week but has no measuring tool and no referral path, and some kids with a mild curve get excused from sport when movement is exactly what they need. The clinics that measure posture do it one paid evaluation at a time, so nobody screens a whole school year.
- **Demo wow:** On stage the phone slides down a volunteer's back during a forward bend and a live needle settles at a small, normal angle (green); the same pass over a demo board built with a known 8-degree hump (labelled as a simulation) turns red, and within 30 seconds the app shows a class overview and a printable letter for the parents with a QR code to the referral page.
- **Needs beyond the stack:** Browser orientation sensor API (HTTPS required, iOS permission tap); MediaPipe Pose Landmarker in the browser for the photo mode; a cardboard or foam board for the simulated hump in the demo. Data about minors needs consent and should stay on the teacher's device. No paid API.
- **40-hour plan:**
  - hours 0-4: member C builds the inclinometer page (DeviceOrientation) and measures its error against known slopes (books and a protractor, or a board cut to set angles); member A sets up the class roster with codes instead of names, stored on the teacher's device; member B designs the teacher flow (one child in about 30 seconds); member D asks one PE teacher and one kinetoterapeut what referral threshold and parent wording they would accept
  - hours 4-14: Adams test mode: the teacher slides the phone from upper to lower back, the app keeps the peak angle per region, rejects shaky readings and beeps at the peak; photo mode: a standing back photo, pose landmarks for shoulder height and pelvis tilt difference
  - hours 14-22: results: green, amber, red per child with therapist-editable thresholds; class overview; parent letter PDF in Romanian with a QR code; kinetoterapeut view showing each referred child's angle over semesters
  - hours 22-30: measured validation: accuracy against known slopes, and 2 team members measuring the same 5 people 3 times each to report repeatability between testers; privacy work: no names on the server, a parental consent template, data deletable by the teacher
  - hours 30-36: polish, demo board with a known hump angle, recorded backup video; D writes the market slide (schools, clinics that receive referrals)
  - hours 36-40: GitHub push, slides uploaded as Junior_TeamName, two full rehearsals; a 5th member, if present, owns the validation numbers from hour 4
- **Closest existing:**
  - [Scoliometer: Scoliosis Test (Kevin Lau), Scoliometer by Spiral Spine, ScoliCheck and other phone scoliometer apps](https://itunes.apple.com/search?entity=software&term=scoliometer&limit=5) *(agent-added)*: Single-user measuring apps with 0 to 14 ratings each in the App Store search; none offers a class workflow, a Romanian parent letter, a referral path to a kinetoterapeut or a trend over semesters, and they must be installed while this runs in the browser.
  - [Centrokinetic Moti Physio 3D spine posture analysis](https://centrokinetic.ro/en-services/evaluations/moti-physio) *(in file 02)*: A radiation-free 3D scan inside one clinic chain, one paid evaluation at a time; this screens a whole class in a PE lesson and sends only the children who need the scan.
  - [MedLife manual postural evaluation](https://www.medlife.ro/kinetoterapeut-lixandru-florin) *(in file 02)*: A paid in-clinic evaluation the family must think of booking; this brings the first check to every child at school for free.
  - [HC Kinetic posturotest GPS 600 evaluation](https://www.hckinetic.ro/lista-preturi/) *(in file 02)*: Installed clinic device; this is a referral funnel that could send that clinic its patients earlier.
  - [FormCoach (Devpost, MediaPipe form feedback in the browser)](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video) *(in file 02)*: Coaches an exercise for one user; this is a population screening for a school class with a medical referral output.
- **Claims:**
  - [sourced] MedLife lists a postural evaluation ('Evaluare posturala') at 400 lei with one therapist (https://www.medlife.ro/kinetoterapeut-lixandru-florin)
  - [sourced] HC Kinetic lists its posturotest 'Evaluare GPS' at 100 RON (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] The Scoliometer: Scoliosis Test app by Kevin Lau costs 9.99 USD on the US App Store and has 14 ratings (https://itunes.apple.com/search?entity=software&term=scoliometer&limit=5)
  - [assumption] A teacher can screen a class of about 28 children within one 50-minute PE lesson at about 30 to 60 seconds per child
  - [assumption] A referral threshold of about 7 degrees of trunk rotation is the usual clinical convention; to be confirmed with the kinetoterapeut called in hours 0-4
  - [assumption] A phone inclinometer reads within about 1 degree of a known slope; to be measured in hours 0-4

#### L1-4 Aterizare: knee landing screen for a whole youth squad (cluster 8)

A laptop webcam or a phone on a stand watches several players do drop jumps from a bench at once, measures from pose landmarks how far each knee caves inward on landing, ranks the squad so the club kinetoterapeut knows who needs the prevention group, and for injured players runs a single-leg hop test with left vs right symmetry as a return-to-sport check the coach can read.

- **User:** The kinetoterapeut who works with a youth club (girls' handball and basketball, volleyball, football) and the coach who runs the warm-up and decides who plays.
- **Deepest pain:** The knee injuries I treat in teenage athletes, ACL tears above all, mostly happen with no contact, on a landing or a cut, and the pattern that comes before them is visible: the knee collapses inward when they land. I can spot it watching one athlete at a time, but a club has 20 kids and one hour, so nobody screens; the warm-up does not target the ones at risk; and after an injury the coach decides when the girl plays again by the calendar, not by a test, because the clinics that test return to sport are few and expensive.
- **Demo wow:** Three team members jump off a chair side by side; the screen freezes on the landing frame, draws each skeleton, outlines the one knee that caved inward in red with its angle, and a second later shows the squad list sorted by risk with a 'prevention group' and the exercises assigned to it.
- **Needs beyond the stack:** MediaPipe Pose Landmarker in the browser (multi-person mode); a laptop webcam or a phone on a stand; a sturdy chair or bench and floor tape. No paid API. Camera pose is the most repeated hackathon category, so the pitch must lead with the squad screening and the return-to-sport decision, not with the skeleton.
- **40-hour plan:**
  - hours 0-4: member A tests MediaPipe Pose Landmarker in multi-person mode on the team laptops and on a phone camera with drop jumps from about 30 cm, measuring frame rate and whether 2 to 3 people are tracked at once (fallback: one jumper at a time); member B sets up the Next.js app and squad data model; member C writes landing detection (first ground contact from ankle motion, then the deepest point); member D calls a youth club coach and a sports kinetoterapeut for what they would act on
  - hours 4-14: metrics: frontal-plane knee angle (hip, knee, ankle projected on the image), knee width vs ankle width at landing, left vs right; player identity by lane position or a typed number; freeze-frame capture of the worst landing
  - hours 14-22: squad dashboard with risk tiers the therapist can adjust; assign a prevention block from a therapist-chosen exercise list; return-to-sport mode: single-leg hop with two tape marks 1 m apart for scale, distance per leg, symmetry percentage, PDF note for coach and parent
  - hours 22-30: measured validation: knee angle from the app vs the same angle measured by hand on 30 saved frames; hop distance vs a tape measure on 20 hops; D writes the validation and market slides
  - hours 30-36: polish, lighting and camera-height guide on screen, recorded backup video
  - hours 36-40: GitHub push, slides uploaded as Junior_TeamName, two full rehearsals
- **Closest existing:**
  - [Ragnor (Devpost winner, injury prevention for high schools without athletic trainers)](https://devpost.com/software/ragnor-xw2ejl) *(in file 02)*: File 02 gives only its tagline, so read its page before the pitch; Aterizare measures the landing pattern itself with a camera, for a squad at once, and hands the result to a named clinician.
  - [KneeLand (Devpost, post-ACL knee brace)](https://devpost.com/software/kneeland) *(in file 02)*: Needs a sensor brace on one injured athlete; Aterizare needs no hardware and screens the healthy squad before the injury.
  - [Cadence (Devpost winner, pressure insoles for high-school runners)](https://devpost.com/software/cadence-rsoatd) *(in file 02)*: Hardware per runner; Aterizare is one camera for the whole team.
  - [Zone7](https://www.zone7.ai) *(in file 02)*: Forecasts injury risk from data that elite teams already collect, sales call only; an amateur Romanian club has no such data, so Aterizare creates the first measurement.
  - [Plantiga](https://plantiga.com/) *(in file 02)*: Sensor insoles per athlete for teams and practitioners; Aterizare costs nothing per athlete.
  - [Centrokinetic return-to-sport and post-ACL assessments](https://centrokinetic.ro) *(in file 02)*: In-clinic tests with isokinetic machines in a chain; Aterizare brings a basic hop symmetry test to the club's own gym between those visits.
- **Claims:**
  - [sourced] HC Kinetic lists group kinetoterapie at 120 RON and individual at 170 RON per session (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] KINOMED lists a 35-minute kinetic evaluation by a therapist at 300 RON (https://kinomed.ro/tarife/)
  - [sourced] Zone7 names only elite clients and shows no public price (https://www.zone7.ai)
  - [assumption] A squad of 20 doing 3 drop jumps each, 3 players at a time, can be screened in about 15 minutes
  - [assumption] Multi-person pose runs at 15 or more frames per second on a team laptop; to be measured in hours 0-4
  - [assumption] Most ACL tears in youth sport happen without contact

#### L1-5 Fișa vorbită: say the evaluation, get the sheet and the coach note (cluster 28)

During an evaluation the kinetoterapeut speaks normal clinical Romanian ('genunchi drept, flexie 95, durere 6 din 10, Lachman negativ'), a camera snapshot measures the joint angle, and the app fills the structured evaluation sheet, the session log and the progress chart, then writes a plain-Romanian note for the athlete's coach or parent saying what is allowed this week and what is not yet.

- **User:** A kinetoterapeut in a private clinic or a CNAS-contracted practice, often also the physio of a local sports club; the readers of the note are coaches and parents.
- **Deepest pain:** After a full day of patients I spend the evening writing evaluation sheets, session records and progress notes, by hand or in a program that was not built for movement, and CNAS-referred patients add their own documentation on top. The coach and the parents get nothing in writing, so they phone me to ask whether the kid can play on Saturday and I repeat the same explanation five times a week; when I am not reachable, the coach guesses.
- **Demo wow:** A team member plays the therapist and speaks a 30-second evaluation in Romanian; on the projector the sheet fills field by field as they talk, each field showing the phrase it came from; they take one photo of a bent knee and the flexion angle drops into the right field; one click prints the sheet and a coach note in plain Romanian ('poate alerga ușor, fără sărituri 2 săptămâni').
- **Needs beyond the stack:** An LLM API key (paid) for extraction and the coach note; Romanian speech recognition (Chrome-only Web Speech API, or a paid transcription API); MediaPipe Pose Landmarker in the browser. Patient data is health data, so the demo uses labelled sample patients only. The sports link is the club physio and the coach note, which is weaker than the other ideas for a 'Next-Gen Sports Tech' theme.
- **40-hour plan:**
  - hours 0-4: member A tests Romanian speech recognition (Chrome Web Speech API with ro-RO vs a paid transcription API) on 10 recorded clinical phrases and counts word errors; member B builds the evaluation sheet schema from the fields a Romanian kinetoterapie CRM uses (pain scale, goniometry, muscle testing, posture, gait, balance); member C sets up the camera goniometer (pose landmarks, joint angle from one photo); member D interviews 2 kinetoterapeuți about documentation time and what a coach note must and must not say
  - hours 4-14: LLM extraction from the transcript into the structured fields with a fixed JSON schema; every field links to its source phrase and the therapist confirms with one tap; camera angle into the range-of-motion field
  - hours 14-22: session log, progress chart against previous visits, coach and parent note generator with 'allowed' and 'not yet' lists in plain Romanian; PDF export
  - hours 22-30: measured validation: transcription errors, extraction accuracy on 20 scripted evaluations written with the clinicians from hour 0-4, camera angle vs a protractor on 10 photos, and time to fill one sheet by hand vs by voice with a stopwatch
  - hours 30-36: polish, sample patients only (clearly labelled), recorded backup video; D writes the pitch around one evening of paperwork saved
  - hours 36-40: GitHub push, slides uploaded as Junior_TeamName, two full rehearsals
- **Closest existing:**
  - [Zarina CRM (kinetoterapie profile)](https://www.zarinacrm.ro/crm-cabinet-medical/kinetoterapie/) *(in file 02)*: Romanian on-premise CRM with typed forms and, per its own page, no native mobile app; Fișa vorbită is filled by voice and camera and produces a note for people outside the clinic.
  - [Jane App (AI Scribe add-on)](https://jane.app/pricing) *(in file 02)*: Canadian clinic software priced in CAD; file 02 shows nothing about Romanian or about notes for coaches. Fișa vorbită is built around the Romanian evaluation sheet and the sports return decision.
  - [Physitrack (AI-powered EMR)](https://www.physitrack.com/pricing) *(in file 02)*: An international EMR priced in USD; no camera goniometer or coach note is described in file 02.
  - [WebPT](https://www.webpt.com/pricing) *(in file 02)*: US outpatient rehab EMR sold through a sales demo; nothing for a Romanian solo kinetoterapeut.
  - [Anolla (physiotherapy booking software)](https://anolla.com/ro/software-fizioterapie) *(in file 02)*: Booking and reminders only, with no evaluation sheet.
- **Claims:**
  - [sourced] Zarina CRM's licence starts at 2,490 EUR plus VAT, installed on the clinic's own server (https://www.zarinacrm.ro/pret/)
  - [sourced] Physitrack's EMR costs 39.99 USD per month at the founder rate (59.99 USD before) for practices joining before 1 January 2027 (https://www.physitrack.com/pricing)
  - [sourced] Jane App costs CAD 59 to 99 per month depending on plan (https://jane.app/pricing)
  - [sourced] WebPT plans run from 79 to 249 USD per month per provider (https://www.webpt.com/pricing)
  - [assumption] A kinetoterapeut spends about 10 to 15 minutes of documentation per patient per day
  - [assumption] Voice entry cuts one evaluation sheet from about 10 minutes to about 2; to be measured in hours 22-30
  - [assumption] LLM API use for the whole hackathon costs under 5 USD

### Lens 2: Computer-vision and motion-tracking engineer

#### L2-1 PocketPlate (cluster 1)

A web app that turns a phone held at the hip into a jump-test force plate: it measures countermovement and single-leg jump height, take-off velocity and left/right symmetry from the accelerometer and gyroscope, and checks every jump against a second phone's video.

- **User:** Kinetoterapeuți in small Romanian clinics who run return-to-sport tests for teenage and amateur athletes after ACL reconstruction or a bad ankle sprain, and youth club coaches who want to see leg fatigue before a training session.
- **Deepest pain:** The therapist must decide when a 16-year-old handball player goes back to matches after an ACL reconstruction, and today that rests on eyeballing a hop and the patient saying it feels fine, because the objective tools (force plates, timing gates) are sold by sales call with no public price. Too early and the knee can go again; too late and the club and the parents push back. The therapist has no number to defend the decision with.
- **Demo wow:** A jury member puts the team's phone in a waist pouch (or holds it to the hip) and jumps three times. Each height appears on the laptop a moment after landing. A second phone filmed the same jumps, and the app counts the airborne frames in that video and prints both numbers side by side, so the jury sees the instrument check itself. Then one jump on the left leg and one on the right: a symmetry gauge shows, for example, 84 percent and stays red under the 90 percent return-to-sport line.
- **Needs beyond the stack:** An HTTPS origin the phones can reach (Vercel deploy or a tunnel), because DeviceMotion and the camera need a secure context; the iOS Safari motion-permission prompt (DeviceMotionEvent.requestPermission) on a user tap; a realtime relay between phone and laptop (a small WebSocket server or a hosted realtime service); venue Wi-Fi or a phone hotspot; a waist pouch or belt for the phone (optional, the phone can be held to the hip).
- **40-hour plan:**
  - hours 0-2 (everyone): serve the Next.js app over HTTPS to the phones, log raw DeviceMotion data from every team phone (iOS and Android) for 20 jumps, and measure the real sample rate, its jitter and the phone-to-laptop latency; these numbers decide the algorithm and go on a slide
  - hours 2-10: A (ML lead) builds the signal pipeline in TypeScript: rotate acceleration into the vertical axis using gravity, detect take-off and landing from the free-fall plateau with sub-sample interpolation, height from flight time, a second height from integrating vertical acceleration to take-off velocity, and reject jumps where the two disagree; B builds the phone page (iOS motion-permission button, start/stop, live trace) and the realtime relay to the laptop; C builds the laptop dashboard (athletes, jump log, charts) in Tailwind
  - hours 10-18: D builds the video cross-check: a second phone records the jump, the app finds take-off and landing frames from pose ankle height or frame differencing around the feet, and computes flight time; A adds single-leg jumps, the limb symmetry index and drop-jump reactive strength (flight time over ground contact time from the landing spike)
  - hours 18-24: sleep in shifts; E (pitch and market) calls two Cluj kinetoterapie clinics to ask how they decide return to sport today and what they would pay
  - hours 24-32: validation session: 5 team members times 10 jumps each, phone versus video, shown in the app as an agreement plot (mean difference and spread) with the error stated in centimetres; C adds a coach view that compares today's jump with the athlete's own 7-day baseline
  - hours 32-37: printable return-to-sport report per athlete (heights, symmetry, trend), pre-paired demo devices, recorded backup data in case the venue Wi-Fi fails
  - hours 37-40: code freeze, push to GitHub, slides uploaded as Junior_TeamName, two full demo rehearsals that fit in about one minute of jumping
- **Closest existing:**
  - [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com) *(in file 02)*: VALD sells proprietary force plates and testers by sales call with no public price, to teams, schools and clinics; this uses the phone the athlete already has, runs in a browser, and is built for one small clinic or a youth coach.
  - [Hawkin Dynamics](https://www.hawkindynamics.com) *(in file 02)*: Hawkin needs wireless force-plate hardware with no public price; this estimates the same jump height from the phone's accelerometer and states its own error against video.
  - [Kinvent](https://www.kinvent.com) *(in file 02)*: Kinvent's value depends on buying several proprietary sensors; this needs no sensor beyond the phone and targets the return-to-sport decision directly.
  - [Cadence (Devpost winner)](https://devpost.com/software/cadence-rsoatd) *(in file 02)*: Cadence builds pressure insoles for high-school runners (new hardware); this needs no hardware and measures jumps and leg symmetry, not running.
  - [KneeLand (Devpost)](https://devpost.com/software/kneeland) *(in file 02)*: KneeLand is a post-ACL knee brace (hardware worn during rehab); this is a test instrument for the return-to-sport decision, with a video check of its own accuracy.
  - [My Jump Lab (and My Jump 2)](https://play.google.com/store/apps/details?hl=en&id=com.my.jump.lab) *(agent-added)*: Very close twin, read only as a search extract: a native app that already measures CMJ, drop jump and single-leg asymmetry from the phone camera (frame by frame or AI pose) and lists the device's sensors too. This idea differs only in being a no-install web app built on the accelerometer, with two independent estimates per jump and a squad view where every player jumps with their own phone into one coach board. The jury may know My Jump, so the pitch must name it.
- **Claims:**
  - [sourced] VALD shows no public price for its force plates and testers (sales call). (https://valdperformance.com)
  - [sourced] Hawkin Dynamics shows no public price for its force plates (sales call). (https://www.hawkindynamics.com)
  - [sourced] One individual kinetoterapie session costs 170 RON at HC Kinetic in Cluj-Napoca. (https://www.hckinetic.ro/lista-preturi/)
  - [assumption] Browser DeviceMotion events arrive at about 60 Hz on iPhones and somewhere between 60 and 200 Hz on Android phones; to be measured in hours 0-2.
  - [assumption] At 60 Hz without interpolation, each take-off or landing edge can be off by up to 17 ms, which is roughly 2 cm on a 30 cm jump; sub-sample interpolation and the second (take-off velocity) estimate should shrink this.
  - [assumption] Jump height appears on the laptop within about 1 second of landing.
  - [assumption] A limb symmetry index of 90 percent is the usual return-to-sport bar after ACL reconstruction.
  - [assumption] The full build fits in about 40 hours for a team of 4 to 5.
  - [assumption] In a 27-person study, phone video in My Jump Lab matched Hawkin force plates on countermovement jump height with a bias of 0.001 m (seen only in a search extract of https://pmc.ncbi.nlm.nih.gov/articles/PMC9465756/ , page not opened).
  - [assumption] The demo's jumping part takes about one minute, with phones paired before the slot.

#### L2-2 TwinCam 3D (cluster 7)

Two ordinary phones on two shelves become a browser-based 3D motion-capture lab: each phone runs pose detection, the laptop triangulates the landmarks into a true 3D skeleton, and the kinetoterapeut gets knee, hip and trunk angles that should stay stable when the patient turns.

- **User:** Kinetoterapeuți and sports-rehab clinics with no motion capture (3 of the 12 Romanian clinics checked name any analysis device and none shows motion capture), screening landings, squats and gait for knee and back patients.
- **Deepest pain:** A single camera measures an angle in the picture, not in the body, so the moment a patient stands a little turned the knee angle is wrong, and the therapist cannot trust it for the one thing that matters in a landing screen: whether the knee collapses inward. A real gait lab is a referral and 500 RON away, and even funded single-camera apps draw complaints about metrics that are physically impossible.
- **Demo wow:** A jury member does a slow single-leg squat while turning about 45 degrees. Two knee-angle traces run side by side: the one from a single phone drifts by tens of degrees as they turn, the two-phone 3D one stays flat. Then the presenter grabs the live 3D skeleton on the laptop and orbits it while the jury member is still moving.
- **Needs beyond the stack:** HTTPS origin reachable from the phones (camera needs a secure context); a realtime relay (WebSocket server or WebRTC data channels) and stable Wi-Fi or a phone hotspot; OpenCV.js (WASM, licence not checked here) and three.js; two phone holders or a stack of books and tape to fix the phones; the laptop screen or a printed checkerboard as the calibration target.
- **40-hour plan:**
  - hours 0-3 (everyone): measure MediaPipe Pose Landmarker frame rate (lite and full models) on each team phone in the browser, and the phone-to-laptop clock offset and jitter over the relay; keep the two best phones
  - hours 3-12: A (ML lead) builds calibration: each phone first takes 10 to 15 tilted views of a checkerboard (shown on the laptop screen or printed) so OpenCV.js can estimate its intrinsics (fallback: intrinsics from the phone's known field of view), then both phones capture one shared view of the board in place to get their relative pose; B builds the phone page: pose detection, timestamps mapped to a shared clock (NTP-style ping over the relay), and streaming of 33 landmarks per frame instead of video; C builds the laptop receiver that pairs frames from both phones by timestamp and interpolates the slower stream
  - hours 12-20: A writes linear (DLT) triangulation per landmark, reprojection error per frame shown as a confidence bar, and a one-euro filter against jitter; C builds a three.js skeleton viewer with orbit; D writes the 3D angle library (knee flexion, knee valgus, hip flexion, trunk lean)
  - hour 20 cut line: if calibration is not stable on real phones, switch to the fallback: phones fixed at a tape-measured 90-degree layout with hand-entered geometry, and the single-versus-stereo comparison shown on recorded data rather than live
  - hours 20-30: validation: compare the 3D knee angle with a printed paper goniometer at 5 fixed poses, and record how far the single-camera angle drifts as the subject turns, as a chart for the pitch; D builds three clinic screens (drop-jump landing, single-leg squat, overhead squat) with a printable report; E (pitch and market) interviews two clinics by phone
  - hours 30-37: polish, a 2-minute setup checklist (phone positions marked with tape, calibration done before the slot), recorded backup session in case Wi-Fi drops
  - hours 37-40: code freeze, GitHub push, slides, two rehearsals of a demo that lands in about one minute
- **Closest existing:**
  - [Sportsbox AI (Sportsbox 3D Golf)](https://www.sportsbox.ai/pricing) *(in file 02)*: Sportsbox infers 3D from one phone camera and its users report impossible metrics; this measures 3D geometrically from two views and shows its own reprojection error on screen.
  - [Ochy](https://www.ochy.io) *(in file 02)*: Ochy does running gait from one phone camera for consumers; this is a two-camera clinic tool for rehab screening, in the browser.
  - [KINOMED (Walker View computerised gait analysis)](https://kinomed.ro/tarife/) *(in file 02)*: Kinomed sells a 15-minute gait analysis on a dedicated system in one Bucharest clinic; this gives any small clinic a 3D measurement with two phones it already owns.
  - [Exer (Exer Health / Exer Scan)](https://www.exer.ai) *(in file 02)*: Exer analyses movement from one phone or webcam and is reached through a provider code; this uses two synchronised views for true 3D angles and targets Romanian clinics directly.
  - [FormCoach (Devpost)](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video) *(in file 02)*: FormCoach runs MediaPipe in the browser on one camera for form feedback; this fuses two phones into one 3D skeleton and is a measurement instrument, not a coach.
- **Claims:**
  - [sourced] A computerised gait and running analysis (Walker View, 15 min) costs 500 RON at Kinomed in Bucharest. (https://kinomed.ro/tarife/)
  - [sourced] Sportsbox AI 3D Player Plus costs $399.99 per year. (https://www.sportsbox.ai/pricing)
  - [assumption] MediaPipe Pose Landmarker (lite) runs at 15 to 30 frames per second in a mid-range phone browser; to be measured in hours 0-3.
  - [assumption] Clock sync between two phones over a Wi-Fi relay reaches about 5 to 10 ms, which is under one frame at 30 fps.
  - [assumption] Streaming landmarks instead of video costs about 12 KB per second per phone (33 points, 3 values, 4 bytes, 30 fps).
  - [assumption] A single-camera knee angle drifts by tens of degrees when the subject turns 45 degrees; to be measured and charted in hours 20-30.
  - [assumption] Calibration plus triangulation can be working by hour 20, otherwise the fallback layout is used.
  - [assumption] Setup at the demo takes about 2 minutes before the slot and the demo itself about one minute.
  - [assumption] The full build fits in about 40 hours for a team of 4 to 5.

#### L2-3 PhotoFinish (cluster 3)

Two or three phones propped at the side of a school hallway or track become electronic timing gates: each phone watches a narrow virtual finish line, stacks a strip of it from every frame into a photo-finish style image, and the laptop gives sprint, shuttle and change-of-direction times to about two hundredths of a second with the image as proof.

- **User:** PE teachers who grade sprints and shuttle runs with a stopwatch, and youth club coaches (football, handball, athletics) who test speed a few times a season.
- **Deepest pain:** A grade or a team selection rests on a number the teacher produced with a thumb on a stopwatch, which adds human reaction error at the start and at the finish, and with 30 students in a row nobody can re-check a disputed time. Electronic timing gates exist but are sold by sales call with no public price, so schools and small clubs keep timing by hand.
- **Demo wow:** Two jury members race 10 metres down the hallway. A second later the laptop shows both times and a photo-finish style picture built from strips of the finish line, frame after frame: the runners laid out along a time axis with a vertical line at the moment each torso crossed, the kind of image sports fans know from athletics finals, made by a phone camera. A teammate's stopwatch time is shown next to it for contrast.
- **Needs beyond the stack:** HTTPS origin reachable from the phones (camera and microphone need a secure context); a realtime relay between phones and laptop and stable Wi-Fi or a hotspot; two or three phones plus something to prop them at hip height (books, tape, a chair); about 10 metres of hallway at the demo, which the 5-minute slot may not allow, so a recorded backup run is required.
- **40-hour plan:**
  - hours 0-2 (everyone): measure the real camera frame rate each phone gives the browser (30 or 60 fps), the frame-timestamp jitter, and the clock offset between phones over the relay
  - hours 2-10: A (ML lead) builds the virtual gate: take a strip around the centre of every frame, about as wide as a runner moves in one frame (a one-pixel column would give the torso only 2 or 3 columns at 60 fps), stack the strips into the photo-finish image, detect the torso crossing (pose torso landmarks plus frame differencing inside the column) and interpolate between frames for sub-frame timing; B builds clock sync (NTP-style ping over the relay, then a check by a flash on the laptop screen that both gate phones see); C builds the laptop race screen (runners, lanes, results table) in Tailwind
  - hours 10-18: A adds the start: either a start-gate phone (same slit method) or an acoustic start (microphone onset detection of a clap or 'go', corrected for sound travel of about 3 ms per metre); D adds who-is-who by shirt colour or by a run order the teacher sets; C adds the photo-finish image viewer with the crossing line
  - hours 18-24: sleep in shifts; E (pitch and market) talks to two PE teachers and one youth coach about how they time today and what a test day costs them
  - hours 24-32: validation in the venue hallway: 20 runs timed three ways at once (the app, a teammate's stopwatch, and a 240 fps slow-motion video from a phone's native camera with frames counted by hand); results go on a slide as mean difference and spread
  - hours 32-37: test protocols (10 m and 30 m sprint, 5-10-5 shuttle), class mode that runs 30 students in a queue and exports a grade sheet, recorded backup runs
  - hours 37-40: code freeze, GitHub push, slides, rehearse a demo where the race itself takes about 20 seconds
- **Closest existing:**
  - [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com) *(in file 02)*: VALD's SmartSpeed timing gates are proprietary hardware sold by sales call with no public price; this uses phones the school already has and adds a photo-finish style image as proof.
  - [My Jump Lab](https://play.google.com/store/apps/details?hl=en&id=com.my.jump.lab) *(agent-added)*: Read only as a search extract: a native app whose test list includes sprinting and change of direction from the phone camera, so phone sprint timing already exists. This idea differs in using several synchronised phones as separate start and finish gates in a browser, in the photo-finish image, and in a class mode that times 30 students in a queue for grading.
  - [Foxtenn](http://www.foxtenn.com/company) *(in file 02)*: Foxtenn calls lines with 40+ installed high-speed cameras and 10 lasers per court for pro tournaments; this borrows the photo-finish principle with two phones for a school hallway.
  - [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt) *(in file 02)*: Trophy is a network of phones that referees casual sports to settle close calls; this is a timing instrument for tests and grades, with measured accuracy against slow-motion video.
  - [REFSIX](https://refsix.com/) *(in file 02)*: REFSIX logs match time and events on a referee's watch; this measures athletes' speed with cameras, not match events.
- **Claims:**
  - [sourced] VALD shows no public price for SmartSpeed or its other systems (sales call). (https://valdperformance.com)
  - [assumption] Phones give the browser 30 or 60 frames per second; at 60 fps frames are 16.7 ms apart and sub-frame interpolation could bring the crossing error near 5 ms; to be measured in hours 0-2.
  - [assumption] Clock sync between gate phones over a Wi-Fi relay reaches about 5 to 10 ms.
  - [assumption] Overall timing error of about 0.02 s per run, versus a hand-timing error of roughly 0.1 to 0.2 s.
  - [assumption] Sound travels about 3 ms per metre, so an acoustic start must be corrected for the distance to the start phone.
  - [assumption] Results appear on the laptop about 1 second after the finish.
  - [assumption] A sprinting torso crosses a one-pixel line in about 40 ms, so 2 or 3 frames at 60 fps; strips about one frame of motion wide are needed for a readable image.
  - [assumption] The race itself takes about 20 seconds of the demo slot.
  - [assumption] The full build fits in about 40 hours for a team of 4 to 5.

#### L2-4 Sideline Baseline (cluster 13)

A laptop-and-phone sideline check for youth sport that records each player's pre-season baseline (a balance-error test scored by the camera, body sway from a phone at the lower back, and reaction time) and, after a knock to the head, re-runs the same 3-minute test and shows how far the player is from their own baseline as a 'stop and see a doctor' flag, never a diagnosis.

- **User:** Youth and school team coaches and PE teachers in contact sports (handball, football, rugby, basketball) who have no doctor or trained medic at the sideline.
- **Deepest pain:** After a head knock a 15-year-old says 'I'm fine' and the coach has nothing to compare against. The standard balance test needs a trained person to count small errors by eye over three 20-second stances, and nobody trained is there at a Saturday youth match. Sending the player back in is the risk the coach fears most; pulling every player out costs the match, so the call is made on a guess.
- **Demo wow:** A jury member stands on one leg, hands on hips, eyes closed, for 20 seconds. The laptop counts balance errors live (hands off hips, eyes opening, a step, a stumble) and draws the sway trace from the phone at their lower back. Then they spin around ten times, a safe stand-in for a knock, and redo it: the screen shows the jump in errors and sway against the baseline they set one minute earlier.
- **Needs beyond the stack:** HTTPS origin for camera and motion sensors; the iOS motion-permission prompt; a realtime relay between the phone and the laptop and stable Wi-Fi or a hotspot; a belt or waist pouch for the phone at the lower back; a medical-safety review of the wording, because anything that sounds like a diagnosis is a regulated medical claim.
- **40-hour plan:**
  - hours 0-2 (everyone): measure pose and face-landmark frame rates on the demo laptop, DeviceMotion sample rate on the team phones, how often the camera loses the hands or feet in the venue's lighting, and whether blink detection still works when the whole body is in frame and the face is small (fallback: a second phone close to the face for the eyes, or drop the eyes check and count it by hand)
  - hours 2-12: A (ML lead) builds the error counter on MediaPipe Pose: hands off hips (wrist-to-hip distance), step or stumble (ankle displacement), trunk tilt and hip abduction over a threshold, time out of position; B adds eyes-open detection from MediaPipe Face Landmarker blink blendshapes; C builds the phone page at the lower back that streams sway (acceleration RMS and sway area) to the laptop
  - hours 12-20: D builds the test flow on the laptop: three stances of 20 seconds each, a simple reaction-time test (tap when the dot appears), baseline storage per player, and a comparison screen against that player's own baseline with a plain-language flag; A tunes thresholds on recorded team data
  - hours 20-26: sleep in shifts; E (pitch and market) talks to two youth coaches and one sports doctor or kinetoterapeut about what they do after a head knock today
  - hours 26-32: validation: two teammates count errors by eye on 20 recorded stances while the app counts them, agreement shown as a table; test-retest of the same person twice at rest to show how stable a baseline is
  - hours 32-36: stretch goal only, if all else works: a smooth-pursuit eye test from webcam iris landmarks, shown as experimental because webcam eye tracking has the weakest error bars of all the measures
  - hours 36-40: safety copy (not a diagnosis, any suspected concussion means off the field and to a doctor), code freeze, GitHub push, slides, rehearse a demo that fits in about 90 seconds
- **Closest existing:**
  - [Sway Medical](https://swaymedical.com/) *(agent-added)*: Close twin: an FDA-cleared phone app that measures postural sway with the phone's accelerometer for concussion management, used by athletic trainers, schools and clubs (per its home page). This idea adds camera scoring of the balance-error test (hands, eyes, steps) and is a browser tool aimed at European youth clubs with no trained medic; it would not be a cleared medical device.
  - [Ragnor (Devpost winner)](https://devpost.com/software/ragnor-xw2ejl) *(in file 02)*: Ragnor targets injury prevention for high schools without athletic trainers; this is a specific post-knock check against each player's own measured baseline.
  - [HC Kinetic (posturotest GPS 600 evaluation)](https://www.hckinetic.ro/lista-preturi/) *(in file 02)*: HC Kinetic sells a posture evaluation on a dedicated device in its Cluj clinic; this moves a balance measurement to the sideline with a phone and a laptop.
  - [Teamworks AMS (Smartabase)](https://www.teamworks.com) *(in file 02)*: Teamworks collects wellness and athlete data for pro and college teams by sales call; this measures one thing, balance and reaction after a knock, for youth teams with no staff.
- **Claims:**
  - [sourced] A posture evaluation on the GPS 600 posturotest costs 100 RON at HC Kinetic in Cluj-Napoca. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Sway Medical shows no price on its home page (pricing sits behind separate subscription pages). (https://swaymedical.com/)
  - [assumption] The whole sideline test takes about 3 minutes per player: three 20-second stances plus a reaction test and setup.
  - [assumption] The demo fits in about 90 seconds.
  - [assumption] MediaPipe Pose and Face Landmarker together run at 20 to 30 fps on a mid-range laptop browser; to be measured in hours 0-2.
  - [assumption] Spinning ten times raises sway and balance errors enough to show on screen within one minute.
  - [assumption] The full build fits in about 40 hours for a team of 4 to 5.

#### L2-5 PushLab (cluster 18)

A phone clipped to each rear wheel turns any manual wheelchair into a training sensor: the gyroscope gives speed, push count, push rhythm and left/right asymmetry live, and the laptop camera adds an arm-pose view of each push stroke for the athlete and their kinetoterapeut.

- **User:** Wheelchair basketball players and other para-athletes, and new manual wheelchair users in rehab who are learning to push, together with their kinetoterapeut or coach.
- **Deepest pain:** Manual wheelchair users push thousands of times a day, and a poor stroke (short, fast, uneven between arms) wears out the shoulders they depend on for everything else; nobody can see their technique in numbers outside a lab. The adaptive-fitness products that exist are paid video libraries, and their own users say they cannot afford them.
- **Demo wow:** A team member in a borrowed wheelchair, with a phone taped to each wheel hub, pushes 10 metres down the hallway. The laptop shows live speed, the count of pushes, and a left-versus-right bar that leans when they push harder with one arm on purpose. The camera overlay then replays the hand path on the rim for each push.
- **Needs beyond the stack:** A manual wheelchair to borrow for building and for the demo (the organisers provide no hardware, so this is a hard external dependency); tape or phone mounts for the wheel hubs; HTTPS origin for motion sensors and camera; the iOS motion-permission prompt; a realtime relay and stable Wi-Fi or a hotspot; a clear 10 m stretch of floor at the demo.
- **40-hour plan:**
  - hours 0-2 (everyone): borrow a manual wheelchair (the hard dependency; if none is found by hour 2, pick another idea), tape a phone to each hub, and measure the gyroscope sample rate and the maximum rotation rate the browser reports while pushing
  - hours 2-10: A (ML lead) builds the wheel model: wheel angular speed from the gyroscope axis along the axle, speed from wheel radius, push detection from bursts of angular acceleration, push frequency and duration; B builds the hub-phone page and relay to the laptop; C builds the live dashboard (speed, pushes, left/right bar) in Tailwind
  - hours 10-18: D adds the camera view on the laptop: MediaPipe Pose on the side view, hand path relative to the rim, contact angle per push; A adds left/right asymmetry and turn detection from the two wheel speeds
  - hours 18-24: sleep in shifts; E (pitch and market) contacts a wheelchair basketball club or a rehab centre to ask what they measure today
  - hours 24-32: validation: push a measured 10 m course 10 times and compare the app's distance with the tape, count pushes by eye from video against the app, and show both errors on a slide
  - hours 32-37: session history and a simple shoulder-load summary (pushes per minute, average stroke length) for the kinetoterapeut, recorded backup runs
  - hours 37-40: code freeze, GitHub push, slides, rehearse a demo that takes about 30 seconds of pushing
- **Closest existing:**
  - [Wheel With Me Adapt Fit](https://wheelwithmeadaptfit.com/) *(in file 02)*: Wheel With Me is a paid library of pre-recorded workouts for wheelchair users with no sensors; this measures the user's own pushing with phones they already own.
  - [Adapt to Perform](https://adapttoperform.co.uk/) *(in file 02)*: Adapt to Perform is a subscription workout library with no live data; this gives live speed, push and symmetry numbers.
  - [ParaMatch (Devpost)](https://devpost.com/software/paramatch) *(in file 02)*: ParaMatch builds fair matchups in Para-Taekwondo from athlete data; this measures wheelchair propulsion, and file 02's Devpost 'wheelchair' query found no sports project at all.
- **Claims:**
  - [sourced] Wheel With Me Adapt Fit costs $19.99 per month, $99.99 per year or $499.99 for lifetime access. (https://apps.apple.com/us/app/wheel-with-me-adapt-fit/id1609250295)
  - [sourced] Adapt to Perform shows both 120 GBP per year or 15 GBP per month and 216 GBP per year or 26 GBP per month on the same page. (https://adapttoperform.co.uk/)
  - [assumption] A browser gyroscope at about 60 Hz is enough to detect pushes at roughly one per second and wheel speeds up to about 3 m/s; to be measured in hours 0-2.
  - [assumption] Manual wheelchair users push thousands of times a day.
  - [assumption] A wheelchair can be borrowed within the first 2 hours.
  - [assumption] The pushing part of the demo takes about 30 seconds.
  - [assumption] The full build fits in about 40 hours for a team of 4 to 5.

### Lens 3: Teen athlete and school PE teacher / coach as the user

#### L3-1 Barem (cluster 26)

A phone on a tripod turns the school PE control tests into a self-running station: the teacher taps the next name on the class roster, the camera counts the strength-test reps or measures a jump against a taped floor scale, and the result lands in the class table next to the student's initial test and progress, while only skeleton points are kept, never video.

- **User:** A Romanian high-school PE teacher testing a class of about 30, and the 16-year-old student being tested in front of classmates.
- **Deepest pain:** One teacher, one lesson, about 30 students: the teacher runs each control test with a stopwatch, a tape and a paper sheet while 29 students stand and wait, then has to work out each student's progress against an initial test written down months earlier, because progress is part of the grade. For the student the test is public: the slowest kid does push-ups in front of everyone, and that is the moment many teens look for a doctor's note to skip PE (to confirm in the teacher interview). Neither side trusts the numbers, so grades get argued.
- **Demo wow:** Three team members step up in turn. The teacher taps a name, the student does push-ups or a standing jump, and about a second later the count or the distance in cm appears in that student's row, next to the initial test and the computed progress. The teacher opens one row and plays the skeleton replay of the jump beside a reference, the evidence for the technique part of the grade, and the jury sees that no video file exists anywhere. Then a juror steps in and gets their own number on the spot.
- **Needs beyond the stack:** MediaPipe Pose Landmarker through the npm package @mediapipe/tasks-vision (Apache-2.0, officially packaged for the browser per file 02); HTTPS so a phone may open its camera (Vercel deploy or a tunnel); a small database (for example a Supabase free project or SQLite); a tripod or a stack of books; masking tape for the floor scale. No paid API, no native app.
- **40-hour plan:**
  - hours 0-3: A (lead, pose/ML) spikes MediaPipe Pose Landmarker in the existing Next.js app on a laptop webcam and on a phone over HTTPS; go/no-go test: rep count on 10 push-ups and jump distance against a 2 m taped scale. B (frontend) sketches 3 screens: station, class table, student link. C (backend) sets up roster and results storage. D (validation and pitch) phones the team's own PE teacher: which tests they really use, how long a test takes, how progress is graded today.
  - hours 3-12: A builds rep counters from joint angles (elbow for push-ups, hip for trunk lifts) and jump distance (heel landmark at landing against the floor scale, side view). B builds the station screen: roster queue, big live counter, one-thumb Next button. C builds the class table, roster import from CSV, CSV export for the electronic catalogue, and a private per-student link via QR. D writes the test protocol and the editor for the teacher's own grade scale.
  - hours 12-20: A adds landing detection and a confidence check (body out of frame or bad angle gives Retake instead of a wrong number). B builds the skeleton replay from stored landmarks and the student view that shows only that student's results. C computes progress against the initial test and applies the teacher's scale. Sleep in shifts.
  - hours 20-28: validation. D and E (optional fifth member, testing) run at least 20 jumps and 10 rep sets with volunteers from other Junior teams, numbers only, logging app against tape measure and against a manual count; A tunes thresholds from the errors. D calls a second PE teacher or a coach, shows the working station over video call and writes down objections.
  - hours 28-34: B makes the station gym-proof (large type, portrait mode, a cheap Android phone). C seeds a sample class of 30, labelled as sample data. A fixes the failure cases found in validation. D builds the pitch: a lesson timeline before and after, the validation table, the market slide.
  - hours 34-38: code freeze, push to GitHub, rehearse the 5-minute demo and the pitch three times against a stopwatch, record a fallback skeleton run in case the room camera fails.
  - hours 38-40: buffer; upload slides as Junior_TeamName.
- **Closest existing:**
  - [HomeCourt (NEX Team)](https://www.homecourt.ai/pricing) *(in file 02)*: One player tracks their own basketball shots on a consumer subscription. Barem's unit is a class of 30 tested in turn by one teacher, its output is the teacher's grading decision with progress since the initial test, and the student sees only their own result.
  - [FormCoach (Devpost)](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video) *(in file 02)*: A browser MediaPipe form coach for one person, the most worn hackathon pattern per file 02. Barem is a throughput station for a whole class tied to the Romanian PE test system and the teacher's grade scale, and it is built around the social problem of public testing.
  - [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse) *(in file 02)*: Counts one patient's reps from a therapist's exercise sheet. Barem measures many students one after another for a grade, not a therapy programme.
  - [VALD (SmartSpeed timing gates, ForceDecks)](https://valdperformance.com) *(in file 02)*: Pro testing hardware sold to teams and schools by sales call with no public price. Barem uses one phone the school already has and stores no hardware data.
  - [Sency (SencyMotion SDK)](https://sency.ai/) *(in file 02)*: A motion-tracking SDK sold to app developers per monthly active user. Barem is a finished tool for a teacher, in Romanian, mapped to the national test list.
- **Claims:**
  - [sourced] In high school, speed is tested by a 50 m sprint from a low start, or by the 5x10 m shuttle where there is no room; strength by a pair of tests on different body segments; at least two tests per semester (page published 2017, read as a search extract). (https://www.efsdoc.ro/evaluare-2/evaluare-elevi/descrierea-probelor/probe-liceu/)
  - [sourced] The national system sets only minimum scales equal to grade 5; teachers may build their own scales for the other grades (page published 2017, read as a search extract). (https://www.efsdoc.ro/evaluare-2/evaluare-elevi/bareme-evaluare/)
  - [sourced] A 2023-2024 ministry methodological guide for grades IX to XI grades an athletics test as 50% technique, 25% performance and 25% progress since the initial test (read as a search extract). (https://www.edu.ro/sites/default/files/_fi%C8%99iere/Minister/2023/preuniversitar_root/repere_metodologice_XI/invatamant_liceal/REPERE_METODOLOGICE_ED_FIZICA_2023_2024_CLS_XI.pdf)
  - [assumption] A class has about 30 students and one teacher, and a PE lesson is about 50 minutes.
  - [assumption] Testing one student by hand takes 1 to 2 minutes, so one test for a whole class fills most of a lesson.
  - [assumption] The station shows a result about one second after the movement ends on a mid-range laptop or phone.
  - [assumption] Business: free for individual teachers; a school licence of roughly 300 to 500 RON per year, first sold to sports high schools and private schools.
  - [assumption] The build fits in 40 hours for a team of 3 to 5.

#### L3-2 Înapoi pe teren (cluster 10)

A 10-minute phone-camera check on the pitch for a teen coming back from an ankle or knee injury: single-leg hops for distance on each leg, a single-leg squat and a landing, turned into a left-right symmetry score and a card that the coach and the kinetoterapeut both see, which can only say "not yet" or "go see your kinetoterapeut", never "cleared".

- **User:** A 15 to 17-year-old club or school-team player back from a sprain or knee injury, their youth coach (no physio at the club), and the kinetoterapeut who treated them.
- **Deepest pain:** The teen wants Saturday's match because missing it means losing their place, so they say "it doesn't hurt any more", and that sentence is all the coach has. A proper return-to-sport evaluation is a clinic booking that costs as much as a week of pocket money for the family (300 RON at one Bucharest clinic), so families skip it, the teen goes back on a leg that is still weaker, and a second injury is the one that makes teens quit the sport. The kinetoterapeut never sees what happens between sessions.
- **Demo wow:** A team member hops on each leg across the taped scale in front of the laptop. The screen shows the two distances and the symmetry percentage in red, then replays the weaker side's landing as a skeleton with the knee caving inward highlighted. At the same moment the coach's phone, held by another team member, receives the card: not yet, retest in a week, three exercises from the kinetoterapeut. A juror can hop too and get their own left-right numbers.
- **Needs beyond the stack:** MediaPipe Pose Landmarker (npm @mediapipe/tasks-vision, browser); HTTPS for phone camera access; a realtime channel so the coach's page updates (for example Supabase Realtime on a free project, since serverless routes do not hold WebSockets); masking tape and a tape measure. No paid API, no native app. Medical wording must be checked by a kinetoterapeut before the pitch.
- **40-hour plan:**
  - hours 0-3: A (lead, pose) spikes side-view hop distance with MediaPipe against two tape markers 2 m apart, plus knee angle on landing; go/no-go: 10 hops against a tape measure. B (frontend) sketches teen, coach and kinetoterapeut views. C (backend) sets up storage and a share link per player. D (validation and pitch) calls a kinetoterapeut (for example from a Cluj clinic) and a youth coach: which tests they would trust, which threshold they use, what the card must never say.
  - hours 3-12: A builds the three tests: single-leg hop distance per leg, single-leg squat depth and knee inward drift, landing knee angle; each with a Retake path when the body leaves the frame. B builds the guided test flow for the teen (big instructions, one test per screen, works on a cheap Android). C builds the card logic: symmetry per test against a threshold the kinetoterapeut sets, and an output limited to not yet or see your kinetoterapeut.
  - hours 12-20: B builds the coach view (squad list with a card per injured player) and the kinetoterapeut view (trend over retests, exercise list they can edit). C adds live push of a new card to the coach's open page. A stores landmarks only and builds the skeleton replay with the highlighted knee. Sleep in shifts.
  - hours 20-28: validation. D and E (optional, testing) measure at least 30 hops with volunteers from other Junior teams, app against tape, and log the error per leg; A tunes landing detection. D shows the working flow to the kinetoterapeut over video call and records their verdict and wording changes.
  - hours 28-34: A and B fix the cases validation exposed; C seeds sample players labelled as sample; D builds the pitch: the Saturday-match story, validation table, clinic prices, who pays.
  - hours 34-38: code freeze, push to GitHub, three timed rehearsals, a recorded fallback run.
  - hours 38-40: buffer; upload slides as Junior_TeamName.
- **Closest existing:**
  - [Centrokinetic (return-to-sport assessments, clinic)](https://centrokinetic.ro) *(in file 02)*: Return-to-sport and post-ACL assessments happen inside the clinic with isokinetic machines. This is a 10-minute screen on the club pitch between clinic visits, whose output goes to the coach as a decision card and sends the teen back to the clinic when the numbers are off.
  - [Kemtai](https://kemtai.com) *(in file 02)*: Camera exercise guidance sold to care providers for one patient's home programme. This is a test that produces a decision for a youth coach, not an exercise programme.
  - [Exer (Exer Health / Exer Scan)](https://www.exer.ai) *(in file 02)*: Clinical camera MSK assessment behind a provider access code and a sales call. This one is free to the teen and the coach and built around the team decision, in Romanian.
  - [Plantiga](https://plantiga.com/) *(in file 02)*: Measures left-right asymmetry after clearance with sensor insoles per athlete and no public price. This gets a left-right number from one phone camera and no hardware.
  - [PhysioGuard (Devpost winner)](https://devpost.com/software/physioguard) *(in file 02)*: Connects a physiotherapist's prescription to home exercise tracking for one patient, the worn pattern in file 02. This is a return-to-play test whose reader is the coach and whose social problem is the teen hiding pain to keep their place.
  - [KneeLand (Devpost)](https://devpost.com/software/kneeland) *(in file 02)*: A post-ACL knee brace with sensors. This needs no wearable and tests both legs against each other.
- **Claims:**
  - [sourced] Kinomed (Bucharest) charges 300 RON for a 35-minute kinetic evaluation and 400 RON for a 45-minute individual kinetoterapie session. (https://kinomed.ro/tarife/)
  - [sourced] A MedLife kinetoterapeut lists gait evaluation at 400 lei and an individual physiotherapy session at 200 lei. (https://www.medlife.ro/kinetoterapeut-lixandru-florin)
  - [sourced] HC Kinetic in Cluj lists individual kinetoterapie at 170 RON per 50-minute session. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Centrokinetic's online kinetoterapie costs 400 lei for the first 30 days and 200 lei per month after, with at most 4 programme revisions per 30 days (PDF not re-checked by script per file 02). (https://centrokinetic.ro/html/docs/termeni-si-conditii-physitrack.pdf)
  - [sourced] Physitrack charges therapists 23.99 USD per practitioner per month for home exercise programmes. (https://www.physitrack.com/pricing)
  - [assumption] The full check takes about 10 minutes on the pitch.
  - [assumption] A clinic evaluation costs about as much as a week of a teen's pocket money.
  - [assumption] Business: free for teens and coaches; clinics pay a monthly fee (for example 50 to 100 RON per therapist) to send the check as homework between sessions and see the trend.
  - [assumption] The build fits in 40 hours for a team of 3 to 5.

#### L3-3 Puseu (cluster 27)

Once a month each youth player stands and then sits in front of the coach's phone, the app measures standing height, sitting height and leg length against a marker on the wall, estimates how far each teen is from their growth spurt, and re-sorts the squad by biological age instead of birth year, so the coach stops cutting late developers and cuts jumping volume for players in the middle of their spurt.

- **User:** A youth coach of a 13 to 16 age group, and the late-developing teen who is smaller and slower than teammates born the same year.
- **Deepest pain:** Youth teams are grouped by birth year, so a 14-year-old who has not hit the growth spurt yet plays against teammates who look two years older, gets benched or cut as "too weak", and quits, while a teammate in the middle of the spurt gets knee pain below the kneecap and is told to toughen up. The coach has no measuring routine and cannot tell talent from early maturity. The teen is also embarrassed about weight and height in front of teammates, so nothing gets measured at all.
- **Demo wow:** The squad table, a sample squad labelled as sample plus the team members measured live, is sorted by birth year with one player marked as a cut candidate. One click re-sorts it by estimated biological age: the cut candidate turns out to be among the least mature in the group, and a second player lights up as being in the spurt right now with a reduce-jumps-this-month note. Then a juror stands against the wall marker and gets their standing height read by the camera and checked against a tape measure in front of everyone.
- **Needs beyond the stack:** MediaPipe Pose Landmarker with segmentation masks (npm @mediapipe/tasks-vision, browser); HTTPS for phone camera access; a small database; an A4 sheet, a box of known height and a tape measure. The maturity-offset equation comes from published research and must be read from the paper itself during the build. No paid API, no native app.
- **40-hour plan:**
  - hours 0-3: go/no-go spike. A (lead, pose and segmentation) measures standing height from the MediaPipe segmentation mask (top of head) and pose landmarks against an A4 sheet taped at a known height; 10 people, camera against tape. If the error is above about 1 cm, switch the capture to a guided wall-tape reading typed in by the coach and keep the camera for the sitting-height and leg-length ratio. C (backend) sets up squad storage. D (validation and pitch) phones a youth coach: how players are grouped and cut today, whether heights are ever measured. B (frontend) sketches the measure flow and the squad view.
  - hours 3-12: A builds standing and sitting height capture (sitting on a box of known height) and leg length from the difference. C implements the maturity-offset estimate from a published equation (re-read the paper before coding) and the growth-speed calculation between monthly measurements. B builds the guided measure flow: stand here, sit here, done, in under a minute per player.
  - hours 12-20: B builds the squad view with the birth-year and biological-age sorts, the in-spurt flag and the load note. C adds a private teen page where the teen enters weight on their own phone, so the coach never sees it, only the result. A adds quality checks (shoes on, head tilted, partly out of frame gives Retake). Sleep in shifts.
  - hours 20-28: validation. D and E (optional, testing) measure at least 20 volunteers from other Junior teams twice each, camera against tape, and report the error and the repeatability; D shows the squad re-sort to the coach over video call and records whether they would change a selection because of it.
  - hours 28-34: A and C fix error sources; C seeds a sample squad of 20 with plausible monthly histories, labelled as sample; D builds the pitch: the cut-candidate story, validation numbers, market slide.
  - hours 34-38: code freeze, push to GitHub, three timed rehearsals, recorded fallback.
  - hours 38-40: buffer; upload slides as Junior_TeamName.
- **Closest existing:**
  - [Zone7](https://www.zone7.ai) *(in file 02)*: Forecasts injury risk for elite clubs from data they already collect, by sales call. Puseu serves an amateur youth coach and works on maturation, which no product in file 02 measures, with one phone.
  - [Teamworks AMS (Smartabase)](https://www.teamworks.com) *(in file 02)*: An athlete management system for pro and college teams. Puseu does one job for a youth squad: show biological age next to birth year so selection and load change.
  - [aiScout (ai.io)](https://ai.io) *(in file 02)*: Scores a player's filmed drills to put them in front of clubs, and its users doubt anyone gets picked. Puseu works on the other side of selection, protecting the late developer inside their own club.
  - [SciSports (Elevate)](https://www.scisports.com/pricing) *(in file 02)*: A paid player profile for recruiters. Puseu is a coach's measuring routine with no public profile and the teen's weight kept private.
  - [Ragnor (Devpost winner)](https://devpost.com/software/ragnor-xw2ejl) *(in file 02)*: Injury prevention for high schools without athletic trainers. Puseu's signal is growth speed measured by camera, and its decision is about selection as much as load.
- **Claims:**
  - [sourced] Recumed (Bucharest) charges 300 RON for a sports medicine consultation and 250 RON for the sports medical clearance for children and adults. (https://recuperare-medicala.ro/preturi-medicina-sportiva/)
  - [sourced] Kinomed charges 500 RON for a 15-minute computerised gait and running analysis, the kind of measurement a club cannot buy monthly for 20 players. (https://kinomed.ro/tarife/)
  - [assumption] Measuring one player takes under a minute, so a squad of 20 takes about 15 to 20 minutes once a month.
  - [assumption] A published maturity-offset equation estimates years from peak height speed from height, sitting height, leg length, weight and age.
  - [assumption] Business: free for one squad; a club plan around 50 RON per month for all its age groups, with academies and federations as later buyers.
  - [assumption] The build fits in 40 hours for a team of 3 to 5, with the wall-tape fallback if camera height is not accurate enough by hour 3.

#### L3-4 Săritura din buzunar (cluster 2)

At the start of training each player presses their own phone to the hip and does three countermovement jumps; the web app reads the phone's accelerometer, finds the free-fall gap between take-off and landing, turns that flight time into jump height, and shows the coach who is jumping clearly below their own usual level today, a sign of tiredness, before the hard drills start.

- **User:** A youth coach with about 20 players and no staff, and the 16-year-old who trains for a club, a school team and PE in the same week.
- **Deepest pain:** Nobody sees a teen's total load: club practice, school-team practice, PE and a match can land in the same week, and the teen will not say they are exhausted because saying it risks the bench. The coach finds out when the player is already injured. Pros solve this with force plates that are sold only by sales call, and the phone app that does it (My Jump 2) needs an iPhone filming in slow motion and someone picking the take-off and landing frames by hand for every jump, which is impossible for 20 kids in a 5-minute warm-up.
- **Demo wow:** A juror is handed a phone, opens the link, presses it to the hip and jumps. The laptop draws the acceleration trace live with the flat free-fall gap highlighted and shows the jump height, then the juror's dot drops into the squad board next to sample players labelled as sample, where three of them sit clearly below their own baseline with a lighter-session note. The team then shows its validation table: app against frame-counted slow-motion video for the same jumps.
- **Needs beyond the stack:** The browser DeviceMotion API (HTTPS required; iOS Safari needs a user tap to grant motion permission; sampling rate differs per phone and must be measured); a realtime channel for the live squad board (for example Supabase Realtime on a free project); a phone with slow-motion video for validation only. No paid API, no native app, no hardware.
- **40-hour plan:**
  - hours 0-3: go/no-go spike. A (lead, signal processing) logs DeviceMotion data in the browser on 3 different phones (Android Chrome and iOS Safari with its permission prompt), measures the real sampling rate, and detects take-off and landing on 10 jumps. Fallback if the signal is too noisy at hip: phone tucked into the waistband at the lower back, or switch the capture to the laptop camera tracking the hip landmark. C (backend) sets up a session code so 20 phones join one squad session. D (validation and pitch) calls a youth coach: how they judge tiredness today, how long a warm-up is. B (frontend) sketches the player flow and the squad board.
  - hours 3-12: A builds the detector: gravity calibration while standing still, take-off and landing thresholds with sub-sample interpolation, height from flight time, rejection of bad jumps (phone moved, double bounce). B builds the player screen (join by code, one big Jump button, live trace). C builds the squad board updating live, the per-player baseline from the last sessions and the below-baseline flag.
  - hours 12-20: B adds the coach view and the teen's own history chart; C adds the WhatsApp-shareable session link and CSV export; A records validation sessions. Sleep in shifts.
  - hours 20-28: validation. D and E (optional, testing) collect at least 30 jumps from volunteers in other Junior teams with a phone in slow motion filming the feet at the same time; A counts frames for flight time and the team reports app against video as a mean error and worst case. D shows the board to a coach over video call and records which flag they would act on.
  - hours 28-34: A tunes thresholds from the validation; C seeds a sample squad with 4 weeks of history, labelled as sample; B polishes the live trace for the jury screen; D builds the pitch: the double-load week, validation table, price against force plates.
  - hours 34-38: code freeze, push to GitHub, three timed rehearsals, recorded fallback trace.
  - hours 38-40: buffer; upload slides as Junior_TeamName.
- **Closest existing:**
  - [VALD (ForceDecks force plates)](https://valdperformance.com) *(in file 02)*: Force plates and cloud software sold to pro teams and institutes by sales call with no public price. This uses the phones the players already carry and tests a whole squad at once.
  - [Hawkin Dynamics](https://www.hawkindynamics.com) *(in file 02)*: Wireless force plates, no public price, one athlete on the plate at a time. Here 20 players jump at the same moment on their own phones.
  - [Kinvent](https://www.kinvent.com) *(in file 02)*: Proprietary force plates and sensors for clinics and clubs. This needs no sensor beyond the phone's own accelerometer.
  - [Oura](https://ouraring.com/membership) *(in file 02)*: Readiness from a ring and a paid membership for one consumer. This measures the legs directly, for a whole squad, with no wearable to buy.
  - [My Jump 2](https://apps.apple.com/us/app/my-jump-2/id1148617550) *(agent-added)*: Read as a search extract of its App Store listing: an iPhone app where you record a jump in slow motion and select take-off and landing yourself, one athlete at a time. This is automatic, runs in any phone browser including Android, and turns individual jumps into a squad decision for the coach.
- **Claims:**
  - [sourced] My Jump 2 records slow-motion video up to 240 fps and the user selects take-off and landing by hand (App Store listing, read as a search extract). (https://apps.apple.com/us/app/my-jump-2/id1148617550)
  - [sourced] At 240 Hz one video frame is about 0.004 s, and jump height is computed from flight time as g t squared over 8 (peer-reviewed validation study, read as a search extract). (https://peerj.com/articles/17387/)
  - [sourced] Oura membership costs 5.99 USD per month or 69.99 USD per year, ring sold separately. (https://ouraring.com/membership)
  - [sourced] VALD shows no public price; pricing is by sales call. (https://valdperformance.com)
  - [assumption] Browsers deliver accelerometer samples at about 60 Hz on typical phones, so a flight time of about 0.5 s is resolved to roughly 2 cm of height before interpolation.
  - [assumption] Three jumps per player for a squad of 20 fit in about 5 minutes of warm-up, because everyone jumps at once on their own phone.
  - [assumption] Business: free for players; coach plan around 30 to 50 RON per month per squad; school sports clubs and ONSS teams as a second market.
  - [assumption] The build fits in 40 hours for a team of 3 to 5.

#### L3-5 Sertarul (cluster 4)

Old phones from the family drawer become a school's or club's training kit: laid on cones and synced over Wi-Fi, they act as camera timing gates for the 50 m sprint and the 5x10 m shuttle and as reaction lights for agility drills, with every time logged per player on the coach's laptop.

- **User:** A PE teacher or youth coach with no equipment budget, and the teen who trains hard but cannot see progress measured in tenths of a second.
- **Deepest pain:** Timing gates and light-reaction kits are bought by pro clubs; a Romanian school gym has a stopwatch and the teacher's thumb, so sprint and shuttle times carry the teacher's reaction error, nobody trusts a small improvement, and the teen who worked all month sees the same number and gets bored of drills. Meanwhile every family has one or two old phones in a drawer doing nothing.
- **Demo wow:** Four phones lie on the demo table. One click and they light up in random order; a juror slaps each one as it lights, and the laptop shows each reaction time live and a final score. Then a team member sprints past a phone set as the finish gate: the start phone heard the whistle, the finish phone saw the body cross its line, and the time appears on the laptop with the measured clock difference between the two phones shown beside it.
- **Needs beyond the stack:** 3 to 5 spare phones and a shared Wi-Fi or hotspot; HTTPS for camera and microphone access; a realtime channel between phones (for example Supabase Realtime or a small WebSocket server, since serverless routes do not hold sockets); the Web Audio API for whistle detection; screen wake lock so the phones stay lit. No paid API, no native app.
- **40-hour plan:**
  - hours 0-3: go/no-go spike. C (backend, realtime) gets 3 phones and a laptop into one session over a realtime channel and measures clock offset with repeated round-trip pings. A (lead, vision) detects a body crossing a vertical line in the phone camera by frame differencing and measures the browser camera's real frame rate. B (frontend) builds a full-screen light page that flashes and records the touch time. D (validation and pitch) calls a PE teacher and a coach: which timed tests and drills they run, how they time them today.
  - hours 3-12: C builds clock sync (offset and drift per phone, re-synced every few seconds) and the event log. A builds the finish gate (crossing time interpolated between frames) and the start trigger (whistle onset through the microphone with the Web Audio API, or a tap). B builds the drill builder: sprint, 5x10 m shuttle, random reaction lights, and the roster queue.
  - hours 12-20: B builds the coach laptop view (live times, per-player history, class or squad table) and the teen's own progress page. C handles a phone dropping out and rejoining. A adds a guard against false triggers (a second person walking past, a shadow). Sleep in shifts.
  - hours 20-28: validation. D and E (optional, testing) time at least 20 runs with volunteers from other Junior teams three ways at once: the phone gates, a hand stopwatch, and a slow-motion video of the finish line counted frame by frame; A and C report the spread of each. D shows the drills to a coach over video call.
  - hours 28-34: fix what validation found; C seeds a sample class with sample times, labelled as sample; B tunes the light page so it reads in daylight; D builds the pitch: the drawer story, the error table against the stopwatch, the cost of a kit.
  - hours 34-38: code freeze, push to GitHub, three timed rehearsals with the real phones, recorded fallback.
  - hours 38-40: buffer; upload slides as Junior_TeamName.
- **Closest existing:**
  - [VALD (SmartSpeed timing gates)](https://valdperformance.com) *(in file 02)*: Pro timing gates sold by sales call with no public price. Sertarul builds the same job out of phones a family already owns, and logs times per student for a whole class.
  - [HomeCourt (NEX Team)](https://www.homecourt.ai/pricing) *(in file 02)*: One phone camera runs basketball drills for one player on a subscription. Sertarul is a network of several phones acting as equipment for a coach and a group.
  - [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt) *(in file 02)*: A network of phones that referees close calls in casual sports. Sertarul uses a phone network for timing and reaction training, tied to the school's official sprint and shuttle tests.
  - [XbotGo](https://xbotgo.com) *(in file 02)*: A bought AI camera that films youth games. Sertarul needs no purchase and measures times, not video.
- **Claims:**
  - [sourced] In high school PE, speed is tested by a 50 m sprint from a low start, or the 5x10 m shuttle where there is no room (page published 2017, read as a search extract). (https://www.efsdoc.ro/evaluare-2/evaluare-elevi/descrierea-probelor/probe-liceu/)
  - [sourced] Trace's team plan costs 150 USD per month billed as 1,800 USD per year, camera included. (https://www.traceup.com)
  - [sourced] XbotGo Chameleon starts at 254.99 USD. (https://xbotgo.com)
  - [assumption] A browser camera runs at about 30 fps on an old phone, so a single crossing is placed within about 33 ms before interpolation.
  - [assumption] Hand timing with a stopwatch adds an error of about 0.1 to 0.3 s per run.
  - [assumption] Clock sync between phones over Wi-Fi holds within about 10 to 20 ms.
  - [assumption] A kit of 4 old phones costs the club 0 RON because families donate them.
  - [assumption] Business: free core app; a school or club plan around 200 RON per year for unlimited classes and drill history.
  - [assumption] The build fits in 40 hours for a team of 3 to 5.

### Lens 4: UTCN professor on the jury

#### L4-1 SaltLab: the phone as a force plate (cluster 1)

A web app that turns a phone clipped to the athlete's belt into a jump-testing instrument for return-to-sport decisions: it computes countermovement jump height two independent ways from the accelerometer (flight time and impulse) and checks both against slow-motion video from a second phone.

- **User:** Kinetoterapeuți in small Romanian sports-rehab clinics (for example in Cluj) who decide when an athlete back from an ACL or ankle injury can play again, and the youth-club coaches who get that athlete back.
- **Deepest pain:** The return-to-sport call is made by eye and by the calendar, because the instruments that measure jump height and left-right asymmetry (force plates from VALD or Hawkin) are sold only through a sales call and none of the 12 Romanian clinic sites in our research names one (5 of them checked only shallowly). A wrong call can mean a re-injury for the athlete and a lost patient for the clinic.
- **Demo wow:** A juror clips a phone to their belt and jumps three times. Right after each landing the screen shows the five jump phases on the acceleration curve and three heights side by side (accelerometer flight time, accelerometer impulse, slow-motion video reference), then a Bland-Altman chart of the 60 plus jumps the team recorded during the hackathon, with bias and limits of agreement in centimetres. The point the jury sees: this is a measuring instrument with a stated error, not a skeleton overlay counting reps.
- **Needs beyond the stack:** HTTPS for the phone page (motion sensors need a secure context; iOS Safari also needs a permission tap), a second phone that records slow motion at 120 or 240 fps, an elastic or running belt to hold the phone at the lower back, a tape measure. No paid API, no extra electronics.
- **40-hour plan:**
  - hours 0 to 3, go/no-go spike (whole team): open a test page over HTTPS on every team phone and log the real DeviceMotion sample rate and jitter, the slow-motion frame rate each phone records (120 or 240 fps), and whether iOS asks for motion permission. Pick the best phone as the belt sensor. Fallback if the rate is below about 50 Hz: use flight time from the slow-motion video as the main measure and the accelerometer only for phase detection.
  - hours 3 to 12: A (lead, ML and Next.js) writes the signal pipeline in TypeScript: gravity calibration during quiet stance, low-pass filter, phase state machine (stance, unweighting, braking, propulsion, flight, landing), flight-time height h = g t^2 / 8 with interpolated threshold crossings, impulse method v = integral of (a - g) dt and h = v^2 / (2g). B builds the Next.js phone capture page (start button, live trace, upload to the laptop). C builds the slow-motion reference tool: load a clip, step frame by frame, mark take-off and landing frames, flight time from the known fps. D contacts 3 to 5 Cluj kinetoterapeuți and PE teachers (clinic sites listed in file 02) and books two 10-minute calls.
  - hours 12 to 20, data block: team members and willing participants each do 5 two-leg and 5 single-leg jumps with the belt phone while the second phone films in slow motion; target 60 plus jumps. A and C compute agreement per method (mean bias, limits of agreement). B builds the clinician view: jump history per athlete, limb symmetry index left versus right, PDF export. Sleep in two shifts.
  - hours 20 to 28: fix the method with the larger error (likely integration drift or a bad quiet-stance baseline), rerun the agreement analysis and freeze the numbers. D runs the validation calls and writes down the clinicians' own words on how they decide return-to-sport today and what they would pay. E (if the team has 5) or D: pitch slides and one business slide (price per clinic per month next to the price of one session).
  - hours 28 to 36: polish the demo screen (phase chart, three numbers, Bland-Altman), record a backup video of the whole demo, write the README with the formulas and the measured error, push to GitHub. One person attends each mandatory training.
  - hours 36 to 40: two full rehearsals of the 5-minute demo (about 2 minutes of wow, the rest for Q&A) and of the pitch; prepare answers on sample rate, drift, phone placement and what the error means clinically; upload slides as Junior_TeamName; final GitHub push.
- **Closest existing:**
  - [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com) *(in file 02)*: VALD sells force plates and testers sold by sales call to pro teams and clinics; SaltLab uses the phone the clinician already owns and publishes its own measured error instead of claiming lab grade.
  - [Hawkin Dynamics](https://www.hawkindynamics.com) *(in file 02)*: Wireless force plates that must be bought; SaltLab needs no hardware purchase and is aimed at small Romanian clinics that show no measurement devices at all.
  - [Kinvent](https://www.kinvent.com) *(in file 02)*: Kinvent's value depends on buying several proprietary sensors; SaltLab is one phone plus a belt, and the second phone is only the validation reference.
  - [Plantiga](https://plantiga.com/) *(in file 02)*: Plantiga measures post-clearance movement with sensor insoles for teams; SaltLab targets the clearance test itself with no insoles.
  - [Cadence (Devpost winner)](https://devpost.com/software/cadence-rsoatd) *(in file 02)*: Cadence builds pressure insoles for high-school runners; SaltLab builds no hardware and centres on a jump test validated against an independent reference.
  - [Centrokinetic Kinetoterapie Online (Physitrack/PhysiApp)](https://centrokinetic.ro/kinetoterapie-online) *(in file 02)*: Centrokinetic's online offer sends video exercises with no measurement; SaltLab produces a number in centimetres and a left-right symmetry index the clinician can track.
- **Claims:**
  - [sourced] VALD shows no public price for its testing hardware (sales call). (https://valdperformance.com)
  - [sourced] Hawkin Dynamics shows no public price for its force plates (sales call). (https://www.hawkindynamics.com)
  - [sourced] One individual kinetoterapie session costs 170 RON at HC Kinetic in Cluj-Napoca. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] A 15-minute computerised gait analysis (Walker View) costs 500 RON at Kinomed, so Romanian clients already pay for instrumented tests. (https://kinomed.ro/tarife/)
  - [assumption] A phone browser delivers motion samples at about 60 Hz.
  - [assumption] At 60 Hz flight time is resolved to about 17 ms, about 2 cm of height for a 0.5 s flight before interpolation (dh/dt = g t / 4).
  - [assumption] Slow motion at 240 fps resolves flight time to about 4 ms, about 0.5 cm of height.
  - [assumption] 60 plus jumps can be recorded in one 8-hour data block.
  - [assumption] The time blocks in the build plan are estimates; nobody on the team has timed these builds.
  - [sourced] The technical demo lasts 5 minutes including Q&A. (https://docs.google.com/document/d/14m1prMCR6QMAwUpg0GNpI0uLZt19dakQ/mobilebasic)

#### L4-2 Doi Ochi: two-phone stereo knee screening (cluster 7)

Two phones on stands act as a calibrated stereo camera pair: each finds the hip, knee and ankle with in-browser pose estimation, the laptop triangulates them into true 3D, and a kinetoterapeut gets the knee valgus angle during squats and landings that a single camera gets wrong whenever the athlete is not square to it.

- **User:** Kinetoterapeuți and club physios screening youth athletes (football, handball, basketball) for the knee collapsing inward on squats and landings, a pattern they watch for around ACL injury, and checking knee range of motion after surgery.
- **Deepest pain:** 3D motion capture is a lab instrument: none of the 12 Romanian clinic sites in our research names any motion capture. Single-camera apps are cheap, but even funded ones are reported to output impossible angles and to need perfect conditions, because one camera cannot see depth. So valgus is judged by eye, and an at-risk athlete goes unnoticed until the injury.
- **Demo wow:** The team holds up a phantom leg: two rulers joined by a hinge in a V set to 90 degrees with a printed protractor, held with the bisector of the V on the turning axis, then slowly turns it away from the cameras. On screen, the single-camera angle is expected to drift well away from 90 (about 60 at a steep turn, to be observed) while the stereo angle stays near 90 (target error under 5 degrees, to be measured). Then a juror does three squats and sees the 3D skeleton they can rotate with the mouse plus their valgus angle per repetition.
- **Needs beyond the stack:** Two phones plus a laptop, two phone stands or stacks of books at about hip height, a cardboard box measured with a tape for calibration, two rulers and a printed protractor for the phantom. HTTPS for camera access. Optional npm libraries: @mediapipe/tasks-vision (Apache-2.0), a small linear-algebra package. No paid API.
- **40-hour plan:**
  - hours 0 to 3, go/no-go spike: A runs MediaPipe Pose Landmarker in the browser on two team phones and logs frames per second; B tests sending landmarks over WebSocket to the laptop on the venue Wi-Fi or a phone hotspot. Fallback if live is too slow: both phones record video, the laptop runs pose offline on both clips and syncs them on a hand clap found in the audio tracks.
  - hours 3 to 12: A (lead, FTC camera experience) writes calibration by the Direct Linear Transform: build a calibration object (a cardboard box of measured size giving at least 6 non-coplanar points, since an opaque box shows at most 7 corners; extra marks on its faces help), click the points in each view, solve the 11 camera parameters per phone by least squares, then triangulate each keypoint from two views by linear least squares (ml-matrix or a small SVD in TypeScript). B builds time sync: each landmark frame carries a phone timestamp corrected by a ping-based clock offset to the laptop (offset = server time minus the midpoint of send and receive). C builds the phantom (two rulers, a hinge or tape, printed protractor) and the 3D viewer page (three.js or a plain canvas). D starts validation contacts with 3 to 5 Cluj kinetoterapeuți and club physios.
  - hours 12 to 20: measurement block: phantom at 30, 60, 90, 120 degrees, each at 0, 30 and 60 degrees of rotation away from the camera plane, 5 readings each; record single-camera 2D angle error versus stereo error in a table. A computes reprojection error of the calibration as a quality check shown in the app. B and C build the screening screen: squat and single-leg squat, valgus angle per repetition, left versus right. Sleep in two shifts.
  - hours 20 to 28: improve the weakest link found in the table (usually calibration clicks or frame sync), add a one-minute calibration wizard, run the human test on team members (10 squats each). D runs two validation calls and records what the physios do today and which test they would replace. E (if 5) or D: pitch and business slide.
  - hours 28 to 36: freeze numbers, make the error-versus-rotation chart the hero of the demo, record a backup video, README with the DLT and triangulation equations written out so every team member can derive them on a whiteboard, push to GitHub. Mandatory trainings covered.
  - hours 36 to 40: two rehearsals of demo and pitch, Q&A drill on calibration, sync error, why two cameras beat one, what valgus does and does not predict; upload slides as Junior_TeamName; final push.
- **Closest existing:**
  - [Sportsbox AI (Sportsbox 3D Golf)](https://www.sportsbox.ai/pricing) *(in file 02)*: Sportsbox infers 3D from a single phone camera and its users report impossible metrics; Doi Ochi measures depth geometrically with two calibrated views and shows its error against a physical phantom.
  - [Kemtai](https://kemtai.com) *(in file 02)*: Kemtai guides exercises with one webcam for care providers; Doi Ochi is an assessment instrument that reports an angle with a stated error, not an exercise coach.
  - [Exer (Exer Health / Exer Scan)](https://www.exer.ai) *(in file 02)*: Exer analyses movement from one phone, tablet or webcam behind a provider code; Doi Ochi uses two phones to remove the out-of-plane error a single view cannot.
  - [Kinomed Walker View (in-clinic gait analysis)](https://kinomed.ro/tarife/) *(in file 02)*: Walker View is an installed device in one Bucharest clinic at 500 RON per 15-minute test; Doi Ochi runs on two phones any clinic already has.
  - [RecoverX (Devpost winner)](https://devpost.com/software/recoverx) *(in file 02)*: RecoverX watches post-surgery physio with one laptop camera and gives voice feedback; Doi Ochi does not count or coach, it measures a 3D angle and proves the measurement.
  - [Ragnor (Devpost winner)](https://devpost.com/software/ragnor-xw2ejl) *(in file 02)*: Ragnor targets injury prevention for high schools without athletic trainers; Doi Ochi supplies the measured screening angle such a programme would need rather than a risk dashboard.
- **Claims:**
  - [sourced] A 15-minute computerised gait analysis (Walker View) costs 500 RON at Kinomed. (https://kinomed.ro/tarife/)
  - [sourced] Sportsbox AI costs 9.17 to 33.33 USD per month billed annually for its paid tiers. (https://www.sportsbox.ai/pricing)
  - [sourced] MediaPipe Pose Landmarker runs officially in the browser, so the pose step needs no server GPU. (https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker)
  - [assumption] At 30 fps per phone, frame sync error is up to about 17 ms before timestamp correction, small for slow squats and borderline for drop landings.
  - [assumption] Calibrating both phones with the box takes under 2 minutes per session.
  - [assumption] Stereo angle error under 5 degrees on the phantom.
  - [assumption] The phantom measurement block (60 readings) fits in about 3 hours.
  - [assumption] Knee collapsing inward on landing is a sign kinetoterapeuți use when screening for ACL injury risk.
  - [assumption] The time blocks in the build plan are estimates; nobody on the team has timed these builds.

#### L4-3 Fotofiniș: photo-finish timing gates from phones (cluster 3)

Two or more phones become synchronised timing gates for sprints and shuttle runs: each phone builds a slit-scan photo-finish image from one column of camera pixels, detects the crossing with sub-frame interpolation, and the laptop merges the times using clocks synchronised over Wi-Fi with a measured error bound.

- **User:** PE teachers in Romanian schools who time a class of about 30 students on the sprint and shuttle tests, and youth athletics or football coaches who track sprint speed over a season.
- **Deepest pain:** Times are taken by hand with a stopwatch and written on paper, so tenths of a second, which decide a grade, a team selection or a close finish at a school competition, depend on the teacher's reaction time, and a disputed finish has no evidence. Electronic timing gates are pro equipment sold by sales call.
- **Demo wow:** A team member runs 4 m across the front of the room through two phone gates; a second later the screen shows the photo-finish strip (time runs left to right, the runner visible crossing the line) with the time in hundredths of a second and a badge with the clock agreement between the two phones measured two minutes earlier. Then the recorded corridor race between two runners plays as the main evidence: their photo-finish strip with the gap in hundredths, beside the three hand-stopwatch times team members took for the same race, showing their spread.
- **Needs beyond the stack:** Two or more phones on stands or taped to chairs, a laptop as the hub, a phone hotspot as a fallback network, a tape measure to mark 10 m. HTTPS for camera and microphone. requestVideoFrameCallback support varies by browser (to be checked in the spike). No paid API.
- **40-hour plan:**
  - hours 0 to 3, go/no-go spike: A measures each phone's real camera frame rate and frame timestamps in the browser (requestVideoFrameCallback where available) and the round-trip time from phone to laptop on the venue Wi-Fi and on a phone hotspot. Fallback if Wi-Fi jitter is large: a single finish phone that hears the start beep with its microphone, corrected for the speed of sound (10 m adds about 29 ms).
  - hours 3 to 12: A writes the clock sync (Cristian's algorithm: 50 pings, keep the one with the smallest round trip, offset = laptop time minus the midpoint of send and receive, error bound = half that round trip) and shows the bound live. B writes the gate: one pixel column across the lane, per-frame difference against a background column, crossing frame plus linear interpolation of the covered fraction for sub-frame timing, and the slit-scan image built column by column. C builds the Next.js race screen (lanes, start, splits, photo-finish viewer) and student list import from a CSV. D contacts 3 to 5 PE teachers and athletics coaches in Cluj for validation calls.
  - hours 12 to 20, measurement block: (1) sync error measured directly: both phones film the laptop screen flashing a frame counter, 50 flashes, compare their corrected timestamps; (2) 30 runs over 10 m timed by the gates and by three hand stopwatches at once; record the spread. B and C add splits with a middle gate and the shuttle-run mode. Sleep in two shifts.
  - hours 20 to 28: fix false triggers (shadows, a waving arm) with a minimum blob height in the column; rerun the measurements and freeze the table. D runs validation calls and asks how teachers time tests now and what a disputed result costs them. E (if 5) or D: pitch and business slide (per-school licence compared to buying gates).
  - hours 28 to 36: demo polish, backup video of a real race, README with the sync algorithm and the error budget (frame period, interpolation, clock offset, sound delay), GitHub push, mandatory trainings covered.
  - hours 36 to 40: two rehearsals of demo and pitch, Q&A drill on clock sync, rolling shutter, frame-rate jitter and what happens on bad Wi-Fi; upload slides as Junior_TeamName; final push.
- **Closest existing:**
  - [VALD SmartSpeed (timing gates, part of VALD's range)](https://valdperformance.com) *(in file 02)*: SmartSpeed is proprietary gate hardware sold by sales call to teams and institutes; Fotofiniș uses phones the school already has and outputs a photo-finish image as evidence, not only a number.
  - [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt) *(in file 02)*: Trophy is a network of phones that settles close calls in casual sports; Fotofiniș is a timing instrument whose core is a measured clock-synchronisation error and sub-frame timing, aimed at school sprint tests.
  - [REFSIX](https://refsix.com/) *(in file 02)*: REFSIX logs football matches on a referee's watch; Fotofiniș times and photographs crossings for athletics and fitness tests.
  - [Foxtenn](http://www.foxtenn.com/company) *(in file 02)*: Foxtenn is installed multi-camera line calling for pro tennis tournaments; Fotofiniș brings the same idea of camera evidence to a school corridor with two phones.
- **Claims:**
  - [sourced] VALD shows no public price for its timing gates and other hardware (sales call). (https://valdperformance.com)
  - [assumption] Hand stopwatch times differ from each other by tenths of a second on short sprints.
  - [assumption] Phone clocks can be synchronised over Wi-Fi to within about 10 ms using the smallest-round-trip ping.
  - [assumption] At 30 fps one frame is 33 ms; interpolating the covered column fraction can bring crossing time error to about 5 ms.
  - [assumption] Sound takes about 29 ms to travel 10 m, which the single-phone fallback must correct.
  - [assumption] A class of 30 students can be timed in one 50-minute lesson with gates and an imported student list.
  - [assumption] The time blocks in the build plan are estimates; nobody on the team has timed these builds.

#### L4-4 Auzi Mingea: hear where the ball is (cluster 21)

One phone filming an amateur table-tennis, futsal or basketball game tracks the ball in the browser, maps it onto the court with a homography, and turns its position and bounces into live spatial audio, so a blind or low-vision spectator with headphones can follow the play without a human describer or stadium tracking hardware.

- **User:** Blind and low-vision people who want to follow a live amateur or school game (a sibling's match, a school tournament, their own club), and the clubs or schools that host them.
- **Deepest pain:** Live sport for blind fans exists only at the top: Action Audio needs Hawk-Eye-class ball tracking that only big tournaments install, and the other services need a human describer for every match, in one case Italian only and limited to a number of users. At a school or amateur game a blind spectator gets nothing and depends on someone beside them narrating.
- **Demo wow:** A juror puts on headphones and closes their eyes while two team members play a slow table-tennis rally. The juror points left or right as the sound moves and says when the ball bounces; the screen shows the tracked trajectory on a top-down court and the measured end-to-end delay from camera to ear (target under 150 ms).
- **Needs beyond the stack:** A phone on a stand or a high shelf looking down on the play area, headphones (stereo is enough, HRTF works best with them), a table-tennis set or a foam ball and tape to mark a small court, a second phone to record the latency test. HTTPS for the camera. No paid API.
- **40-hour plan:**
  - hours 0 to 3, go/no-go spike: A films a rally with a team phone and tests ball detection in the browser (colour threshold in HSV plus frame differencing) at the real frame rate. Fallback if the small ball blurs too much: switch to a larger, slower ball (futsal or a foam ball on a tabletop court) for the demo and say so.
  - hours 3 to 12: A writes the tracker: detection, a constant-velocity Kalman filter to smooth and to predict through short occlusions, bounce detection from the sign change of the vertical image velocity. B writes the court mapping: click the 4 court corners once, compute the homography, convert ball pixels to court metres (exact only for points on the playing surface, so the position is exact at bounces and approximate in flight, which is enough for left-right audio). C writes the audio engine with the Web Audio API: a PannerNode with HRTF placed at the ball's court position, a short tick on each bounce, a distinct tone for a side change or a point. D contacts blind-sport and low-vision organisations or a special-education school in Cluj for validation and asks one person to try it.
  - hours 12 to 20, measurement block: (1) latency: a team member claps in view of the camera; record the clap's sound and the app's tick on a second phone and measure the gap in the audio waveform, 30 trials; (2) tracking recall: label ball positions by hand in 300 frames of a recorded rally and count detections within 5 cm on the court; (3) listening test: 5 blindfolded team members or volunteers say left, centre or right for 40 sound positions. Sleep in two shifts.
  - hours 20 to 28: cut latency (smaller processing resolution, skip frames when behind), tune bounce sounds with the listening-test results, add a commentary layer that reads the score aloud with the Web Speech API. D runs validation with at least one blind or low-vision user if reachable and writes down their words. E (if 5) or D: pitch and business slide (free for spectators, paid by the club or the school sports event).
  - hours 28 to 36: freeze the measured table (latency, recall, listening accuracy), backup video of a real rally with the audio recorded binaurally, README with the homography and Kalman equations, GitHub push, mandatory trainings covered.
  - hours 36 to 40: two rehearsals; Q&A drill on occlusion, false detections, latency budget, why the homography is exact only on the court plane, and why audio position beats a narrated description; upload slides as Junior_TeamName; final push.
- **Closest existing:**
  - [Action Audio (AKQA / Tennis Australia / Monash)](https://action-audio.com/how-it-works) *(in file 02)*: Action Audio turns Hawk-Eye electronic line-calling data into spatial audio, so it exists only where that hardware is installed; Auzi Mingea gets the ball position from one phone camera at any amateur venue.
  - [Connect Me Too](https://www.connectmetoo.it/?lang=en) *(in file 02)*: Connect Me Too streams a live human describer, priced per venue by proposal and Italian only; Auzi Mingea needs no describer and carries position through sound, not words.
  - [Hear Sport](https://www.hearsport.com/) *(in file 02)*: Hear Sport relies on human commentators per match; Auzi Mingea is automatic and works where no commentator would ever be booked.
  - [FIFA Audio Description app](https://vi.ie/how-to-use-the-fifa-audio-description-app/) *(in file 02)*: The FIFA app streams World Cup commentary that runs about a minute ahead of TV; Auzi Mingea is live in the room with a measured delay in milliseconds.
  - [CupVoice (Devpost)](https://devpost.com/software/cupvoice) *(in file 02)*: CupVoice turns match events from data into audio and captions; Auzi Mingea creates its own ball data from a camera and places it in space.
  - [Matchday: Accessible Football (Devpost)](https://devpost.com/software/matchday-accessible-football-with-webmcp) *(in file 02)*: Matchday reads scores and fixtures by voice; Auzi Mingea follows the live ball itself.
- **Claims:**
  - [sourced] Connect Me Too shows no public price: the organiser gets a tailored proposal (sales call). (https://www.connectmetoo.it/?lang=en)
  - [sourced] The FIFA Audio Description app's audio runs about a minute ahead of the live video, per a user review. (https://itunes.apple.com/us/rss/customerreviews/id=6745691218/sortBy=mostRecent/json)
  - [sourced] Juventus limits its audio-description service to a limited number of users. (https://www.juventus.com/en/allianz-stadium/directions-access/special-access/audio-description)
  - [assumption] End-to-end delay from camera to headphones under 150 ms.
  - [assumption] The three-part measurement block (latency, recall, listening test) fits in about 8 hours.
  - [assumption] The time blocks in the build plan are estimates; nobody on the team has timed these builds.

#### L4-5 Dovada: tamper-evident remote skill tests (cluster 29)

A web app that makes a self-filmed skill test (juggling count, agility drill, timed exercise) trustworthy for a coach far away: the server issues a fresh session with random prompts at random times (raise your left hand, raise your right hand) announced by audio chirps the filming phone plays, the player must answer each prompt on camera, and the verifier checks the chirps with a matched filter and the answers with pose estimation, so an old, replayed or sped-up video fails; the file hash is signed with a key kept in the phone's browser.

- **User:** Young players outside the big cities who want a club academy or a sports high school to look at them without travelling to a trial, and the coaches who receive their videos.
- **Deepest pain:** A coach cannot tell whether a phone clip is live, the player's own, or sped up, so self-filmed tests are ignored and the player must travel, or is never seen. Player-side apps that promise to put drills in front of clubs draw reviews saying nobody is ever picked.
- **Demo wow:** The team plays three clips of the same juggling drill: the genuine one passes, one sped up by 5 percent fails because the chirp spacing and pitch no longer match the issued session, and an old file re-submitted fails because its session expired. Then a juror tries to cheat live by playing an old clip on a laptop screen in front of the phone: the phone calls out new prompts, the person in the replayed clip does not raise the right hands at the right moments, and the verdict comes back rejected within seconds, with a timeline of prompts issued against answers seen.
- **Needs beyond the stack:** Phones with working speakers and microphones, a ball for the demo drill, HTTPS (camera, microphone and WebCrypto need a secure context), MediaRecorder support, which differs between iOS Safari and Android Chrome (to be checked in the spike). No paid API.
- **40-hour plan:**
  - hours 0 to 3, go/no-go spike: A checks that a phone can record video while playing short chirps through its own speaker, and that the chirps survive the phone's audio processing (echo cancellation, compression) in the uploaded file. Fallback if the speaker path is filtered: show the nonce as a sequence of coloured flashes on a second screen in view of the camera and detect them in the video.
  - hours 3 to 12: A writes the session and verifier: the server creates a random schedule of prompts (which hand, when) with a chirp of random frequency before each and an expiry time; the verifier cross-correlates the recording's audio with each expected chirp (order, spacing, pitch: a sped-up file compresses both) and runs MediaPipe pose on the frames after each chirp to check the right wrist rose above the shoulder within a set window (a replayed or re-timed video misses the new prompts). B writes the capture page: request a session, record with MediaRecorder while the phone plays the chirps and speaks the prompts, hash the file with SHA-256 and sign the hash with a non-extractable ECDSA key from WebCrypto, upload. C writes the coach dashboard: clip, verdict, spectrogram, skill count. D contacts 3 to 5 youth coaches and a sports high school in Cluj for validation calls.
  - hours 12 to 20, measurement block: record 40 genuine clips and build 40 attacks (speed changes of 2, 5 and 10 percent, old files re-submitted, old clips replayed on a screen in front of the phone, splices of two takes, video sped up with the original audio kept); measure detection rate and false rejections and plot them against the decision threshold. Sleep in two shifts.
  - hours 20 to 28: fix the weakest attack class found (likely small speed changes), add a simple skill counter for one drill if time allows (bounces counted from the audio impacts), freeze the table. D runs validation calls and records whether coaches would act on a verified clip. E (if 5) or D: pitch and business slide (free for players, paid by academies that receive applications).
  - hours 28 to 36: demo polish, backup video, README with the threat model (protected: old files, screen replays and speed changes, because the answers to fresh random prompts must appear on time; not protected: a better player standing in for the applicant, so a face check would come later), GitHub push, mandatory trainings covered.
  - hours 36 to 40: two rehearsals; Q&A drill on the threat model, why chirps alone prove nothing (the phone plays them into any recording, so the on-camera answers carry the proof), matched filters, key storage in the browser; upload slides as Junior_TeamName; final push.
- **Closest existing:**
  - [aiScout (ai.io)](https://ai.io) *(in file 02)*: aiScout scores phone-filmed drills with AI to put players in front of clubs; Dovada does not score talent, it proves the clip is live, unedited and at real speed, which any scoring needs first.
  - [SciSports (Elevate)](https://www.scisports.com/pricing) *(in file 02)*: Elevate sells players a video profile for recruiters; Dovada adds verification evidence to each test clip rather than hosting a profile.
  - [Onform](https://www.getonform.com/pricing) *(in file 02)*: Onform is a video analysis tool for athletes and coaches with no claim about whether a clip is genuine; Dovada's product is the proof.
  - [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt) *(in file 02)*: Trophy uses phones to settle close calls in a casual game; Dovada protects a recorded test against manipulation after the fact.
- **Claims:**
  - [sourced] SciSports Elevate costs 150 EUR per year (Gold) or 325 EUR per year (Elite) for players. (https://www.scisports.com/pricing)
  - [sourced] aiScout shows no public price (sales call). (https://ai.io)
  - [assumption] A 5 percent speed-up is detectable from chirp spacing and pitch in a phone recording.
  - [assumption] Verifying one 30-second clip takes under 10 seconds in the browser.
  - [assumption] Recording 40 genuine clips and building 40 attacks fits in one 8-hour block.
  - [assumption] A raised-hand answer can be checked by pose within a window of about 2 seconds after each prompt.
  - [assumption] The time blocks in the build plan are estimates; nobody on the team has timed these builds.

### Lens 5: Startup investor at the Gala

#### L5-1 Sala x4 (cluster 16)

A kineto clinic tool where one therapist runs three or four patients at once, each on their own individual programme filmed by a phone on a stand, while a laptop wall shows every patient's live skeleton, counts reps and holds, and lights up the patient who needs the therapist right now.

- **User:** Kinetoterapeuți and the owners of small private kineto clinics in Romania (buyer: the clinic owner; daily user: the therapist; patients in the later, active stage of rehab).
- **Deepest pain:** A clinic's income is capped by the therapist's hours. HC Kinetic sells an individual hour at 170 RON and a group session at 120 RON (sourced). Our reading, not yet checked with clinics: in a group class everyone does the same exercises and form is watched only loosely, owners struggle to hire more therapists, and much of an individual session goes to counting reps for a patient who is already doing it right, so the waiting list grows.
- **Demo wow:** Two teammates exercise live in front of two phones, each on a different programme (squat, shoulder hold), while two more tiles play recorded patient streams; the third teammate plays the therapist. The laptop wall shows four live skeletons with rep and hold counters; one live teammate lets his knee cave in, his tile turns red with the angle on screen, the 'therapist's' phone buzzes with 'Pacient 3: genunchiul stâng intră spre interior', and the corner of the wall shows what that hour earned the clinic compared with one individual session.
- **Needs beyond the stack:** Phones need HTTPS to open the camera in the browser (a local certificate or a tunnel), a small WebSocket relay process running on the laptop, a phone hotspot or shared Wi-Fi, and 2 phone stands. Vibration alerts work on Android Chrome only. No paid API.
- **40-hour plan:**
  - Roles: A = lead (Next.js, WebSocket, pose pipeline), B = front end (wall and builder), C = pose geometry and rules, D = validation, calls and pitch. With 3 people, A takes C's rules and B takes D's calls and pitch; a 5th person owns the validation counts and the demo fallback recordings.
  - hours 0 to 4 (all): pick 4 exercises with written rules (target angle, hold time, tempo, the one error to catch for each), set up Next.js routes /pacient (phone) and /sala (laptop wall), start a small WebSocket relay on the laptop, phones join the same hotspot over HTTPS. D calls or messages 3 Cluj clinics from file 02 on Friday during opening hours, with kinetoterapeuți the team already knows as the fallback, and writes their answers down word for word.
  - hours 4 to 14: person C runs MediaPipe Pose Landmarker on the phone page and turns landmarks into joint angles, rep and hold detection with hysteresis; person A sends only landmarks (not video) at about 15 Hz through the relay and keeps per-patient session state; person B builds the 2x2 wall of live skeleton tiles.
  - hours 14 to 24: C writes the per-exercise error rules (knee valgus, trunk lean, range of motion not reached); A builds the 'who needs you now' priority queue and the alert to the therapist's phone; B builds the therapist's programme builder (exercises, targets, sets per patient); D records two clean patient streams to replay on the wall during the demo.
  - hours 24 to 32: end-of-session report per patient (reps done, range of motion per set, errors with timestamps) the therapist can print; A and C count reps by hand on 50 reps per exercise and compare with the app, and measure alert latency, to put real numbers on a slide.
  - hours 32 to 38: demo hardening: 2 live phones on stands plus 2 recorded streams, lighting test, all four tiles from recordings as fallback if the hotspot fails; D builds the pitch with the clinic money slide and the Cluj go-to-market.
  - hours 38 to 40: two full rehearsals of demo plus pitch, push to GitHub, upload slides as Junior_TeamName.
  - Hard part a UTCN teacher can probe: running several live pose streams into one view with a stable per-patient state machine, rule thresholds that do not flicker, and a measured end-to-end alert latency.
- **Closest existing:**
  - [Physitrack (PhysiApp / Physitrack clinician app)](https://www.physitrack.com/pricing) *(in file 02)*: Physitrack sends video exercise programmes home and gives no form feedback; Sala x4 works inside the clinic, watches the movement live and raises the therapist's capacity rather than the patient's homework.
  - [Kemtai](https://kemtai.com) *(in file 02)*: Kemtai is one person in front of one webcam, sold to US care providers by demo; Sala x4 is many patients for one therapist in the same room, priced per therapist for Romanian clinics.
  - [Centrokinetic "Kinetoterapie Online"](https://centrokinetic.ro/kinetoterapie-online) *(in file 02)*: Centrokinetic resells a foreign home-video app to its own diagnosed patients; Sala x4 is a Romanian in-clinic tool any small clinic can use on its existing patients.
  - [RecoverX (Devpost winner)](https://devpost.com/software/recoverx) *(in file 02)*: RecoverX watches one patient at home through a laptop camera; Sala x4 watches several patients at once in the clinic and routes the therapist's attention, which none of the Devpost rehab winners do.
  - [PhysioGuard (Devpost winner)](https://devpost.com/software/physioguard) *(in file 02)*: PhysioGuard links the prescription to home exercise tracking for one patient; Sala x4 is about clinic throughput and money per therapist hour.
- **Claims:**
  - [sourced] HC Kinetic (Cluj) lists 170 RON for an individual kinetoterapie session and 120 RON for a group session (50 minutes). (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Kinomed (Bucharest) lists 400 RON for a 45 minute individual kinetoterapie session. (https://kinomed.ro/tarife/)
  - [sourced] Physitrack charges $23.99 per practitioner per month for its home exercise programme product. (https://www.physitrack.com/pricing)
  - [sourced] Cliniko charges $45 per month for one practitioner. (https://www.cliniko.com/pricing/)
  - [sourced] Colegiul Fizioterapeuților din România had 9,134 members licensed (avizați) for 2025 at 31.12.2025, 719 of them in the Sălaj, Cluj, Bistrița-Năsăud college (read in a search extract of the report, not opened as a page). (https://colegiulfizioterapeutilor.ro/wp-content/uploads/2026/06/Raport-de-activitate-si-gestiune-al-colegiului-national-pentru-anul-2025.pdf)
  - [assumption] A clinic could price a checked individual programme inside a group of three at about 140 RON per patient, so one therapist hour earns about 420 RON instead of 170 RON.
  - [assumption] If one therapist moves 8 hours a week to this format, the clinic earns roughly 8,000 RON more per month per therapist (8 x 250 RON x 4 weeks).
  - [assumption] Price: 250 RON per therapist per month, about 3 percent of the extra revenue above. At an exchange rate of roughly 4.5 to 5 RON per dollar this is about 50 to 55 dollars, so above Physitrack's 23.99 dollars and Cliniko's 45 dollars per seat; it is priced on the clinic's gain, not on those tools.
  - [assumption] About 40 percent of licensed physios work in private outpatient settings where this applies, giving about 3,650 seats and about 11 million RON per year at 250 RON a month if all adopted (Romania SAM).
  - [assumption] Year one in Cluj: 50 paying therapists out of the 719 licensed in the Sălaj, Cluj, Bistrița-Năsăud college, about 150,000 RON per year.
  - [assumption] The build fits in about 40 hours for 3 to 5 people with MediaPipe in the browser; frame rate on the team's phones is not yet measured.

#### L5-2 HopLab (cluster 11)

A phone on a stand plus four tape marks on the floor turns any small kineto clinic into a return-to-sport testing lab: it measures hop distance in centimetres (single hop first, triple and crossover hops later), the knee angle on landing and the left-right symmetry, and produces a clearance report the clinic can sell as a computerised evaluation.

- **User:** Small Romanian kineto clinics with sports patients (buyer: clinic owner) and their patients after an ACL or ankle injury who ask 'can I play again?'.
- **Deepest pain:** The clinic has nothing objective to sell or to show at the moment of 'can I go back to the pitch?': measuring hardware (force plates, dynamometers) is sold by sales call with no public price, and a dedicated gait machine is what lets a Bucharest clinic charge 500 RON for 15 minutes. A small clinic in Cluj loses that evaluation revenue and its credibility with clubs, and the athlete goes back on a therapist's guess.
- **Demo wow:** A teammate hops on the left leg, then the right. The screen shows 1.62 m and 1.38 m, a symmetry of 85 percent and 'Nu este gata de teren' in red, with the landing frame where the knee drops inward. A jury member then checks the same hop with a tape measure on the floor, and the one-page clinic report opens on screen as a PDF seconds later.
- **Needs beyond the stack:** A phone stand, masking tape and a tape measure; HTTPS for the camera on the phone. No printer (the report is a PDF). No paid API, no dataset.
- **40-hour plan:**
  - Roles: A = lead (event detection, scoring), B = front end (test flow, report), C = geometry (homography, knee angle), D = validation, calls and pitch. With 3 people, A takes the validation runs and B takes the calls and pitch; a 5th person builds the patient history view and runs the stretch tests.
  - hours 0 to 5 (all): fix the protocol with the single hop as the core test (triple hop, crossover hop, 6 m timed hop and single-leg squat are stretch goals), tape a 2 m by 1 m rectangle on the floor as the calibration, set up the Next.js pages /test (phone) and /raport (laptop). D calls 3 clinics from file 02 that sell evaluations on Friday during opening hours (kinetoterapeuți the team knows as the fallback) and asks what they would charge for the evaluation and pay for the tool.
  - hours 5 to 15: person C computes a floor homography from the 4 tape corners clicked once on the camera image, so any foot landmark on the floor maps to centimetres; person A detects take-off and landing frames from heel and toe landmark speed; person B builds the test flow (pick test, leg, attempt 1 to 3, best of 3).
  - hours 15 to 24: C adds the 2D knee angle on landing (frontal plane projection angle) and, if time allows, the stretch tests; A computes the limb symmetry index per test and a cleared or not cleared verdict against a threshold the clinician sets; B designs the one-page Romanian report with the clinic's logo.
  - hours 24 to 31: validation block, run by D with A: 30 hops measured with a tape measure and with the app, mean and worst error in cm written on a slide; repeat at two camera distances to show where accuracy breaks.
  - hours 31 to 37: patient history view (symmetry going up week by week), PDF export, demo hardening with a recorded fallback clip; D turns the clinic answers into the money slide.
  - hours 37 to 40: rehearsal, GitHub push, slides upload.
  - Hard part a UTCN teacher can probe: the homography maps only the floor plane, so the claim is limited to distances on the floor (hop length, landing position); the knee angle is a 2D frontal projection, not a 3D joint angle, and the team shows its measured error instead of claiming clinical accuracy.
- **Closest existing:**
  - [VALD (ForceDecks, NordBord, SmartSpeed, DynaMo, ForceFrame)](https://valdperformance.com) *(in file 02)*: VALD sells force plates and testers by sales call to pro teams and hospitals; HopLab needs a phone and tape, so a 3-person Cluj clinic can offer return-to-sport testing.
  - [Hawkin Dynamics](https://www.hawkindynamics.com) *(in file 02)*: Hawkin requires buying force-plate hardware; HopLab measures the clinically used hop tests with a phone camera and floor calibration.
  - [Kinvent](https://www.kinvent.com) *(in file 02)*: Kinvent's value depends on buying several proprietary sensors with no public price; HopLab has no hardware cost.
  - [KINOMED (Walker View gait analysis)](https://kinomed.ro) *(in file 02)*: Kinomed bought a dedicated computerised gait system to sell a 500 RON analysis; HopLab measures something different (hop distance, landing knee angle, symmetry), and gives a small clinic a cheaper evaluation of that kind to sell without buying a machine.
  - [Exer (Exer Health / Exer Scan)](https://www.exer.ai) *(in file 02)*: Exer is US clinical movement analysis sold by demo and gated by provider codes; HopLab is a Romanian-language, priced-in-public tool focused on one decision: return to sport.
  - [Praxis (Devpost winner)](https://devpost.com/software/praxis-41b68v) *(in file 02)*: Praxis traces rehab exercises with stability metrics; HopLab measures distances in real units on a calibrated floor and outputs a sellable clearance report.
- **Claims:**
  - [sourced] Kinomed charges 500 RON for a 15 minute computerised gait and running analysis (Walker View) and 300 RON for a 35 minute kinetic evaluation. (https://kinomed.ro/tarife/)
  - [sourced] A MedLife therapist page lists 'Evaluare mers 400.00 lei' and 'Evaluare posturala 400.00 lei'. (https://www.medlife.ro/kinetoterapeut-lixandru-florin)
  - [sourced] HC Kinetic charges 100 RON for a posturotest (GPS) evaluation. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Kinetomed (Cluj) charges 100 lei for an evaluation. (https://kinetomed.ro/tarife/)
  - [sourced] VALD shows no public price; purchase is by sales call. (https://valdperformance.com)
  - [sourced] Colegiul Fizioterapeuților din România had 9,134 members licensed for 2025 (read in a search extract of the report). (https://colegiulfizioterapeutilor.ro/wp-content/uploads/2026/06/Raport-de-activitate-si-gestiune-al-colegiului-national-pentru-anul-2025.pdf)
  - [assumption] A small clinic can sell a return-to-sport evaluation at about 200 RON, between the 100 RON and 500 RON evaluations listed above.
  - [assumption] Price: 290 RON per clinic per month; 2 evaluations a month already pay for it.
  - [assumption] Romania has roughly 1,800 kineto clinics (one per 5 licensed physios) and about 20 percent see enough sports patients to buy, about 365 clinics and about 1.3 million RON per year at 290 RON a month.
  - [assumption] A 4 person team can build and validate the hop measurement in about 40 hours; the error in cm is unknown until the 30-hop tape test is run.

#### L5-3 Aviz+ (cluster 9)

A club web app built around the compulsory medical visa every legitimated athlete renews each semester: it tracks who expires before the next match, and on the same day runs a 10-minute phone screen of the whole squad's drop-jump landings that flags kids for a kineto evaluation and books it at a partner clinic, which pays per booked evaluation.

- **User:** Coaches and administrators of youth and amateur clubs (free users), and partner kineto clinics (the paying customer, which gets booked evaluations from young athletes).
- **Deepest pain:** For the club: a player whose aviz medico-sportiv has expired cannot be put on the official match sheet (sourced, FRB rules). Our reading, not yet checked with clubs: coaches often find out close to match day, and nobody looks at how kids land until one of them is injured. For the clinic (also our reading): new patients are hard to win, and the athletes who need prevention do not walk in before the injury.
- **Demo wow:** Three teammates line up, each holds a printed QR card to the phone and drops off a chair, while a pre-recorded squad of 15 fills the rest of the table. The squad table fills live, ranked by landing knee angle and left-right asymmetry; one row turns red with the freeze frame of the knee caving in, marked 'recomandat pentru evaluare'. One tap books the evaluation, the partner clinic's dashboard on the second laptop receives the booking with the clip, and a banner on the club screen reads '3 sportivi au avizul expirat înainte de meciul de sâmbătă'.
- **Needs beyond the stack:** Printed QR cards, a chair or 30 cm box, a phone stand; HTTPS for the camera. BarcodeDetector is Chromium-only (jsQR fallback). Real bookings with real clinics and minors' video consent are needed after the hackathon, not for the demo.
- **40-hour plan:**
  - Roles: A = lead (data, QR, offline, booking), B = front end (club, clinic dashboard), C = landing analysis, D = validation, calls and pitch. With 3 people, A takes the validation recordings and B takes the calls and pitch; a 5th person builds the parent summary and records the 15-athlete demo squad.
  - hours 0 to 5 (all): data model (club, squad, athlete, aviz expiry date, screen result, booking), Next.js pages /club, /screen (phone), /clinica; print QR cards for 10 test athletes. D calls 2 Cluj clubs and 2 clinics from file 02 on Friday during opening hours (coaches and kinetoterapeuți the team knows as the fallback) and writes down what each would pay or need.
  - hours 5 to 15: person C does the landing analysis with MediaPipe on the phone: find the landing frame from hip height, compute the 2D frontal knee angle of each leg and the asymmetry, best of 3 drops; person A does QR identification of each athlete (BarcodeDetector in Chrome with a jsQR fallback) and an offline queue in IndexedDB, since club pitches often have no Wi-Fi; person B builds the squad table and the aviz expiry list with reminders.
  - hours 15 to 24: B builds the clinic dashboard (incoming bookings with the clip and numbers, accept a slot); A builds booking and the per-booking fee ledger the clinic sees; C tunes the flag rule and writes the wording 'flagged for evaluation', never 'injury predicted'; D records the 15-athlete demo squad from teammates and friends.
  - hours 24 to 32: validation: C and D record 40 landings of teammates doing a correct and a deliberately caving landing, and report how often the flag matches what a viewer sees on the video; measure screen time per athlete with a stopwatch to support the '10 minutes per squad' claim.
  - hours 32 to 38: parent-facing summary page per athlete, demo hardening with recorded fallback landings, pitch with the two-sided money flow (clubs free, clinics pay per booking).
  - hours 38 to 40: rehearsal, GitHub push, slides upload.
  - Hard part a UTCN teacher can probe: picking the right landing frame from a 30 to 60 fps stream, a 2D knee angle that is stable from a fixed camera spot, identifying 20 kids in a row without logins, and working offline on a pitch.
- **Closest existing:**
  - [Zone7](https://www.zone7.ai) *(in file 02)*: Zone7 forecasts injury risk for elite clubs like Liverpool FC from their existing monitoring data, sold by demo; Aviz+ is free for amateur and youth clubs, needs only a phone, and makes no prediction claim: it flags kids for a human evaluation.
  - [Plantiga](https://plantiga.com/) *(in file 02)*: Plantiga needs sensor insoles per athlete; Aviz+ screens a whole squad with one phone in 10 minutes.
  - [Teamworks AMS (Smartabase)](https://www.teamworks.com) *(in file 02)*: Teamworks is an athlete management system for pro, college and Olympic teams sold by sales call; Aviz+ handles the one admin task every Romanian amateur club must do (the semestrial aviz) and earns from clinics instead of clubs.
  - [Ragnor (Devpost winner)](https://devpost.com/software/ragnor-xw2ejl) *(in file 02)*: Ragnor is injury prevention for high schools without athletic trainers; Aviz+ is tied to a compulsory, recurring legal event in Romania and to a paying clinic on the other side, which is a business model rather than a tool.
  - [STATSports](https://statsports.com) *(in file 02)*: STATSports sells GPS vests whose amateur buyers report lost sessions and unreachable support; Aviz+ has no hardware to sync.
- **Claims:**
  - [sourced] Legitimated athletes in Romania must have a medical check at a sports-medicine unit every semester (Ordin MS 1058/2003, art. 1, quoted by the Romanian Cycling Federation; read in a search extract). (https://federatiadeciclism.ro/2025/02/04/avizul-de-la-medicina-sportiva-obligatoriu-pentru-licenta-frc/)
  - [sourced] Without a valid aviz medico-sportiv a basketball player cannot be entered on the official match sheet (FRB general competition rules, art. 6.35; read in a search extract). (https://www.frbaschet.ro/public/storage/pages/Regulamente/02-Regulamentul%20General%20de%20Organizare%20al%20Competitiilor%20de%20Baschet_v1.2.pdf)
  - [sourced] Romania had over 418,000 legitimated athletes in 2025 and over 9,300 sports structures affiliated to a federation; football has almost 196,000 and chess over 28,500 (ZF, 22 May 2026, read in a search extract). (https://www.zf.ro/business-sportiv/business-sportiv-sportul-romanesc-creste-numarul-sportivilor-23157019)
  - [sourced] Cluj has almost 600 sports clubs, second after Bucharest's 1,900 (ZF, 30 Oct 2026, read in a search extract). (https://www.zf.ro/business-sportiv/business-sportiv-imparte-sportul-organizat-romania-peste-11-800-cluburi-sportive-nivel-national-treime-impart-cinci-judete-distributia-cluburilor-sportive-arata-cat-mari-discrepantele-intre-judetele-23270594)
  - [sourced] Recumed lists 250 RON for an avizare medico-sportivă for children and adults. (https://recuperare-medicala.ro/preturi-medicina-sportiva/)
  - [sourced] Kinetomed (Cluj) charges 100 lei for an evaluation. (https://kinetomed.ro/tarife/)
  - [sourced] Kinomed (Bucharest) charges 300 RON for a 35 minute kinetic evaluation. (https://kinomed.ro/tarife/)
  - [assumption] About 390,000 non-chess legitimated athletes (418,000 minus 28,500), screened twice a year, gives about 780,000 screens a year if every club used it; some of them (motor sport, shooting) do no landings, so this is an upper bound.
  - [assumption] About 15 percent of screened athletes get flagged and 25 percent of those book an evaluation, about 29,000 bookings a year nationally.
  - [assumption] Price: clubs use it free; clinics pay 40 RON per booked evaluation (a lead fee against a 100 to 300 RON evaluation), about 1.2 million RON a year nationally at full adoption, while the clinics gain about 2.9 to 8.8 million RON in evaluation revenue.
  - [assumption] Whether a clinic may pay a fee per referred patient under Romanian professional and medical rules has not been checked; if not, the fallback is a flat monthly listing fee per partner clinic.
  - [assumption] Screening a squad of 20 takes about 10 minutes with one phone; to be checked with a stopwatch during the build.
  - [assumption] The build fits in about 40 hours for 4 people.

#### L5-4 Poarta (cluster 5)

Two to four ordinary phones, clock-synchronised over the web, become timing gates and a jump meter for a club's test day: 20 m sprint, 5-10-5 agility and countermovement jump for a whole age group, with a ranked squad report for the coach and a progress card for every parent.

- **User:** Coaches and technical directors of youth clubs on selection days and twice-a-year physical tests (buyer: the club), with parents as the readers of the progress cards.
- **Deepest pain:** Dedicated timing gates and jump systems are sold by sales call to pro teams (sourced, VALD). Our reading, not yet checked with clubs: youth test and selection days run on a hand stopwatch and a tape, so the numbers depend on who presses the button, the coach cannot defend why one child was picked over another, and parents who pay club fees see no proof their child is progressing.
- **Demo wow:** A teammate sprints 10 m between two phones on stands (or a jury member, if one volunteers). The time appears on the projector the moment they cross, '1.87 s ± 0.02 s', next to the hand stopwatch reading another teammate called out; then the third teammate jumps in front of a third phone and '34 cm' appears, and both names land in a ranked table with a recorded squad.
- **Needs beyond the stack:** 2 to 4 phones on stands, a WebSocket relay on the laptop, a shared hotspot, HTTPS for the camera. Browser camera frame rate varies by phone and is not guaranteed at 60 fps. One phone with native slow-motion video for the validation. No paid API.
- **40-hour plan:**
  - Roles: A = lead (clock sync, relay), B = front end (test day, cards), C = vision (crossing detection, jump), D = validation, calls and pitch. With 3 people, A takes the validation runs and B takes the calls and pitch; a 5th person builds the agility mode and the parent card.
  - hours 0 to 6 (all): Next.js pages /gate (phone), /test-day (laptop), a WebSocket relay on the laptop; person A writes NTP-style clock sync (repeated round trips, keep the lowest-delay sample, estimate each phone's offset) and shows the measured sync error live. D calls 2 Cluj clubs on Friday during the day (coaches the team knows as the fallback) about how they test now and what they would pay per season.
  - hours 6 to 16: person C detects line crossing by frame differencing in a narrow vertical strip of the camera image, with sub-frame interpolation between the two frames around the crossing; A timestamps crossings on the shared clock; B builds the test-day flow (age group, athlete list, QR or tap to select who runs next).
  - hours 16 to 24: C adds the countermovement jump: take-off and landing frames from MediaPipe ankle landmarks, height from flight time (h = g t squared / 8); A adds the 5-10-5 agility mode with one phone at the centre line; B builds the ranked squad table and the per-athlete card.
  - hours 24 to 32: validation, run by D with C: 15 sprints timed by Poarta, by a hand stopwatch and by a phone's built-in slow-motion video counted frame by frame; report the error of each method on one slide.
  - hours 32 to 38: parent progress card (season 1 vs season 2, plain Romanian), export for the coach, demo hardening (fixed phone stands, lighting, a recorded fallback run).
  - hours 38 to 40: rehearsal, GitHub push, slides upload.
  - Hard part a UTCN teacher can probe: clock synchronisation between phones over a network with jitter, the frame-rate limit of a browser camera (30 or 60 fps means 17 to 33 ms between frames) and how interpolation reduces it, and an error bar measured against slow-motion video.
- **Closest existing:**
  - [VALD (SmartSpeed timing gates)](https://valdperformance.com) *(in file 02)*: VALD's SmartSpeed gates are dedicated hardware sold by sales call to pro teams, institutes and colleges; Poarta uses phones the coach and parents already own.
  - [aiScout (ai.io)](https://ai.io) *(in file 02)*: aiScout has kids film drills alone for an AI score that users doubt ever leads to a trial; Poarta is run by the club itself on its own test day, so the data feeds a real selection decision.
  - [SciSports (Elevate)](https://www.scisports.com/pricing) *(in file 02)*: SciSports sells parents a player profile for recruiters at up to 325 EUR a year; Poarta charges the club and gives parents the progress card as part of the club's service.
  - [HomeCourt (NEX Team)](https://www.homecourt.ai/pricing) *(in file 02)*: HomeCourt is one player and one phone doing basketball drills; Poarta links several phones into one timing system for a whole squad in any running sport.
  - [Catapult One](https://apps.apple.com/us/app/catapult-one-sports-training/id1382164781) *(in file 02)*: Catapult One needs a GPS pod and vest per player plus a membership; Poarta needs no wearable.
- **Claims:**
  - [sourced] Romania had over 9,300 sports structures affiliated to a federation in 2025 (ZF, read in a search extract). (https://www.zf.ro/business-sportiv/business-sportiv-sportul-romanesc-creste-numarul-sportivilor-23157019)
  - [sourced] Romania had 10,058 coaches in 2024 (Anuarul Sportului 2024 as summarised by Politici Sport, read in a search extract). (https://politicisport.ro/sportul-romanesc-raport-statistic-2024/)
  - [sourced] Cluj has almost 600 sports clubs (ZF, read in a search extract). (https://www.zf.ro/business-sportiv/business-sportiv-imparte-sportul-organizat-romania-peste-11-800-cluburi-sportive-nivel-national-treime-impart-cinci-judete-distributia-cluburilor-sportive-arata-cat-mari-discrepantele-intre-judetele-23270594)
  - [sourced] SciSports Elevate costs 150 EUR (Gold) or 325 EUR (Elite) per year for a player profile. (https://www.scisports.com/pricing)
  - [sourced] Trace's My Team plan costs 150 dollars a month, billed as 1,800 dollars a year, with the camera included. (https://www.traceup.com)
  - [assumption] Trace's price shows that youth teams abroad pay for objective sport data; Romanian clubs' willingness to pay is not yet known.
  - [sourced] VALD shows no public price; its systems, including SmartSpeed timing gates, are sold by sales call. (https://valdperformance.com)
  - [assumption] A youth club runs about two test days a season (start and end), so the product is used a few times a year and must be priced as a low monthly or season fee.
  - [assumption] Parents of youth athletes pay the club a monthly fee, which is why a progress card helps the club keep them.
  - [assumption] Price: 49 RON per club per month, with 20 percent of affiliated clubs adopting, about 1.1 million RON per year in Romania (9,300 x 20% x 49 x 12).
  - [assumption] A hand stopwatch is off by about 0.1 to 0.3 s on a short sprint, which is larger than the differences coaches select on; to be checked in the validation block.
  - [assumption] Clock sync over a phone hotspot can reach an error of about 5 to 20 ms; unknown until measured on the team's phones.
  - [assumption] The build fits in about 40 hours for 4 people.

### Lens 6: Contrarian / cross-domain transfer

#### L6-1 Vario (cluster 14)

Stealing the audio variometer from aviation (gliding), which lets pilots fly by ear with their eyes outside the cockpit, plus the beep-rate mapping of car parking sensors, Vario turns the angle of the joint being trained into sound, so a patient lying on the floor with the screen out of sight hears the knee approach the angle the therapist prescribed, hears a steady lock tone while holding it, and hears a stall horn when they cheat with the hip or shoulder.

- **User:** A patient doing a prescribed home programme after knee or shoulder surgery (heel slides on the back, prone hamstring curls, shoulder raises) whose kinetoterapeut set a target angle and a hold time; also blind and low-vision patients and para athletes, for whom every screen-based form coach is useless.
- **Deepest pain:** At home nobody tells the patient 'a bit more' or 'stop there'. Most rehab exercises are done lying down or facing away, so a screen with a skeleton and a number is out of sight exactly when it matters, and the patient either stops short (stiff knee, slower return to sport and to school or work) or pushes past the limit the surgeon set (pain, setback). A patient quoted in file 02 says that without direct contact with the therapist she could not do even 10% at home, and the only online kinetoterapie found in Romania is a video player app (PhysiApp at Centrokinetic) that cannot hear or see the patient at all.
- **Demo wow:** A jury member is blindfolded and asked to bend the elbow to exactly 90 degrees. Without sound they stop at, say, 104 degrees and the projector reveals the error. Then Vario's tone is switched on: the beeps speed up as they approach, the tone locks, they stop, and the screen shows 91 degrees. Same person, same blindfold, ten seconds apart. Then they shrug the shoulder to cheat and the stall horn sounds. The team then shows the chart from 15 to 20 hackathon participants who did the same test overnight.
- **Needs beyond the stack:** Web Audio API and MediaPipe Pose in the browser (both standard); phone mode needs HTTPS and, on iPhone, a user permission prompt for DeviceOrientation; a sock or elastic band to hold the phone on the limb; a speaker or earphones; a blindfold for the demo. No paid API.
- **40-hour plan:**
  - hours 0-4 (all): pick 3 exercises with real targets (supine heel slide knee flexion, shoulder abduction, elbow flexion); get MediaPipe Pose Landmarker running in a Next.js page and measure frames per second on every team laptop and phone; agree the sound design on paper (pitch for distance to target, beep rate for approach, lock tone inside tolerance, stall horn for compensation).
  - hours 4-12: P1 (ML lead) joint angles from landmarks, One Euro smoothing filter, compensation detectors (trunk lean, shoulder hike, hip lift); P2 (front end) Web Audio engine with oscillators, beep scheduler and lock tone, plus a large-type fallback screen; P3 therapist page: choose exercise, target angle, tolerance, hold seconds, reps, output a QR link; P4 (pitch and validation) phones one or two Cluj kinetoterapeuti for a 10 minute call about which exercises patients do worst at home.
  - hours 12-20: P1 phone-as-goniometer mode: the phone strapped to the shin or forearm with a sock or elastic band reads the segment angle from DeviceOrientation, so the camera framing problem disappears for lying exercises; P2 speech cues with speechSynthesis in Romanian (rep counted, hold done); P3 session log (angles per rep, holds achieved) and a one-page therapist summary.
  - hours 20-28 (validation, all help): run the blindfold A/B test on 15 to 20 participants from other teams (3 targets each, with and without sound), log absolute angle error, and check camera angle against the strapped phone and a printed paper goniometer on 5 people; P1 turns it into a chart in a Jupyter notebook.
  - hours 28-34: P2 and P3 polish the patient flow (start by voice or one tap, works with the screen off for the phone mode), P1 tunes the compensation thresholds on the logged data, P4 writes the pitch around the measured chart.
  - hours 34-38: full demo rehearsals with a blindfold and a real jury-style volunteer, fallback video of the demo in case the venue is noisy.
  - hours 38-40: push to GitHub, upload slides as Junior_TeamName, final run.
  - team of 3: P4's calls and pitch move to P3 after hour 20; team of 5: P5 owns the overnight A/B test and the slides from hour 12.
- **Closest existing:**
  - [Action Audio (AKQA / Tennis Australia / Monash)](https://action-audio.com/how-it-works) *(in file 02)*: Action Audio sonifies a tennis ball for blind spectators and needs Hawk-Eye installations; Vario sonifies the user's own joint for the person doing the movement and needs only a phone.
  - [Sword Health](https://apps.apple.com/us/app/sword-health/id1468523447) *(in file 02)*: Sword tracks motion but is gated by employer or insurer and its users complain the tracking needs perfect conditions; Vario's phone-on-limb mode needs no camera framing and gives continuous sound instead of a screen.
  - [Kemtai](https://kemtai.com) *(in file 02)*: Kemtai is camera exercise guidance sold to providers with visual feedback; Vario is designed for exercises where the patient cannot see a screen.
  - [Rebranch (Devpost)](https://devpost.com/software/g-ls7rd4) *(in file 02)*: Rebranch makes a therapist's home plan hands-free; Vario's feedback is a continuous angle-to-sound mapping with a lock tone and a compensation alarm, not spoken instructions.
  - [RecoverX (Devpost winner)](https://devpost.com/software/recoverx) *(in file 02)*: RecoverX gives voice feedback on post-surgery physio seen by a laptop camera; Vario tells the patient where the joint is at every instant by pitch and works with the phone strapped to the limb when no camera can see the movement.
  - [Centrokinetic Kinetoterapie Online (PhysiApp)](https://centrokinetic.ro/kinetoterapie-online) *(in file 02)*: The only online kinetoterapie found in Romania is a video library app with no movement feedback; Vario hears nothing and shows nothing, it measures the joint and answers in sound.
- **Claims:**
  - [sourced] The technical demo slot is 5 minutes including Q&A, so the blindfold A/B must run in under 90 seconds. (https://docs.google.com/document/d/14m1prMCR6QMAwUpg0GNpI0uLZt19dakQ/mobilebasic)
  - [sourced] HC Kinetic in Cluj lists 170 RON for one individual kinetoterapie session and 120 RON for a group session. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Centrokinetic's online kinetoterapie costs 400 lei for the first 30 days and 200 lei per month after that, for a video exercise app without movement feedback. (https://centrokinetic.ro/html/docs/termeni-si-conditii-physitrack.pdf)
  - [assumption] With the tone, blindfolded angle error falls to under 5 degrees, against 10 to 15 degrees without it.
  - [assumption] Delay from camera frame to sound stays under 100 ms on a mid-range laptop.
  - [assumption] A phone strapped to the limb reads the segment angle to within about 2 degrees through DeviceOrientation.
  - [assumption] A clinic would pay around 100 lei per therapist per month to give Vario to its home patients.
  - [assumption] Every hour block in the Vario build plan.

#### L6-2 Lobby (cluster 17)

Stealing netcode from multiplayer video games, where a match is kept in sync by sending each player's compressed position state many times a second instead of video, Lobby is a live group kinetoterapie room in which every patient's phone runs pose tracking locally and sends only its skeleton, so one therapist sees and corrects eight patients at once, each with live joint angles, at a few kilobytes per second and without any image of anyone's home leaving the phone.

- **User:** A kinetoterapeut who already runs group classes (back pain, post-op knees, seniors) and wants to run them online; the patients are people in small towns or villages, or students and workers who cannot reach a clinic three times a week.
- **Deepest pain:** Telerehab was only recently made legal in Romania (a G4Media report cited in file 02) and the one online offer found is an asynchronous video app. A video call does not solve it: the therapist gets a small, laggy, badly framed picture in which a 10 degree difference is invisible, rural connections drop, patients do not want their bedroom on a screen, and one-to-one online takes as much therapist time as in the clinic. So the patient outside the city either travels or does the exercises alone and badly.
- **Demo wow:** The team puts a QR code on the projector and asks the jury to scan it. Within about 20 seconds four or five skeletons, one per jury member, stand side by side on the screen as a class. The 'therapist' says 'arms up to 90 degrees': each skeleton shows its shoulder angle live and the ones below 80 glow. A meter in the corner shows the whole room using a few tens of kilobytes per second, next to an estimate for a video call of the same size. The team then throttles the laptop to a 2G profile in the browser dev tools and the class keeps moving. Finally the therapist clicks one skeleton and a private spoken cue plays only on that jury member's phone.
- **Needs beyond the stack:** A realtime relay that keeps WebSocket or WebRTC connections open (Vercel serverless will not): a small Node server on a laptop behind an HTTPS tunnel, or a free tier of a hosted realtime service, which means one account. Phones need HTTPS to open the camera. A phone hotspot as backup for venue Wi-Fi.
- **40-hour plan:**
  - hours 0-4 (all): agree the data format (33 landmarks, quantised to 16-bit integers, sequence number, timestamp); choose the relay (a small Node WebSocket server exposed over HTTPS, or a free hosted realtime service) because Vercel serverless functions do not hold WebSockets; get MediaPipe Pose running on two different phones and measure frames per second.
  - hours 4-12: P1 (ML lead) phone page: camera, pose, angle computation for 6 joints, quantiser and send loop at 10 to 15 Hz; P2 (back end) relay with rooms, join by QR code or 4-digit room code, presence and reconnection; P3 (front end) therapist grid that draws N skeletons on canvas with snapshot interpolation (render 100 ms in the past, as games do) so motion looks smooth over a jittery network; P4 (pitch and validation) calls kinetoterapeuti who run group classes and asks what they look for in a group.
  - hours 12-20: P1 delta compression (send only what changed beyond a threshold) and a live bytes-per-second counter; P2 back channel from therapist to one patient (speechSynthesis cue, vibration on Android); P3 per-patient target angles and highlighting, click to enlarge one patient with angle traces.
  - hours 20-26: network hardening: test at throttled 3G and 2G profiles, packet loss, a phone that sleeps and comes back; P4 measures real bandwidth and end-to-end delay with 3 phones and writes them into the slides.
  - hours 26-32: state-only session recording (a whole class is a small JSON file), replay any patient's set afterwards, and an after-class report per patient (reps reached, angles, holds); privacy page explaining that no video leaves the phone.
  - hours 32-36: stress test with 6 to 8 participants from other teams at the same time; fix what breaks; record a fallback video of the full demo in case venue Wi-Fi fails (bring a phone hotspot).
  - hours 36-40: rehearse the QR moment with strangers, push to GitHub, upload slides.
  - team of 3: P3 also takes the back channel and P2 the recording; team of 5: P5 owns testing, bandwidth measurements and the privacy page.
- **Closest existing:**
  - [Centrokinetic Kinetoterapie Online (PhysiApp)](https://centrokinetic.ro/kinetoterapie-online) *(in file 02)*: Centrokinetic sells asynchronous video exercises reviewed at most 4 times per 30 days; Lobby is a live class where the therapist sees every patient's joints in real time.
  - [Physitrack (Telehealth Pro add-on)](https://www.physitrack.com/pricing) *(in file 02)*: Physitrack's telehealth is a video call for one patient; Lobby sends no video, measures angles, and is built for one therapist with many patients.
  - [Exer (Exer Health / Exer Scan)](https://www.exer.ai) *(in file 02)*: Exer analyses one patient's movement from a camera for assessment; Lobby synchronises many patients live into one room for a group session.
  - [Kemtai](https://kemtai.com) *(in file 02)*: Kemtai guides a single user with camera feedback; Lobby puts the human therapist back in the loop live, for a group.
  - [Trophy (Devpost)](https://devpost.com/software/trophy-5cv7wt) *(in file 02)*: Trophy networks phones to referee casual sports; Lobby networks phones to stream skeleton state into a therapist's class view, with game-style compression and interpolation.
- **Claims:**
  - [sourced] HC Kinetic in Cluj lists 120 RON for a group kinetoterapie session and 170 RON for an individual one. (https://www.hckinetic.ro/lista-preturi/)
  - [assumption] At the group price above, one therapist hour with 6 remote patients would bill 720 RON against 170 RON for one individual session.
  - [sourced] Physitrack sells a Telehealth Pro add-on at 11.99 USD and its HEP plan at 23.99 USD per practitioner per month. (https://www.physitrack.com/pricing)
  - [sourced] Centrokinetic caps therapist revisions of the online programme at 4 per 30-day period. (https://centrokinetic.ro/html/docs/termeni-si-conditii-physitrack.pdf)
  - [assumption] One patient's raw skeleton stream is about 3 KB per second (33 landmarks x 3 values x 2 bytes x 15 Hz = 2,970 bytes) before delta compression and framing overhead.
  - [assumption] A video call needs on the order of 1 Mbit per second per participant, roughly 40 times the skeleton stream.
  - [assumption] End-to-end delay from a patient's movement to the therapist's screen stays under 300 ms over a phone hotspot.
  - [assumption] Every hour block in the Lobby build plan.

#### L6-3 Andon (cluster 23)

Stealing statistical process control from manufacturing (Shewhart control charts, the Western Electric rules and Toyota's Andon cord that stops the line), Andon treats every rep as a part coming off a production line, learns the athlete's own normal variation from the first reps, plots each new rep on a live control chart, and ends the set the moment movement quality drifts out of statistical control instead of at a fixed number like 3 x 12.

- **User:** A kinetoterapeut who prescribes strengthening sets for home, and the patient or young athlete who does them alone; also high-school athletes training without an athletic trainer.
- **Deepest pain:** Prescriptions are written as fixed counts, but the last reps of a set, done tired and unwatched, are the ones where the knee caves in, the trunk leans and the patient compensates, which is how home exercise turns into pain or a setback. The athlete cannot feel the drift and nobody is watching. Camera coaches judge against fixed form rules and are criticised for inaccurate absolute angles (Sportsbox users report impossible metrics), so their warnings are not trusted.
- **Demo wow:** A team member, pre-tired, does single-leg squats in front of the laptop while the projector draws each rep as a dot on three control charts (depth, knee drift toward the midline, tempo). The first reps set the limits. At rep 11 or so the screen turns red, an Andon chime sounds, and the app says 'set stopped: knee drift, 2 of 3 reps beyond 2 sigma', then replays the out-of-control rep's skeleton over the athlete's own average rep. A jury member then does 8 squats and gets a capability score (Cpk) against the therapist's spec, for example 'knee tracking Cpk 0.8: not yet capable'.
- **Needs beyond the stack:** none (MediaPipe Pose and Web Audio run in the browser; a laptop camera or a phone on a stand).
- **40-hour plan:**
  - hours 0-4 (all): MediaPipe Pose in a Next.js page; rep segmentation with a hysteresis state machine on the knee angle; agree 4 per-rep features (depth, frontal knee drift relative to the hip-ankle line, trunk lean, descent and ascent time) and 2 exercises (squat, single-leg squat or step-down).
  - hours 4-12: P1 (ML lead) per-rep feature extraction and the rules engine (Western Electric rules 1 to 4, limits from the first 4 to 5 reps), unit-tested first in Jupyter on synthetic drifting sequences; P2 (front end) live control charts on canvas, one dot per rep, centre line and 1, 2 and 3 sigma bands; P3 Andon screen and sound, speechSynthesis announcement, skeleton replay of the flagged rep over the average rep; P4 (pitch and validation) talks to a kinetoterapeut about which compensations matter per exercise.
  - hours 12-20: P1 robustness (missing frames, partial occlusion, camera moved), side and front camera presets; P2 therapist spec page (lower and upper spec limits per feature) and the Cpk report; P3 session history and a shareable summary link.
  - hours 20-28 (validation, all help): record 15 to 20 participants doing a set to fatigue; P4, using a short written checklist, marks the rep where form visibly broke; compare with the rep where Andon fired (agreement and how many reps earlier or later); tune rules in Jupyter.
  - hours 28-34: polish the live view so a judge reads it in 3 seconds (one big status light, small charts), add a 'why' panel that names the rule and the feature, P4 builds the pitch around the agreement numbers.
  - hours 34-40: rehearsals with a pre-tired team member, fallback recording, GitHub push, slides upload.
  - team of 3: P3's replay moves to P2 and history is dropped; team of 5: P5 runs the overnight data collection and labelling.
- **Closest existing:**
  - [Lightweight (Devpost)](https://devpost.com/software/lightweight) *(in file 02)*: Lightweight senses muscle activity with hardware to call cheat reps; Andon needs no sensor and decides from statistics of the athlete's own reps, not a fixed cheat definition.
  - [FormCoach (Devpost)](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video) *(in file 02)*: FormCoach checks form with MediaPipe in the browser against form rules; Andon uses per-person control limits, so a constant camera bias cancels out and only change is flagged.
  - [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse) *(in file 02)*: Rehabverse counts the reps on a therapist's sheet; Andon replaces the fixed count with a stop rule and reports process capability against the therapist's spec limits.
  - [Plantiga](https://plantiga.com/) *(in file 02)*: Plantiga measures movement asymmetry with sensor insoles sold to teams; Andon uses a phone or laptop camera and acts inside the set, in real time.
  - [Sency (SencyMotion SDK)](https://sency.ai/) *(in file 02)*: Sency sells camera rep tracking to app developers; Andon's contribution is the quality-control layer on top of tracking, which no product in file 02 shows.
- **Claims:**
  - [sourced] HC Kinetic in Cluj lists 170 RON for one supervised individual session, which is why most sets are done at home without supervision. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Physitrack charges 23.99 USD per practitioner per month for home exercise prescription with no movement checking, a price anchor for a clinic tool. (https://www.physitrack.com/pricing)
  - [sourced] Sency prices its camera motion SDK at 99.99 USD fixed for up to 100 users, showing that rep tracking alone is a commodity. (https://sency.ai/pricing)
  - [assumption] Andon fires within 2 reps of the rep a trained observer marks as the form break in most participants.
  - [assumption] 4 to 5 reps are enough to set usable personal control limits.
  - [assumption] Pose runs at 20 or more frames per second on the team's laptops, enough to segment reps.
  - [assumption] Every hour block in the Andon build plan.

#### L6-4 Partitura (cluster 24)

Stealing automatic music transcription (software that listens to a melody and writes the sheet music) and karaoke score-following from music, Partitura lets a kinetoterapeut perform a custom exercise once in front of the camera, transcribes it into a readable movement score (one line per joint that moved, bars for phases, tempo, fermatas for holds) that the therapist can edit, and the patient then follows it at home as a scrolling karaoke lane scored against the therapist's own performance.

- **User:** The kinetoterapeut who adapts exercises to each patient in the clinic, and the patient who has to repeat exactly that version at home.
- **Deepest pain:** The exact exercise the therapist shaped for this patient in the clinic (this angle, this slow lowering, a 5-second hold) is lost on the way home: home programmes are generic library videos (Kaia and Hinge users call them generic or preset), holds are not supported (a Medbridge user quit over it), adding a custom exercise means filming and editing a video, and Centrokinetic's online service allows at most 4 programme revisions per 30 days. The patient ends up doing a different exercise from the one prescribed and nobody notices.
- **Demo wow:** A jury member invents any odd movement on the spot (an arm sweep with a knee lift and a pause) and performs it for 8 seconds. About 3 seconds later the projector shows it as a score: two lines (shoulder and knee) over 4 bars, a tempo mark and a fermata where they paused. The team drags the fermata longer to show it is editable. A second jury member then performs it from the scrolling lane on a phone and gets a per-bar score, with 'early' and 'late' marks like a rhythm game, measured against the first jury member's own movement.
- **Needs beyond the stack:** none (MediaPipe Pose in the browser; a phone or laptop camera). A real kinetoterapeut for one hour makes the validation credible but is not needed to build.
- **40-hour plan:**
  - hours 0-4 (all): MediaPipe Pose in Next.js, record landmark sequences to JSON; record 20 short demonstrations from the team for offline work.
  - hours 4-12: P1 (ML lead) transcription in Jupyter first, then TypeScript: pick the joints that moved most (variance ranking) as the score's lines, cut phases at velocity minima, mark low-velocity plateaus as holds (fermatas), estimate tempo; P2 (front end) score renderer in SVG (lines, bar lines, fermata glyphs, tempo mark); P3 patient player with a scrolling lane and the live angle trace drawn on it; P4 (pitch and validation) finds a kinetoterapeut willing to record 3 real exercises on Saturday.
  - hours 12-20: P1 scoring by dynamic time warping against the template, per-bar timing error (early or late) and range error; P2 score editing (drag fermata length, change tempo, mirror left and right side); P3 share by QR code, phone layout.
  - hours 20-28 (validation): a real therapist (in person or over video) performs 3 exercises; 10 to 15 participants follow each; the therapist rates 10 attempts as good or not good without seeing the app score; compare app score with the therapist's rating.
  - hours 28-34: robustness (different body sizes by normalising angles, not positions), a library page of the therapist's own transcribed exercises, P4 writes the pitch around the agreement result.
  - hours 34-40: demo rehearsal with strangers inventing movements, fallback recording, GitHub push, slides upload.
  - team of 3: P3 builds editing after hour 20 and the library page is dropped; team of 5: P5 runs the validation sessions and the slides.
- **Closest existing:**
  - [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse) *(in file 02)*: Rehabverse reads a PT's written exercise sheet and counts reps; Partitura needs no sheet: the therapist performs the exercise and the app writes the notation, so any custom exercise exists in seconds.
  - [Physitrack (PhysiApp)](https://www.physitrack.com/pricing) *(in file 02)*: Physitrack prescribes from a video library with no feedback; Partitura's exercise is the therapist's own movement and the patient is scored against it.
  - [Medbridge (Medbridge GO)](https://www.medbridge.com/pricing) *(in file 02)*: Medbridge's patient app is a video player whose users miss support for holds; in Partitura a hold is a fermata in the score that the player waits for and checks.
  - [Onform](https://www.getonform.com/pricing) *(in file 02)*: Onform lets coaches compare and draw on videos; Partitura turns a movement into an editable symbolic score and scores attempts automatically.
  - [Bloom (Devpost)](https://devpost.com/software/bloom-reimagining-physical-rehabilitation) *(in file 02)*: Gamified rehab projects wrap fixed exercises in a game; Partitura's game lane is generated from whatever the therapist performed a minute ago.
- **Claims:**
  - [sourced] Centrokinetic's online service allows at most 4 revisions of the therapy programme per 30-day subscription period. (https://centrokinetic.ro/html/docs/termeni-si-conditii-physitrack.pdf)
  - [sourced] Physitrack charges 23.99 USD per practitioner per month for home exercise prescription. (https://www.physitrack.com/pricing)
  - [sourced] FullPhysio, a French physio app in the Romanian App Store, charges 119,99 lei per month for its Pro plan, in English only. (https://apps.apple.com/ro/app/fullphysio/id6504520443)
  - [assumption] Transcription of an 8-second demonstration finishes in about 3 seconds in the browser.
  - [assumption] The app's per-attempt score agrees with a therapist's good or not good rating on at least 8 of 10 attempts.
  - [assumption] Every hour block in the Partitura build plan.

#### L6-5 Licurici (cluster 30)

Stealing the coupled-oscillator mathematics biologists use to measure how fireflies come to flash together (the Kuramoto order parameter and phase locking), Licurici films a group routine with one laptop or phone camera, turns every athlete's movement into a phase, and shows how in sync the group is and exactly who is early or late on which count, and the same math measures left and right limb coordination in a single rehab patient.

- **User:** Coaches of events judged on synchronisation (aerobic gymnastics groups and trios, cheer, formation dance, synchronised diving or swimming on dry land, rowing crews on ergometers), PE teachers preparing a class routine for a school contest; secondarily kinetoterapeuti working on bilateral coordination (stroke, children with coordination disorders).
- **Deepest pain:** Synchronisation errors cost points, but at full speed they are too fast to see from the floor, and the coach replays phone videos frame by frame to guess who was off. No product among the 82 in file 02 measures synchrony between athletes: video tools tag events or analyse one person.
- **Demo wow:** Three or four jury members stand in front of the laptop and do 8 counts of jumping jacks to a beat. Each appears on the projector as a firefly that flashes at the top of every jack; the group's sync score rises and falls live, and the replay says 'juror 3: 140 ms late on counts 5 to 8'. Then the team, after rehearsing overnight, does the same routine and scores visibly higher. Finally one team member does arm circles alone and the same screen shows left-arm versus right-arm lag, the rehab use.
- **Needs beyond the stack:** Enough floor space for 3 to 4 people in camera view and a speaker for the beat; multi-person pose in the browser may run slower than single-person (to be measured in hour 0 to 4). No paid API.
- **40-hour plan:**
  - hours 0-4 (all): MediaPipe Pose with several people per frame in the browser; measure frames per second with 3 and 4 people on the team laptops; choose 3 test movements (jumping jacks, squats, arm circles).
  - hours 4-12: P1 (ML lead) identity tracking across frames (match each pose to the nearest hip position from the last frame), one movement signal per athlete (a key joint angle), phase via the Hilbert transform (FFT in the browser), order parameter R and per-athlete lag in ms, prototyped in Jupyter on recorded clips first; P2 (front end) firefly view and live sync meter on canvas; P3 metronome and beat alignment with Web Audio (click track, optional onset detection from music); P4 (pitch and validation) contacts an aerobic gymnastics or dance coach in Cluj.
  - hours 12-20: P1 per-count breakdown (who was off on which count) and the single-person left versus right mode; P2 replay with a timeline of counts coloured by sync; P3 export of a session report for the coach.
  - hours 20-28 (validation): film 6 to 10 groups of hackathon participants; check the app's lag numbers against frame-by-frame counting in a 240 fps phone slow-motion video on 3 clips; ask a coach (call or video) whether the per-count report matches what they would mark.
  - hours 28-34: robustness (people crossing, one person leaving the frame), a 'practice mode' where the beat slows down until the group locks, pitch built around the measured accuracy.
  - hours 34-40: rehearse the jury moment with strangers, fallback recording, GitHub push, slides upload.
  - team of 3: P3 drops onset detection and uses only a click track; team of 5: P5 owns filming groups and the slow-motion check.
- **Closest existing:**
  - [Nacsport](https://www.nacsport.com/) *(in file 02)*: Nacsport tags events in match video by hand or with AI insights; Licurici computes a synchrony measure between athletes automatically from one camera.
  - [Onform](https://www.getonform.com/pricing) *(in file 02)*: Onform lets a coach compare two videos side by side by eye; Licurici gives the lag in milliseconds per athlete per count.
  - [Hudl (Hudl / Assist / Focus)](https://www.hudl.com/pricing) *(in file 02)*: Hudl records and shares team video sold by sales call; Licurici measures one thing Hudl does not, how together the group moves, on a laptop.
  - [Gaffer (Devpost)](https://devpost.com/software/gaffer-kgphj4) *(in file 02)*: Gaffer detects formation changes in grassroots football video; Licurici measures timing synchrony of a routine, beat by beat.
- **Claims:**
  - [sourced] Onform's coach tier costs up to 59.99 USD per month for video comparison without automatic measurement, a price anchor for coaches. (https://apps.apple.com/us/app/id1490334045)
  - [sourced] Trace charges a team 150 USD per month billed as 1,800 USD yearly for AI video, showing clubs pay monthly for video tools. (https://www.traceup.com)
  - [assumption] Lag between athletes can be measured to within about 30 ms at 30 frames per second after phase interpolation.
  - [assumption] Multi-person pose for 4 people runs at 15 or more frames per second on a mid-range laptop.
  - [assumption] A club or school would pay about 50 lei per month for the coach report.
  - [assumption] Every hour block in the Licurici build plan.

### Lens 7: Accessibility and para-sport

#### L7-1 Ecou (cluster 15)

A browser app that turns movement seen by a laptop or phone camera into continuous sound, so a blind or low-vision athlete or kinetoterapie patient can reach the right joint angle, depth, hold time and left-right balance without ever looking at a screen.

- **User:** Blind and low-vision athletes (goalball, blind football and para athletics players doing their strength, mobility and injury-prevention work) and visually impaired kinetoterapie patients exercising at home; the kinetoterapeut or coach who sets the targets is the second user.
- **Deepest pain:** The home-exercise apps in file 02 are video players (PhysiApp, Medbridge, Limber) and the camera coaches return their analysis as metrics and stats in an app; none is described as working for someone who cannot see. The one Devpost winner with voice feedback, RecoverX, talks in words, and words are too slow to steer a movement while it is happening. A blind athlete or patient gets almost nothing from any of it, so outside the clinic they train by guesswork or need a sighted helper standing next to them, and a wrong angle repeated for weeks is how a rehab plan stalls or a new injury starts. The same gap hits a sighted patient lying on the floor or facing away from the laptop.
- **Demo wow:** A jury member puts on a sleep mask and wired headphones and is asked to lift one arm to exactly 90 degrees, then sink into a half squat to the knee angle the 'therapist' set. A tone rises as the arm lifts, turns into a steady chord when it is on target, and the left-right balance in the headphones tells them when the hips are level. The screen they cannot see shows the error in degrees: first the task with sound off, then the same task with sound on, so practice cannot explain the gap. The jury watches the error shrink with sound, and the team shows the camera-to-sound delay in milliseconds measured live on the laptop, a number the jury can question.
- **Needs beyond the stack:** Wired headphones (Bluetooth adds audio delay that would break a live sound loop) or laptop speakers in a quiet corner; a sleep mask or scarf; HTTPS if a phone is the camera (localhost on the laptop works without it); a Romanian SpeechSynthesis voice depends on the operating system, with pre-recorded clips as fallback. Everything else (MediaPipe Pose Landmarker from npm, Web Audio API) runs in Chrome or Edge.
- **40-hour plan:**
  - hours 0-2 (all): pick 3 sport-relevant exercises with one target each (shoulder flexion to 90 degrees, half squat to a set knee angle, single-leg balance hold), agree the sound mapping, set up the repo; from here on one member attends each mandatory training (Art. 6.6), rotating.
  - hours 2-10: Lead (ML, Next.js): MediaPipe Pose Landmarker in a client component, joint-angle and hip-level functions, smoothing, measure frames per second and camera-to-sound delay on each team laptop. Dev 2: Web Audio engine (pitch follows distance to target, stereo pan follows left-right asymmetry, a chord and a counted hold on target, spoken counts with SpeechSynthesis). Member 3: contact a kinetoterapeut and a visually impaired person or a school for visually impaired students for a short test or call; write the demo script.
  - hours 10-16: Lead and Dev 2 integrate the live loop; Dev 2 builds the therapist screen (targets, hold time, reps, share by link or QR code); Member 3 makes the patient screen fully usable with a screen reader and keyboard only (one large start button, every state spoken).
  - hours 16-22: staggered sleep, at least 5 hours each; whoever is awake fixes bugs from the integration log.
  - hours 22-28: validation: blindfolded test with 6 to 10 volunteers from other teams, each doing the arm and squat targets with sound and without, logged as error in degrees (this becomes the measured slide); if reachable, one session with a visually impaired person. Lead tunes robustness (lighting, distance, body partly out of frame).
  - hours 28-34: session summary for the therapist (reps, time on target, average error, asymmetry), Romanian copy, slides with the test numbers and the business case.
  - hours 34-38: three full demo rehearsals in a noisy space, GitHub push, slides uploaded as Junior_TeamName.
  - hours 38-40: buffer. With 4 or 5 people: member 4 owns the therapist dashboard, member 5 owns validation and the pitch.
- **Closest existing:**
  - [RecoverX (Devpost winner)](https://devpost.com/software/recoverx) *(in file 02)*: RecoverX watches post-surgery physio with a laptop camera and gives voice feedback (file 02). Ecou is designed for people who cannot see the screen at all and steers the movement with continuous non-verbal sound, with left-right balance in stereo, rather than with words.
  - [PhysioGuard (Devpost winner)](https://devpost.com/software/physioguard) *(in file 02)*: Same loop as Ecou: the therapist's prescription connected to home exercise tracking. File 02 calls this loop the most worn project type, so the loop itself is not new; Ecou's difference is the sound-only output built and tested for people who cannot see.
  - [Haven (Devpost winner)](https://devpost.com/software/haven-xuzh06) *(in file 02)*: Armband plus camera rehab coach that keeps the care team in the loop; same therapist loop, while Ecou needs no armband and its whole interface is sound.
  - [Rehabverse (Devpost winner)](https://devpost.com/software/rehabverse) *(in file 02)*: Rehabverse takes the PT's exercise sheet and counts reps with the webcam. Ecou's output is sound, its target user is blind or low-vision, and its proof is a blindfolded test.
  - [FormCoach](https://devpost.com/software/formcoach-an-ai-coach-that-sees-numbers-not-your-video) *(in file 02)*: Same browser MediaPipe base (file 02); Ecou's difference is an audio-only output designed and tested for people who cannot see the screen.
  - [Action Audio](https://action-audio.com/how-it-works) *(in file 02)*: Action Audio turns Hawk-Eye ball data into spatial sound for blind fans who watch; Ecou turns the athlete's own body, seen by a webcam, into sound for blind people who train.
  - [Centrokinetic Kinetoterapie Online (PhysiApp)](https://centrokinetic.ro/kinetoterapie-online) *(in file 02)*: The only Romanian online kinetoterapie offer in file 02 is personalised video exercises in a foreign app, which depend on watching; Ecou needs no sight and checks the movement itself.
  - [Sword Health](https://apps.apple.com/us/app/sword-health/id1468523447) *(in file 02)*: Sword tracks motion but is reached through an employer or health plan, and reviewers report strict camera and lighting conditions; Ecou is a free browser page whose output is sound.
- **Claims:**
  - [sourced] Centrokinetic's online kinetoterapie costs 400 lei for the first 30 days, then 200 lei per month. (https://centrokinetic.ro/html/docs/termeni-si-conditii-physitrack.pdf)
  - [sourced] An individual kinetoterapie session in Cluj costs 170 RON at HC Kinetic. (https://www.hckinetic.ro/lista-preturi/)
  - [sourced] Physitrack, the home-exercise tool clinics already pay for, costs $23.99 per practitioner per month. (https://www.physitrack.com/pricing)
  - [assumption] A clinic or club plan priced at 50 to 100 lei per therapist per month, free for patients, is a workable business model.
  - [assumption] Camera-to-sound delay stays under about 150 ms on a mid-range laptop with MediaPipe Pose Landmarker in Chrome.
  - [assumption] A spoken correction takes a second or more to say and understand, too slow to steer a movement in progress, while a tone change is heard at once.
  - [assumption] Bluetooth headphones add enough audio delay to break a live sound feedback loop, so wired headphones or speakers are needed.
  - [assumption] MediaPipe Pose Landmarker runs at about 20 to 30 frames per second in the browser on the team's laptops.
  - [assumption] The full build fits in about 40 hours with 3 people.

#### L7-2 PushPrint (cluster 19)

A phone filming a manual wheelchair user from the side tracks the hand on the push rim and reports push rate, contact angle and stroke pattern, the propulsion habits that load the shoulders, with a coach and kinetoterapeut view that shows change over weeks.

- **User:** Wheelchair basketball, wheelchair tennis and para athletics players, and new manual wheelchair users in spinal cord injury rehab; their coach or kinetoterapeut is the second user.
- **Deepest pain:** For a manual wheelchair user the shoulders do the work of the legs: every push, transfer and ramp. Short, fast, choppy pushes repeat that load thousands of times a day, and a worn-out shoulder can cost independence, not just a season (premise from memory, to be confirmed with a kinetoterapeut in hour 0-10). Today push technique is seen only with an instrumented wheel or in a lab; a coach or kinetoterapeut in a Romanian club or clinic judges it by eye. Only 3 of the 12 clinics in file 02 name any movement-analysis device, none for wheelchairs, and the two wheelchair fitness products in file 02 are video libraries with no measurement at all.
- **Demo wow:** A team member in a borrowed manual wheelchair pushes across the judging room past a phone on a tripod. Seconds later the laptop draws his hand path around the wheel and shows push rate per minute, contact angle in degrees and the stroke pattern. He then pushes on purpose with short choppy strokes: the contact angle drops, the push rate climbs and the app flags it. A jury member can call out how he should push next and watch the numbers follow, and the team shows its measured error against a frame-by-frame hand count of the same clip.
- **Needs beyond the stack:** A manual wheelchair for the live demo: the organisers provide no hardware, so it must be borrowed; fallback is recorded clips of the team pushing it earlier, which weakens the wow. A phone tripod or a steady teammate. HTTPS for the phone camera page (deployed site or a tunnel). Optional OpenCV.js for automatic wheel detection; the plan uses two taps instead.
- **40-hour plan:**
  - hours 0-2 (all): secure a manual wheelchair to borrow (rehab clinic, hospital, wheelchair sports club or UTCN contacts) and a kinetoterapeut to talk to; agree the 3 metrics (push rate, contact angle, stroke pattern); set up the repo; one member attends each mandatory training (Art. 6.6), rotating.
  - hours 2-10: Lead (ML, Next.js): MediaPipe Pose Landmarker on recorded side-view clips, wheel hub and rim set by two taps on the first frame, wrist position converted to an angle around the hub, contact phase detected when the wrist sits on the rim radius and moves forward. Dev 2: capture page on the phone (camera, framing guide, 20-second recording, upload or live stream of landmarks to the laptop) and results page. Member 3: record 10 to 20 test clips of team members pushing the wheelchair in different styles and hand-label contact start and end frames (ground truth).
  - hours 10-16: Lead: stroke pattern classifier from the recovery-phase hand path (rules first: path below the rim, above it, or looping), push rate per minute; compare against Member 3's labels and record the error. Dev 2: hand-path overlay drawn on the wheel, history chart per athlete, shareable report for the kinetoterapeut.
  - hours 16-22: staggered sleep, at least 5 hours each.
  - hours 22-28: validation: a kinetoterapeut or wheelchair coach reviews the metrics and the report by call or in person; if a wheelchair user can come or send a clip, run it. Lead fixes the worst failure cases (camera angle, far arm hidden, fast pushes).
  - hours 28-34: live mode on the laptop for the demo, accessible UI (large type, keyboard use, screen reader labels), slides with measured error and the market case.
  - hours 34-38: rehearsals with the wheelchair in the real room size, GitHub push, slides uploaded as Junior_TeamName.
  - hours 38-40: buffer. With 4 or 5 people: member 4 builds the coach history view, member 5 runs validation and the pitch.
- **Closest existing:**
  - [Wheel With Me Adapt Fit](https://wheelwithmeadaptfit.com/) *(in file 02)*: A paid library of seated workout videos with no sensors; PushPrint measures how the person actually moves the chair.
  - [Adapt to Perform](https://adapttoperform.co.uk/) *(in file 02)*: Adapted workout library only, no live data; PushPrint is measurement, not content.
  - [Ochy](https://www.ochy.io) *(in file 02)*: Ochy does phone-camera gait analysis for runners; PushPrint is the same idea for the athletes Ochy cannot serve, people who move on wheels. File 02 notes the Devpost wheelchair query returned no sports project.
  - [Kinvent](https://www.kinvent.com) *(in file 02)*: Kinvent sells proprietary sensors with no public price; PushPrint needs only a phone.
  - [Kinomed gait and running analysis (Walker View)](https://kinomed.ro/tarife/) *(in file 02)*: Romanian clinics sell computerised gait analysis for walkers and runners; nothing equivalent exists in file 02 for wheelchair propulsion.
- **Claims:**
  - [sourced] Wheel With Me Adapt Fit charges $19.99 per month, $99.99 per year or $499.99 lifetime for workout videos without any measurement. (https://apps.apple.com/us/app/wheel-with-me-adapt-fit/id1609250295)
  - [sourced] Ochy's running gait analysis app charges $19.99 per month for its runner plan, a consumer price point for phone-camera movement analysis. (https://apps.apple.com/us/app/id1531481638)
  - [sourced] Kinomed in Bucharest charges 500 RON for a 15-minute computerised gait and running analysis. (https://kinomed.ro/tarife/)
  - [assumption] A clinic would pay for a wheelchair propulsion analysis at a price similar to gait analysis.
  - [assumption] An active manual wheelchair user pushes the rims thousands of times a day.
  - [assumption] Contact angle can be measured within about 10 degrees of a frame-by-frame hand count from a 30 fps side-view phone clip.
  - [assumption] Analysis of a 20-second clip finishes in a few seconds on a laptop.
  - [assumption] The PushPrint build fits in about 40 hours with 3 people if the wheelchair is secured in the first 2 hours.

#### L7-3 Semnal (cluster 6)

A web app that turns sport's sound signals (the start command, the referee's whistle, the end buzzer) into a full-screen flash, and vibration where the phone supports it, on any phone in the hall, synchronised across phones to within about 20 ms, with a finish-line phone that times each runner from its camera.

- **User:** Deaf and hard-of-hearing students and athletes in mainstream school sport and hearing clubs (sprint, swimming, team games); the PE teacher or race starter who runs the start line.
- **Deepest pain:** In a hearing race the start is a sound. A deaf sprinter starts by watching the others move, so they give away reaction time on every start, and in team games they keep playing after a whistle they did not hear, which looks like a foul or like not paying attention. Events for deaf athletes use light start systems, but a school sports day or a club training session has nothing of the kind (premise from memory; file 02 found no product for deaf athletes on the field beyond the Devpost Cue projects).
- **Demo wow:** Three phones lie on the judging table as lanes and a fourth is the starter. The starter calls the start and blows a real whistle or claps: all three lane phones flash together, and a 240 fps slow-motion clip from a fifth phone lets the jury count how many frames apart they light up. The screen shows the measured sync error between phones in milliseconds, the same figure the team measured in testing. Then a teammate runs past a finish-line phone and gets a time, shown with its measured accuracy (a 30 fps camera steps every 33 ms), which the jury can compare with their own stopwatch.
- **Needs beyond the stack:** A realtime channel between phones: a small Node WebSocket server on a team laptop or a hosted realtime service with a free tier, because a plain Next.js deploy on Vercel does not keep WebSocket connections open. HTTPS for microphone and camera on phones (deployed site or a tunnel). Web vibration works on Android Chrome but likely not on iPhone Safari (to be checked in hour 2), so the flash is the main signal and vibration is a bonus. 4 to 6 phones borrowed within the team, and the shared Wi-Fi or a phone hotspot.
- **40-hour plan:**
  - hours 0-2 (all): fix the scope (start signal, whistle relay, finish timing), choose the realtime channel, set up the repo; one member attends each mandatory training (Art. 6.6), rotating.
  - hours 2-10: Lead (ML, Next.js): clock sync between phones over WebSocket (repeated ping exchange, keep the lowest round trip, estimate each phone's offset), and scheduled firing so every lane flashes at the same shared timestamp rather than when the message arrives. Dev 2: lane page (full-screen flash, vibration on Android, Screen Wake Lock, large lane number), starter page (tap, or listen with the microphone for a whistle or clap via Web Audio frequency-band energy). Member 3: find a deaf or hard-of-hearing athlete, a PE teacher or a school for deaf students for a test or call; write the demo script.
  - hours 10-16: Lead: finish-line page: phone camera, a vertical line on screen, frame differencing on that line to detect the crossing, timestamp converted to the starter's clock; slit-scan photo-finish image. Dev 2: results board for the teacher, race history.
  - hours 16-22: staggered sleep, at least 5 hours each.
  - hours 22-28: measure everything: film 30 synced flashes at 240 fps slow motion and count frame offsets (sync error), time 20 runs against a frame count of a separate video (timing error); test with a deaf or hard-of-hearing athlete if one can come or join by video. Fix whistle false triggers in a loud room.
  - hours 28-34: referee mode (whistle relay to players' phones in an armband during a game), accessibility pass, slides with the measured sync and timing errors.
  - hours 34-38: rehearsals with 5 phones in a noisy space, GitHub push, slides uploaded as Junior_TeamName.
  - hours 38-40: buffer. With 4 or 5 people: member 4 owns the finish-line camera, member 5 owns validation and the pitch.
- **Closest existing:**
  - [Cue](https://devpost.com/software/cue-xkumyc) *(in file 02)*: Cue turns a coach's spoken instructions into visual cues for deaf athletes. Semnal handles the time-critical signals (start, whistle, buzzer) across many phones with a measured sync error in milliseconds, and adds finish timing.
  - [Cue (second project of the same name)](https://devpost.com/software/cue-h8dqa4) *(in file 02)*: Same idea as the first Cue, a coach's spoken instructions turned into visual cues; file 02 describes no synchronised start signal or timing.
  - [Trophy](https://devpost.com/software/trophy-5cv7wt) *(in file 02)*: Trophy is a network of phones that referees close calls in casual sports; Semnal is a network of phones that delivers signals and times races, built for deaf athletes.
  - [REFSIX](https://refsix.com/) *(in file 02)*: A referee's own match-logging app on a smartwatch and phone, built for the referee; Semnal delivers the referee's signal to the players.
  - [Hear Sport](https://www.hearsport.com/) *(in file 02)*: Captions for deaf fans in the stands; Semnal serves deaf athletes on the field.
- **Claims:**
  - [assumption] After clock sync over Wi-Fi, lane phones flash within about 20 ms of each other; a 60 Hz phone screen redraws only every 16.7 ms, which sets a floor on that figure.
  - [assumption] A deaf sprinter who starts by watching the other runners loses reaction time on every start compared with a runner who hears the signal.
  - [assumption] Finish times from a 30 fps phone camera land within about 0.05 s of a frame count from a separate video.
  - [assumption] A school can run Semnal at zero hardware cost with phones it already has.
  - [assumption] Business model: free for schools, a club plan around 10 euro per month for race history and multiple start lines.
  - [assumption] The Semnal build fits in about 40 hours with 3 people.

#### L7-4 Tribuna (cluster 21)

A web app that lets a phone camera, or one volunteer tapping a pitch map, describe a school or amateur match live, and streams it to blind fans' phones as spatial sound (the ball moves from left ear to right ear, pitch rises near goal) with short spoken event lines, and to deaf fans as captions and a buzz on goals.

- **User:** Blind and low-vision fans at school, university and lower-league matches, often parents and classmates of the players; deaf and hard-of-hearing fans at the same games; the school or club that wants its matches to be open to them.
- **Deepest pain:** Live audio description of sport exists only at the top. Action Audio needs Hawk-Eye-class ball tracking, and Connect Me Too, Hear Sport and the FIFA app need a human describer or commentator per match, so a blind parent cannot follow their own child's school match and a blind student cannot follow the university team. Where it does exist it is hard to share in a room: the FIFA app's audio runs about a minute ahead of the TV picture, and Connect Me Too is Italian only and limited to a number of users at Juventus.
- **Demo wow:** A jury member wears headphones and closes their eyes. A teammate rolls a coloured ball across a tabletop pitch drawn on paper, filmed from above by a phone; the jury member taps on a phone pitch where they think the ball is, and the screen shows their error in centimetres after each tap. A goal fires a spoken line and a caption plus a buzz on a deaf-mode phone. The screen shows the measured delay from ball movement to sound in milliseconds, a number the jury can question.
- **Needs beyond the stack:** A realtime channel from the camera or describer phone to fans' phones (a small Node WebSocket server or a hosted realtime service with a free tier; a plain Vercel deploy does not hold WebSockets). HTTPS for the phone camera. Headphones for the listener, wired if possible, since spatial sound does not work on one phone speaker and Bluetooth adds delay. Vibration only on Android (likely not on iPhone Safari, to be checked), so captions are the main deaf-mode channel. A coloured ball and a paper pitch for the demo.
- **40-hour plan:**
  - hours 0-2 (all): pick the demo sport (football on a tabletop pitch, basketball as the real-world pitch), define the event set (pass, shot, goal, foul, out) and the sound mapping; set up the repo and the realtime channel; one member attends each mandatory training (Art. 6.6), rotating.
  - hours 2-10: Lead (ML, Next.js): camera mode: phone films the pitch from above or the stands, four taps on the pitch corners give a perspective transform, the ball is found by colour thresholding (TF.js COCO-SSD sports-ball detection as an alternative to test), position smoothed and sent as pitch coordinates. Dev 2: fan page: Web Audio PannerNode spatial sound for ball position, pitch for distance to goal, short spoken lines from templates, captions and vibration for deaf mode, fully screen-reader friendly. Member 3: describer page (tap the ball on a pitch map, one-tap event buttons), the fallback when the camera cannot see the ball.
  - hours 10-16: integrate camera, describer and fan pages over the realtime channel; Member 3 contacts a blind or low-vision fan, a local blind association or a school for visually impaired students, and a deaf or hard-of-hearing student, for a test or call.
  - hours 16-22: staggered sleep, at least 5 hours each.
  - hours 22-28: validation: 6 to 10 blindfolded volunteers tap where they hear the ball, logged as error in centimetres; delay from ball movement to sound measured with a slow-motion clip; if possible, a session with a blind fan.
  - hours 28-34: match summary for after the game, Romanian voice lines, slides with the measured error and delay and the club-side business case.
  - hours 34-38: rehearsals in a noisy room with headphones, GitHub push, slides uploaded as Junior_TeamName.
  - hours 38-40: buffer. With 4 or 5 people: member 4 owns the describer page and event model, member 5 owns validation and the pitch.
- **Closest existing:**
  - [Action Audio](https://action-audio.com/how-it-works) *(in file 02)*: Same idea of ball position as spatial sound, but Action Audio needs electronic line-calling data, so it exists only at tournaments that have that hardware; Tribuna gets the position from one phone camera or one volunteer.
  - [Connect Me Too](https://www.connectmetoo.it/?lang=en) *(in file 02)*: Needs a human describer per event and an access code requested from the club, Italian only; Tribuna needs a phone or one volunteer tapping a map.
  - [FIFA Audio Description app](https://vi.ie/how-to-use-the-fifa-audio-description-app/) *(in file 02)*: Live audio-descriptive commentary for the World Cup, out of step with TV; Tribuna is for the matches nobody commentates and is generated at the venue.
  - [Hear Sport](https://www.hearsport.com/) *(in file 02)*: Human commentators and captions for clubs and venues, price not public; Tribuna targets school and amateur games with no commentator.
  - [CupVoice](https://devpost.com/software/cupvoice) *(in file 02)*: File 02 describes it as live match events turned into audio and captions; Tribuna also creates the event data at the venue from a phone or a volunteer, and renders the ball's position as spatial sound, not only events.
  - [Soccer-Commentary-DHH](https://devpost.com/software/soccer-commentary-dhh) *(in file 02)*: Conveys commentary emotion to hard-of-hearing fans; Tribuna serves blind and deaf fans at matches that have no commentary at all.
  - [Matchday: Accessible Football](https://devpost.com/software/matchday-accessible-football-with-webmcp) *(in file 02)*: Scores and fixtures by voice for a blind fan; Tribuna follows the live play itself.
- **Claims:**
  - [sourced] A FIFA Audio Description app user reports the audio is about a minute or so ahead of the live TV video. (https://itunes.apple.com/us/rss/customerreviews/id=6745691218/sortBy=mostRecent/json)
  - [assumption] Bluetooth headphones add audio delay, so wired headphones are preferred for the listener.
  - [sourced] Connect Me Too sells a tailored proposal to the venue with no public price. (https://www.connectmetoo.it/?lang=en)
  - [assumption] Delay from ball movement to sound on a fan's phone stays under about 200 ms on the same Wi-Fi.
  - [assumption] Blindfolded listeners can place the ball within about a quarter of the pitch width from sound alone after one minute of practice.
  - [assumption] Business model: a school or amateur club pays a small season fee (for example 300 lei per season), fans listen free.
  - [assumption] The Tribuna build fits in about 40 hours with 3 people if camera mode is limited to a coloured ball on a controlled pitch.

#### L7-5 Volum (cluster 20)

A browser app that measures a seated athlete's trunk control with a laptop camera (how far they can lean forward, sideways and rotate and still come back upright without using their hands) and draws it as a live 'volume of action' map, for wheelchair sport training, spinal cord injury rehab progress and an indicative, clearly unofficial, explanation of wheelchair basketball classes.

- **User:** Wheelchair basketball players and newcomers to wheelchair sport, people in spinal cord injury rehab whose kinetoterapeut tracks sitting balance, and the coaches and families who need to understand what a player's class means.
- **Deepest pain:** For someone who just started using a wheelchair, trunk control decides what they can do: reach a ball, sit without holding on, play a sport at all. Progress in rehab is judged by eye or with a ruler, and a newcomer to wheelchair basketball has no way to understand the class system before facing a classification panel (premise from memory). File 02 found no para-sport classification tool, and the one Devpost project near it, ParaMatch, works from athlete data, not from the body.
- **Demo wow:** A jury member sits on a stool in front of the laptop and leans forward, left, right and twists, the way a classifier would ask. A map grows on screen in real time, in degrees per direction. When they lean too far and put a hand on their knee to get back up, the app notices the hand support and pulls that direction back in. In 30 seconds they get their own map; the team then shows a map recorded from a wheelchair basketball player or a rehab patient, if one could be reached, and a history view of two weeks of sessions labelled on screen as sample data.
- **Needs beyond the stack:** A stool or armless chair and room to film from the front and the side; a second camera (a phone, which needs HTTPS for camera access) or a protocol where the person turns 90 degrees. No wheelchair is needed for the demo. A real wheelchair player or patient for validation is optional but makes the pitch much stronger.
- **40-hour plan:**
  - hours 0-2 (all): fix the test protocol (forward lean, side leans, rotation, each with a return to upright) and the rule that every class label is indicative only; set up the repo; one member attends each mandatory training (Art. 6.6), rotating.
  - hours 2-10: Lead (ML, Next.js): MediaPipe Pose Landmarker, trunk angle from the shoulder and hip landmarks in 3D world coordinates (front camera for side lean and rotation, a phone on the side for forward lean), hand-support detection when a wrist lands near the knee or seat during the return. Dev 2: live map drawing (polar chart per direction), guided test with spoken prompts, accessible UI. Member 3: reach a kinetoterapeut who works with spinal cord injury and, if possible, a wheelchair basketball club or player, to check the protocol and wording.
  - hours 10-16: Lead: repeatability check (same person tested 5 times, spread in degrees); Dev 2: history view for the kinetoterapeut (sessions over time), printable report; Member 3: plain-language explainer of wheelchair basketball classes with the indicative band, written to say it never replaces a classifier.
  - hours 16-22: staggered sleep, at least 5 hours each.
  - hours 22-28: validation: test 8 to 10 volunteers seated, compare the app's lean angles with a phone goniometer or a protractor on a printed photo; review with the kinetoterapeut by call.
  - hours 28-34: polish the map and history, slides with repeatability and comparison numbers, ethics slide (indicative only, cannot detect deliberate under-performance, data stays on the device).
  - hours 34-38: rehearsals with jury-style volunteers, GitHub push, slides uploaded as Junior_TeamName.
  - hours 38-40: buffer. With 4 or 5 people: member 4 owns the kinetoterapeut history view, member 5 owns validation and the pitch.
- **Closest existing:**
  - [ParaMatch](https://devpost.com/software/paramatch) *(in file 02)*: ParaMatch builds fair matchups in Para-Taekwondo from athlete data; Volum measures the athlete's body directly with a camera and serves training and rehab.
  - [Exer](https://www.exer.ai) *(in file 02)*: Clinical movement analysis from any camera, sold to providers behind an access code; Volum is free, targets seated trunk control and wheelchair sport, which file 02 does not show Exer covering.
  - [Kemtai](https://kemtai.com) *(in file 02)*: Camera exercise guidance and movement measurement for physiotherapy, MSK and rehab, sold to care providers with no public price; Volum is a free seated trunk-control test tied to wheelchair sport, with a class explainer.
  - [VALD](https://valdperformance.com) *(in file 02)*: Proprietary force plates and testers with no public price; Volum needs only a laptop camera.
  - [Wheel With Me Adapt Fit](https://wheelwithmeadaptfit.com/) *(in file 02)*: Seated workout videos with no measurement; Volum measures.
- **Claims:**
  - [sourced] Kinomed charges 300 RON for a 35-minute kinetic evaluation by a therapist. (https://kinomed.ro/tarife/)
  - [sourced] MedLife lists a postural evaluation at 400 lei on one therapist's page. (https://www.medlife.ro/kinetoterapeut-lixandru-florin)
  - [assumption] Repeated tests on the same person vary by less than about 5 degrees per direction with a fixed camera position.
  - [assumption] A full guided test takes about 30 seconds to 2 minutes.
  - [assumption] Business model: free for athletes, a clinic or club plan priced below one clinical evaluation per month.
  - [assumption] The Volum build fits in about 40 hours with 3 people.
