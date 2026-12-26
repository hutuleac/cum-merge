---
paths:
  - "js/{lift,desen-lift}.js"
  - "js/scene/lift.js"
---

# Liftul

| Fișier | Rol |
|---|---|
| `js/lift.js` | rundele (`fel`: `du`, `unde`, `cate`, `deunde`; `de`, `pasi`, `etaje`, `variante`) și drumul fiecărei alegeri; fără DOM, testat |
| `js/scene/lift.js`, `js/desen-lift.js` | scena; blocul tăiat, cabina, butoanele |

- Se numără etajele, niciodată oamenii. Un singur om în cabină, un singur prieten care așteaptă.
- Liftul face exact ce a ales copilul. Dacă nu ajunge la prieten, la etajul acela e o vacă, apoi liftul se întoarce și alege din nou.
- La `cate` se spune al câtelea etaj de mers e; la celelalte, numărul etajului.
- O rundă nouă: o linie în `RUNDE`. Testul cere ca orice variantă să țină liftul în `etaje` și doar cea bună să ajungă la prieten. Cel mult 12 etaje la vedere, altfel oamenii se văd prea mici.
- Prietenul se așază prin atributul `transform`; GSAP mișcă doar `.sare`, din el, altfel îl mută din loc.
- Probe, în `handoffs/probe/jocuri/`: `lift-lf.mjs <capturi> 1,2,3` (greșit, apoi bine, prin tragere), `lift-lh.mjs <capturi>` (doar cu pasul, gesturi la întâmplare, dosarul).
