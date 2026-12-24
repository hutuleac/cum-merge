// „Semafor”: o intersecție văzută de sus. Pe fiecare bandă, `s` e cât a trecut botul de linia de oprire
// (negativ: n-a ajuns). Toți merg drept, în afară de banda `d`, care face la dreapta. Fără DOM, testat.
export const K = 0.86, LAT = 1133 / K, INALT = 744 / K; // harta e desenată mai mică decât ecranul, ca benzile să fie late
export const CX = 720, CY = INALT / 2, DRUM = 120, BANDA = 60; // jumătatea drumului și cât stă banda de mijloc
export const STOP = 136, CUTIE = 2 * STOP, DISTANTA = 14;
export const LUNGIME = { auto: 121, politie: 121, pompieri: 180 }, JUMATE = { auto: 27, politie: 27, pompieri: 34 };
export const SIRENE = ['politie', 'pompieri'];
// Unde sunt pietoni, mașinile se opresc cu `RETRAS` mai în spate, ca să încapă zebra. `ZEBRA` e drumul unui om, de pe un trotuar pe celălalt.
export const RETRAS = 34, ZEBRA = 2 * (DRUM + 24);
// Banda de dreapta e lipită de drumul de jos; de aceea, brațul din dreapta începe cu `LARGA` mai încolo.
export const LARGA = 100, RAZA = 76;
const ARC = (RAZA * Math.PI) / 2, XD = CX + DRUM + LARGA / 2, XF = XD + RAZA; // mijlocul benzii și locul unde s-a terminat virajul
const MERS = { copil: 100, bunica: 74, caine: 116 };
const VITEZA = 260, ACCEL = 420, GALBEN = 0.8;
const LATERAL = { auto: 32, politie: -34, pompieri: -34 }; // cât se trag mașinile spre margine, respectiv sirena spre mijloc
const ASCULTA = 2; // secunde până pornește sirena care era deja la coadă: întâi se vede, apoi pleacă

// Pe dreapta: `x`, `y` e linia de oprire, `departe` cât mai e de la ea până iese din ecran, `pana` cât e până la marginea de unde vine.
export function benzi({ retras = 0, dreapta = false } = {}) {
  const s = STOP + retras, e = s + (dreapta ? LARGA : 0);
  return {
    e: { axa: 'h', x: CX - s, y: CY + BANDA, dx: 1, dy: 0, departe: LAT - (CX - s), pana: CX - s, cutie: s + e },
    w: { axa: 'h', x: CX + e, y: CY - BANDA, dx: -1, dy: 0, departe: CX + e, pana: LAT - (CX + e), cutie: s + e },
    n: { axa: 'v', x: CX + BANDA, y: CY + s, dx: 0, dy: -1, departe: CY + s, pana: INALT - (CY + s), cutie: 2 * s },
    s: { axa: 'v', x: CX - BANDA, y: CY - s, dx: 0, dy: 1, departe: INALT - (CY - s), pana: CY - s, cutie: 2 * s },
    ...(dreapta && { d: { axa: 'd', x: XD, y: CY + s, dx: 0, dy: -1, departe: retras + ARC + LAT - XF, pana: INALT - (CY + s), cutie: retras + ARC + 24 } }),
  };
}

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
  // `pietoni`: cine așteaptă și la care zebră (de pe ce parte a intersecției).
  { coada: { e: ['auto', 'auto'], n: ['auto'] }, pietoni: [['copil', 'w']] },
  { coada: { w: ['auto', 'auto'], s: ['auto'] }, pietoni: [['bunica', 'n'], ['caine', 'e']] },
  { coada: { e: ['auto', 'pompieri'], n: ['auto', 'auto'] }, pietoni: [['copil', 's'], ['caine', 'w']] },
  { coada: { e: ['auto', 'auto', 'auto'], s: ['auto'] }, vine: [{ fel: 'politie', banda: 'w', dupa: 1 }], pietoni: [['bunica', 'e'], ['copil', 'n'], ['caine', 's']] },
  // `d`: banda de dreapta, cu săgeata verde care clipește. Aici zebra de jos lipsește: banda e acolo.
  { coada: { e: ['auto', 'auto'], n: ['auto'], d: ['auto', 'auto'] } },
  { coada: { e: ['auto', 'auto', 'auto'], n: ['auto'], w: ['auto', 'auto'], d: ['auto', 'auto'] } },
  { coada: { e: ['auto', 'auto'], n: ['auto'], d: ['auto', 'auto'] }, pietoni: [['copil', 'e'], ['bunica', 'w']] },
  { coada: { e: ['auto', 'auto', 'auto'], n: ['auto', 'auto'], d: ['auto', 'auto'] }, vine: [{ fel: 'pompieri', banda: 'w', dupa: 2 }], pietoni: [['bunica', 'e'], ['caine', 'n']] },
];

export function incepe(runda) {
  const { coada, vine = [], pietoni = [] } = RUNDE[runda], retras = pietoni.length ? RETRAS : 0, dreapta = !!coada.d;
  const st = { pietoni: pietoni.map(([fel, zebra], id) => ({ id, fel, zebra, s: 0 })), retras, dreapta, benzi: benzi({ retras, dreapta }), vehicule: [], vine: [...vine], verde: null, cerut: null, galben: null, ceas: 0, deCand: 9, stins: null, timp: 0, plecate: 0, nr: 0 };
  for (const [banda, lista] of Object.entries(coada)) {
    let s = 0;
    for (const fel of lista) { st.vehicule.push({ id: st.nr++, fel, banda, s, v: 0, lat: 0, hotarat: false, cedat: false, dela: ASCULTA }); s -= LUNGIME[fel] + DISTANTA; }
  }
  return st;
}

const eSirena = (v) => SIRENE.includes(v.fel), coada = (v) => v.s - LUNGIME[v.fel];
export const axaLui = (v) => (v.banda === 'd' ? 'd' : v.banda === 'e' || v.banda === 'w' ? 'h' : 'v');
// A trecut linia sau nu mai are loc să frâneze: își termină drumul prin mijloc.
export const inCutie = (st, v) => (v.s > 0.5 || v.hotarat) && coada(v) < st.benzi[v.banda].cutie;
export const asteapta = (st, axa) => (axa === 'p' ? st.pietoni.some((p) => !p.s) : st.vehicule.some((v) => axaLui(v) === axa && v.s <= 0.5 && !v.hotarat));
export const gata = (st) => !st.vehicule.length && !st.vine.length && st.pietoni.every((p) => p.s >= ZEBRA);
export const sirenaLaRand = (st) => st.vehicule.find((v) => eSirena(v) && v.s <= 0.5);
export const peZebra = (st) => st.pietoni.some((p) => p.s > 0 && p.s < ZEBRA);
// Cine face la dreapta iese pe drumul orizontal: se încurcă doar cu acesta și cu oamenii.
const seIncurca = (v, axa) => (v.banda === 'd' ? axa !== 'v' : axaLui(v) !== axa);
const liber = (st, axa) => !st.vehicule.some((v) => inCutie(st, v) && seIncurca(v, axa)) && (axa === 'p' || !peZebra(st));
const laDreaptaRosie = (st) => st.verde !== 'v'; // banda de dreapta are doar săgeata care clipește
export const clipeste = (st) => st.dreapta && laDreaptaRosie(st) && st.verde !== 'p';

// Unde e un punct al vehiculului, la `s` de la linie.
function pePunct(st, banda, s) {
  const b = st.benzi[banda];
  if (banda !== 'd' || s <= st.retras) return { x: b.x + b.dx * s, y: b.y + b.dy * s };
  const u = (s - st.retras) / RAZA;
  if (u < Math.PI / 2) return { x: XF - RAZA * Math.cos(u), y: CY + STOP - RAZA * Math.sin(u) };
  return { x: XF + s - st.retras - ARC, y: CY + BANDA };
}
export function asezare(st, v) {
  const m = v.s - LUNGIME[v.fel] / 2, a = pePunct(st, v.banda, m + 34), b = pePunct(st, v.banda, m - 34);
  const u = Math.atan2(a.y - b.y, a.x - b.x);
  return { x: (a.x + b.x) / 2 - Math.sin(u) * v.lat, y: (a.y + b.y) / 2 + Math.cos(u) * v.lat, rot: (u * 180) / Math.PI };
}

// Vehiculul cel mai apropiat de un punct de pe hartă, măsurat până la linia din mijlocul lui.
export function celMaiAproape(st, x, y) {
  const cat = (v) => {
    const p = asezare(st, v), u = (p.rot * Math.PI) / 180, dx = x - p.x, dy = y - p.y, l = LUNGIME[v.fel] / 2 - JUMATE[v.fel];
    const t = Math.max(-l, Math.min(l, dx * Math.cos(u) + dy * Math.sin(u)));
    return Math.hypot(dx - t * Math.cos(u), dy - t * Math.sin(u));
  };
  return st.vehicule.map((v) => [cat(v), v]).sort((a, b) => a[0] - b[0])[0]?.[1] ?? null;
}

function inchide(st) {
  if (st.verde && st.verde !== 'p') { st.galben = st.verde; st.ceas = GALBEN; } // la oameni nu e galben
  st.verde = null;
}
// Cere verde pentru o direcție (`p` = pietonii). Întoarce dacă s-a schimbat ceva. Cât așteaptă o sirenă, oamenii nu primesc verde.
export function cere(st, axa) {
  if (axa === (st.cerut ?? st.verde)) return false;
  if (axa === 'p' && (!asteapta(st, 'p') || sirenaLaRand(st))) return false;
  st.cerut = axa;
  if (st.verde === axa) st.cerut = null; else inchide(st);
  return true;
}
// Atingerea unui semafor: roșu ↔ verde. O a doua atingere, dată din greșeală imediat, nu strică nimic.
export function comuta(st, axa) {
  if (st.stins?.axa === axa && st.timp - st.stins.la < 0.5) return false;
  if (st.cerut || st.verde !== axa) return cere(st, axa);
  if (st.deCand < 0.5) return false;
  inchide(st);
  st.stins = { axa, la: st.timp };
  return true;
}

// Mașinile obișnuite care stau în fața unei sirene și nu s-au tras încă la margine, întâi cea mai aproape de ea.
export const inFata = (st, sirena) => st.vehicule.filter((v) => v.banda === sirena.banda && !eSirena(v) && !v.cedat && v.s > sirena.s && v.s <= 0.5 && !v.hotarat).sort((a, b) => a.s - b.s);
// Atinsă, o mașină din fața sirenei se trage la margine; atinsă sirena, se trage cea mai apropiată. Întoarce dacă s-a tras cineva.
export function cedeaza(st, v) {
  const una = eSirena(v) ? inFata(st, v)[0] : st.vehicule.some((q) => eSirena(q) && inFata(st, q).includes(v)) && v;
  if (!una) return false;
  una.cedat = true;
  return true;
}

// „?” și butonul de probă: loc pentru sirenă, altfel verde pentru cine așteaptă.
export function pas(st) {
  const sirena = sirenaLaRand(st);
  if (sirena) {
    const axa = axaLui(sirena);
    if (st.verde === axa || st.cerut === axa || cedeaza(st, sirena)) return;
    if (st.verde && st.verde !== 'p') comuta(st, st.verde); else if (st.cerut && st.cerut !== 'p') st.cerut = null;
    return;
  }
  const axa = ['p', 'h', 'v'].find((a) => asteapta(st, a));
  if (axa) cere(st, axa);
}

// Are voie să treacă linia?
function poate(st, v) {
  if (v.s > 0.5 || v.hotarat) return true;
  // Sirena trece și pe roșu, dar numai dacă cealaltă direcție e oprită și mijlocul e gol.
  if (eSirena(v)) return st.verde === axaLui(v) || (!st.verde && st.timp > v.dela && liber(st, axaLui(v)));
  if (v.banda !== 'd') return st.verde === axaLui(v);
  // La dreapta: întâi trec sirenele, oamenii și mașinile care merg drept.
  if (sirenaLaRand(st) || st.verde === 'p' || st.cerut === 'p' || peZebra(st) || (laDreaptaRosie(st) && st.timp < ASCULTA)) return false;
  return !st.vehicule.some((o) => o.banda === 'e' && ((st.verde === 'h' && o.s <= 0.5) || inCutie(st, o)));
}

// Un cadru. Întoarce vehiculele care tocmai au ieșit din ecran.
export function avanseaza(st, dt) {
  st.timp += dt;
  st.deCand += dt;
  if (st.galben && (st.ceas -= dt) <= 0) st.galben = null;
  // verdele cerut vine abia după ce trece galbenul, nu mai e nimeni de pe direcția cealaltă la mijloc și zebra e goală
  if (st.cerut && !st.verde && !st.galben && liber(st, st.cerut)) {
    st.verde = st.cerut;
    st.cerut = null;
    st.deCand = 0;
  }
  if (st.verde === 'p' && !peZebra(st) && !asteapta(st, 'p')) st.verde = null; // au trecut toți oamenii
  // cine a pornit pe zebră o termină, orice s-ar întâmpla cu semaforul
  for (const p of st.pietoni) if (p.s < ZEBRA && (p.s > 0 || st.verde === 'p')) p.s = Math.min(ZEBRA, p.s + MERS[p.fel] * dt);

  for (const banda of Object.keys(st.benzi)) {
    const pe = st.vehicule.filter((q) => q.banda === banda).sort((a, b) => b.s - a.s);
    // Pe drumul din dreapta, cine a virat și cine a mers drept merg unul după altul.
    const comun = st.dreapta && (banda === 'e' || banda === 'd') ? st.vehicule.filter((o) => o.banda === (banda === 'e' ? 'd' : 'e')).map((o) => pePunct(st, o.banda, coada(o))).filter((q) => q.x > XF && q.y < CY + STOP).map((q) => (banda === 'e' ? q.x - st.benzi.e.x : q.x - XF + ARC + st.retras)) : [];
    for (const v of pe) {
      const urgenta = eSirena(v), s = v.cedat && v.s <= 0.5 && !v.hotarat && pe.find((q) => eSirena(q) && coada(q) < v.s + DISTANTA);
      // Atinsă, mașina se trage la margine și stă până trece sirena, care o ia puțin spre mijloc. La verde pleacă și ea, dacă sirena nu e deja lângă ea.
      const alaturi = s && (st.verde !== axaLui(v) || s.s > coada(v) - DISTANTA);
      if (!s) v.cedat = false;
      const tinta = alaturi || (urgenta && pe.some((o) => o.lat > 0 && !eSirena(o))) ? LATERAL[v.fel] : 0;
      v.lat += Math.max(-70 * dt, Math.min(70 * dt, tinta - v.lat));
      const treceDe = (o) => (urgenta ? o.lat > 31 && v.lat < -30 : alaturi && eSirena(o));
      const fata = Math.min(Infinity, ...pe.filter((o) => (o.s > v.s || (o.s === v.s && o.id < v.id)) && !treceDe(o)).map(coada), ...comun.filter((q) => q > v.s));
      const da = poate(st, v), limita = Math.min(da && !alaturi ? Infinity : 0, fata - DISTANTA);
      v.v = Math.min(VITEZA, Math.max(0, v.v + (alaturi ? -ACCEL : ACCEL) * dt), Math.sqrt(2 * ACCEL * Math.max(0, limita - v.s)));
      const nou = Math.min(v.s + v.v * dt, Math.max(v.s, limita));
      if (limita - nou < 0.5 && limita !== Infinity) { v.s = Math.max(v.s, limita); v.v = 0; } else v.s = nou;
      // De aici nu mai poate frâna până la linie: trece, orice culoare ar veni.
      if (da && !alaturi && -v.s < (v.v * v.v) / (2 * ACCEL) + 2 * v.v * dt) v.hotarat = true;
    }
  }
  const iesite = st.vehicule.filter((v) => coada(v) > st.benzi[v.banda].departe);
  if (iesite.length) { st.vehicule = st.vehicule.filter((v) => !iesite.includes(v)); st.plecate += iesite.length; }
  for (const q of [...st.vine]) {
    if (st.plecate < q.dupa) continue;
    st.vine.splice(st.vine.indexOf(q), 1);
    // intră de la marginea ecranului, în spatele ultimului de pe bandă
    const ultim = Math.min(-st.benzi[q.banda].pana, ...st.vehicule.filter((v) => v.banda === q.banda).map((v) => coada(v) - DISTANTA));
    st.vehicule.push({ id: st.nr++, fel: q.fel, banda: q.banda, s: ultim, v: 0, lat: 0, hotarat: false, cedat: false, dela: 0 });
  }
  return iesite;
}
