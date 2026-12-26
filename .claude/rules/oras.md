---
paths:
  - "js/{oras,desen-oras}.js"
  - "js/scene/oras.js"
---

# Orașul meu

| Fișier | Rol |
|---|---|
| `js/oras.js` | fără DOM, testat: bucățile de stradă, drumul căutat (`pana`), semafoarele, cine trece prin intersecție (`seImpaca`), autobuzul, focul, locurile clădirilor |
| `js/desen-oras.js` | străzile, clădirile, ce luminează noaptea, tava; de aici și cardul de acasă și cerința |
| `js/scene/oras.js` | jocul: degetul (`sub` alege ce e atins), tava, straturile, sunetele |

- Nu are runde; se salvează cu `progres.tine('oras')`: clădirile, vehiculele și noaptea, nu și oamenii sau focul.
- **Vehiculele nu se calcă niciodată** (test, cu dreptunghiuri). Dacă schimbi `DRUM`, `BANDA`, `LINIE`, lățimile din `FELURI` sau osiile din `asezare`, rulează testul: la viraj, botul sau coada ies peste banda vecină.
- În intersecție intră doar cine are loc să și iasă, deci traficul nu se încuie. Sirena trece pe roșu, iar cei din fața ei pleacă și ei.
- Un vehicul ținut în mână are `piese` gol și `afara` infinit; lăsat în iarbă, revine de la marginea orașului.
- Focul pornește doar când copilul atinge pompierii. O clădire care arde nu se poate muta, iar camionul aruncat e înlocuit de altul.
- Noaptea e un strat peste hartă: ce luminează (ferestre, faruri, semafoare, foc) stă deasupra lui.
- Coșul apare în locul lunii, doar cu ceva luat de pe hartă.
- Un vehicul e desenat într-un `<g>` în plus: `salt` animă scara și ar șterge-o pe a desenului.
- Vehiculul lăsat cu mâna nu se așază chiar la linia de oprire: acolo poate fi încă coada celui care intră în intersecție. La viraj, coada desenată rămâne în urma celei calculate (`inSpate`).
- Mâna arată doar ce n-a încercat copilul (`incercat`), apoi tace.
