# Motion tracking pe `motion-ale`: metode, limite, ce trebuie schimbat pentru acuratețe

Scris 2026-12-05, după citirea tuturor fișierelor pe care `motion-ale` le adaugă față de `main`
(`git diff --stat main...origin/motion-ale`): `src/lib/motion.ts`, `src/lib/replay.ts`,
`src/lib/retarget.ts`, `src/lib/skeleton-draw.ts`, `src/app/demo/*`, `scripts/*.test.mjs` și fixture-ul,
`blender/mannequin.py`, `blender/render_test_video.py` și notele din `CLAUDE.md`.

Testele rulează curat: `node --test scripts/motion.test.mjs scripts/coach.test.mjs` (25/25) și
`node --test scripts/replay.test.mjs` (15/15; are nevoie de `three` din `node_modules`). Toate folosesc
schelete sintetice, clipurile coach-ului din Blender sau un fixture urmărit pe un video randat.
**Nimic nu a fost încă măsurat pe o persoană reală**, deci nicio cifră de acuratețe a aplicației nu e cunoscută.
Mai jos, „fișier:linie” trimite la codul de pe `motion-ale` (commit `5ce2e55`).

---

## 1. Metodele folosite acum

### 1.1 Modelul de pose
- **Biblioteca:** `@mediapipe/tasks-vision` 1.3.0, wasm de pe jsDelivr, modelele de pe Google Storage
  (`src/app/demo/DemoClient.tsx:43-48`). Demo-ul are nevoie de internet.
- **Două moduri** (`DemoClient.tsx:109`, `:126-142`):
  - **„Body + hands” (implicit):** `HolisticLandmarker` (`holistic_landmarker.task`): 33 de puncte pe corp, 21 pe fiecare mână.
    Documentația nu spune ce variantă de model de pose are în pachet.
  - **„Body only”:** `PoseLandmarker` cu **`pose_landmarker_full`** (float16), `numPoses: 1`.
- `runningMode: "VIDEO"`, GPU întâi, CPU dacă GPU eșuează (`DemoClient.tsx:143-149`).
- Pragurile de încredere ale modelului (`minPoseDetectionConfidence`, `minPosePresenceConfidence`,
  `minTrackingConfidence`) **nu sunt setate**, deci rămân la valorile implicite de 0,5.
- Pe `main` există un pipeline separat (`src/lib/pose/landmarker.ts`) care folosește **`pose_landmarker_lite`**,
  cu netezire exponențială simplă (`smoothFrame`, alpha 0,5, în `src/lib/pose/format.ts:128`). Cele două nu
  au cod comun. Ce urmează se aplică pe `motion-ale`, dar recomandările 3.1-3.4 sunt valabile și pentru `main`.

**Ce spune documentația oficială despre variante** (model card BlazePose GHUM 3D, 16 aprilie 2021):

| Variantă | Mărime | Pixel 3, CPU (XNNPack) | Pixel 3, GPU | PDJ (PCK@0,2) mediu |
|---|---|---|---|---|
| lite | 3 MB | ~44 FPS | ~49 FPS | 87,0 % |
| full | 6 MB | ~18 FPS | ~40 FPS | 91,8 % |
| heavy | 26 MB | ~4 FPS | ~19 FPS | 94,2 % |

PDJ = procentul de puncte detectate corect: eroarea 2D sub 20 % din diametrul torsului, iar vizibilitatea
prezisă corespunde adevărului. Media e pe 1400 de imagini din 14 regiuni geografice. Model card-ul mai spune:
- **z nu e metric**, ci „up to scale”, învățat din date sintetice (GHUM). Evaluarea s-a făcut doar pe 2D.
- Sunt **în afara scopului**: mai multe persoane în cadru, persoane la peste ~4 m de cameră, capul nevizibil,
  aplicațiile care cer adâncime metrică exactă.
- Modelul e sensibil la poziția, scara și orientarea feței. Lumina slabă, zgomotul și mișcarea rapidă cresc jitter-ul.

Opțiunile și ieșirile (pagina Pose Landmarker): `landmarks` au x, y normalizate la [0, 1], iar z e
adâncimea față de mijlocul șoldurilor. `worldLandmarks` sunt în metri, cu originea la mijlocul șoldurilor.
Ambele au `visibility` și `presence` în [0, 1]. Toate cele trei praguri au implicit 0,5. Holistic nu are
`minTrackingConfidence`.

### 1.2 Citirea punctelor
- În fiecare frame al `requestAnimationFrame`, dacă video-ul a avansat, se apelează `detectForVideo(video, ts)`
  cu `ts = performance.now()` (`DemoClient.tsx:179-210`). Se iau punctele în imagine (`pose`) și punctele 3D „world”.
  În modul Holistic se iau și mâinile.
- Indicii folosiți sunt în `P` (`src/lib/motion.ts:13-33`). Punctele de pe coloană din overlay sunt
  interpolate între umeri și șolduri, nu urmărite (`motion.ts:74-81`, `skeleton-draw.ts`).
- **Vizibilitatea:** `MIN_VISIBILITY = 0.5` (`motion.ts:253`). Un exercițiu se măsoară doar dacă articulațiile lui
  trec pragul (`jointsVisible`, `motion.ts:257-259`). Altfel, frame-ul e marcat `inView: false` și nu se numără nimic.

### 1.3 Netezirea
- Se folosește **filtrul One Euro** (Casiez et al. 2012), câte un filtru pe fiecare coordonată a fiecărui punct
  (`motion.ts:86-147`), cu `minCutoff 1.5`, `beta 4`, `dCutoff 1` (`motion.ts:99`).
- Același filtru, cu aceiași parametri, netezește și punctele din imagine (unități 0-1) și pe cele world (metri).
  Mâinile au fluxuri separate (`DemoClient.tsx:229-232`).
- Timpul filtrului e ceasul paginii (`performance.now`), nu timpul video-ului (`DemoClient.tsx:192-195`).

### 1.4 Unghiuri și mărimi
- `angle3` calculează unghiul 3D la vârful b (`motion.ts:50-57`), iar `angle2` unghiul în planul imaginii.
  `toSquare` corectează x cu raportul de aspect (`motion.ts:65-67`).
- **Squat-ul pe un picior**, scorat ca pistol squat (`HalfSquatAnalyzer`, `motion.ts:339-507`):
  - **Piciorul de sprijin** e cel cu glezna mai jos în imagine, cu o marjă de 12 % din lungimea piciorului
    (`footLift`, `motion.ts:367-374`). Alegerea se păstrează până când celălalt picior e clar mai jos sau ambele
    picioare stau jos 0,5 s (`updateStance`, `motion.ts:391-405`).
  - **Adâncimea** e cât s-a apropiat șoldul de gleznă, ca procent din lungimea piciorului (coapsă + gambă),
    calculată din punctele world **la fiecare frame** (`motion.ts:425-429`). O repetare cere 14 %
    (`SQUAT_LIMITS.travel`, `motion.ts:239`).
  - **Deplasarea genunchiului** e poziția stânga/dreapta a genunchiului față de gleznă, de-a lungul liniei
    șoldurilor proiectate pe podea (`kneeSideways`, `motion.ts:325-331`). Referința e poziția din picioare,
    mediată exponențial (`motion.ts:434-439`). Limita e 5 cm.
  - **Înclinarea bazinului** e unghiul liniei dintre șolduri în imagine (`motion.ts:443`), cu limita de 15°.
    **Înclinarea trunchiului** e unghiul dintre linia șold-umăr și verticala imaginii (`motion.ts:448`), tot cu limita de 15°.
  - Unghiul genunchiului se calculează din punctele world, dar e folosit doar pentru vederile 3D (`motion.ts:421-422`).
- **Shoulder taps în plank** (`ShoulderTapAnalyzer`, `motion.ts:527-631`), doar din punctele world:
  - **Plank** înseamnă că linia umăr-gleznă e la mai puțin de 40° de orizontală (`motion.ts:564-567`).
    Linia corpului e unghiul umăr-șold-gleznă, cu pragul de 160°.
  - **Atingerea:** indexul de pe pose (19/20) ajunge la mai puțin de 0,6 lățimi de umeri de umărul opus.
    Mâna e eliberată peste 0,95 (`motion.ts:574-576`, `:599-615`).
  - **Legănarea bazinului** e rotația liniei șoldurilor față de o bază învățată doar când ambele mâini sunt jos.
    Baza e EMA 0,9/0,1 (`motion.ts:578-584`), iar limita e 8°.

### 1.5 Numărarea repetărilor
- `RepCounter` (`motion.ts:157-204`) folosește două praguri (histerezis). Pentru squat, valoarea urmărită e
  „cât % din picior a rămas între șold și gleznă”. Încercarea începe sub 96, se termină peste 98 și contează ca
  repetare doar dacă a coborât sub 86 (`motion.ts:354-356`). Altfel, e raportată „shallow”.
- O repetare e „curată” dacă niciun frame din ea nu a avut o greșeală.
- Pragurile din `SQUAT_LIMITS` și `TAP_LIMITS` sunt valori de pornire nevalidate (`motion.ts:230-272`).

### 1.6 Retargeting pe manechinul 3D și replay
- **Rig-ul** are 18 oase, construit din cod în `blender/mannequin.py`. `Rig.pose` (`src/lib/retarget.ts:164-208`)
  orientează bazinul după linia șoldurilor și direcția șold→umăr. Fiecare os e rotit spre segmentul dintre două
  puncte (`AIM`, `retarget.ts:20-36`) și își păstrează lungimea din rig. Apoi cel mai jos punct de contact e pus
  pe podea (`ground`, `retarget.ts:211-220`). Nu există IK și nicio constrângere de articulație.
- **Orientarea:** `orientation` rotește repetarea ca să fie orientată la fel ca coach-ul. La plank, nivelează și
  planul mâini-vârfuri (`retarget.ts:65-77`).
- **Etichete inversate:** MediaPipe citește uneori un corp cu fața la cameră ca fiind întors cu spatele.
  `FacingFix` întoarce frame-urile înapoi și păstrează ultima citire sigură cât timp șoldurile sunt la mai puțin
  de 8 cm unul de altul (`replay.ts:429-455`). `StanceFix` numește piciorul real (`replay.ts:469-488`).
  **Analizorul nu folosește aceste corecții** (vezi 2.6).
- **Replay:** `RepRecorder` păstrează fiecare încercare cu ~0,6/0,5 s înainte/după (`replay.ts:55-185`).
  Coach-ul e aliniat în timp pe trei momente cheie, cu întindere liniară între ele (`coachTime`, `replay.ts:355-368`).
  Cadrele sunt interpolate liniar (`worldAt`, `replay.ts:384-396`).
- **Vederea live:** `LiveMannequin.tsx` copiază fiecare frame. Coach-ul arată aceeași îndoire de genunchi
  (`CoachMatcher.squatFrame`) sau același punct al atingerii. La atingere se folosește indicatorul mai avansat
  dintre apropierea vârfului degetului și îndoirea cotului (`replay.ts:329-347`). Orientarea se schimbă cu `slerp`.

### 1.7 Testare fără persoană
- `blender/mannequin.py` pozează coach-ul prin cinematică directă și exportă puncte „perfecte” în format MediaPipe:
  world plus imagine dintr-o cameră virtuală frontală la 3,2 m (`mannequin.py:629-645`). `coach.test.mjs`
  verifică doar că propriile clipuri ale coach-ului trec regulile, deci e un test de consistență, nu de acuratețe.
- `blender/render_test_video.py` randează manechinul „You” ca video. Pe acest video, MediaPipe a citit o îndoire
  de genunchi de **65° ca ~28°** din camera frontală (notă în `CLAUDE.md`). Este singura măsurătoare de eroare existentă.

---

## 2. Ce limitează acuratețea

| # | Limitare | Unde | Efect |
|---|---|---|---|
| 2.1 | **Camera frontală vede prost flexia genunchiului.** Coapsa vine spre cameră, deci flexia apare aproape doar în z, iar z e învățat sintetic și nu e metric. | `motion.ts:421-429`, `DemoClient.tsx:79` | 65° citit ca ~28° pe video-ul randat. Adâncimea (care depinde de z prin `dist3`) e subestimată, iar repetările reale pot fi marcate „nu destul de jos”. |
| 2.2 | **Lungimea piciorului se recalculează la fiecare frame** din punctele world. Când z e turtit, coapsa „se scurtează” exact la coborâre. | `motion.ts:425` | Numitorul procentului se mișcă odată cu numărătorul. Procentul de adâncime e zgomotos și deplasat. |
| 2.3 | **Deplasarea genunchiului de 5 cm e măsurată în x și z world.** Zgomotul punctelor world nu e cunoscut, iar z nu e metric. | `motion.ts:325-331`, `:439`, `:452` | Pragul e probabil la nivelul zgomotului, cu risc de alarme false sau ratate. |
| 2.4 | **Pragurile modelului nu sunt setate.** `visibility` lipsă e tratat ca 1 (`?? 1`). `presence` e aruncat de smoother. | `DemoClient.tsx:130-141`, `motion.ts:258`, `:132-137` | Puncte „ghicite” (ieșite din cadru sau acoperite) intră în scor. Holistic nu documentează `visibility` pe punctele de pose, deci un punct lipsă ar trece mereu de verificare. |
| 2.5 | **One Euro nereglat și cu aceiași parametri pe unități diferite:** imagine 0-1 și metri. Timpul e cel al paginii, nu al video-ului. | `motion.ts:99`, `DemoClient.tsx:192-195`, `:229-230` | Fie jitter, fie întârziere la vârful repetării. Pentru fișiere video încetinite sau cu frame-uri sărite, `dt` e greșit, iar momentele din replay au alt ritm decât clipul. |
| 2.6 | **Analizorul nu corectează etichetele stânga/dreapta inversate.** Fiecare schimbare anulează încercarea în curs. | `motion.ts:376-378`, `:397-398`; corecția e doar în `replay.ts:437-488` | Repetări pierdute. „Piciorul de sprijin” din panou poate fi cel greșit. |
| 2.7 | **„Vârful degetului” e de fapt încheietura indexului.** Punctele 19/20 sunt „Index knuckle” în model card. Punctele mâinii din Holistic (vârful indexului este punctul 8) nu sunt folosite în analizor. | `motion.ts:21-22`, `:574-576` | Atingerea umărului e detectată de la distanță, cu prag compensat empiric. Pe mâna din spate punctul e des greșit, iar codul ocolește problema cu unghiul cotului (`replay.ts:323-336`). |
| 2.8 | **Înclinarea trunchiului și a bazinului e relativă la verticala imaginii.** | `motion.ts:443`, `:448` | Un telefon înclinat cu 5-10° adaugă direct 5-10° de eroare la limitele de 15°. |
| 2.9 | **Piciorul ridicat e ales din diferența de înălțime a gleznelor în imagine.** | `motion.ts:367-374` | Perspectiva (camera jos sau sus) și unghiul de vedere mută marja de 12 %. |
| 2.10 | **Pragurile sunt alese de mână** (14 %, 5 cm, 15°, 8°, 0,6/0,95) și calibrate pe coach-ul din Blender, nu pe oameni. | `motion.ts:230-272`; `CLAUDE.md` | Nu se știe ce înseamnă „curat” pe un pacient real. |
| 2.11 | **Datele de test sunt sintetice.** Singurul fixture urmărit (`scripts/fixtures/taps-tracked.json`) vine de la manechinul randat. Nu există metrici. | `scripts/*.test.mjs` | Testele dovedesc logica, nu acuratețea. Orice schimbare de model sau filtru nu poate fi comparată. |
| 2.12 | **Retargeting fără constrângeri:** fără IK, fără limite de articulație, fără blocarea piciorului pe podea (doar cel mai jos punct atinge podeaua). | `retarget.ts:164-220` | Manechinul alunecă și poate face poziții imposibile. Asta afectează doar ce se vede, nu scorul. |
| 2.13 | **O singură cameră, monoculară.** | întregul pipeline | Adâncimea rămâne o estimare. Ocluziile (piciorul din spate, mâna din spate în plank) nu pot fi rezolvate. |
| 2.14 | **Mișcarea de pe CPU sau din modelul Holistic** poate scădea la câteva FPS. Detecția rulează pe rAF și sare frame-uri. | `DemoClient.tsx:143-149`, `:185` | Vârful repetării poate cădea între frame-uri, iar adâncimea maximă e ratată. |

---

## 3. Ce trebuie adăugat sau schimbat, după impact și efort

Ordinea: întâi ce are impact mare și efort mic. Măsurarea (3.1) vine prima, pentru că fără ea nu se poate
dovedi că restul ajută.

### Impact mare, efort mic

**3.1 Set de evaluare cu date reale și metrici** (efort mic-mediu, impact maxim)
- **De ce:** acum nu există nicio cifră de acuratețe pe oameni (2.11). Orice altă schimbare din listă trebuie comparată
  înainte și după.
- **Ce:** 10-20 de clipuri scurte cu persoane reale: squat pe ambele picioare, unele prea puțin adânci, unele cu
  genunchiul care fuge, plank taps cu și fără legănare. Fiecare clip e filmat din față, de la 45° și din lateral.
  Clipurile se adnotează manual: numărul de repetări, fiecare repetare curată sau cu ce greșeală, iar pe unele frame-uri
  unghiul genunchiului măsurat cu goniometrul sau pe imaginea laterală. Punctele MediaPipe se salvează în
  `scripts/fixtures/` (ca `taps-tracked.json`), astfel încât testele să ruleze fără cameră.
- **Metrici:** eroarea la numărarea repetărilor, precizie și recall pentru fiecare tip de greșeală, MAE pentru unghiul
  genunchiului și adâncime față de adnotare, întârzierea (ms de la vârful real la evenimentul „rep”) și jitter-ul în
  repaus (deviația standard a unghiului pe 2 s fără mișcare).
- **Unde:** fixture-uri noi în `scripts/fixtures/`, un `scripts/accuracy.test.mjs` sau `scripts/eval.mjs` care
  rulează `HalfSquatAnalyzer` și `ShoulderTapAnalyzer` pe ele și scrie tabelul, plus un buton „Export landmarks” în
  `DemoClient.tsx`, care salvează `pose`/`world` pentru clipul încărcat.

**3.2 Setarea pragurilor modelului și folosirea `visibility`/`presence`** (efort mic, impact mediu-mare)
- **De ce:** punctele ghicite intră acum în scor (2.4).
- **Ce:** setarea explicită a `minPoseDetectionConfidence`, `minPosePresenceConfidence`, `minTrackingConfidence` în
  `DemoClient.tsx:130-141`, plus `minPoseDetectionConfidence` și `minPosePresenceConfidence` pentru Holistic.
  Valorile se aleg pe setul de la 3.1. `LandmarkSmoother` trebuie să păstreze și `presence` (`motion.ts:132-137`).
  `jointsVisible` nu ar mai trebui să trateze o valoare lipsă ca 1 (`motion.ts:258`): dacă `visibility` lipsește,
  articulația se tratează ca necunoscută sau se cere și `presence`. Pragul se poate face separat pe exercițiu
  (de exemplu 0,6 pentru genunchi și glezne).

**3.3 Calibrare la început: lungimile segmentelor și verticala** (efort mic, impact mare la squat)
- **De ce:** lungimea piciorului se schimbă la fiecare frame (2.2), iar verticala e cea a imaginii (2.8).
- **Ce:** o fază „stai drept 2 secunde” înainte de exercițiu. Din ea se iau mediana lungimii coapsei, a gambei și a
  lățimii umerilor (world), apoi se blochează. Tot de acolo se iau orientarea „verticală” a trunchiului în imagine
  (sau direcția gravitației din `DeviceOrientationEvent` pe telefon) și poziția de referință a genunchiului.
  Adâncimea folosește lungimea calibrată, iar înclinările se măsoară față de verticala calibrată.
- **Unde:** un `calibrate(frames)` nou în `motion.ts`, folosit de `HalfSquatAnalyzer.update` (`:425-448`) în locul
  lui `legLen` calculat pe frame. `kneeBase` (`:434-439`) se pornește din calibrare.

**3.4 Corectarea etichetelor stânga/dreapta înainte de analizor** (efort mic, impact mediu)
- **De ce:** fiecare inversare anulează repetarea în curs (2.6). Corecția există deja (`FacingFix`, `StanceFix`), dar
  se aplică doar după analizor.
- **Ce:** `FacingFix` se aplică pe `img` și `wld` înainte de `an.update` în `DemoClient.tsx:242`, sau în interiorul
  `HalfSquatAnalyzer.update`, pe același cadru și pentru imagine. Asta înseamnă oglindirea indicilor cu `MIRROR`.
  Apoi `StanceFix` devine inutil. Testul existent din `replay.test.mjs:162-201` se mută pe analizor.

**3.5 Reglarea One Euro și timpul video-ului** (efort mic, impact mediu)
- **De ce:** parametrii sunt aceiași pentru unități diferite și nereglați (2.5).
- **Ce:** parametri separați pentru `img` și `world`, reglați cu procedura autorilor: `beta = 0`, `minCutoff` în jur
  de 1 Hz, scăzut până dispare jitter-ul în repaus, apoi `beta` crescut până dispare întârzierea la mișcare rapidă.
  Se măsoară cu jitter-ul și întârzierea de la 3.1. Pentru fișiere, timpul trebuie să fie `video.currentTime`
  (sau `requestVideoFrameCallback` cu `mediaTime`), nu `performance.now()`.
- **Unde:** constructorul `OneEuro` / `LandmarkSmoother` (`motion.ts:99`, `:122-138`) primește parametrii per flux, iar
  `DemoClient.tsx:192-195` alege timpul după sursă.
- **Alternativă:** un filtru Kalman cu viteză constantă pe fiecare punct, cu zgomotul de măsurare luat din `visibility`.
  Ajută când un punct dispare câteva frame-uri (predicția îl ține), dar e mai mult de lucru. Merită doar dacă 3.1 arată
  goluri de urmărire.

### Impact mare, efort mediu

**3.6 Unghiul camerei: vedere laterală sau la 45° pentru squat** (efort mic în cod, mediu în UX; impact foarte mare la adâncime)
- **De ce:** flexia genunchiului e în planul sagital. Din lateral se vede în x și y din imagine, care sunt măsurate de
  model (PDJ de mai sus), nu în z sintetic (2.1). Din față se văd bine genunchiul care fuge lateral și bazinul.
- **Ce:** se cere camera la 30-45° în față-lateral, astfel încât să se vadă și flexia și genunchiul. Altă variantă e
  două treceri: o serie din lateral pentru adâncime, una din față pentru genunchi și bazin. Adâncimea se calculează din
  unghiul 2D `angle2` pe imaginea corectată cu aspectul (`toSquare`) când vederea e laterală, și din world când e
  frontală. Unghiul de vedere se detectează din raportul lățime umeri / lungime trunchi în imagine.
- **Unde:** textul `EXERCISES.squat.camera` (`DemoClient.tsx:76-82`), o funcție `viewAngle(img)` în `motion.ts`
  și o ramură în `HalfSquatAnalyzer.update` (`:420-429`). `render_test_video.py` primește un argument pentru
  unghiul camerei, ca să se poată randa același squat din trei unghiuri și să se compare eroarea (vezi 3.1).
- **Verificare rapidă:** randarea squat-ului de 65° din lateral în Blender. Dacă MediaPipe citește ~60-65° în loc
  de ~28°, direcția e confirmată.

**3.7 Modelul `heavy` sau alegerea modelului după dispozitiv** (efort mic, impact mediu)
- **De ce:** PDJ crește de la 91,8 % (full) la 94,2 % (heavy), dar viteza scade mult (~19 FPS pe GPU-ul unui Pixel 3,
  ~4 FPS pe CPU). Holistic nu spune ce variantă folosește.
- **Ce:** „Body only” cu `pose_landmarker_heavy` când delegatul e GPU și FPS-ul măsurat rămâne peste ~20, altfel `full`.
  Modul implicit pentru scor ar trebui să fie Pose Landmarker, nu Holistic: are `minTrackingConfidence` și variante
  documentate. Holistic rămâne doar pentru mâini, la shoulder taps (vezi 3.8). `lite`, folosit pe `main`, e cel mai
  slab (87,0 %) și ar trebui evitat pentru scor.
- **Unde:** `MODELS` și alegerea delegatului în `DemoClient.tsx:44-48`, `:143-149`.

**3.8 Vârful real al degetului din modelul mâinii, la shoulder taps** (efort mic-mediu, impact mediu la taps)
- **De ce:** punctele 19/20 sunt încheietura indexului, nu vârful (2.7).
- **Ce:** în modul Holistic, când mâna e detectată, se folosește punctul 8 al mâinii (vârful indexului). Coordonatele
  trebuie aduse în același sistem ca punctele world ale corpului: fie în imagine, normalizat la lățimea umerilor din
  imagine, fie prin poziționarea mâinii față de încheietura din world. Altfel rămâne încheietura indexului, cu
  pragul actual.
- **Unde:** `ShoulderTapAnalyzer.update` (`motion.ts:573-576`) primește opțional punctele mâinilor din
  `DemoClient.tsx:204-205`.

**3.9 Praguri din date și calibrate pe pacient** (efort mediu, impact mare pe „curat/greșit”)
- **De ce:** valorile de acum sunt alese de mână (2.10), iar 5 cm sau 8° pot fi sub nivelul zgomotului (2.3).
- **Ce:** pragurile se aleg pe setul de la 3.1 (de exemplu curba ROC pentru `kneeDrift`). Fiecare prag trebuie să fie
  peste zgomotul măsurat în repaus. Terapeutul trebuie să poată seta per pacient adâncimea țintă (14 % e pentru
  coach) și toleranțele. O greșeală trebuie să dureze câteva frame-uri la rând (de exemplu 150 ms) ca să conteze,
  astfel încât un singur frame zgomotos să nu strice o repetare.
- **Unde:** `SQUAT_LIMITS`/`TAP_LIMITS` (`motion.ts:232-272`) devin parametri ai constructorului, iar
  `RepCounter.update` (`motion.ts:176-196`) primește greșelile după un filtru de durată.

**3.10 Procesare pe fiecare frame video, nu pe rAF** (efort mic-mediu, impact mic-mediu)
- **De ce:** frame-urile sărite pot rata vârful repetării (2.14).
- **Ce:** `requestVideoFrameCallback` pentru fișiere, iar pentru analiză offline (replay, evaluare) se parcurge clipul
  frame cu frame (`video.currentTime += 1/fps`, cu așteptarea evenimentului `seeked`). Peak-ul se poate rafina prin
  interpolare între cele două frame-uri vecine.
- **Unde:** bucla din `DemoClient.tsx:169-307`.

### Impact mare, efort mare

**3.11 Mai multe camere** (efort mare, impact mare)
- **De ce:** o singură cameră nu poate măsura metric adâncimea (model card: „metric accurate depth” e în afara scopului).
- **Ce:** două telefoane (față și lateral), sincronizate și calibrate cu un obiect cunoscut (de exemplu o tablă de șah
  printată). Punctele 2D se triangulează în 3D. O variantă mai simplă: din fiecare cameră se ia doar ce vede bine
  (lateral pentru flexie, față pentru genunchi și bazin), fără triangulare.
- **Unde:** un modul nou (`src/lib/multiview.ts`) și sincronizarea pe server sau prin WebRTC. E un proiect separat.

**3.12 Retargeting cu constrângeri** (efort mediu-mare, impact doar vizual)
- **Ce:** IK cu două oase pentru picioare și brațe, cu piciorul de sprijin blocat pe podea cât timp viteza lui e mică.
  Mai trebuie limite de articulație (genunchiul nu se îndoaie înainte, cotul la fel) și netezire pe cuaternioni în
  loc de pe puncte.
- **Unde:** `Rig.pose` și `ground` (`retarget.ts:164-220`). `two_bone` din `mannequin.py:341` arată deja logica, în Python.
- **Notă:** nu schimbă scorul, doar ce vede pacientul. Se face după 3.1-3.9.

**3.13 Model propriu sau ajustat** (efort foarte mare)
- Doar dacă 3.1-3.9 nu ajung: fine-tuning sau un model de „lifting” 2D→3D antrenat pe date de reabilitare. Nu se
  recomandă acum.

### Rezumat al ordinii

| Pas | Ce | Efort | Impact |
|---|---|---|---|
| 1 | 3.1 Set de evaluare + metrici | mic-mediu | condiție pentru tot restul |
| 2 | 3.6 Camera la 45° sau laterală pentru squat (verificat întâi în Blender) | mic-mediu | foarte mare la adâncime |
| 3 | 3.3 Calibrare în picioare | mic | mare |
| 4 | 3.2 Praguri model + visibility/presence | mic | mediu-mare |
| 5 | 3.4 Etichete corectate înainte de analizor | mic | mediu |
| 6 | 3.5 One Euro reglat + timpul video | mic | mediu |
| 7 | 3.7 `heavy` pe GPU, Pose în loc de Holistic pentru scor | mic | mediu |
| 8 | 3.8 Vârful degetului din modelul mâinii | mic-mediu | mediu (taps) |
| 9 | 3.9 Praguri din date și per pacient | mediu | mare |
| 10 | 3.10 Procesare pe fiecare frame | mic-mediu | mic-mediu |
| 11 | 3.11 Mai multe camere | mare | mare |
| 12 | 3.12 Retargeting cu IK | mediu-mare | doar vizual |

---

## Surse (citite 2026-12-05)
- Pose Landmarker, opțiuni, ieșiri și variante:
  https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker (redirecționează la
  https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker)
- Holistic Landmarker, opțiuni (fără `minTrackingConfidence`):
  https://developers.google.com/edge/mediapipe/solutions/vision/holistic_landmarker
- Model card BlazePose GHUM 3D (mărimi, FPS pe Pixel 3, PDJ pe variantă, limite):
  https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf
- Filtrul One Euro și procedura de reglare: https://gery.casiez.net/1euro/
