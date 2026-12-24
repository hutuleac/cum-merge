// Roți de orice formă care se rostogolesc fără să alunece. Fără DOM.
// inaltime(u) e distanța de la ax la drum când roata s-a rotit cu u radiani;
// cât a înaintat axul e integrala ei: la rostogolire, viteza axului e viteza unghiulară × înălțimea.
import { ruleaza } from './logica.js';

const poligon = (laturi, colt, raza) => {
  const f = { laturi, colt, raza };
  return { ...f, inaltime: (u) => ruleaza(f, u).inaltime };
};

// O formă convexă oarecare, cu axul în 0,0 și y în jos, ca în desen: drumul e sub colțul ei cel mai de jos.
const colturi = (puncte, raza = 10) => ({ puncte, raza, inaltime: (u) => Math.max(...puncte.map(([x, y]) => x * Math.sin(u) + y * Math.cos(u))) + raza });

export const FORME = {
  rotunda: poligon(0, 0, 62),
  patrata: poligon(4, 66, 12),
  triunghi: poligon(3, 74, 12),
  hexagon: poligon(6, 58, 12),
  stea: poligon(5, 66, 9), // steaua se sprijină pe vârfuri, ca un pentagon
  ovala: { a: 72, b: 42, inaltime: (u) => Math.hypot(42 * Math.cos(u), 72 * Math.sin(u)) },
  descentrata: { raza: 56, e: 24, inaltime: (u) => 56 - 24 * Math.cos(u) },
  mica: poligon(0, 0, 36),
  pentagon: poligon(5, 62, 12),
  romb: colturi([[0, 42], [-66, 0], [0, -42], [66, 0]]),
  dreptunghi: colturi([[62, 34], [-62, 34], [-62, -34], [62, -34]]),
  trapez: colturi([[62, 34], [-62, 34], [-32, -42], [32, -42]]),
  paralelogram: colturi([[30, 32], [-66, 32], [-30, -32], [66, -32]]),
};

const PASI = 720;
// Drumul făcut la o tură, ca tabel, ca să aflăm rotirea din drum: roțile diferite fac același drum.
function tabel(forma) {
  if (!forma.tabel) {
    const pas = (2 * Math.PI) / PASI, t = [0];
    for (let i = 0; i < PASI; i++) t.push(t[i] + ((forma.inaltime(i * pas) + forma.inaltime((i + 1) * pas)) / 2) * pas);
    forma.tabel = t;
  }
  return forma.tabel;
}
export const tura = (forma) => tabel(forma)[PASI];

export function unghiLa(forma, drum) {
  const t = tabel(forma), o = t[PASI], ture = Math.floor(drum / o), rest = drum - ture * o;
  let a = 0, b = PASI;
  while (b - a > 1) { const m = (a + b) >> 1; if (t[m] <= rest) a = m; else b = m; }
  return ((ture * PASI + a + (rest - t[a]) / (t[b] - t[a])) * 2 * Math.PI) / PASI;
}

// Cât urcă și coboară axul la o tură.
export function salt(forma) {
  const h = Array.from({ length: PASI }, (_, i) => forma.inaltime((i * 2 * Math.PI) / PASI));
  return Math.max(...h) - Math.min(...h);
}

// O piesă e o pereche: roata din spate și cea din față.
const la = (spate, fata = spate) => ({ id: spate === fata ? spate : `${spate}-${fata}`, spate, fata });
// `buna` încheie runda: merge lin și drept sau, la `salt`, sare cel mai tare.
export const RUNDE = [
  { piese: [la('rotunda'), la('patrata'), la('triunghi')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('rotunda'), la('hexagon'), la('triunghi')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('rotunda'), la('ovala'), la('patrata')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('rotunda'), la('descentrata'), la('ovala')], buna: 'rotunda', final: 'roti-gata-ax' },
  { piese: [la('mica'), la('rotunda', 'mica'), la('mica', 'rotunda')], buna: 'mica', final: 'roti-gata-egale' },
  { piese: [la('rotunda'), la('stea'), la('hexagon')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('rotunda'), la('rotunda', 'patrata'), la('triunghi', 'rotunda')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('hexagon'), la('patrata'), la('ovala')], buna: 'ovala', final: 'roti-gata-salt', salt: true },
  { piese: [la('rotunda'), la('romb'), la('trapez')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('rotunda'), la('dreptunghi'), la('pentagon')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('rotunda'), la('paralelogram'), la('romb')], buna: 'rotunda', final: 'roti-gata' },
  { piese: [la('pentagon'), la('patrata'), la('dreptunghi')], buna: 'dreptunghi', final: 'roti-gata-salt', salt: true },
];

// Cum stă o mașină cu două roți rotunde pe un drum oarecare. `sol(x)` e înălțimea drumului, cu + în sus.
// Fiecare roată atinge drumul fără să intre în el, iar osiile rămân la 2 × ax una de alta.
// Întoarce mijlocul dintre osii, înclinarea (radiani, + cu botul în sus) și roțile: spate, față.
export function peDrum(sol, x, ax, raza) {
  const osie = (c) => { let h = -Infinity; for (let i = -40; i <= 40; i++) { const e = (i / 40) * raza; h = Math.max(h, sol(c + e) + Math.sqrt(raza * raza - e * e)); } return h; };
  let unghi = 0, a = 0, b = 0, c = ax;
  for (let i = 0; i < 8; i++) { c = ax * Math.cos(unghi); a = osie(x - c); b = osie(x + c); unghi = Math.atan2(b - a, 2 * c); }
  return { y: (a + b) / 2, unghi, roti: [x - c, x + c].map((q) => ({ x: q, panta: (osie(q + 0.5) - osie(q - 0.5)) })) };
}
// Cât a rulat o roată între două locuri: pe pantă, mai mult decât pe orizontală.
export const rulat = (de, la) => (la.x - de.x) * Math.hypot(1, (de.panta + la.panta) / 2);
