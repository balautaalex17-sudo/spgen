Lobby: ideea finală
Dec 4, 2026 · @Someone
Lobby îți dă exercițiile potrivite pentru problema ta și te corectează prin cameră cât le faci. Un kinetoterapeut te vede live în ore de grup și se uită la seriile pe care i le trimiți, toate într-un abonament lunar. Echipamentul care îți lipsește îl găsești în magazinul aplicației.
1. Alegi ce te doare
• Prevenție: apeși pe zona care te deranjează pe un corp desenat (genunchi, umăr, spate, gleznă) și primești exerciții de prevenție pentru ea.
• După accidentare: alegi din listă diagnosticul primit de la medic (de exemplu „entorsă de gleznă” sau „operație de ligament încrucișat, săptămâna 6”) și primești programul pentru el.
• Programele sunt scrise de kinetoterapeuți sau luate din ghiduri publice, cu sursa trecută. Aplicația doar alege programul potrivit din listă.
• Înainte de program răspunzi la 3 întrebări de siguranță (durere foarte mare, amorțeală, umflătură). Dacă răspunsurile arată ceva serios, aplicația te trimite la medic.
2. Exercițiile, grupate după echipament
• La început bifezi ce ai acasă: nimic, scaun, saltea, bandă elastică, rolă de masaj, pernă de echilibru etc
• Programul tău e împărțit pe echipament. Sus stă grupul „Poți face acum”: exercițiile fără echipament sau cu ce ai bifat.
• Dedesubt vine câte un grup pentru fiecare echipament care îți lipsește, de exemplu „Cu o bandă elastică deblochezi încă 4 exerciții pentru genunchi”, cu legătură spre produs în magazin (punctul 8).
3. Vezi cum se face corect
• Fiecare exercițiu are o animație: un omuleț din bețe care face mișcarea.
• Din aceeași înregistrare ies unghiurile corecte (cât se îndoaie genunchiul, cât timp se ține poziția), pe care aplicația le folosește la corectare.
4. Faci exercițiul cu camera pornită
• Telefonul sau laptopul stă pe un suport, cu camera spre tine. Te vezi pe ecran, cu scheletul desenat peste corp.
• Aplicația urmărește încheieturile (motion tracking) și compară unghiurile tale cu cele din înregistrarea terapeutului.
• Doar când greșești, încheietura respectivă se face roșie și apare un mesaj scurt, spus și cu voce, de exemplu „Genunchiul spre exterior”. Când faci corect, nu apare nimic.
• Aplicația numără repetările și timpul de menținere.
• Imaginea camerei rămâne pe telefon și nu se trimite nicăieri.
5. Lobby: ora live cu kinetoterapeutul
• La ora programată, pacienții intră cu un link. Fiecare telefon urmărește mișcarea și trimite doar scheletul, nu video.
• Terapeutul vede pe laptop până la 8 pacienți ca omuleți, cu un schelete contrastand pentru a vedea miscarile clar.
• Alerta: când un pacient iese din unghiul corect, omulețul lui se face roșu și urcă primul în listă, la „Cine are nevoie de tine acum”.
• Terapeutul apasă pe el, iar telefonul pacientului îi spune cu voce ce să corecteze. Același mesaj apare și ca text.
• Dacă un pacient nu mai trimite nimic câteva secunde (tab închis, net căzut), apare ca „deconectat”.
6. Trimiți o serie la analiză
• După o serie apeși „Trimite terapeutului”.
• Pleacă înregistrarea omulețului (nu video), cu repetările greșite deja marcate de aplicație.
• Terapeutul o vede când are timp, sare direct la repetările marcate și răspunde cu un mesaj scris sau vocal.
• Fiecare trimitere scade una din analizele incluse în abonament.
7. Abonamentul
• Exercițiile din program și corectarea prin cameră: nelimitate.
• Un număr de ore live de grup pe lună, de exemplu 4.
• Un număr de analize trimise la terapeut pe lună, de exemplu 4.
• Aplicația arată ce ți-a mai rămas, de exemplu „Mai ai 3 ore live și 2 analize luna asta”.
8. Magazinul de echipament
• Arată ca un magazin Decathlon: cartonșe cu poză, nume, preț și stele, cu filtre după echipament și după zona corpului.
• Fiecare produs spune pentru ce îți folosește, de exemplu „Bandă elastică 5 kg: 6 exerciții pentru genunchi și umăr din programul tău”.
• „Cumpără” te duce pe site-ul magazinului printr-un link de afiliere, marcat clar „link afiliat”. Plata și livrarea le face magazinul.
• Decathlon România are program de afiliere prin 2Performant: comision de 5%, cookie valabil 10 zile (sursa).
• Prețuri la Decathlon pe 4 decembrie 2026: bandă elastică de 5 kg 19,99 lei, de 10 kg 29,99 lei, set de 3 mini benzi 24,99 lei (sursa).
9. Tehnologie
• Next.js pentru toată aplicația.
• MediaPipe Pose (Google, open source, licență Apache-2.0): găsește corpul în cameră, direct în browser.
• Supabase Realtime: duce omuleții de la telefoane la terapeut în ora live. Planul gratuit permite 100 de mesaje pe secundă, așa că fiecare telefon trimite 2 cadre într-un mesaj, de 5 ori pe secundă.
• snapshot-interpolation (open source, licență BSD-3): face mișcarea omuleților să pară fluidă și pe internet slab.
• Un singur format pentru tot: înregistrarea omulețului (13 puncte pe corp, de 10 ori pe secundă). Din el ies animațiile (3), corectarea (4), ora live (5) și analizele (6).