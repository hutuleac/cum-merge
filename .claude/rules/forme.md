---
paths:
  - "js/{forme,construiesc}.js"
  - "js/scene/{forme,construiesc}.js"
  - "js/trei/{forme,forme-corpuri,construiesc}.js"
---

# Din plat în 3D, Atelierul meu

| Fișier | Rol |
|---|---|
| `js/forme.js`, `js/scene/forme.js`, `js/trei/forme.js`, `js/trei/forme-corpuri.js` | „Din plat în 3D”: formele, pliatul și rundele (fără DOM, testat); scena; jocul (`trage`, `pliaza`, `invarte`, `ghiceste`, `combina`: bucățile din `COMBINATII`, fiecare cu locul ei); corpurile (`o`, `pune(t)` de la plat la gata) și `PODOABE`, ce devin la sfârșit. La `ghiceste`, nicio altă variantă nu are voie să dea obiectul (un dreptunghi învârtit face și el un cilindru). Învârtitul pornește din stânga și trece prin față, cu corpul transparent, ca să se vadă cum crește. O rundă nouă: o linie în `RUNDE`, forma și podoaba ei |
| `js/trei/forme-alegeri.js` | ce mai poate deveni corpul, la alegere (`alege` în `RUNDE`; primul e `obiect`, din `PODOABE`): `culoare` și `face()`, apoi cele care se culcă sau se ridică în picioare |
| `js/construiesc.js`, `js/scene/construiesc.js`, `js/trei/construiesc.js` | „Atelierul meu”, joc liber cu corpurile din „Din plat în 3D”: pozițiile fiecărui corp (`CORPURI`: `baza`, `h`, `sus`, `jos`, cum se culcă), echilibrul (`reazem`), reașezarea de jos în sus (`asazaToate`) și ținta degetului (`tintit`), fără DOM, testate; scena; jocul. Un corp nou: un rând în `CORPURI` și un loc pe margine (`STANGA`, `DREAPTA`) |

- **„Atelierul meu” (`construiesc`) nu are nici el runde** și se salvează la fel, cu `progres.tine`. Înălțimile vin din `CORPURI`, nu din `Box3`: un corp închis are încă bățul și foile, scoase în `inchide`. Cu un corp în mână camera stă pe loc, altfel ținta fuge de sub deget. Când masa e plină, coșul se mișcă și nimic nu se blochează.
