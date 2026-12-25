---
paths:
  - "js/{intersectie,desen-semafor,statie,desen-statie,convoi,desen-convoi}.js"
  - "js/scene/{semafor,statia,convoi}.js"
---

# Semafor, Stația de autobuz, Continuă șirul

| Fișier | Rol |
|---|---|
| `js/intersectie.js`, `js/scene/semafor.js`, `js/desen-semafor.js` | jocul „Semafor”: benzile, verdele și rundele (fără DOM, testat); scena; intersecția și mașinile cu girofar. Direcțiile sunt legate: una singură are verde. `comuta` (semaforul atins) face și roșu, `cere` („?”, mașina atinsă) doar verde. Cine nu mai poate frâna e `hotarat` și trece. Sirena trece și pe roșu, dar numai când copilul i-a făcut loc: `cedeaza` trage la margine mașina atinsă (`cedat`, `lat`), iar cealaltă direcție nu are verde. Aici mâna arată chiar ce e de atins. Banda `d` face la dreapta singură și cedează; cu ea, brațul din dreapta începe cu `LARGA` mai încolo, iar zebra de jos lipsește. Testul verifică dreptunghiurile vehiculelor la atingeri întâmplătoare |
| `js/statie.js`, `js/scene/statia.js`, `js/desen-statie.js` | jocul „Stația de autobuz”: rundele (`erau`, `statii`, `aburit`, `invers`), locurile și covrigii (fără DOM, testat); scena; oamenii (`om(i)`, capul în 0,0) și autobuzul, desenate la locul din stație, deci oprit are deplasarea 0. Cine e în scaun are clasa `asezat` și se vede doar bustul; nimic din coafură nu trece de y = −46, altfel iese de sub abur și trădează răspunsul |
| `js/convoi.js`, `js/scene/convoi.js`, `js/desen-convoi.js` | „Continuă șirul”: rundele (`grup`, `n`, `lipsa`, `tava`; testul cere un singur răspuns bun), scena, vehiculele din lateral cu botul spre stânga (`convoiul('fel:culoare')`). Un singur loc gol e la rând odată. O notă pe fel de vehicul: `sunet.ton` |


