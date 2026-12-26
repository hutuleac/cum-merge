---
paths:
  - "js/{masina,desen-masina}.js"
  - "js/scene/masina.js"
  - "js/trei/{masina,masina-piese,masina-drum}.js"
---

# Mașina mea

| Fișier | Rol |
|---|---|
| `js/masina.js` | mașinile (`MASINI`: ritm, ton, locul luminilor, bușonului, țevii și parbrizului pe model), schimbătorul, mersul, benzina, obstacolele (`OBSTACOLE`, ordinea, `ocolire`), vremea, ștergătorul; fără DOM, testat |
| `js/scene/masina.js`, `js/trei/masina.js` | scena; jocul: comenzile, camera (`CADRE`), alimentarea, sunetele, ce arată „?” (`urmatorul`) |
| `js/trei/masina-piese.js` | drumul care curge, luminile, ploaia și stropii, vaca, pompa |
| `js/trei/masina-drum.js` | obstacolele desenate, ce apare pe câmp (`CAMP`), curcubeul |
| `js/desen-masina.js` | semnele butoanelor, maneta și cerințele |

- Joc liber, fără runde, ca „Atelierul meu”. Se ține minte doar mașina aleasă (`progres.tine`).
- Mașina stă pe loc, iar drumul se mută pe sub ea și se repetă la 60 m. Ce stă pe drum (vaca) se mută cu `dx`.
- Motorul stă mic, fără cadru și fără fundal, în colțul din stânga sus, prins de cameră (`MOTOARE` în `js/trei/masina.js`: locul, mărimea și cum e întors, `mic` și `mare`). La atingere crește 10 secunde, cu radiator, turbină și țevi, iar mașina se dă la dreapta; la un obstacol nou se strânge singur. Lumina din cilindri se micșorează cu pătratul scării, altfel orbește.
- Cele trei Porsche (`boxer: true` în `MASINI`) au boxerul cu șase cilindri din `js/trei/boxer.js`: ordinea 1-6-2-4-3-5 (`DECALAJE[6]`), pistoanele față în față merg la fel, ventilatorul e în spate. Celelalte au motorul în linie de la `motor`. Amândouă folosesc aceleași piese din `js/trei/motor-piese.js` (`cilindrul`, `miscaCilindrul`, `chiulasa`, `axulCuCame`): o schimbare acolo se vede și la `motor`. Un V8 cere întâi un motor desenat așa.
- Din mers, `R` și `P` așteaptă: mașina frânează singură, apoi intră treapta (`vrea` și `treapta`). START pornește doar în `P` sau `N`.
- Vaca nu e lovită niciodată, oricât apasă pe accelerație (test). Claxonul o alungă.
- O mașină nouă: un rând în `MASINI` și locurile măsurate pe model; stropii se așază singuri pe geam.
- Semnele (`BUTOANE`, claxonul) apar doar cât e nevoie de ele (`apareSemnul`). Un control nou primește întâi o situație care îl cere.
- Ploaia și noaptea vin singure (`creeazaVremea`) și trec la 16 s după ce sunt pornite ștergătoarele sau farurile, ori singure, după 75 s.
- Un obstacol nou: un rând în `OBSTACOLE` (`cum`: `claxon`, `ocoleste`, `asteapta`, `peste`) și desenul lui în `FACE`. `m.vaca` e distanța până la orice oprește mașina, nu doar până la vacă.
- Rotitul mută camera, nu mașina. Gardul și copacii sunt pe ambele părți; se văd doar cei din spatele mașinii.
- Proba: `handoffs/probe/jocuri/masina.mjs <capturi> ob,vreme,rot,masini`.
