---
paths:
  - "js/{ferma,cerinte-ferma}.js"
  - "js/scene/ferma.js"
  - "js/trei/ferma*.js"
---

# Ferma noastră

| Fișier | Rol |
|---|---|
| `js/ferma.js` | locurile, câmpul, ce se potrivește cu ce, comenzile de la piață, ferma salvată; fără DOM, testat |
| `js/trei/ferma.js`, `js/scene/ferma.js` | jocul, pe învelișul `santierul({ curat: true })`: iarbă peste tot, fără groapă și fără scule |
| `js/trei/ferma-straturi.js` | formele și `fermaPana(n)`, ferma la începutul rundei `n`; `campulNou` ține fâșiile |
| `js/trei/ferma-animale.js`, `js/trei/ferma-utilaje.js` | animalele (`mergi`, `mananca`, `nu`, `sare`), tractorul, combina, camionul, ce se leagă de tractor |
| `js/trei/ferma-ajutor.js` | `alegePiesa`: o piesă bună din câteva, la un singur loc; `dupa`: o parte care începe mai târziu |
| `js/trei/ferma-construit.js` (1–4), `ferma-camp.js` (5–8), `ferma-ingrijit.js` (9–13), `ferma-libera.js` (14) | rundele, din părți pentru `insira` |
| `js/cerinte-ferma.js` | cerințele desenate și semnele de peste scenă |

- Ferma liberă e ultima rundă și trebuie să rămână ultima: progresul ține minte numărul rundei. O rundă nouă înaintea ei mută progresul copiilor.
- Fâșiile se arată până la un `k` și de la un capăt (`dela`): `arat`, `seminte`, `plantele`, `paie`. Vehiculul merge cu `lucru(A, v, varf)`; `varf` e cât e de la el până unde lucrează, negativ când unealta e în spate.
- Coapte și necoapte se deosebesc greu din culoarea câmpului, deci fiecare fâșie are și un semn (`verde` = necoaptă).
- Piesele din față nu intră în pătratul butonului din colț (stânga jos): mută `x` sau camera.
- Un gol, o ușă, o fâșie: mărimile sunt în `js/ferma.js`, iar testul spune care singură se potrivește.
- Plantele nu fac umbră, iar animalele doar din trup: altfel desenările cresc mult. Reper: sub 330.000 de triunghiuri și 430 de desenări, la ferma liberă plină (`CEL_MULT`).
- `suna(fel)` dă glasul fiecărui animal. Iepurele nu are glas: se aude cum ronțăie. Un animal fără înregistrare ia pocnetul scurt, nu sunetul altuia.
- La ferma liberă, atingerile se socotesc din punctul de pe ecran (`dinTava`, `inCerc`, `cladirea`), nu din elemente SVG. Ce se salvează trece prin `citita`, iar locurile prin `locBun`, deja rotunjite.
