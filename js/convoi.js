// „Continuă șirul”: un convoi în care același grup de vehicule se repetă. Fără DOM, testat.
// `grup` e bucata care se repetă, `n` câte vehicule sunt cu totul, `lipsa` locurile goale, `tava` cele trei variante.
const [P, AUTOBUZ, TRACTOR, POMPIERI] = ['porsche', 'autobuz:#7b4fa3', 'tractor:#2f9e58', 'pompieri'];
const camion = { rosu: 'camion:#e2402f', galben: 'camion:#ffc42e', albastru: 'camion:#2f7fc1' }, masina = { rosu: 'masina:#e2402f', galben: 'masina:#ffc42e' };

export const RUNDE = [
  { grup: [P, AUTOBUZ], n: 8, lipsa: [7], tava: [P, AUTOBUZ, TRACTOR] },
  { grup: [camion.rosu, camion.galben], n: 8, lipsa: [7], tava: [camion.rosu, camion.galben, camion.albastru] },
  { grup: [TRACTOR, TRACTOR, POMPIERI], n: 9, lipsa: [8], tava: [TRACTOR, POMPIERI, P] },
  { grup: [AUTOBUZ, P, P], n: 9, lipsa: [8], tava: [AUTOBUZ, P, camion.galben] },
  { grup: [P, TRACTOR, AUTOBUZ], n: 9, lipsa: [8], tava: [P, TRACTOR, AUTOBUZ] },
  { grup: [camion.galben, camion.galben, POMPIERI, POMPIERI], n: 8, lipsa: [7], tava: [camion.galben, POMPIERI, camion.rosu] },
  { grup: [POMPIERI, P, TRACTOR], n: 9, lipsa: [7, 8], tava: [POMPIERI, P, TRACTOR] },
  { grup: [TRACTOR, AUTOBUZ], n: 8, lipsa: [4], tava: [TRACTOR, AUTOBUZ, P], mijloc: true },
  { grup: [P, POMPIERI, camion.galben], n: 9, lipsa: [4], tava: [P, POMPIERI, camion.galben], mijloc: true },
  // Aceeași formă sau aceeași culoare: contează amândouă.
  { grup: [camion.rosu, camion.galben, masina.rosu], n: 9, lipsa: [5, 6], tava: [camion.rosu, camion.galben, masina.rosu], mijloc: true },
  { grup: [P, TRACTOR, P, AUTOBUZ], n: 8, lipsa: [7], tava: [P, TRACTOR, AUTOBUZ] },
  { grup: [masina.galben, masina.galben, camion.galben], n: 9, lipsa: [6, 7, 8], tava: [masina.galben, camion.galben, masina.rosu] },
];

export const sirul = ({ grup, n }) => Array.from({ length: n }, (_, i) => grup[i % grup.length]);
// Convoiul stă pe mijloc, în dreapta semaforului, cu același pas între vehicule.
export const PAS = 113;
export const loculDin = (n) => (i) => 96 + (9 - n) * (PAS / 2) + i * PAS;
// Grupurile, ca intervale de locuri: [prima, ultima].
export const grupuri = ({ grup, n }) => Array.from({ length: Math.ceil(n / grup.length) }, (_, i) => [i * grup.length, Math.min(n, (i + 1) * grup.length) - 1]);
