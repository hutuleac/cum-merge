---
paths:
  - "js/{masina,desen-masina}.js"
  - "js/scene/masina.js"
  - "js/trei/{masina,masina-piese}.js"
---

# Mașina mea

| Fișier | Rol |
|---|---|
| `js/masina.js` | mașinile (`MASINI`: ritm, ton, locul luminilor, bușonului, țevii și parbrizului pe model), schimbătorul, mersul, benzina, vaca, ștergătorul; fără DOM, testat |
| `js/scene/masina.js`, `js/trei/masina.js` | scena; jocul: comenzile, camera (`CADRE`), alimentarea, sunetele, ce arată „?” (`urmatorul`) |
| `js/trei/masina-piese.js` | drumul care curge, luminile, ploaia și stropii, vaca, pompa |
| `js/desen-masina.js` | semnele butoanelor, maneta și cerințele |

- Joc liber, fără runde, ca „Atelierul meu”. Se ține minte doar mașina aleasă (`progres.tine`).
- Mașina stă pe loc, iar drumul se mută pe sub ea și se repetă la 60 m. Ce stă pe drum (vaca) se mută cu `dx`.
- Motorul din lupă e cel de la `motor`, prins de cameră și micșorat: lumina din cilindri se micșorează cu pătratul scării, altfel orbește.
- Toate au patru cilindri, ca motorul desenat. Un V8 cere întâi un motor desenat ca V8.
- Din mers, `R` și `P` așteaptă: mașina frânează singură, apoi intră treapta (`vrea` și `treapta`). START pornește doar în `P` sau `N`.
- Vaca nu e lovită niciodată, oricât apasă pe accelerație (test). Claxonul o alungă.
- O mașină nouă: un rând în `MASINI` și locurile măsurate pe model; stropii se așază singuri pe geam.
- Ploaia ține cât merg ștergătoarele, noaptea cât sunt aprinse farurile. Sunt legate înadins: butonul arată la ce folosește.
