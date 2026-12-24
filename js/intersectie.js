// „Semafor”: o intersecție văzută de sus. Toți merg drept, deci fiecare bandă e o linie:
// `s` e cât a trecut botul de linia de oprire (negativ: n-a ajuns). Fără DOM, testat.
export const CX = 760, CY = 384, DRUM = 80, BANDA = 40; // jumătatea drumului și cât stă banda de mijloc
export const STOP = 96, CUTIE = 2 * STOP, DISTANTA = 14;
export const LUNGIME = { auto: 121, politie: 121, pompieri: 180 };
export const SIRENE = ['politie', 'pompieri'];
const VITEZA = 260, ACCEL = 420, GALBEN = 0.8;

// Pe dreapta: `dir` e sensul, `x`, `y` linia de oprire, `departe` cât mai e de la ea până iese din ecran.
export const BANDE = {
  e: { axa: 'h', x: CX - STOP, y: CY + BANDA, dx: 1, dy: 0, departe: 1133 - (CX - STOP), pana: CX - STOP },
  w: { axa: 'h', x: CX + STOP, y: CY - BANDA, dx: -1, dy: 0, departe: CX + STOP, pana: 1133 - (CX + STOP) },
  n: { axa: 'v', x: CX + BANDA, y: CY + STOP, dx: 0, dy: -1, departe: CY + STOP, pana: 744 - (CY + STOP) },
  s: { axa: 'v', x: CX - BANDA, y: CY - STOP, dx: 0, dy: 1, departe: 744 - (CY - STOP), pana: CY - STOP },
};

// `coada`: cine așteaptă, primul e cel de la linie. `vine`: cine sosește după ce au plecat `dupa` vehicule.
export const RUNDE = [
  { coada: { e: ['auto', 'auto'], n: ['auto'] } },
  { coada: { e: ['auto', 'auto', 'auto'], s: ['auto', 'auto'] } },
  { coada: { e: ['auto', 'auto', 'pompieri'], n: ['auto', 'auto'] } },
  { coada: { e: ['auto', 'auto', 'auto'], n: ['auto', 'politie'] } },
  { coada: { e: ['auto', 'auto'], w: ['auto'], n: ['auto', 'auto'], s: ['auto'] } },
  { coada: { e: ['auto', 'auto', 'auto'], n: ['auto', 'auto'] }, vine: [{ fel: 'pompieri', banda: 's', dupa: 1 }] },
  { coada: { e: ['auto', 'auto', 'auto', 'auto'], n: ['auto'], s: ['auto'] }, vine: [{ fel: 'politie', banda: 'w', dupa: 2 }] },
  { coada: { e: ['auto', 'auto', 'pompieri'], n: ['auto', 'politie'], w: ['auto'], s: ['auto'] } },
];

export function incepe(runda) {
  const { coada, vine = [] } = RUNDE[runda];
  const st = { vehicule: [], vine: [...vine], verde: null, cerut: null, galben: null, ceas: 0, plecate: 0, nr: 0 };
  for (const [banda, lista] of Object.entries(coada)) {
    let s = 0;
    for (const fel of lista) { st.vehicule.push({ id: st.nr++, fel, banda, s, v: 0 }); s -= LUNGIME[fel] + DISTANTA; }
  }
  return st;
}

export const inCutie = (v) => v.s > 0.5 && v.s - LUNGIME[v.fel] < CUTIE;
export const asteapta = (st, axa) => st.vehicule.some((v) => BANDE[v.banda].axa === axa && v.s <= 0.5);
export const gata = (st) => !st.vehicule.length && !st.vine.length;

export function asezare(v) {
  const b = BANDE[v.banda], d = v.s - LUNGIME[v.fel] / 2;
  return { x: b.x + b.dx * d, y: b.y + b.dy * d, rot: (Math.atan2(b.dy, b.dx) * 180) / Math.PI };
}

// Atingerea unui semafor. Întoarce dacă s-a schimbat ceva.
export function atinge(st, axa) {
  if (axa === (st.cerut ?? st.verde)) return false;
  st.cerut = axa;
  if (st.verde && st.verde !== axa) { st.galben = st.verde; st.verde = null; st.ceas = GALBEN; }
  return true;
}

// „?” și butonul de probă: verde pentru sirenă, altfel pentru cine așteaptă.
export function pas(st) {
  const sirena = st.vehicule.find((v) => SIRENE.includes(v.fel) && v.s <= 0.5);
  const axa = sirena ? BANDE[sirena.banda].axa : ['h', 'v'].find((a) => asteapta(st, a));
  if (axa) atinge(st, axa);
}

// Un cadru. Întoarce vehiculele care tocmai au ieșit din ecran.
export function avanseaza(st, dt) {
  if (st.galben && (st.ceas -= dt) <= 0) st.galben = null;
  // verdele cerut vine abia după ce trece galbenul și nu mai e nimeni de pe direcția cealaltă la mijloc
  if (st.cerut && !st.verde && !st.galben && !st.vehicule.some((v) => inCutie(v) && BANDE[v.banda].axa !== st.cerut)) {
    st.verde = st.cerut;
    st.cerut = null;
  }
  for (const banda of Object.keys(BANDE)) {
    let fata = Infinity; // coada celui din față
    for (const v of st.vehicule.filter((q) => q.banda === banda).sort((a, b) => b.s - a.s)) {
      const trece = v.s > 0.5 || st.verde === BANDE[banda].axa;
      const limita = Math.min(trece ? Infinity : 0, fata - DISTANTA);
      v.v = Math.min(VITEZA, v.v + ACCEL * dt, Math.sqrt(2 * ACCEL * Math.max(0, limita - v.s)));
      const nou = Math.min(v.s + v.v * dt, Math.max(v.s, limita));
      if (limita - nou < 0.5 && limita !== Infinity) { v.s = Math.max(v.s, limita); v.v = 0; } else v.s = nou;
      fata = v.s - LUNGIME[v.fel];
    }
  }
  const iesite = st.vehicule.filter((v) => v.s - LUNGIME[v.fel] > BANDE[v.banda].departe);
  if (iesite.length) { st.vehicule = st.vehicule.filter((v) => !iesite.includes(v)); st.plecate += iesite.length; }
  for (const q of [...st.vine]) {
    if (st.plecate < q.dupa) continue;
    st.vine.splice(st.vine.indexOf(q), 1);
    // intră de la marginea ecranului, în spatele ultimului de pe bandă
    const ultim = Math.min(-BANDE[q.banda].pana, ...st.vehicule.filter((v) => v.banda === q.banda).map((v) => v.s - LUNGIME[v.fel] - DISTANTA));
    st.vehicule.push({ id: st.nr++, fel: q.fel, banda: q.banda, s: ultim, v: 0 });
  }
  return iesite;
}
