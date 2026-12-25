# Cum merge?

Joc ghidat de desene și sunete, pentru copii care încă nu citesc. Rulează pe iPad (orizontal, 1133 × 744) și în browser. Site static: HTML, SVG, module JavaScript, GSAP local. Fără npm, framework, build sau server.

Planul, backlogul și starea sunt în `PLAN.md`, doar local. Citește-l înainte să construiești ceva.

Orice schimbare pe care o vede sau o aude copilul primește un rând în `CHANGELOG.md`, la data ei, înainte de push. Rândurile vechi nu se șterg și nu se rescriu, nici când ceva e scos din joc.

## Comenzi

- Probele automate din browser rulează cu volumul la 10% (`localStorage['cum-merge-sunet'] = '0.1'`).
- Pornire: `python3 -m http.server 8123`, apoi http://127.0.0.1:8123/
- Teste: `node --test`
- După orice fișier al jocului schimbat, adăugat sau șters: `node tools/offline.mjs`, apoi teste (altfel `sw.js` rămâne în urmă și testul pică)
- **Vocea e oprită peste tot** din 24 decembrie 2026 (suna robotic): `PORNITA` în `js/voce.js`. Replicile din `audio/replici.json` rămân: id-urile lor conduc desenele. Nu rula `tools/voce.py` pentru cele noi.
- Joc pe tabletă, prin Wi-Fi: `python3 tools/tableta.py`
- `?scena=<id>&runda=3` pornește direct o rundă (la `desfa` și `&masina=sport`, `berlina` sau `otel`); `?proba` arată butonul de pas › (pe localhost apar mereu)
- Publicare: push pe `main`, apoi GitHub Pages. Durează cam un minut; verifică fișierul online, nu doar push-ul.

## Nu intră niciodată în repo

Repo-ul e public. În afara lui rămân: `PLAN.md`, fișierele `audio/*.m4a` (licența vocii nu e lămurită) și orice detaliu despre un copil anume, inclusiv în mesajele de commit.

## Cum e făcut

| Fișier | Rol |
|---|---|
| `js/joc.js` | lista scenelor (`SCENE`), pornire, continuare, butoane |
| `js/acasa.js` | ecranul de acasă: câte un desen pentru fiecare joc |
| `js/scene/*.js` | `roti`, `cate`, `scade`, `ridica`, `rampa`, `drum`, `defect`, `motor`, `liber` |
| `js/intersectie.js`, `js/scene/semafor.js`, `js/desen-semafor.js` | jocul „Semafor”: benzile, verdele și rundele (fără DOM, testat); scena; intersecția și mașinile cu girofar. Direcțiile sunt legate: una singură are verde. `comuta` (semaforul atins) face și roșu, `cere` („?”, mașina atinsă) doar verde. Cine nu mai poate frâna e `hotarat` și trece. Sirena trece și pe roșu, dar numai când copilul i-a făcut loc: `cedeaza` trage la margine mașina atinsă (`cedat`, `lat`), iar cealaltă direcție nu are verde. Aici mâna arată chiar ce e de atins. Banda `d` face la dreapta singură și cedează; cu ea, brațul din dreapta începe cu `LARGA` mai încolo, iar zebra de jos lipsește. Testul verifică dreptunghiurile vehiculelor la atingeri întâmplătoare |
| `js/aduna.js` | scenele `remorca` și `perechi` |
| `js/atelier.js` | atelierul văzut de sus: sosirea vehiculului (la rejucare vine altul), întrebarea despre total, plecarea |
| `js/vehicule.js`, `js/logica.js`, `js/trasee.js`, `js/cilindru.js`, `js/roata.js`, `js/rampe.js` | date, liste de runde și calcule, fără DOM, testate |
| `js/garaj.js` | garajul de la „Desfă motorul”: cele trei mașini cu inelul sau bifa lor, mari la intrare și mici deasupra bulinelor. O scenă cu `parti` (`{ id, runde }`) trece prin el; progresul fiecărei părți stă la `cheia(joc, parte)`, iar jocul e gata când sunt toate (`stadiuParti`, `js/progres.js`). Pozele din `modele/poze/` sunt făcute din modele |
| `js/scene/desfa.js`, `js/trei/` | jocul 3D: `joc.js` (pașii), `interior.js` (rundele 6–7, motorul de sticlă), `montaj.js` (runda 8, macaraua), `stive.js` (piesele rundelor 9–10), `umbra.js` (11), `desfa-roata.js` (12), `desfa-frana.js` (13), `baterie.js` (14), `interior.js` și pentru 15 (`doua`), `intreg.js` (16), `lume.js` (cameră, lumină, atingere), `motoare.js`, `masini.js` (încarcă modelele), `date.js` (calcule, testate) |
| `js/curse.js` | cursele: cifrele mașinilor, mersul lor calculat, turația; fără DOM, testat |
| `js/scene/curse.js`, `js/trei/curse.js` | jocul „Curse”; alege între `cursa.js` (cursele) și `frana.js` (runda cu frâna) |
| `js/statie.js`, `js/scene/statia.js`, `js/desen-statie.js` | jocul „Stația de autobuz”: rundele (`erau`, `statii`, `aburit`, `invers`), locurile și covrigii (fără DOM, testat); scena; oamenii (`om(i)`, capul în 0,0) și autobuzul, desenate la locul din stație, deci oprit are deplasarea 0. Cine e în scaun are clasa `asezat` și se vede doar bustul; nimic din coafură nu trece de y = −46, altfel iese de sub abur și trădează răspunsul |
| `js/convoi.js`, `js/scene/convoi.js`, `js/desen-convoi.js` | „Continuă șirul”: rundele (`grup`, `n`, `lipsa`, `tava`; testul cere un singur răspuns bun), scena, vehiculele din lateral cu botul spre stânga (`convoiul('fel:culoare')`). Un singur loc gol e la rând odată. O notă pe fel de vehicul: `sunet.ton` |
| `js/liber.js`, `js/scene/liber.js` | „Traseul meu”: rețeaua desenată cu degetul (brațele fiecărei căsuțe), mersul mașinilor și al trenului prin ea (fără DOM, testat); scena |
| `js/forme.js`, `js/scene/forme.js`, `js/trei/forme.js`, `js/trei/forme-corpuri.js` | „Din plat în 3D”: formele, pliatul și rundele (fără DOM, testat); scena; jocul (`trage`, `pliaza`, `invarte`, `ghiceste`, `combina`: bucățile din `COMBINATII`, fiecare cu locul ei); corpurile (`o`, `pune(t)` de la plat la gata) și `PODOABE`, ce devin la sfârșit. La `ghiceste`, nicio altă variantă nu are voie să dea obiectul (un dreptunghi învârtit face și el un cilindru). Învârtitul pornește din stânga și trece prin față, cu corpul transparent, ca să se vadă cum crește. O rundă nouă: o linie în `RUNDE`, forma și podoaba ei |
| `js/construiesc.js`, `js/scene/construiesc.js`, `js/trei/construiesc.js` | „Atelierul meu”, joc liber cu corpurile din „Din plat în 3D”: pozițiile fiecărui corp (`CORPURI`: `baza`, `h`, `sus`, `jos`, cum se culcă), echilibrul (`reazem`), reașezarea de jos în sus (`asazaToate`) și ținta degetului (`tintit`), fără DOM, testate; scena; jocul. Un corp nou: un rând în `CORPURI` și un loc pe margine (`STANGA`, `DREAPTA`) |
| `js/ridica-pod.js`, `js/desen-ridica.js` | „Osia care se ridică”: rundele 13–14 (podul: cât apasă o osie = tone / osii de pe drum, `TINE_SCANDURA` în `js/vehicule.js`); camionul din lateral, marfa, poarta și panoul cu roți |
| `js/cate-grele.js` | „Câte roți?”, rundele 9–16 (`ia`, `cine`, `doua`, `amandoua`); datele sunt în `CATE_GRELE` (`js/vehicule.js`), cu toate întrebările posibile în `variante`. La „Câte rămân?”, 9–16 sunt în `SCADERI_GRELE` (`apoi`, `pune`, `ascuns`, `inceput`), cu răspunsul în `rezultatul`; `subPrelata` dă locurile ascunse. `RUNDE_CATE` hrănește și `SCADERI`: rundele noi de la `cate` nu se adaugă acolo |
| `js/trenuri.js`, `js/aduna-remorci.js` | „Remorca”, 9–16: trenurile și combinațiile (fără DOM, testat); scenele `leaga` și `compara`. `umple` (9–10) e în `js/aduna.js` |
| `js/perechi.js`, `js/aduna-perechi.js` | „Roți duble”, 9–16: datele (fără DOM, testat); scenele `grupeaza`, `doi`, `duble`, `imparte`. La `imparte`, pe un camion încap patru osii, ca împărțeala să poată ieși și strâmbă |
| `js/aduna-comun.js` | ce au ele în comun: cerința, mâna, lăzile, numărătoarea cu discuri, șirul de buline |
| `js/defecte.js`, `js/reparatii-noi.js`, `js/lupa.js` | „Ce s-a stricat?”, rundele 9–16: defectele, ce se poate strica împreună (`merg`, `posibile`) și locurile de căutat (`LOCURI`), fără DOM, testate; semnele, piesele și gesturile celor patru defecte noi (desenele de sub mașină se adaugă doar aici, nu în `MASINA`); lupa, care arată mărit chiar mașina din scenă (`<use>`) |
| `js/rampe.js`, `js/rampa-probe.js`, `js/desen-rampa.js` | „Proba pe rampă”: rundele și fizica (fără DOM, testate: `mers` cu frecare pe orice drum, `zbor`, `saritura`); rundele 11–16 (`fel`: `ridica`, `plina`, `deal`, `sari`, `sari-steag`); desenele |
| `js/trei/nea.js`, `js/trei/ajutor.js`, `js/trei/turneu.js` | „Curse”: frâna pe zăpadă (runda 10); poliția sau pompierii (14); tabela turneului și cupa (16) |
| `js/trei/foc.js` | casa care arde și jetul de apă de la drumul cu focul („Curse”, runda 8) |
| `js/trei/garaj.js` | garajul din runda 8 de la „Curse”: paginile cu cel mult trei mașini, săgețile, tava cu cele două alese |
| `js/santier.js` | șantierul: măsurile casei, groapa, brațul excavatorului, rândurile de cărămidă, ordinea straturilor; fără DOM, testat |
| `js/scene/casa.js`, `js/trei/casa.js` | jocul „Construim o casă”: o etapă în fiecare rundă (`casa-jos.js`, `casa-placa.js`, `casa-ziduri.js`, `casa-stalpi.js`, `casa-etaj.js`, `casa-acoperis.js`, `casa-ferestre.js`, `casa-apa.js`, `casa-curentul.js`, `casa-haina.js`, `casa-mutarea.js`; ursul e în `casa-urs.js`). Rundele 13–20: `casa-energie.js` (13, 14, 19), `casa-curte.js` (15, 17, 18), `casa-caldura.js` (16), `casa-zi.js` (20), făcute din părți, ca la bloc |
| `js/casa-locuita.js`, `js/trei/casa-gradina.js`, `js/cerinte-casa.js` | casa locuită (13–20): regulile și măsurile (fără DOM, testat); ce e în curte și în casă, gata făcut, după rundă (`curteaCasei(n)`); desenele cerințelor și semnele de peste scenă |
| `js/trei/etape.js` | învelișul comun al șantierelor (`santierul({ pasi, gataPana })`): cerința, indiciile, camera, degetul, cadrul; folosit de `casa` și `bloc` |
| `js/bloc.js` | blocul: măsuri, ordinea unui etaj, echilibrul și înălțimea macaralei; fără DOM, testat |
| `js/scene/bloc.js`, `js/trei/bloc.js` | jocul „Construim un bloc”: `bloc-straturi.js` (`blocPana(n)`, fiecare strat gata făcut), `bloc-jos.js` (etapele 1–3), `bloc-etaje.js` (4–5), `bloc-ziduri.js` (6), `bloc-lift.js` (7 și 10), `bloc-coloana.js` (8), `bloc-fatada.js` (9), `bloc-trepte.js` (11), `bloc-soare.js` (12), `bloc-curte.js` (13, `laJoaca`), `bloc-locatari.js` (14), `bloc-energie.js` (15, 19: `aprindeLa`), `bloc-chemari.js` (16–17), `bloc-parc.js` (18), `bloc-zi.js` (20), `bloc-scari.js` (scările, balustradele, `locuit`, `fata(A, deschide)`), `bloc-banc.js` (piesele și cifrele de peste scenă), `macara.js` |
| `js/trei/santier.js`, `js/trei/casa-straturi.js` | terenul, utilajele și mutatul pieselor, comune oricărei clădiri; straturile casei, fiecare gata făcut |
| `js/trei/casa-interior.js` | ce e înăuntru: țevi, fire, becuri, haina casei, mobila; fața casei se deschide cu `A.fata(1)` |
| `js/trei/cer.js`, `js/trei/materiale.js` | cerul de afară și vremea (`L.cerul.vreme('zi')`, `ploaie`, `frig`, `amurg`, `noapte`); detaliul suprafețelor, terenul, frunzișul |
| `js/trei/particule.js`, `js/trei/miscari.js` | bulgări, stropi, praf, scântei, șuvoiul de beton; cum apare, cade și zboară o piesă |
| `js/trei/pista.js`, `js/trei/panou.js` | drumul, dealul, zăpada, steagurile, remorca; semaforul de start (`asaza(true)` îl pune sus, la deal, unde mașinile stau jos) și butoanele de la final |
| `js/scena3d.js` | învelișul comun al jocurilor 3D: încărcare, ieșire, rezervă fără 3D |
| `js/dinamica.js` | cum se mișcă lucrurile grele: `apropie` (pornește și se oprește lin), `arc` (se leagănă); fără DOM, testat |
| `js/runde.js` | bulinele cu rundele unui joc: verzi = jucate, pătrat = aici a rămas |
| `js/scene/motor.js` | „Cum merge motorul?”: runda 9 e dealul desenat (`DEALUL`), restul până la 14 sunt 3D |
| `js/motor-calcule.js`, `js/trei/motor-ingrijire.js`, `js/trei/motor-cutie.js` | rundele 10–14: ordinea scânteilor, temperatura, uleiul și cutia de viteze (fără DOM, testat); scânteile, răcirea, uleiul și cele trei defecte (10–12, 14); treptele (13) |
| `js/turatie.js` | motorul turbo: demaror, ralanti, pedală, limitator, turbină, came; roata trasă de motor și frâna ei; fără DOM, testat |
| `sw.js`, `tools/offline.mjs` | jocul fără internet: pornește din ce s-a salvat, iar o publicare nouă intră la a doua deschidere (la probă: închide și deschide de două ori); lista și versiunea le scrie unealta. Pe localhost doar cu `?offline` |
| `js/calitate.js` | scade singură rezoluția, apoi umbrele, când dispozitivul nu ține pasul; fără DOM, testat, folosit la `motor` prin `L.calitate()` |
| `js/trei/motor.js`, `js/trei/motor-piese.js`, `js/trei/motor-roata.js` | rundele 3D, cu roata și frâna din runda 3: jocul, sunetul, camera; motorul secționat, bordul cu START, turometru și pedală |
| `js/trei/motor-runde.js`, `js/trei/motor-tava.js`, `js/trei/motor-curge.js` | rundele 4–8 (aer, benzină, turbină, încetinitor, nu pornește); tava cu piese care se trag sau se ating; bobițele de aer, gaze și benzină din țevi |
| `js/motor-deal.js` | runda 9 din `motor`, desenată: roata dințată la deal |
| `js/desen.js`, `js/desen-sus.js`, `js/desen-drum.js` | desene din lateral, de sus, respectiv bucățile de drum și trenul |
| `js/atinge.js`, `js/tragere.js` | tragere sau atingere, cu un singur deget; `gest()` pentru pompat, turnat, învârtit |
| `js/reparatii.js` | cele patru reparații făcute cu mâna din `defect` |
| `js/cerinte.js`, `js/cerinte-bucati.js` | cerința ca desen, în balonul de sus; id-uri ca replicile, apare singură la `voce.spune(id)`; bucățile din care se compun |
| `js/replici.js` | vocea dată jocurilor: cerința se aude și se vede, reacția doar se aude |
| `js/sarbatoare.js` | sunet la răspuns bun (`raspunsBun`), cântec și claxoane la sfârșitul rundei (`rundaGata`); artificiile vin rar, doar după ultima rundă a unui joc (`eBonus`) |
| `js/viu.js`, `js/explica.js` | părți care răspund la atingere; buline care curg pe o linie (aer, apă, curent) |
| `js/indiciu.js`, `js/mana.js`, `js/voce.js`, `js/sunet.js`, `js/progres.js` | indicii, replici, sunete, rundele jucate |
| `modele/` | mașinile (GLB, CC BY 4.0) utilajele și mobila (CC0), cu autorii în `SURSE.md` |
| `texturi/` | patru texturi CC0 cenușii, doar pentru detaliu, și `atelier.hdr`, lumina de la motor, cu sursele în `SURSE.md` |
| `sunete/` | înregistrările CC0 (motoare și claxoane reale din FSD50K), cu sursele în `SURSE.md`; `asculta.html` le redă pe toate |

O scenă exportă `{ id, runde, replici, porneste(svg, { voce, gata, runda }), opreste() }`, unde `runde` e numărul lor, iar `runda` începe de la 0. `porneste` setează `this.pas`, folosit de „?” și de butonul de probă ›. `gata()` încheie runda: `joc.js` o notează și pornește următoarea, iar după ultima arată bulinele jucate, care sar; de acolo copilul alege. O scenă nu pornește singură altă rundă.

O scenă nouă se adaugă în `SCENE`, un desen în `js/acasa.js`, replicile în `audio/replici.json` (inclusiv `ajutor-<id>`), iar prefixul lor în `tests/replici.test.mjs`. O rundă nouă e, de obicei, doar o linie în lista de date a jocului; la `drum`, `HARTI` (`js/trasee.js`) acceptă `benzi` (râuri, munți și cel mult o cale ferată, pe coloană sau pe rând; `vapor: true` pune pe râu podul care se ridică), `culege`, `casute` (cine așteaptă un lucru din `culege`), `obstacole` (câte) și `pisica`.

Un sunet nou: `sunete/<fel>-<n>.m4a`, numărul de variante în `MOSTRE` (`js/sunet.js`) și sursa în `SURSE.md`. Doar CC0 sau domeniu public. Funcția alege o variantă la întâmplare și are o rezervă din calcule, până se încarcă fișierele.

## Reguli de joc

- Totul se înțelege fără citit. O singură cerință odată, cel mult 8 cuvinte.
- Alegerea pornește direct urmarea, fără buton de play. „Runda următoare” e mereu săgeata `MAI_DEPARTE` (`js/desen.js`).
- Orice piesă se poate și trage, și atinge. Zonele de atins au minimum 128 × 128; în bara joasă de la `drum` și `liber`, 158 × 112.
- Fără „greșit”, scor sau cronometru. Copilul vede urmarea, apoi numărăm împreună. Niciodată blocaj.
- Cel mult 3 variante, cu poziția amestecată. Excepție: „Desfă motorul”, rundele 2, 3, 5, 9 și 10, cu 4–6 piese pe tavă. Răspunsul nu e mereu cel din mijloc.
- Nu există voce: orice cerință nouă primește și un desen în `CERINTE`, care nu arată răspunsul.
- După 12 secunde arată mâna (atunci se repetă și cerința, ca desen, mai puțin la `drum` și `liber`); în prima rundă a unui joc, la prima cerere, după 2. Mâna nu arată răspunsul.
- Butonul „?” arată cerința desenată și mâna; a doua atingere face pasul, prin `this.pas`. Deci `pas` trebuie să meargă în orice stare, nu doar la probe.
- Balonul cu cerința e mic și stă sus (`arataCerinta`). Vine singur doar în primele două runde în care apare cerința, o dată pe rundă (`cuDesene`, numărate în `progres`, șterse cu ↺); apoi doar de la indiciu, difuzor sau „?”.
- Progresul are același cod peste tot: verde = rundă jucată, galben = aici a rămas, gol = nejucată, pătrat = runda de acum, stea = joc terminat (`stadiu` în `js/progres.js`, `inel` în `js/acasa.js`, `#etapa` pe butonul din colț). E pentru părinte; nu e scor.
- Butonul ↺, ținut două secunde, șterge progresul: pe ecranul de acasă la toate jocurile, pe ecranul cu buline doar la jocul acela.
- Difuzorul mare repetă cerința și arată sliderul de volum, care dispare singur. Orice sunet nou trece prin `magistrala()` sau `difuzor()`, nu direct la ieșire.
- Butonul » sare la runda următoare fără s-o noteze ca jucată; la ultima, duce la buline.
- Jocul trebuie să meargă și fără sunet. Finalul nu pornește singur altceva.
- Reușita se sărbătorește în clipa ei, din scenă, nu din `gata()`: acolo vehiculul a plecat. `rundaGata(svg, gata)` lasă o atingere să treacă mai departe, după o secundă; unde există săgeată, se cheamă fără `gata`. Ea pune și `sunet.bravo()`. La finalul unei runde nu apare nimic peste joc: fără confetti, fără baloane. Artificiile vin rar, doar după ultima rundă a unui joc.
- Urmarea unei alegeri nepotrivite e amuzantă, dar reușita e și mai și. Altfel greșește intenționat.
- Mecanismele sunt adevărate: rostogolirea se calculează, iar osiile sunt ca la vehiculele reale.

## Capcane găsite

- **O roată cu formă neregulată** se scrie în `FORME` prin `colturi` (`js/roata.js`): colțurile în jurul mijlocului de greutate, y în jos, cel mult 86 px de ax. La rundele cu `salt`, cea bună sare de peste 1,3 ori mai tare decât celelalte.
- **Mașina din lateral e una singură** (`MASINA`, `js/scene/roti.js`), iar cea de sus la fel (`caroserieMasina`, `js/desen-sus.js`): orice schimbare se vede în toate jocurile 2D. E un 911 Targa, cu motorul în spate: lupa și aburul din `defect` pornesc de acolo. Fără `url(#…)` în desen: copiile pierd id-urile.
- **O mașină din lateral, pe pantă, se așază cu `peDrum()`**, iar roțile se rotesc cu `rulat()` (`js/roata.js`): socotită doar pe orizontală, roata intră în rampă și se învârte prea puțin.
- **La `ridica`, rundele de la 9 în sus** au `vehicule` (variante), `fel` (`pod`, `poarta`) și `revine` (osia care coboară la loc). Osia din față și una motoare, din spate, rămân jos (test). Poarta lasă 30 px, iar osia se ridică 34: cine schimbă una o schimbă și pe cealaltă, altfel se vede răspunsul.
- **`piese()` trimite piesa la `p.acasa`** când ridici degetul: una pusă care rămâne la vedere (în cărucior, în ladă, la barieră) primește un `acasa` nou.
- **Clasele scurte din `stil.css`** (`.felie`, `.fum`, `.strop`, `.teava`, `.scanteie`) colorează orice joc: caută numele înainte să dai unei clase noi un nume scurt.
- **La `rampa`, 14–16**, energia se socotește după mijlocul dintre osii (`mijlocul`), nu după drum. Dincolo de buza trambulinei, panta continuă în gol până pleacă și roata din spate. Rampa trasă până sus trebuie să treacă de steag, iar trasă jos de tot, la 16, să ajungă în apă (`TRAGE`, test).
- **Vehiculele văzute de sus trec prin `asazaVehiculul()`** (`js/atelier.js`): roțile rulează după drum. Când se schimbă doar privirea, podeaua se mișcă odată cu vehiculul; saltul e `salta()`, prin mărime, nu în lateral. La `drum`, ambele osii stau pe drum (`peAxe`, `js/trasee.js`).
- **Trenul trece la fiecare barieră întâlnită** (`treceri`, `js/trasee.js`), și pe un drum înfundat: o hartă poate traversa calea ferată de două ori.
- **La `drum`, harta întreagă stă mereu pe ecran**, fără cameră și fără zoom: cel mult 16 × 9 căsuțe, ca o căsuță să aibă cel puțin 68 px (test). Degetul și mâna trec prin `peMasa` și `peEcran`, iar zonele de atins se împart la `k`.
- **Drumul poate trece peste el însuși**, cu un pod, doar peste o bucată dreaptă. Podul are și o copie în `#deasupra`, vizibilă până trece ultimul vagon pe sub el.
- **La `drum`, obstacolele se aleg la întâmplare la fiecare plecare** (`loculObstacolelor`); lucrurile de cules nu sunt obligatorii, doar pisica. Dacă a rămas ceva pe hartă, „încă o dată” redeschide drumul de unde se mai poate ajunge la el.
- **Un râu cu vapor și un munte nu se întâlnesc cu nicio altă bandă** (test). Vaporul e doar pe hărțile cu mașină: coada trenului ar putea fi încă pe un pod. Lângă un tunel nu stă nimic la care se oprește: vehiculul ar rămâne ascuns.
- **Căsuțele primesc lucrul doar dacă drumul trece întâi pe la el** (`caleCuLivrare`, `js/trasee.js`); nu sunt obligatorii. Când drumul ajunge la căsuță, ea se dă la o parte (`asazaCasutele`). Ce se micșorează în SVG cu GSAP cere `svgOrigin: '0 0'`, altfel fuge din loc.
- **„Traseul meu” (`liber`) nu are runde:** `runde: 1`, iar `joc.js` ascunde bulinele și ». Harta se ține cu `progres.tine`, deci dispare odată cu ↺. Degetul se prinde de `#camp`, nu de căsuțe: ele se redesenează sub el. După orice schimbare a rețelei, `reia()`.
- **Mașinile din `liber`** merg pe dreapta (`BANDA`), deci trebuie să fie mai înguste de 40. Una nouă: un rând în `MASINI` (`js/liber.js`) și unul în `MASINUTE` (`js/desen-drum.js`), în aceeași ordine. Într-o intersecție intră doar cine are și unde ieși; un blocaj în cerc îl desface `dezleaga()`. Testele le pun pe toate pe șase hărți.
- **Trenul din `liber`** apare doar dacă încape pe linie fără să acopere trecerea (`vagoanePe`); altfel bariera nu s-ar mai ridica. Vagoanele cerute (`marfa`, salvate) pot fi mai multe decât cele legate (`vagoane`): restul se leagă singure, la coadă, când linia are loc. Un inel mic scurtează trenul, ca să nu-și calce coada (`inelul`).
- **„Atelierul meu” (`construiesc`) nu are nici el runde** și se salvează la fel, cu `progres.tine`. Înălțimile vin din `CORPURI`, nu din `Box3`: un corp închis are încă bățul și foile, scoase în `inchide`. Cu un corp în mână camera stă pe loc, altfel ținta fuge de sub deget. Când masa e plină, coșul se mișcă și nimic nu se blochează.
- **Gările din `liber`** (`h.gari`) stau doar lângă o șină dreaptă, fără trecere; `curata` le scoate când nu mai e așa. Trenul oprește cu vagonul potrivit în dreptul lor, iar `schimba` mută oamenii sau marfa. Un vagon nou: numele în `VAGOANE` (`js/liber.js`) și desenul, plin și gol, în `FELURI` (`js/desen-drum.js`).
- **Butoanele stau mereu în stânga jos**, pe orice ecran. Cât se joacă, sunt strânse într-unul singur (`strangeButoanele`, `js/joc.js`), care se deschide în sus: un pătrat de 90 × 90 px, în colț, rămâne liber în orice joc. Acasă și la buline stau pe un rând, sub carduri și buline (nimic mai jos de y = 660 în stânga). La `drum` și `liber`, piesele din bară încep de la x = 184. Pe `body` nu pune nume de clase folosite în desene: `.bara` colora toate SVG-urile.
- **`cale()` caută cu graf, nu încercând toate drumurile** (`js/trasee.js`): pe 20 × 10 căsuțe ar îngheța jocul. Întoarce null când drumul s-a închis singur. Drumul căutat nu trece peste el însuși, doar peste ce e deja pus. Testele cer hărți tot mai mari, drumuri tot mai lungi și cel puțin două variante.
- **Nu aduce piese pe banc din afara ecranului.** Chrome uneori nu le mai desenează. Folosește `apar()`.
- **Nu muta în DOM o piesă în timpul gestului.** Browserul întrerupe tragerea.
- **Oprește doar animațiile de poziție** (`killTweensOf(el, 'x,y,scale')`), altfel piesa rămâne semitransparentă.
- **Safari pornește sunetul la ridicarea degetului**, nu la apăsare. Nu condiționa jocul de `resume()`.
- **„?” se poate apăsa cu o piesă în mână.** Când `pas` preia piesa, gestul trebuie oprit (`tras = false`, `singur`), altfel ridicarea degetului o pune a doua oară sau o ia înapoi și runda se blochează. În 3D, `etape.js` îl anulează singur (`pointercancel` cu `pas: true`).
- **Un deget sprijinit pe ecran nu oprește jocul:** nu filtra cu `isPrimary`. Dacă primul deget stă nemișcat, cel nou preia; dacă trage o piesă, rămâne la ea.
- **Ce apare cu `apar()` se ascunde întâi** (`autoAlpha: 0`), altfel piesele stau la vedere în colțul din stânga sus până le vine rândul.
- **Golește `#degete`** la plecarea vehiculului, altfel acoperă următoarea alegere.
- **Sunetele care țin** (`sunet.bucla`) se sting singure dacă nu mai primesc viteză; `joc.js` le oprește la ieșire. GSAP nu le oprește.
- O atingere de joacă (`viu.js`) răspunde doar cu sunet și mișcare: o replică ar întrerupe cerința.
- `voce.spune(id)` ține minte cerința pentru repetare; pentru reacții folosește `voce.spune(id, false)`.

## 3D

- `lib/three.min.js` e three.js 0.188.0 (MIT), redus la ce folosim. Ca să adaugi o clasă, exporteaz-o dintr-un fișier mic (împreună cu toate cele de acum, plus `RoundedBoxGeometry`, `mergeGeometries`, `GLTFLoader` și `MeshoptDecoder` din `three/addons`) și refă pachetul: `npx esbuild intrare.js --bundle --minify --format=esm --legal-comments=inline --outfile=three.min.js`.
- Se încarcă abia când e ales jocul. Scena din `js/scene/` nu importă three.js direct: testele o deschid în Node.
- La `motor`, arborele se învârte pe ecran prin `peEcran()`, mai încet decât turația: altfel pare că stă sau merge înapoi. Sunetul, fumul și turbina folosesc turația adevărată.
- Cama se schimbă doar cu testul „supapele nu ating niciodată pistonul”. Tăietura motorului e la z = 0; nu folosi plane de tăiere, lasă piesele goale pe dinăuntru.
- O rundă nouă la `motor` e o intrare în `RUNDE` (`js/trei/motor-runde.js`): ce piese cere separate de motor și pașii ei, care conduc totul prin `J`. Ce nu e cerut rămâne lipit, ca desenările să nu crească.
- În `RUNDE` de la `motor`, `lat` = lățimea standului, `bord` = `'termometru'` sau `'cutie'`; `mers(s, pedala)` înlocuiește `M.pas`, ca runda să adauge o sarcină. Din runda 10, din motor face umbră doar blocul. La runda 13 totul merge încetinit (`INCET`), altfel dinții par să meargă înapoi.
- Țevile de la `motor` stau în `CONDUCTE` și `DRUMURI` (`motor-piese.js`), câte un circuit și o culoare: apa albastră (stânga), aerul alb cu furtunuri negre (dreapta sus), benzina aurie (pe sub motor), gazele ruginii. Testul `conducte` cere să nu se atingă și ca, din față, să nu treacă prin dreptul curelei, volantei sau demarorului (`FERITE`): altfel pare că intră în ele.
- `strunjit` cere punctele de jos în sus; invers, piesa se vede pe dinăuntru.
- `M.lipsa` (`js/turatie.js`) spune ce îi lipsește motorului: demarorul se chinuie, apoi se oprește singur, deci START se poate apăsa oricând. Fără filtru, un motor adevărat merge; de aceea, la „nu pornește”, filtrul e înfundat, nu lipsă.
- Zonele de atins de pe motor (`J.zona`) se pot suprapune: `activa(false)` pentru cea care nu e la rând, altfel o acoperă pe cealaltă. Camera nu vine mai aproape de 4, altfel motorul trece prin bord.
- `creeazaLumea({ atelier: true })` luminează cu fotografia HDR adusă de `incarcaAtelierul()` (`lume.js`), la `motor` și `desfa`; fără el, jocurile păstrează încăperea calculată.
- `creeazaLumea` primește `departe`, `umbre`, `cer`; la scene mari, `lumineaza(x)` mută umbrele după acțiune.
- `incarcaMasinile(ids)` aduce doar mașinile cerute; fără listă, cele trei vechi (`VECHI`, pentru „Desfă motorul”). `modele(runda)` din scenă spune ce cere runda.
- O mașină nouă în garaj: fișierul, `MATERIALE` (`masini.js`), cifrele în `NOI`, `GARDA` și `GARAJ` (`js/curse.js`), culoarea în `CULORI` (`cursa.js`). Puterea și greutatea sunt cele publicate; ce e ales de noi se spune în comentariu.
- În garaj, camioneta e versiunea cu două motoare (`dinGaraj`, `js/curse.js`); rundele 1–7 o păstrează pe cea cu trei (`pilotul`).
- În noroi, rezultatul iese din garda la sol și din cauciucuri (`infundare`); cele de șosea țin și ele pe loc.
- Drumul cu focul (`FOC`, `js/curse.js`; casa și jetul în `js/trei/foc.js`) nu stă în `DRUMURI`: apare doar cu pompierii, în locul dealului (`drumuriPentru`). Acolo câștigătorul nu e cel mai rapid (`castigatorul`), iar sărbătoarea vine când s-a stins focul.
- Girofarurile sunt două materiale comune (`clipeste`, `masini.js`): o mașină nouă cu girofar le ia din `MATERIALE`. `durata` e infinită pentru cine nu ajunge; dacă nu ajunge nimeni, `castiga` e null și vine tractarea.
- Modele: merge licența corectă sau originea neclară, nu ce e interzis clar (luat din jocuri, reetichetat). Citește și descrierea modelului, nu doar eticheta.
- Butoanele din meniu ascultă `pointerup`, nu `click`: probele trimit evenimentul acela.
- O cursă nouă e o linie în `RUNDE` sau `DRUMURI` (`js/curse.js`). Testele cer: sosiri care se deosebesc cu ochiul și câștigătoare diferite.
- La „Curse”, o rundă cu mai multe curse are `etape` (`js/curse.js`): copilul alege la fiecare, iar cântecul vine doar după ultima. `remorca: 'toate'` pune remorcă la toate, `apoi: 'roata'` cere și roțile după mașină. La frâna pe zăpadă, după ciocnire camera se așază după locul în care a ajuns mașina; cu o deplasare fixă, mașina iese din cadru.
- La curse, camera se mișcă odată cu prima mașină și doar își netezește poziția față de ea; netezită față de pistă, rămâne în urmă și taie mașina.
- `gataPana(n)` (`casa-straturi.js`) desenează tot ce e gata înainte de etapa `n`; sfârșitul unei etape trebuie să arate ca începutul următoarei.
- La `casa`, cărămizile au culoarea în vârfuri: se lipesc cu `mergeGeometries`, nu cu `topeste()`, care o șterge. Zidurile gata făcute stau în `facut.ziduri`, ca o etapă să le poată mișca.
- La `casa`, rundele de după mutare încep cu `locuita(A)`. Cu fața închisă, ce e înăuntru nu se desenează (`facut.inauntru`, chemat de `A.fata`). Mobila nu trece prin `topeste()`: se înnegrește. Copacul de lângă casă (`COPAC`) și `RAZA` hotărăsc ce loc de panou e la umbră (test).
- `turnare({ pompa })` toarnă la înălțime, prin furtun. `mutaPiese({ tavan })` spune cât de sus se poate trage o piesă.
- Vârful casei trebuie să stea sub balonul cu cerința (y > 120), altfel acoperă locul piesei.
- La `bloc`, macaraua urmărește singură piesa plecată de pe jos (`banc({ macara })`); `p.sus` spune cât e de la originea piesei până la cârlig. Peretele nevăzut al tragerii (`perete`) stă în spatele țintei: între cameră și țintă, piesa nu mai ajunge la ea.
- La `bloc`, etajele care se aleg sunt din două în două (`TINTE`): unul singur ar fi prea îngust pentru deget. Cu un singur loc rămas, `banc` trimite piesa atinsă cu locul null.
- La `bloc`, golul scării (`placaCuGol`) există doar de la etapa 11. Cu fața închisă, ce e în `facut.inauntru` nu se desenează. Etapele de după a 10-a încep cu `locuit(A)`: iarbă, fără scule pe jos.
- La `bloc`, rundele 15–20 sunt făcute din părți: o funcție primește `gata` și întoarce `{ cadru, jos, misca, sus, arata, pas, proba }`, iar `insira` (`bloc-banc.js`) le joacă una după alta. Runda 20 folosește părțile celorlalte: o parte nouă se scrie la fel, ca să poată intra și acolo.
- În parc, umbra se socotește după lumina din scenă (`umbraLa`, `js/bloc.js`): cine mută lumina din `lumineaza` schimbă și `UMBRA`. Aleea trasă de copil rămâne la rundele următoare.
- Urșii văzuți de departe se fac cu `ursul({ mic: true })`, mai ușori.
- Liniile (`LineSegments`) prind raza de atingere de la un metru: fără `raycast` gol, se alege altă piesă.
- Pe un obiect three.js nu pune `id`: e doar de citit și scena nu mai pornește. Folosește alt nume (`fel`, `camera`).
- Piesele mici din casă trec prin `faraUmbra()`, iar vata și plasa se desenează doar când casa se desface (`straturi(true)`): altfel desenările pe cadru cresc mult.
- Culoarea aleasă la vopsit se ține în `localStorage` și se vede la mutare.
- Utilajele au textură, deci nu trec prin `topeste()`. În fișier, piesele care se mișcă au `extras.piesa` și stau pe articulație, cu forma într-un nod copil: altfel compresia mută articulația în mijlocul formei.
- Excavatorul: `brat()` (`js/santier.js`) dă toate unghiurile, cu limitele cilindrilor. O țintă nouă pentru cupă intră în testul „cilindrii: tija rămâne în cămașă”; prea departe, brațul se oprește înainte.
- Când un vehicul frânează, se încarcă sau e lovit, se mișcă doar caroseria (`sasiu` la utilaje, nodul `caroserie` la mașini), pe `arc`. Nu turti și nu înclina tot vehiculul: s-ar mișca și roțile.
- Un material de șantier se face cu `detaliu(...)`: textura se așază după poziție, deci nu cere coordonate, iar `clone()` o păstrează. Culoarea o dă materialul.
- Vremea se schimbă doar prin `L.cerul.vreme(id, durata)`, nu prin `scena.background`: ține împreună cerul, soarele, ceața și umbrele. Doar scenele cu `afara: true` au cer.
- O piesă care apare sau cade folosește `vino` și `cade` (`miscari.js`), nu un tween propriu.
- `scena3d({ modele })` spune ce modele încarcă jocul; fără el, cele trei mașini.
- Pânza stă în spatele SVG-ului; mâna și butoanele rămân în SVG. Fără 3D pe dispozitiv, jocul se întoarce acasă.
- „Desfă motorul”: jocul 3D primește mașina din garaj și încarcă doar modelul ei; `rundele(d)` dă rundele unei mașini (`doar` = numai la cea electrică). O rundă nouă se probează la toate trei. Rundele sunt date în `RUNDE` (`js/trei/date.js`): `lipsesc`, `capac`, `stiva`. Fiecare motor are trei `locuri`, privind în părți diferite; un loc nou cere o formă în `FORME` și o mufă în `MUFE` (`motoare.js`).
- La „Desfă motorul”, runda 16, ce ține de ce e în `INTREG` (`date.js`), iar bucățile se aleg după locul mijlocului lor (`DIN`, `intreg.js`). O piesă nouă pe motor cere verificat că nu rămâne în aer pe bloc. `pusa(p)` întoarce true când etapa mai are pași; altfel motorul pornește.
- Rundele cu `etapa` au pașii în fișierele lor (`interior.js`, `montaj.js` și cele de la 11 în sus); `joc.js` le dă mașina, tava, degetul și finalul. Măsurile interiorului și ordinea de aprindere sunt în `INTERIOR` (`date.js`).
- `deSticla()` (`motoare.js`) desenează un singur strat: întâi adâncimea, apoi culoarea. Înlocuiește materialul pe copie, fiindcă mașinile clonate împart materialele cu jocul „Curse”.
- Pachetul three.js e redus: o clasă lipsă (de exemplu `Euler`) dă eroare abia în joc, nu la teste.
- Un singur deget: rotire prin tragere sau atingere. Camera se apropie singură.
- O mașină sau un motor trece prin `topeste()`, care lipește piesele pe materiale; altfel iPad-ul desenează sute de bucăți. Ce se învârte (`userData.invarte`, `roata`) rămâne separat.
- Metalul turnat, periat și lacul sunt în `M` (`unelte.js`), cu granulație calculată, fără fișiere.
- Mașinile sunt modele CC BY, fără sigle, autocolante și plăcuțe cu text. Un model nou: bot spre +x, roți pe y = 0, câte un nod pe roată cu `extras.roata` = raza, autorul în `SURSE.md`. Culorile se schimbă în `MATERIALE`, după numele materialului.
- Nu simplifica tabla unei mașini care are două straturi (lac și ornamente): se străpung și apar pete.

## Verificare înainte de push

Testele, apoi în browser: fiecare vehicul schimbat, cu tragere **și** cu atingere, cu răspuns corect **și** greșit, până la scena următoare, fără erori în consolă. Uită-te la capturi: o piesă poate fi la locul ei și totuși nedesenată. Probele gata scrise (gesturi la întâmplare, piesă ținută, deget sprijinit) sunt local, în `handoffs/probe/jocuri/CITESTE.md`. Emularea nu înlocuiește iPad-ul real.
