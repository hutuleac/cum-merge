---
paths:
  - "js/{blocul,desen-blocul}.js"
  - "js/scene/blocul.js"
  - "js/trei/blocul.js"
---

# Blocul meu

| Fișier | Rol |
|---|---|
| `js/blocul.js` | reguli, fără DOM, testate: câte etaje, unde intră unul, cât crește macaraua, locurile din curte și de pe acoperiș, citirea celor salvate |
| `js/trei/blocul.js`, `js/scene/blocul.js` | jocul: `faEtaj` (un etaj întreg), `LUCRU` (ce se pune în curte), macaraua (`comanda`, `urmatorul`), degetul |
| `js/desen-blocul.js` | desenele din tavă, folosite și acasă și în cerință |

- Nu are runde; se salvează cu `progres.tine('blocul')`. Refolosește piesele din „Construim un bloc”: `fatada`, `placa`, `macara`, `FACE`. O schimbare acolo se vede și aici.
- Etajul atins se află din punctul de pe zid (`peZid`), nu din obiect: dreapta (`PUT`) cheamă liftul, restul aprinde lumina. O culoare lăsată pe un etaj îl vopsește; lăsată în altă parte, vine un etaj nou deasupra.
- Cât macaraua duce un etaj, altul nu se poate scoate; cele cerute așteaptă în `coada`. Cu ceva în mână, camera stă.
- Un lucru nou: un rând în `LUCRURI`, `LUCRU` și `SEMNE_BLOC`, plus loc în tavă.
- `salveaza` ține și etajele din `coada`, din macara și din mână. Lumina de noapte e `luna`, separată de cer.
