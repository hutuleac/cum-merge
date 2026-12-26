---
paths:
  - "js/curse.js"
  - "js/scene/curse.js"
  - "js/trei/{curse,cursa,frana,nea,ajutor,turneu,foc,garaj,pista,panou,masini}.js"
---

# Curse

| Fișier | Rol |
|---|---|
| `js/curse.js` | cursele: cifrele mașinilor, mersul lor calculat, turația; fără DOM, testat |
| `js/scene/curse.js`, `js/trei/curse.js` | jocul „Curse”; alege între `cursa.js` (cursele) și `frana.js` (runda cu frâna) |
| `js/trei/nea.js`, `js/trei/ajutor.js`, `js/trei/turneu.js` | „Curse”: frâna pe zăpadă (runda 10); poliția sau pompierii (14); tabela turneului și cupa (16) |
| `js/trei/foc.js` | casa care arde și jetul de apă de la drumul cu focul („Curse”, runda 8) |
| `js/trei/garaj.js` | garajul din runda 8 de la „Curse”: paginile cu cel mult trei mașini, săgețile, tava cu cele două alese |
| `js/trei/pista.js`, `js/trei/panou.js` | drumul, dealul, zăpada, steagurile, remorca; semaforul de start (`asaza(true)` îl pune sus, la deal, unde mașinile stau jos) și butoanele de la final |

- O mașină nouă în garaj: fișierul, `MATERIALE` (`masini.js`), cifrele în `NOI`, `GARDA` și `GARAJ` (`js/curse.js`), culoarea în `CULORI` (`cursa.js`). Puterea și greutatea sunt cele publicate; ce e ales de noi se spune în comentariu.
- Mașinile noi din 26 decembrie sunt vopsite de noi: desenul se proiectează de sus și din lateral pe un singur material (`tricolor`, `p1`, `cursier`), cu `handoffs/vopsea.mjs` și `handoffs/garaj2.mjs` (locale). Un scris poate fi și tăiat în tablă, nu doar desenat în textură: uită-te la fiecare mașină de aproape, din față și din spate.
- Garajul aduce dinainte doar paginile vecine (`vecinele`, `js/trei/garaj.js`), nu toate mașinile.
- În garaj, camioneta e versiunea cu două motoare (`dinGaraj`, `js/curse.js`); rundele 1–7 o păstrează pe cea cu trei (`pilotul`).
- În noroi, rezultatul iese din garda la sol și din cauciucuri (`infundare`); cele de șosea țin și ele pe loc.
- Drumul cu focul (`FOC`, `js/curse.js`; casa și jetul în `js/trei/foc.js`) nu stă în `DRUMURI`: apare doar cu pompierii, în locul dealului (`drumuriPentru`). Acolo câștigătorul nu e cel mai rapid (`castigatorul`), iar sărbătoarea vine când s-a stins focul.
- Girofarurile sunt două materiale comune (`clipeste`, `masini.js`): o mașină nouă cu girofar le ia din `MATERIALE`. `durata` e infinită pentru cine nu ajunge; dacă nu ajunge nimeni, `castiga` e null și vine tractarea.
- O cursă nouă e o linie în `RUNDE` sau `DRUMURI` (`js/curse.js`). Testele cer: sosiri care se deosebesc cu ochiul și câștigătoare diferite.
- La „Curse”, o rundă cu mai multe curse are `etape` (`js/curse.js`): copilul alege la fiecare, iar cântecul vine doar după ultima. `remorca: 'toate'` pune remorcă la toate, `apoi: 'roata'` cere și roțile după mașină. La frâna pe zăpadă, după ciocnire camera se așază după locul în care a ajuns mașina; cu o deplasare fixă, mașina iese din cadru.
- La curse, camera se mișcă odată cu prima mașină și doar își netezește poziția față de ea; netezită față de pistă, rămâne în urmă și taie mașina.
