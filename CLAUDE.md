# Cum merge?

Joc ghidat de desene și sunete, pentru copii care încă nu citesc. Rulează pe iPad (orizontal, 1133 × 744) și în browser. Site static: HTML, SVG, module JavaScript, GSAP local. Fără npm, framework, build sau server.

Planul, backlogul și starea sunt în `PLAN.md`, doar local. Citește-l înainte să construiești ceva.

Orice schimbare pe care o vede sau o aude copilul primește un rând în `CHANGELOG.md`, la data ei, înainte de push. Rândurile vechi nu se șterg și nu se rescriu, nici când ceva e scos din joc.

## Comenzi

- Probele automate din browser rulează cu volumul la 10% (`localStorage['cum-merge-sunet'] = '0.1'`).
- Pornire: `python3 -m http.server 8123`, apoi http://127.0.0.1:8123/
- Teste: `node --test`
- După orice fișier al jocului schimbat, adăugat sau șters: `node tools/offline.mjs`, apoi teste (altfel `sw.js` rămâne în urmă și testul pică)
- **Vocea e oprită** (`PORNITA` în `js/voce.js`): indicațiile erau prea multe și se repetau. Pornită, se aude doar acasă (Mac, tabletă în Wi-Fi); online nu există. Sunt două voci generate, după joc: `js/voci.js`. Doar voci generate, niciodată înregistrarea unei persoane. După o replică nouă sau schimbată în `audio/replici.json`: `~/Projects/Models-Local/voce/.venv/bin/python tools/voce.py` (reface doar ce s-a schimbat).
- Joc pe tabletă, prin Wi-Fi: `python3 tools/tableta.py`
- `?scena=<id>&runda=3` pornește direct o rundă (la `desfa` și `&masina=sport`, `berlina` sau `otel`); `?proba` arată butonul de pas › (pe localhost apar mereu)
- Publicare: push pe `main`, fără să întrebi, după ce e verificat; apoi GitHub Pages. Durează cam un minut; verifică fișierul online, nu doar push-ul.

## Nu intră niciodată în repo

Repo-ul e public. În afara lui rămân: `PLAN.md`, fișierele `audio/*.m4a` (licența vocii nu e lămurită) și orice detaliu despre un copil anume, inclusiv în mesajele de commit.

## Unde e codul

Regulile fiecărui joc, cu fișierele, capcanele și măsurile lui, sunt în `.claude/rules/`. Se încarcă singure când deschizi (Read, `cat`) un fișier al jocului; dacă lucrezi doar prin scripturi, citește întâi regula.

| Joc (`?scena=`) | Regula |
|---|---|
| `roti`, `cate`, `scade`, `remorca`, `perechi`, `ridica` | `roti.md` |
| `rampa`, `defect` | `rampa-defect.md` |
| `drum`, `liber`, `harta` | `drum-liber.md` |
| `robot` | `robot.md` |
| `ferma` | `ferma.md` + `trei.md` |
| `semafor`, `statia`, `convoi` | `semafor-statie-sir.md` |
| `lift` | `lift.md` |
| `motor` | `motor.md` + `trei.md` |
| `masina` | `masina.md` + `trei.md` |
| `desfa` | `desfa.md` + `trei.md` |
| `curse` | `curse.md` + `trei.md` |
| `casa`, `bloc` | `casa-bloc.md` + `trei.md` |
| `forme`, `construiesc` | `forme.md` + `trei.md` |
| `blocul` | `blocul.md` + `trei.md` |
| `oras` | `oras.md` |
| orice joc: contractul scenei, gesturi, sunet, cerințe | `comun.md` |

- `js/joc.js`: lista scenelor (`SCENE`), pornire, continuare, butoane. `js/acasa.js`: cardurile de acasă; un joc liber nou intră și în `LIBERE`, rândul galben de sus, iar unul de construit sau de numere în `DOSARE`, cele două dosare de jos.
- `js/scene/`: câte o scenă pe joc. `js/trei/`: tot ce e 3D. `js/*.js`: date, calcule testate, desene.
- O regulă nouă merge în fișierul jocului ei. Aici rămâne doar ce e valabil peste tot.

## Reguli de joc

- Totul se înțelege fără citit. O singură cerință odată, cel mult 8 cuvinte.
- Alegerea pornește direct urmarea, fără buton de play (excepție: `robot`, unde programul se face întâi întreg). „Runda următoare” e mereu săgeata `MAI_DEPARTE` (`js/desen.js`).
- Orice piesă se poate și trage, și atinge. Zonele de atins au minimum 128 × 128; în bara joasă de la `drum`, `liber` și `harta`, 132 × 88 (bara e mai mică, cerut de părinte).
- Fără „greșit”, scor sau cronometru. Copilul vede urmarea, apoi numărăm împreună. Niciodată blocaj.
- **Alegerile de plăcere** (`js/alegeri.js`, `js/alegere.js`): fără răspuns greșit, șase variante, în rundele date de `ceSeAlege`, înainte de plecare. Ce a ales rămâne în toate jocurile. Nu la fiecare rundă: obosește, ca vocea.
- La întrebări, cel mult 3 variante, cu poziția amestecată. Excepție: „Desfă motorul”, rundele 2, 3, 5, 9 și 10, cu 4–6 piese pe tavă. Răspunsul nu e mereu cel din mijloc.
- Online nu există voce: orice cerință nouă primește și un desen în `CERINTE`, care nu arată răspunsul.
- După 12 secunde arată mâna (atunci se repetă și cerința, ca desen, mai puțin la `drum` și `liber`); în prima rundă a unui joc, la prima cerere, după 2. Mâna nu arată răspunsul.
- **Cerința scrisă e pentru părinte:** un rând mic, sus, cât jocul așteaptă ceva (`js/text.js`, din `audio/replici.json`). Vine singură din `voce.spune` și `indiciu.asteapta`; copilul nu trebuie s-o citească.
- **Semnele** (inel pe piese, cerc punctat la locul lor) vin o dată la fiecare cerere, după 4,5 secunde fără atingere, doar în jocurile din `CU_SEMNE` (`js/joc.js`), de probă. La o alegere, `arataUna` pune inelul pe toate variantele, niciodată pe una.
- Butonul „?” arată cerința desenată și mâna; a doua atingere face pasul, prin `this.pas`. Deci `pas` trebuie să meargă în orice stare, nu doar la probe.
- Balonul cu cerința e mic și stă sus (`arataCerinta`). Vine singur doar în primele două runde în care apare cerința, o dată pe rundă (`cuDesene`, numărate în `progres`, șterse cu ↺); apoi doar de la indiciu, difuzor sau „?”.
- Progresul are același cod peste tot (pe ecranul cu runde, chenarul imaginii și numărul ei): verde = rundă jucată, galben = aici a rămas, gol = nejucată, pătrat = runda de acum, stea = joc terminat (`stadiu` în `js/progres.js`, `inel` în `js/acasa.js`, `#etapa` pe butonul din colț). E pentru părinte; nu e scor.
- Butonul ↺, ținut două secunde, șterge progresul: pe ecranul de acasă la toate jocurile, pe ecranul cu buline doar la jocul acela.
- Difuzorul mare repetă cerința și arată sliderul de volum, care dispare singur. Orice sunet nou trece prin `magistrala()` sau `difuzor()`, nu direct la ieșire.
- Butonul » sare la runda următoare fără s-o noteze ca jucată; la ultima, duce la buline.
- **Fiecare lucru sună ca el:** claxonul și plecarea unui vehicul se cer cu `glas(vehicul)` (`js/glas.js`), nu se aleg în scenă. Fără tren la mașini, fără motor de mașină la lift. Un sunet pornit la o mișcare ține cât ea (`sunet.camion(1.9)`).
- Jocul trebuie să meargă și fără sunet. Finalul nu pornește singur altceva.
- Reușita se sărbătorește în clipa ei, din scenă, nu din `gata()`: acolo vehiculul a plecat. `rundaGata(svg, gata)` lasă o atingere să treacă mai departe, după o secundă; unde există săgeată, se cheamă fără `gata`. Ea pune și `sunet.bravo()`. La finalul unei runde nu apare nimic peste joc: fără confetti, fără baloane. Artificiile vin rar, doar după ultima rundă a unui joc.
- Urmarea unei alegeri nepotrivite e amuzantă, dar reușita e și mai și. Altfel greșește intenționat.
- Mecanismele sunt adevărate: rostogolirea se calculează, iar osiile sunt ca la vehiculele reale.

## Verificare înainte de push

Testele, apoi în browser: fiecare vehicul schimbat, cu tragere **și** cu atingere, cu răspuns corect **și** greșit, până la scena următoare, fără erori în consolă. Uită-te la capturi: o piesă poate fi la locul ei și totuși nedesenată. Probele gata scrise (gesturi la întâmplare, piesă ținută, deget sprijinit) sunt local, în `handoffs/probe/jocuri/CITESTE.md`. Emularea nu înlocuiește iPad-ul real.

La runde noi: `casa-nou.mjs` sau `bloc-nou.mjs` (greșit, apoi bine), `intreaba.mjs` (doar cu „?”), `haos3.mjs` (gesturi la întâmplare), `film.mjs` (capturi și triunghiuri).
