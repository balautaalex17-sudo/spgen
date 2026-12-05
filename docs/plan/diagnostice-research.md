# Diagnostice și exerciții noi: cercetare (2026-12-05)

Scop: mai multe diagnostice pe cele 4 zone de acum (genunchi, umăr, spate, gleznă) și mai multe exerciții, ca un pacient să nu fie limitat la aceleași 6.
Nimic din `src/` nu e schimbat. Fiecare afirmație despre fază, doză sau semne de alarmă are sursa lângă ea; toate paginile au fost deschise pe 2026-12-05.

## Surse deschise

Atenție: adresele `orthoinfo.aaos.org/...` din `catalog.ts` răspund acum cu 301 spre `www.orthoinfo.org/...` (același conținut). Merită actualizate în `SOURCES`.

| Cheie | Pagină | Ce am luat din ea |
|---|---|---|
| aaosKnee | https://www.orthoinfo.org/en/recovery/knee-conditioning-program/ | 12 exerciții cu doze (întinderi cvadriceps, ischiogambieri, gambă; half squat, hamstring curl, leg extension, straight-leg raise, prone leg raise, abducție, adducție, leg press cu bandă); "nu ar trebui să simți durere în timpul exercițiului" |
| aaosShoulder | https://www.orthoinfo.org/en/recovery/rotator-cuff-and-shoulder-conditioning-program/ | 18 exerciții; programul durează 4-6 săptămâni; crossover stretch, sleeper stretch, rotații pasive cu bățul, scapula setting, rotații culcat, bent-over horizontal abduction |
| aaosAnkle | https://www.orthoinfo.org/en/recovery/foot-and-ankle-conditioning-program/ | 10 exerciții: gambă cu genunchi îndoit (solear), rulare minge sub talpă, prosop, alfabetul cu glezna, ridicare bile cu degetele, strângere prosop, dorsiflexie/flexie plantară cu bandă |
| aaosSpine | https://www.orthoinfo.org/en/recovery/spine-conditioning-program/ | 11 exerciții: plank, plank lateral modificat, bracing abdominal, rotație șezând, crunch, kneeling back extension |
| aaosPfps | https://www.orthoinfo.org/en/diseases--conditions/patellofemoral-pain-syndrome/ | simptome, accent pe cvadriceps + șold + trunchi, "contactează medicul dacă durerea persistă" |
| aaosCollateral | https://www.orthoinfo.org/en/diseases--conditions/collateral-ligament-injuries/ | grade 1-3, MCL de grad mic tratat fără operație cu orteză articulată + kinetoterapie |
| aaosAchilles | https://www.orthoinfo.org/en/diseases--conditions/achilles-tendinitis/ | întindere gambă 30 s × 10, coborâri pe călcâie de pe treaptă × 20 (nu la forma de inserție), ameliorarea durează câteva luni; pocnet brusc = posibilă ruptură, medic imediat |
| aaosPlantar | https://www.orthoinfo.org/en/diseases--conditions/plantar-fasciitis-and-bone-spurs/ | întindere gambă 10 s × 20, întinderea fasciei plantare 10 s × 20 dimineața; peste 90% se ameliorează în 10 luni |
| aaosShin | https://www.orthoinfo.org/en/diseases--conditions/shin-splints/ | pauză câteva săptămâni, fără durere 2 săptămâni înainte de reluare; semne de fractură de stres / sindrom de compartiment |
| aaosSprain | https://www.orthoinfo.org/en/diseases--conditions/sprained-ankle/ | 3 faze; faza 2 = mobilitate, izometrice, echilibru; 2 săptămâni (ușor) până la 6-12 săptămâni (sever); semne de fractură |
| (eșuat) | https://www.mayoclinic.org/diseases-conditions/patellar-tendinitis/symptoms-causes/syc-20376113 | 403, nu s-a deschis; înlocuită mai jos |
| (eșuat) | https://www.orthoinfo.org/en/diseases--conditions/chronic-ankle-instability/ | 404; înlocuită mai jos |
| muaidiPt | https://pmc.ncbi.nlm.nih.gov/articles/PMC7716685 | Muaidi, "Rehabilitation of patellar tendinopathy", J Musculoskelet Neuronal Interact 2020: etapa 1 = izometrice (un protocol citat: 5 × 45 s), reducere a săriturilor fără oprire completă; etapa 2 = forță lentă; etapa 3 = sărituri, sport |
| hertelCai | https://pmc.ncbi.nlm.nih.gov/articles/PMC6602403 | Hertel și Corbett, "An Updated Model of Chronic Ankle Instability", J Athl Train 2019: recuperare individuală, echilibru, forță, activare musculară; fără protocol fix de săptămâni |
| aaosDislocation | https://www.orthoinfo.org/en/diseases--conditions/dislocated-shoulder/ | eșarfă până la control, apoi kinetoterapie: întâi tonifiere ușoară, apoi forță; amorțeală, mână rece sau albă/vânătă = urgență |
| aaosAc | https://www.orthoinfo.org/en/diseases--conditions/shoulder-separation/ | grade I-III, eșarfă + gheață, recuperarea refă mobilitatea, forța, flexibilitatea |
| aaosFrozen | https://www.orthoinfo.org/en/diseases--conditions/frozen-shoulder/ | etape: înghețare 6 săpt.-9 luni, înghețat 4-6 luni, dezghețare 6 luni-2 ani; întinderi: rotație externă în ușă 30 s, flexie pe spate 15 s, braț peste piept 30 s |
| aaosImpingement | https://www.orthoinfo.org/en/diseases--conditions/shoulder-impingementrotator-cuff-tendinitis/ | întâi întinderi, forța coafei după ce scade durerea; durere mare noaptea, pierdere de forță = control |
| nhsBack | https://www.nhs.uk/conditions/back-pain/ | semne pentru medic, urgență și 112 (999 în UK) |
| nhsSciatica | https://www.nhs.uk/conditions/sciatica/ | sciatică pe ambele părți, amorțeală în zona genitală/anală, probleme la urinat = urgență; trece în câteva săptămâni până la câteva luni |
| aaosSpondy | https://www.orthoinfo.org/en/diseases--conditions/spondylolysis-and-spondylolisthesis/ | adolescenți în gimnastică, fotbal american, haltere; kinetoterapie: flexibilitate, ischiogambieri, forță spate + abdomen |
| aaosDisk | https://www.orthoinfo.org/en/diseases--conditions/herniated-disk-in-the-lower-back/ | repaus la pat 1-2 zile maximum; majoritatea fără simptome la 3-4 luni; pierderea controlului vezicii/intestinului = urgență |
| aansStrain | https://aans.org/patients/conditions-treatments/low-back-strain-and-sprain | peste 90% se refac complet într-o lună; medic dacă durează peste 1-2 săptămâni; febră peste 38 °C, durere abdominală severă = urgență |
| aaosMeniscus | https://www.orthoinfo.org/en/diseases--conditions/meniscus-tears/ | blocare, cedare; meniscectomie parțială 3-6 săpt., sutură 3-6 luni |
| aaosAcl | https://www.orthoinfo.org/en/diseases--conditions/anterior-cruciate-ligament-acl-injuries/ | nu descrie fazele după operație (doar instabilitate, umflare) |
| plymouthAcl | https://www.plymouthhospitals.nhs.uk/display-pil/pil-anterior-cruciate-ligament-reconstruction-phase-3-rehabilitation-6-12-weeks-3967 | LIA săpt. 6-12 (University Hospitals Plymouth NHS, foaie din 2020, revizuire 2022): grefa e cea mai slabă acum; fără răsuciri, alergare, pivotări, sărituri, extensii de genunchi "în lanț deschis"; ridicare din scaun, pod pe un picior, urcări laterale pe treaptă, mers pe linie |
| nhsKnee | https://www.nhs.uk/conditions/knee-pain/ | genunchi care se blochează, cedează, foarte umflat, febră + roșeață = 111 (urgent) |
| nhsShoulder | https://www.nhs.uk/conditions/shoulder-pain/ | umăr deformat, fără sensibilitate, rece/cald, după cădere = urgent |
| nhsSprain | https://www.nhs.uk/conditions/sprains-and-strains/ | pocnet la accidentare, membru deformat = urgență; fără alergare până la 8 săptămâni |
| nhsFrozen | https://www.nhs.uk/conditions/frozen-shoulder/ | "nu-ți inventa exerciții solicitante" |
| nhsShin | https://www.nhs.uk/conditions/shin-splints/ | trece de obicei în câteva săptămâni; durere severă = 111 |
| nhsPlantar | https://www.nhs.uk/conditions/plantar-fasciitis/ | medic dacă nu se ameliorează în 2 săptămâni sau dacă apar furnicături / pierderea sensibilității |
| (eșuat) | Mayo Clinic, physio-pedia.com, UW Medicine (healthonline.washington.edu), nhsinform.scot | 403 la toate; Cleveland Clinic lumbar strain și NHS sciatica/exercises 404; Dartmouth ACL PDF 404. Nu le-am citat. |

## 1. Diagnostice

Format: cheie, nume (pentru pacient), detaliu (faza pe care o acoperă programul de acasă), cuvinte cheie (pentru `KEYWORDS` din `diagnosis-match.ts`, fără diacritice), semne de alarmă (medicul întâi), cele 8 exerciții (NEW = exercițiu nou, descris în secțiunea 2).
"Judecata mea" marchează alegeri pe care nu le spune sursa direct și pe care trebuie să le confirme un kinetoterapeut.

### Genunchi

#### lia-s6 (există) · Operație de ligament încrucișat anterior
- Detaliu propus: „săptămânile 6-12 după operație”. Sursa pentru fază: plymouthAcl (faza 3 = săptămânile 6-12: forță, echilibru, coordonare; grefa e cea mai slabă acum).
- Cuvinte cheie: păstrează-le pe cele de acum (`lia`, `lca`, `acl`, `ligament incrucisat`, `ligamentoplastie`, `reconstructie ligament`, `ruptura de ligament`) + `ligament incrucisat anterior`, `plastie lia`, `grefa`.
- Semne de alarmă: genunchiul se blochează, cedează sau pocnește dureros; e foarte umflat sau și-a schimbat forma; nu poți pune greutate pe el; febră cu roșeață și căldură în jurul genunchiului (nhsKnee). Genunchiul care cedează sau instabilitatea (aaosAcl).
- De evitat în faza asta: răsuciri, alergare, pivotări, sărituri, extensii de genunchi din șezut cu greutate („lanț deschis”) (plymouthAcl). Deci fără `sarituri-pe-loc` și fără `extensie-genunchi-din-sezut` (NEW).
- Program (8): `genuflexiune-pe-un-picior`, `echilibru-pe-un-picior`, `pod-pe-un-picior` NEW, `extensie-genunchi-cu-banda`, `ridicare-din-scaun` NEW, `echilibru-pe-perna`, `urcare-laterala-pe-treapta` NEW, `mers-pe-linie` NEW. Toate patru noi sunt numite în plymouthAcl pentru săptămânile 6-12; `extensie-genunchi-cu-banda` lucrează cu piciorul pe sol (lanț închis), deci nu intră sub interdicția de mai sus (judecata mea).

#### menisc (există) · Leziune de menisc, după tratament
- Detaliu: „a doua lună” (de acum). Sursă: aaosMeniscus (după meniscectomie parțială recuperarea durează 3-6 săptămâni, după sutură 3-6 luni; începe cu mobilitate, forța vine după). Pentru sutură „a doua lună” e prea devreme pentru genuflexiuni adânci: judecata mea, de verificat.
- Cuvinte cheie: de acum (`menisc`, `meniscal`, `meniscectomie`, `meniscului`) + `sutura de menisc`, `fisura meniscala`, `leziune meniscala`.
- Semne de alarmă: genunchiul se blochează („se înțepenește”) sau cedează (aaosMeniscus, nhsKnee); umflare mare, febră cu roșeață (nhsKnee).
- Program (8): `extensie-genunchi-cu-banda`, `ridicare-picior-intins` NEW, `pod-fesier`, `genuflexiune`, `flexie-genunchi-in-picioare` NEW, `urcare-pe-treapta`, `echilibru-pe-un-picior`, `intindere-ischiogambieri` NEW. Sursa exercițiilor: aaosKnee.

#### sindrom-patelofemural (NOU) · Durere în fața genunchiului (sindrom patelofemural)
- Detaliu: „după ce ai renunțat la efortul care durea”. Sursă: aaosPfps (întâi oprești activitățile dureroase, apoi exerciții pentru coapsă, șold și trunchi).
- Cuvinte cheie: `patelofemural`, `sindrom patelofemural`, `femuropatelar`, `femuro patelar`, `condropatie rotuliana`, `condromalacie`, `durere anterioara`, `rotula`.
- Semne de alarmă: durerea nu trece în câteva zile sau genunchiul se mișcă tot mai greu (aaosPfps); genunchiul se blochează sau cedează, e foarte umflat (nhsKnee).
- Program (8): `ridicare-picior-intins` NEW, `ridicare-laterala-picior` NEW, `pod-fesier`, `pasi-laterali-cu-banda`, `genuflexiune`, `intindere-cvadriceps` NEW, `intindere-ischiogambieri` NEW, `gandac-mort`. Coapsă + șold + trunchi, cum cere aaosPfps; exercițiile vin din aaosKnee și aaosSpine.

#### tendinopatie-rotuliana (NOU) · Tendinita rotuliană („genunchiul săritorului”)
- Detaliu: „prima etapă: calmarea durerii prin contracții ținute”. Sursă: muaidiPt (etapa 1 = încărcare izometrică și mai puține sărituri, fără oprire completă; forța lentă vine când mișcarea nu mai doare decât puțin).
- Cuvinte cheie: `tendinita rotuliana`, `tendinopatie rotuliana`, `tendon rotulian`, `tendon patelar`, `tendinopatie patelara`, `genunchiul saritorului`, `jumper`.
- Semne de alarmă: un pocnet, după care nu mai poți întinde genunchiul, rotula urcă spre coapsă sau apare o adâncitură sub ea (aaosPatellarTear: https://www.orthoinfo.org/en/diseases--conditions/patellar-tendon-tear/, deschisă 2026-12-05) = posibilă ruptură, medic imediat; plus semnele din nhsKnee.
- Fără `sarituri-pe-loc` (muaidiPt: scoate săriturile în etapa 1).
- Program (8): `genuflexiune-tinuta-la-perete` NEW, `extensie-genunchi-cu-banda`, `presa-cu-banda` NEW, `pod-fesier`, `ridicare-laterala-picior` NEW, `intindere-cvadriceps` NEW, `ridicari-pe-varfuri`, `echilibru-pe-un-picior`.

#### entorsa-ligament-colateral (NOU) · Entorsă de ligament colateral la genunchi
- Detaliu: „grad 1-2, tratată fără operație”. Sursă: aaosCollateral (leziunile ușoare de colateral medial se tratează cu orteză articulată, mers permis, kinetoterapie pentru mobilitate și forță).
- Cuvinte cheie: `ligament colateral`, `ligamentul colateral`, `colateral medial`, `colateral lateral`, `lcm`, `lcl`, `mcl`, `entorsa genunchi`, `entorsa de genunchi`. (Notă: `entorsa` singur e azi în cheia `entorsa-glezna`; `entorsa genunchi` are 2 cuvinte și câștigă, dar trebuie scos `glezna` din potrivire când apare `genunchi`.)
- Semne de alarmă: pocnet la accidentare și genunchi care cedează, senzație de instabilitate (aaosCollateral); nu poți pune greutate, genunchi blocat, foarte umflat (nhsKnee).
- Program (8): `ridicare-picior-intins` NEW, `extensie-genunchi-cu-banda`, `flexie-genunchi-in-picioare` NEW, `pod-fesier`, `genuflexiune`, `ridicari-pe-varfuri`, `echilibru-pe-un-picior`, `urcare-pe-treapta`. Exerciții din aaosKnee.

### Umăr

Semne de alarmă comune pentru umăr (nhsShoulder): durere bruscă sau foarte mare; nu poți mișca brațul; umărul și-a schimbat forma sau e foarte umflat; furnicături care nu trec sau lipsa sensibilității; braț cald sau rece la atingere; durere apărută după o cădere; durere mare în ambii umeri; febră. Durerea care nu se ameliorează în 2 săptămâni merge la medic.

#### umar-inghetat (există) · Umăr înghețat
- Detaliu: „faza de dezghețare” (de acum). Sursă: aaosFrozen (dezghețarea durează între 6 luni și 2 ani; mișcarea revine încet).
- Cuvinte cheie: de acum (`umar inghetat`, `capsulita`, `capsulita adeziva`, `periartrita scapulohumerala`, `frozen shoulder`) + `umar blocat`, `redoare umar`.
- Semne de alarmă: lista comună de mai sus. nhsFrozen: nu-ți inventa exerciții solicitante. De aceea scot `atingeri-de-umar-in-plank` din programul de acum (judecata mea).
- Program (8): `pendul-codman`, `intindere-rotatie-externa-in-usa` NEW, `flexie-asistata-pe-spate` NEW, `intindere-brat-peste-piept` NEW, `mana-pe-spate`, `ridicare-inainte`, `rotatie-externa-cu-banda`, `ramat-cu-banda`. Primele trei noi sunt exact cele trei întinderi din aaosFrozen.

#### impingement (există) · Sindrom de impingement al umărului
- Detaliu: „faza de întărire” (de acum). Sursă: aaosImpingement (întâi întinderi pentru mobilitate, forța coafei rotatorilor după ce scade durerea).
- Cuvinte cheie: de acum.
- Semne de alarmă: durere mare noaptea care strică somnul, pierdere de forță sau de mișcare, durere bruscă și puternică cu mișcare limitată (aaosImpingement) + lista comună.
- Program (8): `rotatie-externa-cu-banda`, `rotatie-interna-cu-banda` NEW, `ramat-cu-banda`, `strangere-omoplati-pe-burta` NEW, `rotatie-externa-culcat` NEW, `ridicare-cu-degetul-mare-in-sus` NEW, `intindere-somn` NEW, `intindere-brat-peste-piept` NEW. Toate din aaosShoulder.

#### luxatie-umar (NOU) · Umăr ieșit din articulație, după repunere
- Detaliu: „după ce medicul a scos eșarfa”. Sursă: aaosDislocation (eșarfă până la controlul medical, apoi kinetoterapie: întâi tonifiere ușoară, apoi forță; ajută și la prevenirea unei noi luxații).
- Cuvinte cheie: `luxatie umar`, `luxatie de umar`, `luxatie scapulohumerala`, `luxatie glenohumerala`, `luxatie anterioara`, `subluxatie`, `instabilitate umar`, `bankart`, `umar luxat`.
- Semne de alarmă: amorțeală în umăr sau braț, nu poți mișca o parte din braț, mână rece, albă sau vânătă (aaosDislocation: nerv sau vas lezat, urgență); umărul pare că iese din nou (aaosDislocation: luxațiile repetate duc la instabilitate cronică).
- De evitat (judecata mea, de confirmat): brațul dus lateral și rotit înapoi, adică poziția în care umărul iese de obicei. Deci fără `rotatie-in-poarta`, `intindere-rotatie-externa-in-usa` și `intindere-somn` în acest program.
- Program (8): `pendul-codman`, `strangere-omoplati-pe-burta` NEW, `rotatie-externa-cu-banda`, `rotatie-interna-cu-banda` NEW, `rotatie-externa-culcat` NEW, `ramat-cu-banda`, `ridicare-inainte`, `ridicare-cu-degetul-mare-in-sus` NEW. Exerciții din aaosShoulder, toate cu cotul lângă corp sau brațul până la nivelul umărului.

#### entorsa-acromioclaviculara (NOU) · Entorsă a articulației dintre claviculă și umăr
- Detaliu: „grad I-II, după perioada cu eșarfă”. Sursă: aaosAc (eșarfă, gheață, medicamente, apoi recuperare pentru mobilitate, forță și flexibilitate; majoritatea își reiau activitatea fără operație). Pagina nu dă un număr de săptămâni.
- Cuvinte cheie: `acromioclavicular`, `acromioclaviculara`, `acromio clavicular`, `disjunctie acromioclaviculara`, `luxatie acromioclaviculara`, `entorsa acromioclaviculara`, `articulatia ac`. (`luxatie acromioclaviculara` are 2 cuvinte; `luxatie` singur nu e cheie la luxatie-umar, deci nu se suprapun.)
- Semne de alarmă: deformare mare sau durere care nu trece (aaosAc: atunci se discută operația) + lista comună. Suspiciunea de fractură de claviculă e deja prinsă de `fractura` din `RED_FLAGS`.
- De evitat (judecata mea): `intindere-brat-peste-piept` și `atingeri-de-umar-in-plank`, care apasă direct pe articulația dintre claviculă și umăr.
- Program (8): `pendul-codman`, `flexie-asistata-pe-spate` NEW, `ridicare-inainte`, `rotatie-externa-cu-banda`, `rotatie-interna-cu-banda` NEW, `ramat-cu-banda`, `strangere-omoplati-pe-burta` NEW, `rotatie-externa-culcat` NEW.

### Spate

Semne de alarmă comune pentru spate (nhsBack): urgență (112) dacă apar durere, furnicături, slăbiciune sau amorțeală în ambele picioare; pierderea sensibilității în jurul organelor genitale sau al anusului; probleme cu urinatul sau scaunul; durere în piept; durere apărută după un accident grav. Urgent la medic: febră, frisoane, stare generală rea; durere puternică apărută brusc sau care se agravează repede. La medic: scădere în greutate fără motiv, umflătură pe spate, durere mai rea noaptea sau care nu trece în repaus, durere între omoplați.

#### lombar (există) · Durere lombară nespecifică
- Detaliu: „fără iradiere în picior” (de acum). Sursă: nhsBack (rămâi activ, nu sta mult în pat, exerciții și întinderi; oprește-te dacă durerea crește).
- Cuvinte cheie: de acum, dar mută `lombosciatica` și `discopatie` la `hernie-disc-lombara` (altfel o hernie cu sciatică primește programul fără iradiere).
- Semne de alarmă: lista comună.
- Program (8): `pisica-camila`, `genunchi-la-piept`, `pod-fesier`, `pasare-caine`, `gandac-mort`, `plank-pe-antebrate` NEW, `plank-lateral-modificat` NEW, `rotatie-sezand` NEW. Exerciții din aaosSpine. `plank-pe-antebrate` ia locul lui `atingeri-de-umar-in-plank`, care e mai greu și e pus la umăr.

#### hernie-disc-lombara (NOU) · Hernie de disc lombară, cu durere pe picior
- Detaliu: „după primele 1-2 zile, mișcare ușoară”. Sursă: aaosDisk (repaus la pat 1-2 zile, nu mai mult; apoi reiei activitatea încet; majoritatea nu mai au simptome la 3-4 luni) și nhsSciatica (începe exerciții ușoare cât mai repede; trece în câteva săptămâni până la câteva luni).
- Cuvinte cheie: `hernie de disc`, `hernie discala`, `protruzie discala`, `discopatie`, `lombosciatica`, `sciatica`, `sciatalgie`, `radiculopatie`, `cruralgie`, `l4 l5`, `l5 s1`.
- Semne de alarmă: sciatică pe ambele părți; slăbiciune sau amorțeală în ambele picioare, severă sau care se agravează; amorțeală în zona genitală sau anală; nu poți porni urinatul sau nu-l poți controla; nu simți nevoia de scaun (nhsSciatica, urgență). Pierderea controlului vezicii sau intestinului = sindrom de coadă de cal, urgență (aaosDisk). `RED_FLAGS` prinde deja `coada de cal`, `pareza`, `deficit motor`.
- De evitat (judecata mea): `balans-din-sold` și întinderile ischiogambierilor, care trag de nervul sciatic când doare piciorul.
- Program (8): `genunchi-la-piept`, `abdomen-contractat` NEW, `pod-fesier`, `pasare-caine`, `gandac-mort`, `pisica-camila`, `pozitia-copilului`, `plank-pe-antebrate` NEW. aaosDisk: kinetoterapia întărește spatele și abdomenul; exercițiile vin din aaosSpine.

#### spondiloliza (NOU) · Fisură de stres la o vertebră lombară (spondiloliză)
- Detaliu: „după pauza de la sport, cu acordul medicului”. Sursă: aaosSpondy (pauză de la sporturile care solicită spatele, uneori corset, apoi exerciții pentru flexibilitate, ischiogambieri, spate și abdomen). Pagina nu dă săptămâni.
- Cuvinte cheie: `spondiloliza`, `spondilolisteza`, `liza istmica`, `pars interarticularis`, `istm vertebral`. Atenție: un bilet cu „fractură de stres” se lovește de `fractura` din `RED_FLAGS` și nu primește program; e corect să ceară medicul, dar trebuie spus pacientului de ce.
- Semne de alarmă: furnicături, amorțeală sau slăbiciune într-un picior sau în ambele; alunecarea vertebrei care se agravează; durere care nu trece cu tratament (aaosSpondy) + lista comună.
- De evitat (judecata mea): mișcările care arcuiesc spatele pe spate (faza „cămilă” din `pisica-camila`, extensia din genunchi), fiindcă încarcă exact zona fisurii.
- Program (8): `intindere-ischiogambieri` NEW, `intindere-picior-lateral-sezand` NEW, `abdomen-contractat` NEW, `gandac-mort`, `pasare-caine`, `pod-fesier`, `genunchi-la-piept`, `plank-lateral-modificat` NEW.

#### intindere-musculara-lombara (NOU) · Întindere musculară la spate, după efort
- Detaliu: „din primele zile, mișcare ușoară”. Sursă: aansStrain (rămâi activ, nu sta în pat; peste 90% se refac complet într-o lună).
- Cuvinte cheie: `contractura musculara`, `contractura paravertebrala`, `lumbago`, `intindere musculara`, `elongatie musculara`, `entorsa lombara`, `spasm muscular`.
- Semne de alarmă: durere care ține peste 1-2 săptămâni (la medic); febră peste 38 °C, durere abdominală severă, pierderea controlului vezicii sau intestinului (urgență) (aansStrain) + lista comună.
- Program (8): `genunchi-la-piept`, `pisica-camila`, `pozitia-copilului`, `rotatie-sezand` NEW, `abdomen-contractat` NEW, `pod-fesier`, `pasare-caine`, `balans-din-sold`.

### Gleznă

Semne de alarmă comune pentru gleznă (nhsSprain, aaosSprain): ai auzit un pocnet la accidentare; glezna sau piciorul și-a schimbat forma; nu poți pune greutate sau nu poți face mai mult de câțiva pași; durere la apăsare pe os, nu doar pe ligament; umflătură, vânătaie și durere mari (pot fi fractură, trebuie radiografie).

#### entorsa-glezna (există) · Entorsă de gleznă
- Detaliu: „după primele 2 săptămâni” (de acum). Sursă: nhsSprain (după 2 săptămâni majoritatea entorselor sunt mai bine; fără alergare și efort mare până la 8 săptămâni) și aaosSprain (faza 2: mobilitate, contracții ținute, echilibru; 2 săptămâni pentru entorsele ușoare, 6-12 pentru cele grave).
- Cuvinte cheie: de acum, dar scoate `glezna` singur (se potrivește cu orice diagnostic de gleznă) și mută `instabilitate glezna` la `instabilitate-cronica-glezna`. Adaugă `entorsa de glezna`, `entorsa glezna`, `ligament talofibular anterior`, `lfta`.
- Semne de alarmă: lista comună; durere peste 4-6 săptămâni (aaosSprain: poate fi entorsă cronică).
- Fără `sarituri-pe-loc` și `fandare-inainte` în faza asta (nhsSprain: fără efort mare până la 8 săptămâni; judecata mea că săriturile intră aici).
- Program (8): `alfabetul-cu-glezna` NEW, `tragere-varf-cu-banda` NEW, `impingere-varf-cu-banda` NEW, `ridicari-pe-varfuri`, `echilibru-pe-un-picior`, `echilibru-pe-perna`, `intindere-gamba-la-perete`, `urcare-pe-treapta`. Mobilitate + forță + echilibru, cum cere faza 2 din aaosSprain; exercițiile din aaosAnkle.

#### instabilitate-cronica-glezna (NOU) · Gleznă care se tot sucește
- Detaliu: „după mai multe entorse, fără operație”. Sursă: hertelCai (recuperarea se alege pe pacient: echilibru, activarea mușchilor, forță; bandaj sau orteză la sport pentru glezna laxă).
- Cuvinte cheie: `instabilitate cronica`, `instabilitate glezna`, `instabilitate de glezna`, `entorse repetate`, `entorsa recidivanta`, `entorse recidivante`, `laxitate ligamentara`.
- Semne de alarmă: lista comună; simptome care durează peste 6-8 săptămâni (aaosSprain: atunci se face RMN).
- Program (8): `echilibru-pe-un-picior`, `echilibru-cu-ochii-inchisi` NEW, `echilibru-pe-perna`, `ridicari-pe-un-picior` NEW, `tragere-varf-cu-banda` NEW, `impingere-varf-cu-banda` NEW, `fandare-inainte`, `sarituri-pe-loc`. Echilibrul cu ochii închiși e numit în aaosSprain; săriturile ca faza 3 (agilitate) din aaosSprain.

#### tendinopatie-ahiliana (NOU) · Tendinita lui Ahile
- Detaliu: „ameliorarea durează câteva luni”. Sursă: aaosAchilles (tratamentul fără operație ajută de obicei, dar poate dura câteva luni; durerea poate ține peste 3 luni).
- Cuvinte cheie: `ahile`, `ahilian`, `ahiliana`, `achilian`, `tendinita ahiliana`, `tendinopatie ahiliana`, `tendon achilian`, `tendon calcanean`, `achilodinie`.
- Semne de alarmă: pocnet brusc în spatele gambei sau al călcâiului = posibilă ruptură, la medic imediat; umflătură care nu trece și crește peste zi (aaosAchilles).
- Atenție: `coborari-pe-calcaie` NU se face la tendinita de inserție (durere chiar pe călcâi) (aaosAchilles). Aplicația ar trebui să întrebe unde doare.
- Program (8): `intindere-gamba-la-perete`, `intindere-solear` NEW, `coborari-pe-calcaie` NEW, `ridicari-pe-varfuri`, `ridicari-pe-un-picior` NEW, `intindere-gamba-cu-prosop` NEW, `echilibru-pe-un-picior`, `alfabetul-cu-glezna` NEW.

#### fasceita-plantara (NOU) · Durere de călcâi (fasceită plantară)
- Detaliu: „tratament acasă, primele luni”. Sursă: aaosPlantar (peste 90% se ameliorează în 10 luni de la începerea tratamentului) și nhsPlantar (exerciții ușoare pentru talpă și călcâi).
- Cuvinte cheie: `fasceita plantara`, `fasciita plantara`, `fascita plantara`, `aponevroza plantara`, `pinten calcanean`, `spina calcaneana`, `talalgie`.
- Semne de alarmă: furnicături sau pierderea sensibilității în talpă; durerea se agravează sau revine; diabet (nhsPlantar); semne de fractură sau nerv prins (aaosPlantar). La medic dacă nu e mai bine în 2 săptămâni (nhsPlantar).
- Program (8): `intindere-fascie-plantara` NEW, `intindere-gamba-la-perete`, `intindere-solear` NEW, `rulare-minge-sub-talpa` NEW, `strangere-prosop-cu-degetele` NEW, `adunare-obiecte-cu-degetele` NEW, `intindere-gamba-cu-prosop` NEW, `ridicari-pe-varfuri`.

#### periostita-tibiala (NOU) · Durere pe fața interioară a tibiei (periostită)
- Detaliu: „în pauza de alergare”. Sursă: aaosShin (pauză de câteva săptămâni, efort fără impact; reiei alergarea după cel puțin 2 săptămâni fără durere) și nhsShin (trece de obicei în câteva săptămâni).
- Cuvinte cheie: `periostita`, `periostita tibiala`, `sindrom de stres tibial`, `stres tibial medial`, `shin splints`.
- Semne de alarmă: durere care nu trece cu repaus (poate fi fractură de stres); durere care apare la efort și dispare repede după (sindrom de compartiment) (aaosShin); durere severă sau lovitură la tibie (nhsShin).
- Program (8): `intindere-gamba-la-perete`, `intindere-solear` NEW, `tragere-varf-cu-banda` NEW, `impingere-varf-cu-banda` NEW, `ridicari-pe-varfuri`, `alfabetul-cu-glezna` NEW, `strangere-prosop-cu-degetele` NEW, `echilibru-pe-un-picior`. aaosShin cere doar întinderi pentru gambă; exercițiile de forță sunt judecata mea, luate din aaosAnkle.

## 2. Exerciții noi

### Genunchi

### Umăr

### Spate

### Gleznă

## 3. În afara zonelor de acum

## Ce nu am putut verifica
