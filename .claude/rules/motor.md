---
paths:
  - "js/trei/motor*.js"
  - "js/{turatie,motor-calcule,motor-deal}.js"
  - "js/scene/motor.js"
---

# Cum merge motorul?

| Fișier | Rol |
|---|---|
| `js/scene/motor.js` | „Cum merge motorul?”: runda 9 e dealul desenat (`DEALUL`), restul până la 14 sunt 3D |
| `js/motor-calcule.js`, `js/trei/motor-ingrijire.js`, `js/trei/motor-cutie.js` | rundele 10–14: ordinea scânteilor, temperatura, uleiul și cutia de viteze (fără DOM, testat); scânteile, răcirea, uleiul și cele trei defecte (10–12, 14); treptele (13) |
| `js/turatie.js` | motorul turbo: demaror, ralanti, pedală, limitator, turbină, came; roata trasă de motor și frâna ei; fără DOM, testat |
| `js/trei/motor.js`, `js/trei/motor-piese.js`, `js/trei/motor-roata.js` | rundele 3D, cu roata și frâna din runda 3: jocul, sunetul, camera; motorul secționat, bordul cu START, turometru și pedală |
| `js/trei/motor-runde.js`, `js/trei/motor-tava.js`, `js/trei/motor-curge.js` | rundele 4–8 (aer, benzină, turbină, încetinitor, nu pornește); tava cu piese care se trag sau se ating; bobițele de aer, gaze și benzină din țevi |
| `js/motor-deal.js` | runda 9 din `motor`, desenată: roata dințată la deal |

- La `motor`, arborele se învârte pe ecran prin `peEcran()`, mai încet decât turația: altfel pare că stă sau merge înapoi. Sunetul, fumul și turbina folosesc turația adevărată.
- Cama se schimbă doar cu testul „supapele nu ating niciodată pistonul”. Tăietura motorului e la z = 0; nu folosi plane de tăiere, lasă piesele goale pe dinăuntru.
- O rundă nouă la `motor` e o intrare în `RUNDE` (`js/trei/motor-runde.js`): ce piese cere separate de motor și pașii ei, care conduc totul prin `J`. Ce nu e cerut rămâne lipit, ca desenările să nu crească.
- În `RUNDE` de la `motor`, `lat` = lățimea standului, `bord` = `'termometru'` sau `'cutie'`; `mers(s, pedala)` înlocuiește `M.pas`, ca runda să adauge o sarcină. Din runda 10, din motor face umbră doar blocul. La runda 13 totul merge încetinit (`INCET`), altfel dinții par să meargă înapoi.
- Țevile de la `motor` stau în `CONDUCTE` și `DRUMURI` (`motor-piese.js`), câte un circuit și o culoare: apa albastră (stânga), aerul alb cu furtunuri negre (dreapta sus), benzina aurie (pe sub motor), gazele ruginii. Testul `conducte` cere să nu se atingă și ca, din față, să nu treacă prin dreptul curelei, volantei sau demarorului (`FERITE`): altfel pare că intră în ele.
- `M.lipsa` (`js/turatie.js`) spune ce îi lipsește motorului: demarorul se chinuie, apoi se oprește singur, deci START se poate apăsa oricând. Fără filtru, un motor adevărat merge; de aceea, la „nu pornește”, filtrul e înfundat, nu lipsă.
- Zonele de atins de pe motor (`J.zona`) se pot suprapune: `activa(false)` pentru cea care nu e la rând, altfel o acoperă pe cealaltă. Camera nu vine mai aproape de 4, altfel motorul trece prin bord.
