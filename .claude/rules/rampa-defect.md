---
paths:
  - "js/{rampe,rampa-probe,desen-rampa,defecte,reparatii,reparatii-noi,lupa}.js"
  - "js/scene/{rampa,defect}.js"
---

# Proba pe rampă, Ce s-a stricat?

| Fișier | Rol |
|---|---|
| `js/defecte.js`, `js/reparatii-noi.js`, `js/lupa.js` | „Ce s-a stricat?”, rundele 9–16: defectele, ce se poate strica împreună (`merg`, `posibile`) și locurile de căutat (`LOCURI`), fără DOM, testate; semnele, piesele și gesturile celor patru defecte noi (desenele de sub mașină se adaugă doar aici, nu în `MASINA`); lupa, care arată mărit chiar mașina din scenă (`<use>`) |
| `js/rampe.js`, `js/rampa-probe.js`, `js/desen-rampa.js` | „Proba pe rampă”: rundele și fizica (fără DOM, testate: `mers` cu frecare pe orice drum, `zbor`, `saritura`); rundele 11–16 (`fel`: `ridica`, `plina`, `deal`, `sari`, `sari-steag`); desenele |
| `js/reparatii.js` | cele patru reparații făcute cu mâna din `defect` |

- **La `rampa`, 14–16**, energia se socotește după mijlocul dintre osii (`mijlocul`), nu după drum. Dincolo de buza trambulinei, panta continuă în gol până pleacă și roata din spate. Rampa trasă până sus trebuie să treacă de steag, iar trasă jos de tot, la 16, să ajungă în apă (`TRAGE`, test).
