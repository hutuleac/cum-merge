---
paths:
  - "js/trei/{joc,interior,montaj,stive,umbra,desfa-roata,desfa-frana,baterie,intreg,motoare,date}.js"
  - "js/garaj.js"
  - "js/scene/desfa.js"
---

# Desfă motorul

| Fișier | Rol |
|---|---|
| `js/garaj.js` | garajul de la „Desfă motorul”: cele trei mașini cu inelul sau bifa lor, mari la intrare și mici deasupra bulinelor. O scenă cu `parti` (`{ id, runde }`) trece prin el; progresul fiecărei părți stă la `cheia(joc, parte)`, iar jocul e gata când sunt toate (`stadiuParti`, `js/progres.js`). Pozele din `modele/poze/` sunt făcute din modele |
| `js/scene/desfa.js`, `js/trei/` | jocul 3D: `joc.js` (pașii), `interior.js` (rundele 6–7, motorul de sticlă), `montaj.js` (runda 8, macaraua), `stive.js` (piesele rundelor 9–10), `umbra.js` (11), `desfa-roata.js` (12), `desfa-frana.js` (13), `baterie.js` (14), `interior.js` și pentru 15 (`doua`), `intreg.js` (16), `lume.js` (cameră, lumină, atingere), `motoare.js`, `masini.js` (încarcă modelele), `date.js` (calcule, testate) |

- „Desfă motorul”: jocul 3D primește mașina din garaj și încarcă doar modelul ei; `rundele(d)` dă rundele unei mașini (`doar` = numai la cea electrică). O rundă nouă se probează la toate trei. Rundele sunt date în `RUNDE` (`js/trei/date.js`): `lipsesc`, `capac`, `stiva`. Fiecare motor are trei `locuri`, privind în părți diferite; un loc nou cere o formă în `FORME` și o mufă în `MUFE` (`motoare.js`).
- La „Desfă motorul”, runda 16, ce ține de ce e în `INTREG` (`date.js`), iar bucățile se aleg după locul mijlocului lor (`DIN`, `intreg.js`). O piesă nouă pe motor cere verificat că nu rămâne în aer pe bloc. `pusa(p)` întoarce true când etapa mai are pași; altfel motorul pornește.
- Rundele cu `etapa` au pașii în fișierele lor (`interior.js`, `montaj.js` și cele de la 11 în sus); `joc.js` le dă mașina, tava, degetul și finalul. Măsurile interiorului și ordinea de aprindere sunt în `INTERIOR` (`date.js`).
- `deSticla()` (`motoare.js`) desenează un singur strat: întâi adâncimea, apoi culoarea. Înlocuiește materialul pe copie, fiindcă mașinile clonate împart materialele cu jocul „Curse”.
