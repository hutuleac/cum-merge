---
paths:
  - "js/{santier,casa-locuita,bloc,cerinte-casa,cerinte-bloc}.js"
  - "js/scene/{casa,bloc}.js"
  - "js/trei/{casa,bloc}*.js"
  - "js/trei/{etape,santier,macara,particule,miscari,cer,materiale}.js"
---

# Construim o casă, Construim un bloc

| Fișier | Rol |
|---|---|
| `js/santier.js` | șantierul: măsurile casei, groapa, brațul excavatorului, rândurile de cărămidă, ordinea straturilor; fără DOM, testat |
| `js/scene/casa.js`, `js/trei/casa.js` | jocul „Construim o casă”: o etapă în fiecare rundă (`casa-jos.js`, `casa-placa.js`, `casa-ziduri.js`, `casa-stalpi.js`, `casa-etaj.js`, `casa-acoperis.js`, `casa-ferestre.js`, `casa-apa.js`, `casa-curentul.js`, `casa-haina.js`, `casa-mutarea.js`; ursul e în `casa-urs.js`). Rundele 13–20: `casa-energie.js` (13, 14, 19), `casa-curte.js` (15, 17, 18), `casa-caldura.js` (16), `casa-zi.js` (20), făcute din părți, ca la bloc |
| `js/casa-locuita.js`, `js/trei/casa-gradina.js`, `js/cerinte-casa.js` | casa locuită (13–20): regulile și măsurile (fără DOM, testat); ce e în curte și în casă, gata făcut, după rundă (`curteaCasei(n)`); desenele cerințelor și semnele de peste scenă |
| `js/trei/etape.js` | învelișul comun al șantierelor (`santierul({ pasi, gataPana })`): cerința, indiciile, camera, degetul, cadrul; folosit de `casa` și `bloc` |
| `js/bloc.js` | blocul: măsuri, ordinea unui etaj, echilibrul și înălțimea macaralei; fără DOM, testat |
| `js/scene/bloc.js`, `js/trei/bloc.js` | jocul „Construim un bloc”: `bloc-straturi.js` (`blocPana(n)`, fiecare strat gata făcut), `bloc-jos.js` (etapele 1–3), `bloc-etaje.js` (4–5), `bloc-ziduri.js` (6), `bloc-lift.js` (7 și 10), `bloc-coloana.js` (8), `bloc-fatada.js` (9), `bloc-trepte.js` (11), `bloc-soare.js` (12), `bloc-curte.js` (13, `laJoaca`), `bloc-locatari.js` (14), `bloc-energie.js` (15, 19: `aprindeLa`), `bloc-chemari.js` (16–17), `bloc-parc.js` (18), `bloc-zi.js` (20), `bloc-scari.js` (scările, balustradele, `locuit`, `fata(A, deschide)`), `bloc-banc.js` (piesele și cifrele de peste scenă), `macara.js` |
| `js/trei/santier.js`, `js/trei/casa-straturi.js` | terenul, utilajele și mutatul pieselor, comune oricărei clădiri; straturile casei, fiecare gata făcut |
| `js/trei/casa-interior.js` | ce e înăuntru: țevi, fire, becuri, haina casei, mobila; fața casei se deschide cu `A.fata(1)` |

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
- Piesele mici din casă trec prin `faraUmbra()`, iar vata și plasa se desenează doar când casa se desface (`straturi(true)`): altfel desenările pe cadru cresc mult.
- Culoarea aleasă la vopsit se ține în `localStorage` și se vede la mutare.
- Utilajele au textură, deci nu trec prin `topeste()`. În fișier, piesele care se mișcă au `extras.piesa` și stau pe articulație, cu forma într-un nod copil: altfel compresia mută articulația în mijlocul formei.
- Excavatorul: `brat()` (`js/santier.js`) dă toate unghiurile, cu limitele cilindrilor. O țintă nouă pentru cupă intră în testul „cilindrii: tija rămâne în cămașă”; prea departe, brațul se oprește înainte.
- Indiciul (`arata`) trebuie să meargă și când a rămas un singur loc liber: `peEcran(undefined)` dă eroare, iar probele cu › nu o văd. Se probează cu `intreaba.mjs`.
- Semnele de peste scenă arată starea adevărată (bateria goală se desenează goală), nu una generică: copilul alege după ele.
- **Alegerile de culoare** (`A.alege(fel, unde, apoi)` din `etape.js`, `js/trei/alese.js`): acoperișul la etapa 7, ușa la 8, florile la 12, gardul la 18, locul de joacă al blocului la 13. Pasul e cel 2D (`deAles`), peste scenă. Materialele (`S.usaPanou`, `S.gard`, `S.joaca`, `FLORI`) sunt comune rundelor: la pornire revin la culoarea lor, apoi iau ce e ales. Un fel nou are nevoie de material propriu; altfel se vopsește și altceva. Când se schimbă ceva de pe pământ, tava stă sus (`SUS`, în `js/alegere.js`).
