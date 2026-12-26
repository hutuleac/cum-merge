// Straturile casei, de jos în sus. Fiecare funcție întoarce stratul terminat, la locul lui.
import { S, T, grup, cutie, cilindru, corp, sir, topeste, intins, prinde, suprafata, bila } from './santier.js';
import { detaliu } from './materiale.js';
import { casaIntreaga } from './casa-interior.js';
import { mobilata, curteaCasei, energia, caloriferele } from './casa-gradina.js';
import { CASA, GROAPA, CARAMIDA, RANDURI, ZIDURI, ZIDURI_ETAJ, ACOPERIS, COAMA, STREASINA, COLTURI, CENTURA, SUS_ZID, PLANSEU, ETAJ, SCARA, LOC_SCARA, GOL_SCARA, rand, grinzi, marime } from '../santier.js';

const FUND = -GROAPA.adanc, LAT = 0.5, L = CASA.l + 0.2, A = CASA.a + 0.2; // fundația iese puțin de sub zid
export const SUS_FUNDATIE = 0.1;
const zar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// Patru laturi în jurul casei: `l` × `a` pe din afară, groase de `g`, de la `jos` în sus.
const rama = (l, a, g, jos, h, m) => [[l, g, 0, 1], [l, g, 0, -1], [g, a - 2 * g, 1, 0], [g, a - 2 * g, -1, 0]].map(([x, z, i, j]) => cutie(x, h, z, m, [i * (l - g) / 2, jos + h / 2, j * (a - g) / 2]));

export const cofraj = () => topeste(grup(
  sir(4, (i) => { const m = i % 2 ? S.scandura : S.scandura2, y = FUND + i * 0.27; return [rama(L + 0.12, A + 0.12, 0.06, y, 0.26, m), rama(L - 2 * LAT, A - 2 * LAT, 0.06, y, 0.26, m)]; }),
  sir(6, (i) => [-1, 1].map((k) => cutie(0.09, 1.2, 0.09, S.scandura2, [-3.2 + i * 1.28, FUND + 0.6, k * (A / 2 + 0.11)]))),
  sir(4, (i) => [-1, 1].map((k) => cutie(0.09, 1.2, 0.09, S.scandura2, [k * (L / 2 + 0.11), FUND + 0.6, -2 + i * 1.33]))),
));

// Carcasa de fier: patru bare lungi, legate cu etrieri. `lung` pe axa x.
export function carcasa(lung) {
  const y = 0.34, z = 0.15, r = 0.034;
  const g = topeste(grup(
    [-y, y].flatMap((b) => [-z, z].map((c) => cilindru(r, lung, S.fier, [0, b, c], 'x', r, 6))),
    sir(Math.round(lung / 0.42) + 1, (i) => { const x = -lung / 2 + 0.06 + (i * (lung - 0.12)) / Math.round(lung / 0.42); return [-1, 1].flatMap((k) => [cutie(0.045, 0.045, 2 * z + 0.05, S.fier, [x, k * y, 0]), cutie(0.045, 2 * y + 0.05, 0.045, S.fier, [x, 0, k * z])]); }),
  ));
  g.add(prinde(lung, 0.8, 0.7));
  return g;
}
export const LUNGA = L - 0.2, SCURTA = A - 2 * LAT - 0.1;
export const LOC_FIER = [
  { lung: true, x: 0, z: (A - LAT) / 2, unghi: 0 }, { lung: true, x: 0, z: -(A - LAT) / 2, unghi: 0 },
  { lung: false, x: (L - LAT) / 2, z: 0, unghi: Math.PI / 2 }, { lung: false, x: -(L - LAT) / 2, z: 0, unghi: Math.PI / 2 },
].map((o) => ({ ...o, y: FUND + 0.5 }));

// Betonul crește de la fund: `nivel(k)`, k de la 0 la 1.
const turnat = (piese, jos) => { const g = grup(piese); g.position.y = jos; g.nivel = (k) => { g.visible = k > 0; g.scale.y = Math.max(0.001, k); }; return g; };
export const fundatie = (m = S.beton) => turnat(topeste(grup(rama(L, A, LAT, 0, SUS_FUNDATIE - FUND, m))), FUND);
export const placa = (m = S.beton) => turnat(cutie(CASA.l, CASA.podea - SUS_FUNDATIE, CASA.a, m, [0, (CASA.podea - SUS_FUNDATIE) / 2, 0]), SUS_FUNDATIE);
// Pământul pus la loc, în jurul fundației.
export const umplutura = () => grup(rama(GROAPA.l + 0.1, GROAPA.a + 0.1, (GROAPA.l + 0.1 - L) / 2, FUND, 0.002 - FUND, S.teren));

const IL = L - 2 * LAT, IA = A - 2 * LAT;
export function piatra() {
  const r = zar(5), g = new T.SphereGeometry(1, 6, 4), h = 0.86;
  const pietre = sir(330, () => { const o = corp(g.clone(), r() < 0.5 ? S.piatra : S.piatra2, [(r() - 0.5) * (IL - 0.2), h, (r() - 0.5) * (IA - 0.2)], [r() * 3, r() * 3, 0]); o.scale.set(0.09 + r() * 0.08, 0.05 + r() * 0.04, 0.08 + r() * 0.06); return o; });
  return turnat(topeste(grup(cutie(IL, h, IA, S.piatra, [0, h / 2, 0]), pietre)), FUND);
}
export const FOLIE = { l: IL + 0.5, a: IA + 0.5, y: 0.125 };
export const folie = () => { const o = intins(FOLIE.l, FOLIE.a, S.folie, 0, FOLIE.y, 0); return grup(o); };
export const plasaFier = (l = IL + 0.4, a = IA + 0.4, y = 0.17) => {
  const n = Math.round(l / 0.4), m = Math.round(a / 0.4);
  return topeste(grup(sir(n + 1, (i) => cutie(0.045, 0.045, a, S.fier, [-l / 2 + (i * l) / n, y, 0])), sir(m + 1, (i) => cutie(l, 0.045, 0.045, S.fier, [0, y + 0.04, -a / 2 + (i * a) / m]))));
};

// ---- zidurile ----
const argila = detaliu(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }), 'beton', 0.9, 1.8);
const NUANTE = ['#a04a28', '#93401f', '#ab5631', '#85381c'].map((c) => new T.Color(c)), MORTAR = new T.Color('#a39d8f');
const cub = (l, h, a, x, y, z, c) => { const g = new T.BoxGeometry(l, h, a).toNonIndexed(); g.translate(x, y, z); const n = g.attributes.position.count, k = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.toArray(k, i * 3); g.setAttribute('color', new T.BufferAttribute(k, 3)); return g; };
const nuanta = (i) => NUANTE[(i * 7 + (i >> 2) * 3) % 4];
const GRZ = CASA.zid;
// Bucata [a, b] dintr-un rând, cu axa zidului pe x și baza la y.
const bucata = (a, b, y, i) => [cub(b - a - 0.024, CARAMIDA.h - 0.024, GRZ, (a + b) / 2, y + CARAMIDA.h / 2, 0, nuanta(i)), cub(b - a, CARAMIDA.h, GRZ - 0.05, (a + b) / 2, y + CARAMIDA.h / 2, 0, MORTAR)];
export const caramida = (l = CARAMIDA.l, i = 0) => corp(T.mergeGeometries(bucata(-l / 2, l / 2, -CARAMIDA.h / 2, i)), argila);

// Unde stă fiecare zid: începutul lui și încotro merge.
const X = CASA.l / 2, Z = CASA.a / 2, g2 = GRZ / 2;
export const LOC_ZID = { fata: [-X + GRZ, Z - g2, 0], spate: [-X + GRZ, -Z + g2, 0], dreapta: [X - g2, Z - GRZ, Math.PI / 2], stanga: [-X + g2, Z - GRZ, Math.PI / 2] };
// Un punct de pe zidul din față: `u` de-a lungul lui, rândul `r`.
export const peFata = (u, r = 0) => new T.Vector3(LOC_ZID.fata[0] + u, CASA.podea + r * CARAMIDA.h, LOC_ZID.fata[1]);
// Un rând întreg, pe toate cele patru ziduri, într-o singură bucată.
export function randul(r, fara = null, lista = ZIDURI, jos = CASA.podea) {
  const g = T.mergeGeometries(lista.filter((z) => z.id !== fara).flatMap((zid, k) => {
    const [x, z, unghi] = LOC_ZID[zid.id], m = new T.Mesh();
    m.rotation.y = unghi; m.position.set(x, 0, z); m.updateMatrix();
    return rand(zid, r).flatMap(([a, b], i) => bucata(a, b, r * CARAMIDA.h, i + r * 3 + k)).map((q) => q.applyMatrix4(m.matrix));
  }));
  const o = corp(g, argila);
  o.position.y = jos;
  return o;
}
export const grinda = (l) => grup(cutie(l, CARAMIDA.h - 0.01, GRZ + 0.01, S.beton));
// Toate grinzile unui zid, la locul lor.
export const grinzile = (id, lista = ZIDURI, jos = CASA.podea) => grinzi(lista.find((q) => q.id === id)).map(({ de, pana, rand: r }) => {
  const [x, z, unghi] = LOC_ZID[id], m = (de + pana) / 2, o = grinda(pana - de);
  o.rotation.y = unghi;
  o.position.set(x + m * Math.cos(unghi), jos + (r + 0.5) * CARAMIDA.h, z - m * Math.sin(unghi));
  return o;
});
// Tiparul de lemn care ține golul până se face zidul; originea e jos, pe mijloc.
export function tipar(l, h, picioare = 0) {
  const g = topeste(grup([-1, 1].map((k) => [cutie(0.09, h, GRZ + 0.1, S.scandura, [k * (l / 2 - 0.045), h / 2, 0]), picioare ? cutie(0.09, picioare, 0.09, S.scandura2, [k * (l / 2 - 0.1), -picioare / 2, -0.27]) : []]),
    cutie(l, 0.09, GRZ + 0.1, S.scandura, [0, h - 0.045, 0]), cutie(l, 0.09, GRZ + 0.1, S.scandura, [0, 0.045, 0]), cutie(0.07, Math.hypot(l, h) - 0.2, 0.05, S.scandura2, [0, h / 2, 0], [0, 0, Math.atan2(l, h)])));
  g.add(prinde(l, h, 0.5, [0, h / 2, 0]));
  return g;
}
export const paletul = () => topeste(grup(sir(3, (i) => cutie(1.7, 0.06, 0.24, S.scandura2, [0, 0.16, -0.38 + i * 0.38])), [-1, 1].map((k) => cutie(0.12, 0.12, 1, S.scandura2, [k * 0.7, 0.07, 0]))));
export function stiva() {
  const g = grup(paletul(), corp(T.mergeGeometries(sir(3, (r) => sir(3, (z) => sir(3, (x) => cub(0.48, 0.24, 0.3, (x - 1) * 0.5, 0.31 + r * 0.25, (z - 1) * 0.32, nuanta(r * 9 + z * 3 + x))))).flat(3)), argila));
  g.add(prinde(1.9, 1.3, 1.3, [0, 0.6, 0]));
  return g;
}
// Un zid întreg, cu grinzile lui, din două bucăți. `inclina` îl apleacă în afară, de la bază.
const AFARA = { fata: 1, dreapta: 1, spate: -1, stanga: -1 };
export function zid(z, jos = CASA.podea) {
  const [x, zz, unghi] = LOC_ZID[z.id], k = ZIDURI.findIndex((q) => q.id === z.id);
  const caramizi = corp(T.mergeGeometries(sir(RANDURI, (r) => rand(z, r).flatMap(([a, b], i) => bucata(a, b, r * CARAMIDA.h, i + r * 3 + k))).flat()), argila);
  const beton = topeste(grup(grinzi(z).map(({ de, pana, rand: r }) => cutie(pana - de, CARAMIDA.h - 0.01, GRZ + 0.01, S.beton, [(de + pana) / 2, (r + 0.5) * CARAMIDA.h, 0]))));
  const corpul = grup(caramizi, beton), o = grup(corpul);
  o.position.set(x, jos, zz);
  o.rotation.y = unghi;
  return Object.assign(o, { care: z.id, inclina(u) { corpul.rotation.x = u * AFARA[z.id]; } });
}

// ---- stâlpii și centura ----
// Fierul unui stâlp: patru bare legate cu etrieri, de la podea până în centură. Originea e la mijloc.
export const INALT_FIER = SUS_ZID + CENTURA - CASA.podea - 0.06;
export function fierStalp(h = INALT_FIER) {
  const d = 0.09, n = Math.round(h / 0.28);
  const g = topeste(grup([-d, d].flatMap((x) => [-d, d].map((z) => cilindru(0.026, h, S.fier, [x, 0, z], 'y', 0.026, 6))),
    sir(n, (i) => { const y = -h / 2 + 0.1 + (i * (h - 0.2)) / (n - 1); return [-1, 1].flatMap((k) => [cutie(2 * d + 0.05, 0.035, 0.035, S.fier, [0, y, k * d]), cutie(0.035, 0.035, 2 * d + 0.05, S.fier, [k * d, y, 0])]); })));
  g.add(prinde(0.8, h, 0.8));
  return g;
}
// Fierul centurii: un inel peste toate zidurile. Originea e la baza lui.
export const fierCentura = () => topeste(grup([0.05, 0.19].map((y) => [rama(CASA.l - 0.08, CASA.a - 0.08, 0.045, y, 0.045, S.fier), rama(CASA.l - 0.44, CASA.a - 0.44, 0.045, y, 0.045, S.fier)]),
  sir(17, (i) => [-1, 1].map((k) => cutie(0.035, 0.18, 0.22, S.fier, [-3.36 + i * 0.42, 0.14, k * (CASA.a - GRZ) / 2]))), sir(11, (i) => [-1, 1].map((k) => cutie(0.22, 0.18, 0.035, S.fier, [k * (CASA.l - GRZ) / 2, 0.14, -2.1 + i * 0.42])))));
export const stalpi = (jos = CASA.podea, m = S.beton) => turnat(topeste(grup(COLTURI.map(({ x, z }) => cutie(GRZ, SUS_ZID - CASA.podea, GRZ, m, [x, (SUS_ZID - CASA.podea) / 2, z])))), jos);
export const centura = (jos = SUS_ZID, m = S.beton) => turnat(topeste(grup(rama(CASA.l, CASA.a, GRZ, 0, CENTURA, m))), jos);
// Scândurile din jurul stâlpilor și al centurii, cât se întărește betonul.
export const cofrajSus = (jos = CASA.podea) => topeste(grup(rama(CASA.l + 0.12, CASA.a + 0.12, 0.05, jos + SUS_ZID - CASA.podea - 0.03, CENTURA + 0.04, S.scandura),
  COLTURI.map(({ x, z }) => { const i = Math.sign(x), j = Math.sign(z), h = SUS_ZID - CASA.podea; return [cutie(0.42, h, 0.05, S.scandura2, [x - i * 0.02, jos + h / 2, z + j * 0.18]), cutie(0.05, h, 0.42, S.scandura2, [x + i * 0.18, jos + h / 2, z - j * 0.02])]; })));

// ---- planșeul și scara ----
const [GX0, GX1] = GOL_SCARA.x, [GZ0, GZ1] = GOL_SCARA.z, PX = CASA.l / 2, PZ = CASA.a / 2;
// O placă pe toată casa, cu golul scării. `retras`: cât se oprește mai înăuntru.
const cuGol = (h, m, retras = 0) => { const x = PX - retras, z = PZ - retras; return [[-x, x, GZ1, z], [-x, x, -z, GZ0], [-x, GX0, GZ0, GZ1], [GX1, x, GZ0, GZ1]].map(([a, b, c, d]) => cutie(b - a, h, d - c, m, [(a + b) / 2, h / 2, (c + d) / 2])); };
export const planseu = (m = S.beton) => turnat(topeste(grup(cuGol(PLANSEU, m))), SUS_ZID + CENTURA);
export const scanduri = (h) => topeste(grup(cuGol(h, S.scandura, CASA.zid + 0.01)));
export const fierPlanseu = () => { const y = SUS_ZID + CENTURA + 0.05, inGol = (x, z) => x > GX0 && x < GX1 && z > GZ0 && z < GZ1; return topeste(grup(
  sir(17, (i) => { const x = -3.36 + i * 0.42, taiat = inGol(x, -1.7); return taiat ? [cutie(0.035, 0.035, PZ - 0.1 - GZ1, S.fier, [x, y, (PZ - 0.1 + GZ1) / 2])] : [cutie(0.035, 0.035, CASA.a - 0.2, S.fier, [x, y, 0])]; }),
  sir(12, (i) => { const z = -2.31 + i * 0.42, taiat = inGol(1, z), b = taiat ? GX0 : PX - 0.1; return cutie(b + PX - 0.1, 0.035, 0.035, S.fier, [(b - PX + 0.1) / 2, y + 0.035, z]); }))); };
// Scara urcă spre -x; originea e jos, la mijlocul ei.
export const scara = () => { const { trepte: n, l, a } = SCARA, h = (ETAJ - CASA.podea) / n, p = l / n; return topeste(grup(sir(n, (i) => cutie(p, h * Math.min(3, i + 1), a, S.beton, [l / 2 - (i + 0.5) * p, h * (i + 1) - (h * Math.min(3, i + 1)) / 2, 0])))); };
export const sprijinul = (l) => { const g = topeste(grup(cilindru(0.075, l - 0.08, S.galben, [0, l / 2, 0], 'y', 0.075, 12), cutie(0.4, 0.04, 0.4, S.tabla, [0, 0.02, 0]), cutie(0.4, 0.04, 0.4, S.tabla, [0, l - 0.02, 0]), cilindru(0.12, 0.12, S.tabla, [0, l * 0.55, 0], 'y', 0.12, 10))); g.add(prinde(1.3, l, 0.8, [0, l / 2, 0])); return g; };

// ---- acoperișul ----
const PANTA = Math.atan(ACOPERIS.panta), ZS = CASA.a / 2 + ACOPERIS.iesit, LP = ZS / Math.cos(PANTA), LX = CASA.l / 2 + ACOPERIS.lat;
// Un punct de pe panta din față: `s` metri de la streașină spre coamă, `n` metri deasupra lemnului.
export const pePanta = (x, s, n = 0) => new T.Vector3(x, COAMA - ACOPERIS.panta * ZS + s * Math.sin(PANTA) + n * Math.cos(PANTA), ZS - s * Math.cos(PANTA) + n * Math.sin(PANTA));
const amandoua = (f) => [0, Math.PI].map((u) => { const g = grup(f()); g.rotation.y = u; return g; });
// O grindă în formă de triunghi; originea e la mijloc, pe centură.
export function ferma() {
  const m = LP / 2 - 0.08;
  return topeste(grup([-1, 1].map((k) => cutie(0.11, 0.17, LP, S.scandura, [0, COAMA - STREASINA - (ACOPERIS.panta * ZS) / 2 - 0.01, (k * ZS) / 2], [k * PANTA, 0, 0])), cutie(0.1, 0.16, CASA.a - 0.05, S.scandura2, [0, 0.08, 0]), cutie(0.1, m * 0.8, 0.12, S.scandura2, [0, m * 0.45, 0])));
}
export const locFerma = (i) => new T.Vector3(3.1 - (i * 6.2) / (ACOPERIS.grinzi - 1), STREASINA, 0);
export const ferme = () => topeste(grup(sir(ACOPERIS.grinzi, (i) => { const f = ferma(); f.position.copy(locFerma(i)); return f; })));
// Zidurile triunghiulare de la capete, tăiate după pantă.
export function frontoane() {
  const g = [], taie = (q) => { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const m = Math.max(0, (COAMA - p.getY(i)) / ACOPERIS.panta); p.setZ(i, Math.max(-m, Math.min(m, p.getZ(i)))); } return q; };
  for (let r = 0; STREASINA + r * CARAMIDA.h < COAMA - 0.1; r++) {
    const y = STREASINA + r * CARAMIDA.h, sus = Math.min(CARAMIDA.h, COAMA - y), m = (COAMA - y) / ACOPERIS.panta;
    for (const k of [-1, 1]) {
      const x = k * (CASA.l / 2 - GRZ / 2);
      g.push(taie(cub(GRZ - 0.05, sus, 2 * m, x, y + sus / 2, 0, MORTAR)));
      for (let j = -6; j < 6; j++) { const z = j * CARAMIDA.l + (r % 2 ? CARAMIDA.l / 2 : 0); if (z + CARAMIDA.l > -m && z < m) g.push(taie(cub(GRZ, sus - 0.024, CARAMIDA.l - 0.024, x, y + sus / 2, z + CARAMIDA.l / 2, nuanta(j + 6 + r * 3)))); }
    }
  }
  return corp(T.mergeGeometries(g), argila);
}
// Folia se întinde de la streașină spre coamă: `intinde(k)`, k de la 0 la 1.
export function folieSus() {
  const fete = [], g = grup(amandoua(() => { const f = grup(corp(new T.PlaneGeometry(CASA.l + 0.1, LP).translate(0, LP / 2, 0), S.folie)); f.position.copy(pePanta(0, 0, 0.1)); f.rotation.x = -Math.PI / 2 + PANTA; fete.push(f); return f; }));
  return Object.assign(g, { intinde(k) { fete.forEach((f) => { f.scale.y = Math.max(0.001, k); }); } });
}
export const sipci = () => topeste(grup(amandoua(() => sir(ACOPERIS.randuri + 1, (i) => cutie(2 * LX - 0.05, 0.045, 0.07, S.scandura, pePanta(0, 0.06 + (i * (LP - 0.16)) / ACOPERIS.randuri, 0.13).toArray(), [PANTA, 0, 0])))));
// Un rând de țigle rotunjite pe panta din față. Pus după cel de sub el, îl acoperă; pus înainte (`invers`), intră sub el.
const PAS_TIGLA = LP / ACOPERIS.randuri;
export function randTigle(r, invers = false) {
  const n = 27 * 6 + 1, puncte = [], fete = [];
  for (let i = 0; i < n; i++) {
    const x = -LX + (2 * LX * i) / (n - 1), val = 0.07 * Math.abs(Math.sin((Math.PI * i) / 6)), s = r * PAS_TIGLA - 0.04, jos = invers ? 0.16 : 0.23, sus = invers ? 0.23 : 0.16;
    for (const [d, h] of [[0, jos - 0.04], [0, jos + val], [PAS_TIGLA + 0.06, sus + val]]) puncte.push(pePanta(x, Math.min(s + d, LP), h).toArray());
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < 2; j++) { const p = i * 3 + j; fete.push(p, p + 3, p + 1, p + 1, p + 3, p + 4); }
  return suprafata({ puncte, fete }, r % 2 ? S.tigla : S.tigla2);
}
export const panta = (f) => { const g = grup(f); g.rotation.y = Math.PI; return g; };
export const coama = () => topeste(grup(sir(14, (i) => cilindru(0.17, (2 * LX) / 14 + 0.03, S.tigla, [-LX + ((i + 0.5) * 2 * LX) / 14, COAMA + 0.2, 0], 'x', 0.15, 14)), [-1, 1].map((k) => [cilindru(0.09, 2 * LX, S.tabla, [0, pePanta(0, 0).y + 0.03, k * (ZS + 0.09)], 'x', 0.09, 12)])));
// Pe burlane coboară apa de pe acoperiș.
export const burlane = () => topeste(grup([-1, 1].map((k) => cilindru(0.06, pePanta(0, 0).y, S.tabla, [LX - 0.42, pePanta(0, 0).y / 2, k * (CASA.a / 2 + 0.26)], 'y', 0.06, 10))));
export const acoperisul = () => { const lemn = topeste(grup(ferme(), folieSus(), sipci(), coama(), amandoua(() => sir(ACOPERIS.randuri, (r) => randTigle(r))))); return grup(lemn, frontoane()); };

// ---- ușa și geamurile ----
// Un geam: toc, cruce și sticlă. Originea e jos, la mijloc.
export function geamul(l, h, sticla = S.sticla) {
  const t = 0.07, a = 0.12, g = topeste(grup([-1, 1].map((k) => cutie(t, h, a, S.toc, [k * (l - t) / 2, h / 2, 0])), [t / 2, h - t / 2].map((y) => cutie(l - 2 * t, t, a, S.toc, [0, y, 0])), l > 1 ? cutie(0.06, h - 2 * t, 0.08, S.toc, [0, h / 2, 0]) : cutie(l - 2 * t, 0.05, 0.08, S.toc, [0, h / 2, 0])));
  const s = cutie(l - 2 * t, h - 2 * t, 0.03, sticla, [0, h / 2, 0]);
  s.castShadow = false;
  g.add(s);
  return g;
}
// Ușa stă în balamale, în stânga; `foaie` e partea care se deschide.
export function usa(l, h) {
  const t = 0.07, m = l - 2 * t, foaie = topeste(grup(cutie(m, h - t, 0.07, S.usa, [m / 2, (h - t) / 2, 0]), [0.32, 0.72].map((k) => cutie(m - 0.26, h * 0.3, 0.03, S.usaPanou, [m / 2, h * k, 0.04])), bila(0.05, S.galben, [m - 0.1, h * 0.5, 0.09])));
  foaie.position.x = -m / 2;
  const f = grup(foaie);
  return Object.assign(grup(topeste(grup([-1, 1].map((k) => cutie(t, h, 0.14, S.toc, [k * (l - t) / 2, h / 2, 0])), cutie(m, t, 0.14, S.toc, [0, h - t / 2, 0]))), f), { foaie });
}
export const tamplarie = (g, sticla) => { const { l, h } = marime(g); return g.fel === 'usa' ? usa(l, h) : geamul(l, h, sticla); };
// Unde stă o piesă de tâmplărie: golul `g` din zidul `id`, la parter sau la etaj.
export const locGol = (id, g, jos) => { const [x, z, unghi] = LOC_ZID[id], m = (g.de + g.pana) / 2; return { x: x + m * Math.cos(unghi), y: jos + g.jos * CARAMIDA.h, z: z - m * Math.sin(unghi), unghi }; };

// Tâmplăria unui zid, la locul ei, puțin mai în față decât mijlocul zidului.
export const alZidului = (zid, jos, sticla) => zid.goluri.map((g) => { const q = locGol(zid.id, g, jos), o = tamplarie(g, sticla); o.position.set(q.x, q.y, q.z + (zid.id === 'fata' ? 0.06 : 0)); o.rotation.y = q.unghi; return Object.assign(o, { fel: g.fel }); });

// Tot ce e gata înainte de etapa `n` (de la 0). Zidurile rămân separate, în `ziduri`: unele etape le mișcă.
export function gataPana(n) {
  const g = new T.Group(), pune = (unde, ...o) => { unde.push(...o); g.add(...o); }, jos = [], sus = [];
  if (n > 1) g.add(fundatie(), umplutura());
  if (n > 2) pune(jos, placa());
  if (n > 3) { g.ziduri = ZIDURI.map((z) => zid(z)); pune(jos, ...g.ziduri); }
  if (n > 4) pune(jos, stalpi(), centura());
  if (n > 5) { const s = scara(); s.position.set(LOC_SCARA[0].x, CASA.podea, SCARA.z); g.etaj = ZIDURI_ETAJ.map((z) => zid(z, ETAJ)); pune(jos, s); pune(sus, planseu(), ...g.etaj, stalpi(ETAJ), centura(ETAJ + RANDURI * CARAMIDA.h)); }
  if (n > 6) { g.acoperis = acoperisul(); g.add(g.acoperis, burlane()); }
  if (n > 7) {
    g.sticla = S.sticla.clone();
    const [a, b] = [[ZIDURI, CASA.podea], [ZIDURI_ETAJ, ETAJ]].map(([lista, y]) => lista.map((z) => alZidului(z, y, g.sticla)));
    pune(jos, ...a.slice(1).flat()); pune(sus, ...b.slice(1).flat());
    g.usa = a[0].find((o) => o.fel === 'usa');
    if (n > 11) { g.mobila = mobilata(); const c = curteaCasei(n); g.butoi = c.butoi; g.plante = c.plante; g.add(g.mobila, c); if (n > 12) g.add(g.energie = energia()); if (n > 14) g.add(...(g.calorifere = caloriferele())); }
    casaIntreaga(g, n, { jos, sus, geamuriSus: b[0], fata: [g.ziduri[0], g.etaj[0], ...a[0], ...b[0]] });
  }
  return g;
}
