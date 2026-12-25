---
paths:
  - "js/{roata,vehicule,atelier,logica,cate-grele,ridica-pod,desen-ridica,trenuri,perechi,cilindru,desen,desen-sus}.js"
  - "js/aduna*.js"
  - "js/scene/{roti,cate,scade,ridica}.js"
---

# Jocurile cu roți: roti, cate, scade, ridica, remorca, perechi

| Fișier | Rol |
|---|---|
| `js/aduna.js` | scenele `remorca` și `perechi` |
| `js/atelier.js` | atelierul văzut de sus: sosirea vehiculului (la rejucare vine altul), întrebarea despre total, plecarea |
| `js/vehicule.js`, `js/logica.js`, `js/trasee.js`, `js/cilindru.js`, `js/roata.js`, `js/rampe.js` | date, liste de runde și calcule, fără DOM, testate |
| `js/ridica-pod.js`, `js/desen-ridica.js` | „Osia care se ridică”: rundele 13–14 (podul: cât apasă o osie = tone / osii de pe drum, `TINE_SCANDURA` în `js/vehicule.js`); camionul din lateral, marfa, poarta și panoul cu roți |
| `js/cate-grele.js` | „Câte roți?”, rundele 9–16 (`ia`, `cine`, `doua`, `amandoua`); datele sunt în `CATE_GRELE` (`js/vehicule.js`), cu toate întrebările posibile în `variante`. La „Câte rămân?”, 9–16 sunt în `SCADERI_GRELE` (`apoi`, `pune`, `ascuns`, `inceput`), cu răspunsul în `rezultatul`; `subPrelata` dă locurile ascunse. `RUNDE_CATE` hrănește și `SCADERI`: rundele noi de la `cate` nu se adaugă acolo |
| `js/trenuri.js`, `js/aduna-remorci.js` | „Remorca”, 9–16: trenurile și combinațiile (fără DOM, testat); scenele `leaga` și `compara`. `umple` (9–10) e în `js/aduna.js` |
| `js/perechi.js`, `js/aduna-perechi.js` | „Roți duble”, 9–16: datele (fără DOM, testat); scenele `grupeaza`, `doi`, `duble`, `imparte`. La `imparte`, pe un camion încap patru osii, ca împărțeala să poată ieși și strâmbă |
| `js/aduna-comun.js` | ce au ele în comun: cerința, mâna, lăzile, numărătoarea cu discuri, șirul de buline |

- **O roată cu formă neregulată** se scrie în `FORME` prin `colturi` (`js/roata.js`): colțurile în jurul mijlocului de greutate, y în jos, cel mult 86 px de ax. La rundele cu `salt`, cea bună sare de peste 1,3 ori mai tare decât celelalte.
- **Mașina din lateral e una singură** (`MASINA`, `js/scene/roti.js`), iar cea de sus la fel (`caroserieMasina`, `js/desen-sus.js`): orice schimbare se vede în toate jocurile 2D. E un 911 Targa, cu motorul în spate: lupa și aburul din `defect` pornesc de acolo. Fără `url(#…)` în desen: copiile pierd id-urile.
- **O mașină din lateral, pe pantă, se așază cu `peDrum()`**, iar roțile se rotesc cu `rulat()` (`js/roata.js`): socotită doar pe orizontală, roata intră în rampă și se învârte prea puțin.
- **La `ridica`, rundele de la 9 în sus** au `vehicule` (variante), `fel` (`pod`, `poarta`) și `revine` (osia care coboară la loc). Osia din față și una motoare, din spate, rămân jos (test). Poarta lasă 30 px, iar osia se ridică 34: cine schimbă una o schimbă și pe cealaltă, altfel se vede răspunsul.
- **Vehiculele văzute de sus trec prin `asazaVehiculul()`** (`js/atelier.js`): roțile rulează după drum. Când se schimbă doar privirea, podeaua se mișcă odată cu vehiculul; saltul e `salta()`, prin mărime, nu în lateral. La `drum`, ambele osii stau pe drum (`peAxe`, `js/trasee.js`).
- **Golește `#degete`** la plecarea vehiculului, altfel acoperă următoarea alegere.
