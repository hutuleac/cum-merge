---
paths:
  - "js/*.js"
  - "js/scene/*.js"
  - "audio/replici.json"
  - "index.html"
  - "stil.css"
---

# Reguli comune de cod: scene, gesturi, sunet, cerințe

| Fișier | Rol |
|---|---|
| `js/scene/*.js` | câte o scenă pe joc; `remorca` și `perechi` sunt în `js/aduna.js` |
| `js/runde.js`, `js/poze.js`, `poze/` | rundele unui joc, ca imagini: chenar verde = jucată, număr în pătrat = aici a rămas; `arataUrmeaza`, imaginea dintre runde; câte o planșă pe joc (la `desfa`, pe mașină) |
| `sw.js`, `tools/offline.mjs` | jocul fără internet: pornește din ce s-a salvat, iar o publicare nouă intră la a doua deschidere (la probă: închide și deschide de două ori); lista și versiunea le scrie unealta. Pe localhost doar cu `?offline` |
| `js/desen.js`, `js/desen-sus.js`, `js/desen-drum.js` | desene din lateral, de sus, respectiv bucățile de drum și trenul |
| `js/atinge.js`, `js/tragere.js` | tragere sau atingere, cu un singur deget; `gest()` pentru pompat, turnat, învârtit |
| `js/cerinte.js`, `js/cerinte-bucati.js` | cerința ca desen, în balonul de sus; id-uri ca replicile, apare singură la `voce.spune(id)`; bucățile din care se compun |
| `js/voci.js`, `tools/voce.py` | ce voce are fiecare joc (un joc nou cu mașini sau mecanică intră în `BARBAT`); generarea replicilor, verificate cu Whisper |
| `js/replici.js` | vocea dată jocurilor: cerința se aude și se vede, reacția doar se aude |
| `js/glas.js` | ce claxon și ce plecare are fiecare fel de vehicul (mașină, greu, tren); un vehicul greu nou intră în `GREI` |
| `js/alegeri.js`, `js/alegere.js`, `js/desen-alegeri.js` | pasul de ales, comun: variantele, rundele (`JOCURI`) și memoria; pasul de peste scenă (`deAles(svg, { tinta, vehicul, pus }, apoi)`, care pornește direct `apoi` dacă runda n-are de ales); desenele |
| `js/sarbatoare.js` | sunet la răspuns bun (`raspunsBun`), cântec la sfârșitul rundei (`rundaGata`; claxonul îl dă scena, cu `glas`); artificiile vin rar, doar după ultima rundă a unui joc (`eBonus`) |
| `js/viu.js`, `js/explica.js` | părți care răspund la atingere; buline care curg pe o linie (aer, apă, curent) |
| `js/indiciu.js`, `js/mana.js`, `js/voce.js`, `js/sunet.js`, `js/progres.js` | indicii, replici, sunete, rundele jucate |
| `sunete/` | înregistrările CC0 (motoare și claxoane reale din FSD50K), cu sursele în `SURSE.md`; `asculta.html` le redă pe toate |

O scenă exportă `{ id, runde, replici, porneste(svg, { voce, gata, runda }), opreste() }`, unde `runde` e numărul lor, iar `runda` începe de la 0. `porneste` setează `this.pas`, folosit de „?” și de butonul de probă ›. `gata()` încheie runda: `joc.js` o notează și pornește următoarea, iar după ultima arată bulinele jucate, care sar; de acolo copilul alege. O scenă nu pornește singură altă rundă.

O scenă nouă se adaugă în `SCENE`, un desen în `js/acasa.js`, replicile în `audio/replici.json` (inclusiv `ajutor-<id>`), iar prefixul lor în `tests/replici.test.mjs`. O rundă nouă e, de obicei, doar o linie în lista de date a jocului; la `drum`, `HARTI` (`js/trasee.js`) acceptă `benzi` (râuri, munți și cel mult o cale ferată, pe coloană sau pe rând; `vapor: true` pune pe râu podul care se ridică), `culege`, `casute` (cine așteaptă un lucru din `culege`), `obstacole` (câte) și `pisica`.

După o rundă nouă sau schimbată la vedere, se reface planșa jocului: `PORT0=8123 node handoffs/probe/jocuri/poze-runde.mjs <joc>` (la `desfa`, `desfa@sport`), apoi `tools/offline.mjs`. Testul `poze` pică dacă planșa nu are loc pentru toate rundele. Imaginea nu arată răspunsul.

Un sunet nou: `sunete/<fel>-<n>.m4a`, numărul de variante în `MOSTRE` (`js/sunet.js`) și sursa în `SURSE.md`. Doar CC0 sau domeniu public. Funcția alege o variantă la întâmplare și are o rezervă din calcule, până se încarcă fișierele.

- **`piese()` trimite piesa la `p.acasa`** când ridici degetul: una pusă care rămâne la vedere (în cărucior, în ladă, la barieră) primește un `acasa` nou.
- **Clasele scurte din `stil.css`** (`.felie`, `.fum`, `.strop`, `.teava`, `.scanteie`) colorează orice joc: caută numele înainte să dai unei clase noi un nume scurt.
- **Dosarele** „Construim” și „Numere” (`DOSARE` în `js/acasa.js`, `dosar(id)` în `js/joc.js`) țin jocurile de același fel. Un joc nou de acest fel se adaugă în lista `jocuri` a dosarului; lățimile cardurilor se socotesc singure. Din runde (sau dintr-un joc liber al lor), săgeata înapoi duce în dosar. Un joc liber din dosar rămâne galben și fără inel; inelul dosarului are câte o bucată de joc cu runde. Testul `acasa` cere ca fiecare joc să se găsească o singură dată.
- **Navigarea are două butoane, la fel în toate jocurile** (`pasulInapoi`, `ecranul`, `js/joc.js`): săgeata ← face un singur pas înapoi (joc → runde → garaj sau dosar → acasă), iar căsuța duce direct acasă și lipsește când săgeata duce tot acolo. Un ecran nou cheamă `ecranul('<nume>')`. Proba: `navigare.mjs`.
- **Butoanele stau mereu în stânga jos**, pe orice ecran. Cât se joacă, sunt strânse într-unul singur (`strangeButoanele`, `js/joc.js`), care se deschide în sus: un pătrat de 90 × 90 px, în colț, rămâne liber în orice joc. Acasă și la buline stau pe un rând, sub carduri și buline (nimic mai jos de y = 660 în stânga). La `drum` și `liber`, piesele stau la mijlocul barei, nu lângă buton. Pe `body` nu pune nume de clase folosite în desene: `.bara` colora toate SVG-urile.
- **Între reușită și runda următoare, cât mai scurt:** 2,6–3 s la 3D, cel mult 8 s când vehiculul virează și pleacă (virajul vine doar de primele două ori și la un vehicul nou: `virajNou`, `js/progres.js`), plus 1,2 s imaginea. Ultima replică se poate termina peste imagine: `gata()` nu oprește vocea. Două replici la rând, în schimb, se taie una pe alta. Măsurat cu `handoffs/probe/jocuri/timp.mjs`.
- **Nu aduce piese pe banc din afara ecranului.** Chrome uneori nu le mai desenează. Folosește `apar()`.
- **Nu muta în DOM o piesă în timpul gestului.** Browserul întrerupe tragerea.
- **Oprește doar animațiile de poziție** (`killTweensOf(el, 'x,y,scale')`), altfel piesa rămâne semitransparentă.
- **Safari pornește sunetul la ridicarea degetului**, nu la apăsare. Nu condiționa jocul de `resume()`.
- **„?” se poate apăsa cu o piesă în mână.** Când `pas` preia piesa, gestul trebuie oprit (`tras = false`, `singur`), altfel ridicarea degetului o pune a doua oară sau o ia înapoi și runda se blochează. În 3D, `etape.js` îl anulează singur (`pointercancel` cu `pas: true`).
- **Un deget sprijinit pe ecran nu oprește jocul:** nu filtra cu `isPrimary`. Dacă primul deget stă nemișcat, cel nou preia; dacă trage o piesă, rămâne la ea.
- **Ce apare cu `apar()` se ascunde întâi** (`autoAlpha: 0`), altfel piesele stau la vedere în colțul din stânga sus până le vine rândul.
- **`deAles` se cheamă înainte de `rundaGata`** (stratul ei ar prinde atingerea), când vehiculul stă pe loc și se vede. O culoare nouă e o variabilă CSS cu rezervă în desen (`var(--masina, #2f63c1)`), în `style`, nu în `fill=""`; cine înlocuiește culoarea în desen înlocuiește `VOPSEA`, cu tot cu variabilă. Unde culoarea contează pentru răspuns (șirul), variabila se fixează la loc. Proba: `ales.mjs`.
- **Un joc nou în `CU_SEMNE`:** `arata` trece doar prin `arataMana`, `arataUna` sau `arataRotire`, iar `ascunde` e `ascundeMana`. Scenele care mișcă `#mana` direct (`roti`, `cate`, `aduna*`, `ridica*`, `cate-grele`) ar arăta mâna întreagă în locul semnelor. La gesturile de plimbat degetul, cercul punctat ar arăta un loc unde nu merge nimic. Proba: `semne.mjs`.
- **Sunetele care țin** (`sunet.bucla`) se sting singure dacă nu mai primesc viteză; la schimbarea rundei `joc.js` stinge tot (`opresteTot`), și fluierul abia început. Ce s-a auzit: `handoffs/probe/jocuri/sunete.mjs`. GSAP nu le oprește.
- O atingere de joacă (`viu.js`) răspunde doar cu sunet și mișcare: o replică ar întrerupe cerința.
- `voce.spune(id)` ține minte cerința pentru repetare; pentru reacții folosește `voce.spune(id, false)`.
- Butoanele din meniu ascultă `pointerup`, nu `click`: probele trimit evenimentul acela.
