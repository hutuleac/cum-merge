---
paths:
  - "js/{masina,desen-masina}.js"
  - "js/scene/masina.js"
  - "js/trei/{masina,masina-piese,masina-drum,motoare-masini,boxer}.js"
---

# Mașina mea

| Fișier | Rol |
|---|---|
| `js/masina.js` | mașinile (`MASINI`: ritm, ton, locul luminilor, bușonului, țevii și parbrizului pe model), schimbătorul, mersul, benzina, obstacolele (`OBSTACOLE`, ordinea, `ocolire`), vremea, ștergătorul; fără DOM, testat |
| `js/scene/masina.js`, `js/trei/masina.js` | scena; jocul: comenzile, camera (`CADRE`), alimentarea, sunetele, ce arată „?” (`urmatorul`) |
| `js/trei/masina-piese.js` | drumul care curge, luminile, ploaia și stropii, vaca, pompa |
| `js/trei/masina-drum.js` | obstacolele desenate, ce apare pe câmp (`CAMP`), curcubeul |
| `js/trei/motoare-masini.js`, `js/trei/boxer.js` | motoarele tăiate: șase în linie, V8, respectiv boxerul |
| `js/desen-masina.js` | semnele butoanelor, maneta și cerințele |

- Joc liber, fără runde, ca „Atelierul meu”. Se ține minte doar mașina aleasă (`progres.tine`).
- Mașina stă pe loc, iar drumul se mută pe sub ea și se repetă la 60 m. Ce stă pe drum (vaca) se mută cu `dx`.
- Motorul stă mic, fără cadru și fără fundal, în colțul din stânga sus, prins de cameră (`MOTOARE` în `js/trei/masina.js`: locul, mărimea și cum e întors, `mic` și `mare`). La atingere crește 10 secunde, iar mașina se dă la dreapta; la un obstacol nou se strânge singur. Lumina din cilindri se micșorează cu pătratul scării, altfel orbește.
- Fiecare mașină are motorul ei (`motorul` în `MASINI`): BMW șase în linie, Bronco V8, autopompa șase în linie, mare, fără bujii (diesel), toate din `js/trei/motoare-masini.js`; cele trei Porsche, boxer, din `js/trei/boxer.js`. Ordinea scânteilor e în `DECALAJE` (`js/cilindru.js`, testată). Un rând de cilindri înclinat la `b` are manetonul la `b` + decalaj, de aceea la V8 două biele împart același maneton. Piesele vin din `js/trei/motor-piese.js` (`cilindrul`, `miscaCilindrul`, `chiulasa`, `axulCuCame`): o schimbare acolo se vede și la `motor`.
- Din mers, `R` și `P` așteaptă: mașina frânează singură, apoi intră treapta (`vrea` și `treapta`). START pornește doar în `P` sau `N`.
- Vaca nu e lovită niciodată, oricât apasă pe accelerație (test). Claxonul o alungă.
- O mașină nouă: un rând în `MASINI` și locurile măsurate pe model; stropii se așază singuri pe geam.
- Ploaia și noaptea vin singure (`creeazaVremea`) și trec la 16 s după ce sunt pornite ștergătoarele sau farurile, ori singure, după 75 s.
- Un obstacol nou: un rând în `OBSTACOLE` (`cum`: `claxon`, `ocoleste`, `asteapta`, `peste`) și desenul lui în `FACE`. `m.vaca` e distanța până la orice oprește mașina, nu doar până la vacă.
- Rotitul mută camera, nu mașina. Gardul și copacii sunt pe ambele părți; se văd doar cei din spatele mașinii.
- Probe, în `handoffs/probe/jocuri/`: `masina.mjs <capturi> ob,vreme,rot,masini`, `masina-butoane.mjs`, `masina-haos.mjs`.
- Butoanele (`BUTOANE`) stau mereu la vedere, mici: semnalizarea, ștergătoarele, benzina (inelul = cât e în rezervor) și farurile pe un rând, claxonul pe bord. Cresc și bat când e nevoie de ele, sunt galbene cât sunt pornite și merg oricând; semnalizarea fără motiv se stinge singură după 5 secunde. Zona de atins rămâne de 128 și când sunt mici. Cât motorul e mare, semnalizarea se ascunde dacă nu e nevoie de ea.
- **Vopseaua** (`alegeVopsea`): tava comună (`deAles`), sus, cu jocul mergând mai departe; ținută minte pe mașină (`vopsea-<fel>`). Culoarea originală e în `MASINI` (`vopsea`), materialul în `ALE_EI`. Se schimbă un material nou, doar pe mașina de aici: cele din `M` sunt și ale mașinilor de la `curse`. Proba: `masina-vopsea.mjs`.
