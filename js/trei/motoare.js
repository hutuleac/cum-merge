// Trei motoare adevărate, văzute din afară: șase cilindri culcați, șase în linie și unul electric.
import { M, cutie, rotunjit, cilindru, inel, bila, teava, strunjit, surub, grup, corp, profil, sir, deJur, suprafata, plasa, topeste } from './unelte.js';
import * as T from '../../lib/three.min.js';

export const seInvarte = (g, viteza, axa = 'z') => { g.userData.invarte = { viteza, axa }; return g; };
const la = (g, ...loc) => { g.position.set(...loc); return g; };
const spreAfara = (g) => { g.scale.z = -1; return g; };
const tabla = Object.assign(M.aluminiu.clone(), { side: 2 });

// Furtun sau țeavă cu coliere la capete.
export const colier = (r, loc, axa = 'x') => [cilindru(r * 1.1, 0.045, M.prelucrat, loc, axa, r * 1.1, 28), rotunjit(0.05, 0.05, 0.05, 0.012, M.prelucrat, [loc[0], loc[1] + (axa === 'y' ? 0 : r * 1.15), loc[2] + (axa === 'y' ? r * 1.15 : 0)])];
// Țeavă scurtă, goală pe dinăuntru.
const gura = (r, h, m, loc, axa) => [strunjit([[r, 0], [r, h], [r * 0.86, h], [r * 0.86, h * 0.15], [0, h * 0.15]], m, loc, axa), cilindru(r * 0.84, 0.01, M.lucios, [0, 1, 2].map((k) => loc[k] + ('xyz'[k] === axa ? h * 0.3 : 0)), axa)];

// Cureaua lată care înconjoară fuliile [a, b, rază], într-un plan; `lat` = lățimea ei.
export function curea(fulii, lat, gros = 0.022) {
  const contur = (plus) => {
    const p = fulii.flatMap(([a, b, r]) => deJur(48, r + plus, (x, y) => [a + x, b + y])).sort((q, w) => q[0] - w[0] || q[1] - w[1]);
    const jumatate = (l) => l.reduce((h, q) => { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (q[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (q[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(q); return h; }, []);
    return [...jumatate(p).slice(0, -1), ...jumatate([...p].reverse()).slice(0, -1)];
  };
  const trage = (s, p) => { s.moveTo(...p[0]); p.slice(1).forEach((q) => s.lineTo(...q)); s.closePath(); return s; };
  const s = trage(new T.Shape(), contur(gros));
  s.holes.push(trage(new T.Shape(), contur(0)));
  const g = new T.ExtrudeGeometry(s, { depth: lat, bevelEnabled: false });
  g.translate(0, 0, -lat / 2);
  return corp(g, M.cauciuc);
}
// Fulie cu șanțuri, găuri și șurub în mijloc.
export const fulie = (r, lat, axa, v, sant = 4) => {
  const p = [[0, -lat / 2], [r + 0.02, -lat / 2]];
  for (let i = 0; i <= sant; i++) { const y = -lat * 0.36 + (lat * 0.72 * i) / sant; p.push([r, y - lat * 0.03], [r - 0.014, y]); }
  p.push([r + 0.02, lat * 0.44], [r + 0.02, lat / 2], [r * 0.86, lat / 2], [r * 0.8, lat * 0.2], [r * 0.36, lat * 0.2], [r * 0.3, lat * 0.62], [0, lat * 0.62]);
  const pe = (a, b, h) => (axa === 'x' ? [h, a, b] : [a, b, h]);
  const g = grup(strunjit(p, M.otelInchis, [0, 0, 0], axa), strunjit([[0, lat * 0.6], [r * 0.22, lat * 0.6], [r * 0.22, lat * 0.85], [0, lat * 0.85]], M.prelucrat, [0, 0, 0], axa, 6),
    r > 0.12 ? deJur(5, r * 0.58, (a, b) => cilindru(r * 0.12, 0.01, M.lucios, pe(a, b, lat * 0.205), axa, r * 0.12, 18)) : []);
  return seInvarte(g, v, axa);
};

// Pistonul de rază r, cu segmenți și bolț, și biela de lungime l, în jos. `rupta`: doar ciotul de lângă bolț.
export const pistonul = (r, l, rupta) => [strunjit([[0, -0.1], [r * 0.8, -0.1], [r * 0.98, -0.12], [r * 0.98, 0.02], ...sir(3, (i) => [[r * 0.98, 0.03 + i * 0.035], [r * 0.9, 0.03 + i * 0.035], [r * 0.9, 0.045 + i * 0.035], [r * 0.98, 0.045 + i * 0.035]]).flat(), [r * 0.98, 0.14], [r * 0.9, 0.15], [0, 0.15]], M.prelucrat, [0, 0, 0], 'z', 40), rupta ? [] : biela(l)];
export const biela = (l) => [rotunjit(0.075, 0.05, l - 0.14, 0.02, M.cupru, [0, 0, -l / 2]), inel(0.07, 0.03, M.cupru, [0, 0, -l], [0, Math.PI / 2, 0])];
// O bobină de cupru înfășurată, lungă de l, de-a lungul lui y.
export const bobinaj = (l, m = M.cupru) => [rotunjit(0.13, l - 0.1, 0.14, 0.02, M.otelInchis), sir(11, (i) => rotunjit(0.25, 0.055, 0.2, 0.025, m, [0, (i - 5) * ((l - 0.14) / 11), 0]))];

// Piesele au spatele la z = 0 și ies spre +z, ca să se prindă toate la fel.
const FORME = {
  ventilator() {
    // Paletă răsucită: mai înclinată la butuc decât la vârf.
    const paleta = (rot) => {
      const puncte = [], nr = 9, nc = 7;
      for (let i = 0; i < nr; i++) for (let j = 0; j < nc; j++) {
        const r = 0.15 + (0.36 * i) / (nr - 1), c = (2 * j) / (nc - 1) - 1, w = 0.062 + 0.03 * (i / (nr - 1)), t = 1.02 - 0.5 * (i / (nr - 1)), x = c * w * Math.cos(t) + 0.02 * (1 - c * c), z = 0.1 - c * w * Math.sin(t);
        const a = rot + 0.12 * (i / (nr - 1));
        puncte.push([x * Math.cos(a) - r * Math.sin(a), x * Math.sin(a) + r * Math.cos(a), z]);
      }
      return suprafata({ puncte, fete: plasa(nr, nc, false) }, tabla);
    };
    const rotor = seInvarte(grup(sir(11, (i) => paleta((i * 2 * Math.PI) / 11)), strunjit([[0, 0], [0.165, 0], [0.17, 0.02], [0.17, 0.17], [0.15, 0.2], [0.09, 0.215], [0, 0.215]], M.aluminiu, [0, 0, 0], 'z'),
      strunjit([[0.1, 0.21], [0.1, 0.235], [0, 0.235]], M.prelucrat, [0, 0, 0], 'z'), strunjit([[0.06, 0.23], [0.06, 0.285], [0.05, 0.295], [0, 0.295]], M.otelInchis, [0, 0, 0], 'z', 6), deJur(5, 0.128, (x, y) => cilindru(0.014, 0.02, M.otelInchis, [x, y, 0.208], 'z', 0.014, 10))), 14);
    return grup(rotor, strunjit([[0.52, 0.02], [0.575, 0.02], [0.6, 0.05], [0.6, 0.16], [0.585, 0.185], [0.55, 0.19], [0.525, 0.17], [0.52, 0.02]], M.negru, [0, 0, 0], 'z', 72));
  },
  filtru() {
    // Filtru de ulei: garnitură, corp cu eticheta tipărită și cap cu striuri pentru cheie.
    return grup(strunjit([[0.13, 0], [0.2, 0], [0.2, 0.03], [0.13, 0.03]], M.cauciuc, [0, 0, 0], 'z', 48), strunjit([[0, 0.03], [0.235, 0.03], [0.25, 0.045], [0.25, 0.07], [0.235, 0.085], [0.24, 0.1], [0.24, 0.42], [0.22, 0.52], [0.19, 0.55], [0.1, 0.565], [0, 0.565]], M.galben, [0, 0, 0], 'z', 56),
      deJur(16, 0.226, (x, y, a) => rotunjit(0.03, 0.036, 0.13, 0.012, M.galben, [x, y, 0.465], [0, 0, a])),
      strunjit([[0.2415, 0.16], [0.2425, 0.16], [0.2425, 0.35], [0.2415, 0.35]], M.alb, [0, 0, 0], 'z', 56), sir(2, (i) => strunjit([[0.243, 0.175 + i * 0.13], [0.2438, 0.175 + i * 0.13], [0.2438, 0.205 + i * 0.13], [0.243, 0.205 + i * 0.13]], M.albastru, [0, 0, 0], 'z', 56)));
  },
  bujie() {
    const filet = sir(9, (i) => [[0.05, -0.02 + i * 0.016], [0.06, -0.012 + i * 0.016]]).flat();
    return grup(strunjit([[0, -0.03], [0.048, -0.03], ...filet, [0.05, 0.13], [0.1, 0.13], [0.1, 0.15]], M.prelucrat, [0, 0, 0], 'z'), teava([[0.045, 0, -0.03], [0.045, 0, -0.075], [0.03, 0, -0.095], [-0.015, 0, -0.095]], 0.013, M.prelucrat), cilindru(0.016, 0.06, M.portelan, [0, 0, -0.045], 'z'),
      cilindru(0.115, 0.025, M.prelucrat, [0, 0, 0.16], 'z'), cilindru(0.13, 0.12, M.crom, [0, 0, 0.23], 'z', 0.13, 6), strunjit([[0.1, 0.29], [0.1, 0.32], [0.08, 0.335]], M.crom, [0, 0, 0], 'z'),
      strunjit([[0.08, 0.33], [0.078, 0.42], ...sir(4, (i) => [[0.068, 0.43 + i * 0.035], [0.078, 0.445 + i * 0.035], [0.068, 0.46 + i * 0.035]]).flat(), [0.06, 0.6], [0.045, 0.62], [0, 0.62]], M.portelan, [0, 0, 0], 'z'),
      strunjit([[0.03, 0.61], [0.045, 0.63], [0.045, 0.66], [0.032, 0.68], [0.045, 0.7], [0.045, 0.72], [0.03, 0.735], [0, 0.735]], M.crom, [0, 0, 0], 'z'));
  },
  cablu() {
    const fir = [[[-0.1, 0, 0.24], [-0.12, -0.02, 0.4], [-0.3, -0.25, 0.5], [-0.62, -0.42, 0.42]], [[0.1, 0, 0.24], [0.08, -0.02, 0.45], [-0.15, -0.36, 0.55], [-0.6, -0.58, 0.42]]];
    return grup(rotunjit(0.44, 0.27, 0.17, 0.045, M.portocaliu, [0, 0, 0.12]), rotunjit(0.33, 0.17, 0.1, 0.03, M.negru, [0, 0, 0]), rotunjit(0.36, 0.2, 0.02, 0.01, M.cauciuc, [0, 0, 0.03]), sir(2, (i) => cilindru(0.035, 0.03, M.auriu, [i ? 0.09 : -0.09, 0, -0.045], 'z')),
      sir(5, (i) => rotunjit(0.012, 0.285, 0.12, 0.005, M.portocaliu, [-0.16 + i * 0.08, 0, 0.12])), rotunjit(0.14, 0.05, 0.2, 0.015, M.negru, [0, 0.155, 0.1]), rotunjit(0.1, 0.03, 0.04, 0.01, M.alb, [0, 0.185, 0.17]),
      fir.map((p, i) => [teava(p, 0.055, M.portocaliu, 40, 16), strunjit([[0.085, 0.19], [0.085, 0.24], [0.066, 0.27], [0.066, 0.3], [0.056, 0.31]], M.negru, [i ? 0.1 : -0.1, 0, 0], 'z', 20)]));
  },
  buson() {
    // Bușonul de ulei: capac cu striuri și mâner de răsucit.
    return grup(strunjit([[0.13, 0], [0.2, 0], [0.205, 0.02], [0.205, 0.09], [0.18, 0.12], [0, 0.125]], M.rosu, [0, 0, 0], 'z', 48), deJur(18, 0.205, (x, y, a) => rotunjit(0.022, 0.026, 0.08, 0.008, M.rosu, [x, y, 0.055], [0, 0, a])), rotunjit(0.32, 0.075, 0.12, 0.03, M.rosu, [0, 0, 0.165]), cilindru(0.115, 0.08, M.negru, [0, 0, -0.03], 'z'));
  },
  siguranta() {
    // Siguranța mare: corp albastru, două lamele aurii în spate.
    return grup(rotunjit(0.36, 0.24, 0.16, 0.035, M.albastru, [0, 0, 0.1]), rotunjit(0.42, 0.3, 0.05, 0.02, M.albastru, [0, 0, 0.18]), rotunjit(0.2, 0.12, 0.012, 0.005, M.alb, [0, 0, 0.207]), [-1, 1].map((k) => rotunjit(0.075, 0.03, 0.16, 0.01, M.auriu, [k * 0.1, 0, -0.04])));
  },
  // Pistonul cu biela lui, cu capul spre +z; bolțul e la z = 0. Se rupe biela, deci se schimbă împreună.
  piston: () => grup(pistonul(0.235, 0.76)),
  bobina: () => grup(bobinaj(0.95), [-1, 1].map((k) => cilindru(0.022, 0.12, M.auriu, [k * 0.07, 0.5, 0.02], 'y'))),
  // Fulia mică de pe butucul ventilatorului și cureaua care o leagă de arbore.
  fulie: () => grup(fulie(0.15, 0.09, 'z', 3)),
  curea: () => grup(curea([[0, 0, 0.14], [0, -0.86, 0.245]], 0.07, 0.03)),
  // Filtrul cu cartuș: hârtia pliată, inelul de cauciuc și capacul filetat, cu cap pentru cheie.
  cartus: () => grup(strunjit([[0.06, 0], [0.19, 0], [0.19, 0.04], [0.15, 0.05], [0.15, 0.37], [0.19, 0.38], [0.19, 0.42], [0.06, 0.42]], M.alb, [0, 0, 0], 'z', 40),
    deJur(24, 0.16, (x, y, a) => rotunjit(0.05, 0.018, 0.32, 0.008, M.galben, [x, y, 0.21], [0, 0, a]))),
  inel: () => grup(inel(0.235, 0.03, M.portocaliu, [0, 0, 0])),
  'capac-filtru': () => grup(strunjit([[0.22, 0], [0.285, 0], [0.285, 0.09], [0.25, 0.13], [0.12, 0.14], [0, 0.14]], M.negru, [0, 0, 0], 'z', 48),
    deJur(20, 0.28, (x, y, a) => rotunjit(0.022, 0.03, 0.08, 0.008, M.negru, [x, y, 0.045], [0, 0, a])), cilindru(0.11, 0.1, M.negru, [0, 0, 0.18], 'z', 0.11, 6)),
  piulita: () => grup(strunjit([[0.085, 0], [0.2, 0], [0.21, 0.02], [0.21, 0.1], [0.2, 0.12], [0.085, 0.12], [0.085, 0]], M.cupru, [0, 0, 0], 'z', 6)),
};
export const PIESE = Object.fromEntries(Object.entries(FORME).map(([fel, f]) => [fel, () => [topeste(grup(f()))]]));

// Ce se vede la locul gol, după piesa care lipsește.
const MUFE = {
  ventilator: () => grup(inel(0.6, 0.03, M.otelInchis, [0, 0, -0.02]), cilindru(0.6, 0.02, M.negru, [0, 0, -0.03], 'z', 0.6, 56), deJur(6, 0.4, (x, y) => surub(0.022, M.prelucrat, [x, y, -0.02], [0, 0, 1])), strunjit([[0.15, -0.02], [0.15, 0.01], [0.06, 0.02], [0.05, 0.03], [0.05, 0.12], [0, 0.12]], M.prelucrat, [0, 0, 0], 'z')),
  filtru: () => grup(strunjit([[0.29, -0.08], [0.27, -0.01], [0.26, 0], [0.21, 0], [0.2, -0.02], [0.09, -0.02]], M.prelucrat, [0, 0, 0], 'z', 48), cilindru(0.2, 0.01, M.lucios, [0, 0, -0.022], 'z'), deJur(6, 0.145, (x, y) => cilindru(0.025, 0.012, M.burta, [x, y, -0.014], 'z')), strunjit([[0.07, -0.02], ...sir(8, (i) => [[0.062, -0.01 + i * 0.015], [0.07, -0.003 + i * 0.015]]).flat(), [0.06, 0.115], [0.04, 0.115], [0.04, 0]], M.prelucrat, [0, 0, 0], 'z')),
  // Carcasa filtrului cu cartuș: o cană în care intră cartușul, cu filet la gură.
  carcasa: () => grup(strunjit([[0.06, -0.08], [0.27, -0.08], [0.27, 0.06], [0.245, 0.07], [0.205, 0.07], [0.205, -0.02], [0.06, -0.02]], M.aluminiu, [0, 0, 0], 'z', 48),
    cilindru(0.2, 0.01, M.lucios, [0, 0, -0.015], 'z'), cilindru(0.045, 0.12, M.prelucrat, [0, 0, 0.03], 'z')),
  bujie: () => grup(strunjit([[0.24, -0.1], [0.24, 0], [0.13, 0.01], [0.13, -0.03], [0.062, -0.03]], M.prelucrat, [0, 0, 0], 'z', 48), cilindru(0.062, 0.01, M.lucios, [0, 0, -0.028], 'z')),
  buson: () => grup(strunjit([[0.19, -0.1], [0.19, -0.03], [0.14, -0.02], ...sir(4, (i) => [[0.13, -0.01 + i * 0.02], [0.145, i * 0.02]]).flat(), [0.12, 0.075], [0.115, 0.075], [0.115, -0.05]], M.prelucrat, [0, 0, 0], 'z', 40), cilindru(0.115, 0.01, M.lucios, [0, 0, -0.03], 'z')),
  siguranta: () => grup(rotunjit(0.5, 0.38, 0.08, 0.03, M.negru, [0, 0, -0.03]), rotunjit(0.4, 0.28, 0.012, 0.005, M.otelInchis, [0, 0, 0.012]), [-1, 1].map((k) => rotunjit(0.1, 0.055, 0.012, 0.005, M.lucios, [k * 0.1, 0, 0.018]))),
  // Capătul arborelui, unde se prinde volanta, și capătul gol al motorului electric, unde intră statorul.
  arbore: () => grup(strunjit([[0.62, -0.03], [0.62, 0], [0.5, 0], [0.5, -0.01], [0.24, -0.01], [0.22, 0.02], [0.16, 0.02], [0.16, 0.05], [0.07, 0.05], [0.07, 0], [0, 0]], M.aluminiu, [0, 0, 0], 'z', 56), strunjit([[0.17, 0.02], [0.17, 0.058], [0.075, 0.058], [0.075, 0.01], [0, 0.01]], M.prelucrat, [0, 0, 0], 'z'), deJur(6, 0.122, (x, y) => cilindru(0.018, 0.01, M.lucios, [x, y, 0.058], 'z', 0.018, 12)), deJur(8, 0.56, (x, y) => cilindru(0.022, 0.01, M.lucios, [x, y, 0.001], 'z', 0.022, 12))),
  'carcasa-motor': () => grup(cilindru(0.1, 0.03, M.prelucrat, [0, 0, -0.71], 'z'), cilindru(0.085, 0.01, M.lucios, [0, 0, -0.694], 'z'), deJur(12, 0.62, (x, y) => cilindru(0.02, 0.01, M.lucios, [x, y, 0.017], 'z', 0.02, 12))),
  cablu: () => grup(rotunjit(0.5, 0.34, 0.05, 0.02, M.prelucrat, [0, 0, -0.02]), rotunjit(0.38, 0.22, 0.04, 0.02, M.portocaliu, [0, 0, 0.005]), rotunjit(0.34, 0.18, 0.02, 0.01, M.lucios, [0, 0, 0.02]), [-1, 1].flatMap((a) => [cilindru(0.045, 0.05, M.auriu, [a * 0.09, 0, 0.03], 'z'), ...[-1, 1].map((b) => surub(0.017, M.otelInchis, [a * 0.22, b * 0.14, 0], [0, 0, 1]))])),
};

// Sub capac, în coordonatele lui (x = în lung, y = în lat, z = în afară): locul garniturii și ce e dedesubt.
const rama = (l, h, gros, m, z, rupta) => {
  const x = l / 2 - 0.11, y = h / 2 - 0.09;
  const laturi = [[0, y, 2 * x, gros], [-x, 0, gros, 2 * y], [x, 0, gros, 2 * y]];
  // garnitura veche e ruptă jos: două capete strâmbe și o bucată lipsă
  return [laturi.map(([a, b, w, q]) => rotunjit(w, q, gros, gros * 0.4, m, [a, b, z])), rupta
    ? [-1, 1].map((k) => rotunjit(x * 0.8, gros, gros, gros * 0.4, m, [k * x * 0.6, -y - 0.03, z + 0.02], [0, 0, k * 0.14]))
    : rotunjit(2 * x, gros, gros, gros * 0.4, m, [0, -y, z])];
};
export const DESCOPERIT = {
  // culbutorii și arcurile de supapă
  sport: ({ lat, inalt }) => grup(rotunjit(lat - 0.16, inalt - 0.14, 0.06, 0.02, M.otelInchis, [0, 0, -0.09]),
    sir(6, (i) => { const x = -0.8 + i * 0.32; return [-1, 1].map((k) => [strunjit([[0.045, 0], [0.06, 0.01], [0.045, 0.025], [0.06, 0.04], [0.045, 0.055], [0.06, 0.07], [0.045, 0.085]], M.prelucrat, [x, k * 0.13, -0.06], 'z', 16), rotunjit(0.06, 0.15, 0.04, 0.015, M.aluminiu, [x, k * 0.07, 0.04])]); }),
    cilindru(0.035, lat - 0.3, M.prelucrat, [0, 0, 0.05], 'x')),
  // cele două axe cu came
  berlina: ({ lat }) => grup([-1, 1].map((k) => [cilindru(0.055, lat - 0.2, M.prelucrat, [0, k * 0.17, -0.02], 'x'), sir(12, (i) => rotunjit(0.07, 0.15, 0.1, 0.045, M.otelInchis, [-1.15 + i * 0.21, k * 0.17, -0.02], [i * 0.9, 0, 0]))]),
    sir(7, (i) => rotunjit(0.08, 0.6, 0.05, 0.015, M.aluminiu, [-1.26 + i * 0.42, 0, -0.08]))),
  // placa electronică și locul siguranței
  otel: ({ lat, inalt }) => grup(rotunjit(lat - 0.2, inalt - 0.2, 0.03, 0.01, M.otelInchis, [0, 0, -0.09]), rotunjit(0.5, 0.38, 0.05, 0.02, M.negru, [0, 0, -0.06]),
    [-1, 1].map((k) => [rotunjit(0.1, 0.055, 0.012, 0.005, M.lucios, [k * 0.1, 0, -0.03]), sir(3, (i) => cilindru(0.07, 0.11, M.albastru, [k * 0.52, -0.24 + i * 0.24, -0.03], 'z'))])),
};

// Piesele late cât capacul: garnitura nouă sau ruptă, siguranța arsă.
export function pentruCapac(fel, c, veche) {
  const parti = fel === 'garnitura' ? rama(c.lat, c.inalt, 0.075, veche ? M.cauciuc : M.portocaliu, 0.02, veche)
    : [FORME.siguranta(), veche ? [rotunjit(0.26, 0.17, 0.02, 0.008, M.negru, [0, 0, 0.215]), rotunjit(0.02, 0.2, 0.022, 0.006, M.lucios, [0, 0, 0.216], [0, 0, 0.7])] : []];
  return Object.assign(topeste(grup(parti)), { fel, veche, z: 0.02, mare: fel === 'garnitura' ? c.lat / 2 : 0.24 });
}

// Doi cilindri față în față, de trei ori, răciți cu aer: motorul lat și jos al mașinii sport.
// `fara`: ce nu e lipit de motor în runda asta, fiindcă se scoate cu mâna.
function boxer(fara) {
  const Z = [-0.75, 0, 0.75];
  const parti = [rotunjit(1.02, 0.86, 2.4, 0.12, M.aluminiu), rotunjit(0.05, 0.95, 2.44, 0.02, M.aluminiu), sir(7, (i) => rotunjit(1.06, 0.8, 0.05, 0.02, M.aluminiu, [0, 0, -1.08 + i * 0.36])),
    rotunjit(0.8, 0.12, 2.1, 0.04, M.aluminiu, [0, -0.47, 0]), sir(9, (i) => rotunjit(0.02, 0.09, 2, 0.008, M.aluminiu, [-0.34 + i * 0.085, -0.56, 0])), sir(8, (i) => surub(0.026, M.prelucrat, [0.05, i % 2 ? 0.38 : -0.38, -1 + i * 0.28], [1, 0, 0])),
    // Volanta cu dinți și ambreiajul.
    strunjit([[0.2, 1.18], [0.5, 1.2], [0.54, 1.24], [0.54, 1.3], [0.47, 1.32], [0.47, 1.36], [0.44, 1.38], [0.2, 1.44], [0.16, 1.42], [0, 1.42]], M.prelucrat, [0, 0, 0], 'z', 64), deJur(56, 0.545, (x, y, a) => cutie(0.03, 0.028, 0.06, M.otelInchis, [x, y, 1.27], [0, 0, a])),
    deJur(9, 0.38, (x, y) => surub(0.026, M.otelInchis, [x, y, 1.395], [0, 0, 1])), deJur(18, 0.24, (x, y, a) => rotunjit(0.15, 0.024, 0.02, 0.006, M.otelInchis, [x, y, 1.425], [0, 0, a]))];
  const aripioare = (a, b, n, r0, r1) => { const p = [[r0, a]], pas = (b - a) / n; for (let i = 0; i < n; i++) p.push([r0, a + i * pas], [r1, a + i * pas + pas * 0.12], [r1, a + i * pas + pas * 0.42], [r0, a + i * pas + pas * 0.54]); p.push([r0, b]); return p; };
  for (const s of [-1, 1]) {
    const spre = [s, 0, 0];
    for (const z of Z) {
      const cil = strunjit(aripioare(0.5, 1.14, 14, 0.25, 0.345), M.aluminiu, [0, 0, z], 'x', 44);
      if (s < 0) cil.rotation.z = Math.PI / 2;
      parti.push(cil, rotunjit(0.22, 0.62, 0.62, 0.05, M.aluminiu, [s * 1.26, 0, z]), sir(7, (i) => rotunjit(0.2, 0.02, 0.69, 0.008, M.aluminiu, [s * 1.25, -0.24 + i * 0.08, z])),
        // Galeria de admisie: flanșă, furtun cu coliere, injector.
        rotunjit(0.24, 0.035, 0.24, 0.012, M.prelucrat, [s * 1.2, 0.35, z]), [-1, 1].map((k) => surub(0.02, M.otelInchis, [s * 1.2, 0.365, z + k * 0.095])),
        teava([[s * 1.2, 0.35, z], [s * 1.17, 0.6, z], [s * 0.95, 0.86, z * 0.95], [s * 0.6, 0.99, z * 0.86], [s * 0.2, 1.0, z * 0.8]], 0.085, M.aluminiu, 40, 20), teava([[s * 1.185, 0.52, z], [s * 1.15, 0.65, z], [s * 1.07, 0.755, z * 0.98]], 0.096, M.cauciuc, 14, 20),
        teava([[s * 1.187, 0.5, z], [s * 1.183, 0.535, z]], 0.104, M.prelucrat, 3, 24), teava([[s * 1.085, 0.74, z * 0.98], [s * 1.055, 0.77, z * 0.98]], 0.104, M.prelucrat, 3, 24),
        strunjit([[0, 0], [0.035, 0], [0.035, 0.1], [0.026, 0.11], [0.026, 0.17], [0, 0.17]], M.negru, [s * 1.3, 0.38, z + 0.12]), 
        // Bujia cu capacul și fișa ei roșie, până la delcou.
        strunjit([[0, 0], [0.05, 0], [0.05, 0.03], [0.038, 0.05], [0.038, 0.16], [0.02, 0.18]], M.cauciuc, [s * 1.34, 0.3, z - 0.16]), teava([[s * 1.34, 0.46, z - 0.16], [s * 1.3, 0.64, z - 0.16], [s * 0.85, 0.68, z * 0.7 + 0.05], [s * 0.4, 0.66, 0.6 + z * 0.25], [0.3 + s * 0.07, 0.86, 1.02 + z * 0.07], [0.3 + s * 0.06, 0.8, 1.02 + z * 0.07]], 0.02, M.rosu, 48, 8),
        // Evacuarea: flanșă, țeavă îmbătrânită de căldură, schimbătorul de căldură.
        rotunjit(0.2, 0.03, 0.22, 0.01, M.otelInchis, [s * 1.24, -0.33, z]), teava([[s * 1.24, -0.32, z], [s * 1.22, -0.52, z], [s * 1.08, -0.66, z - 0.08], [s * 0.86, -0.68, z - 0.22]], 0.07, M.rugina, 24, 18));
    }
    if (!(fara.has('capac') && s < 0)) parti.push(rotunjit(0.17, 0.48, 2.22, 0.06, M.negru, [s * 1.46, 0, 0]), sir(13, (i) => rotunjit(0.03, 0.34, 0.028, 0.012, M.negru, [s * 1.55, 0, -0.96 + i * 0.16])), sir(8, (i) => surub(0.026, M.prelucrat, [s * 1.4, i % 2 ? 0.262 : -0.262, -0.99 + Math.floor(i / 2) * 0.66], spre)));
    parti.push(rotunjit(0.05, 0.56, 2.28, 0.015, M.prelucrat, [s * 1.38, 0, 0]),
      // Tabla roșie care duce aerul peste cilindri.
      profil((q) => { q.moveTo(s * 0.26, 0.55); q.quadraticCurveTo(s * 0.85, 0.56, s * 1.13, 0.4); q.lineTo(s * 1.13, 0.37); q.quadraticCurveTo(s * 0.85, 0.52, s * 0.26, 0.51); q.closePath(); }, 2.2, M.rosu, 0.006, 1), sir(4, (i) => surub(0.018, M.prelucrat, [s * 0.4, 0.55, -0.95 + i * 0.63])),
      rotunjit(0.34, 0.26, 1.7, 0.1, M.fier, [s * 0.84, -0.7, -0.1]), sir(4, (i) => rotunjit(0.36, 0.28, 0.035, 0.1, M.otelInchis, [s * 0.84, -0.7, -0.75 + i * 0.44])), teava([[s * 0.84, -0.7, -0.95], [s * 0.82, -0.72, -1.15], [s * 0.7, -0.74, -1.38], [s * 0.6, -0.74, -1.5]], 0.075, M.rugina, 20, 18));
  }
  parti.push(
    // Colectorul de aer și clapeta.
    rotunjit(0.44, 0.27, 1.62, 0.11, M.aluminiu, [0, 1.0, 0.1]), sir(5, (i) => rotunjit(0.46, 0.285, 0.03, 0.11, M.aluminiu, [0, 1.0, -0.5 + i * 0.3])), strunjit([[0.14, 0], [0.14, 0.05], [0.12, 0.06], [0.12, 0.15], [0.15, 0.16], [0.15, 0.2]], M.prelucrat, [0, 1.0, 0.88], 'z'), strunjit(aripioare(1.08, 1.36, 6, 0.135, 0.16), M.cauciuc, [0, 1.0, 0], 'z'), cilindru(0.13, 0.02, M.lucios, [0, 1, 1.355], 'z'),
    // Benzina: câte o rampă pe fiecare parte, legată de injectoare, și conducta dintre ele.
    [-1, 1].map((s) => [teava([[s * 1.41, 0.56, 0.95], [s * 1.41, 0.56, -0.9]], 0.026, M.prelucrat, 4, 12), Z.map((z) => teava([[s * 1.3, 0.54, z + 0.12], [s * 1.35, 0.565, z + 0.12], [s * 1.41, 0.56, z + 0.12]], 0.018, M.prelucrat, 8, 8))]), teava([[-1.41, 0.56, -0.88], [-1.36, 0.58, -0.96], [-1.1, 0.59, -0.97], [1.1, 0.59, -0.97], [1.36, 0.58, -0.96], [1.41, 0.56, -0.88]], 0.02, M.cupru, 50, 10),
    // Delcoul cu șase fișe.
    strunjit([[0.06, 0], [0.09, 0.02], [0.09, 0.14]], M.aluminiu, [0.3, 0.45, 1.02]), strunjit([[0.115, 0.13], [0.115, 0.2], [0.095, 0.26], [0, 0.27]], M.portocaliu, [0.3, 0.45, 1.02]), deJur(6, 0.07, (x, z) => cilindru(0.022, 0.09, M.negru, [0.3 + x, 0.74, 1.02 + z])),
    // Carcasa ventilatorului.
    strunjit([[0.6, -1.41], [0.66, -1.435], [0.695, -1.425], [0.7, -1.39], [0.66, -1.35], [0.655, -1.14], [0.6, -1.06], [0.4, -1.0], [0, -1.0]], M.rosu, [0, 0.72, 0], 'z', 72), rotunjit(0.16, 0.09, 0.2, 0.03, M.rosu, [0, 1.37, -1.25]), inel(0.665, 0.014, M.prelucrat, [0, 0.72, -1.17]), surub(0.03, M.prelucrat, [0.1, 1.37, -1.17], [1, 0, 0]),
    // Toba de eșapament, cu chingi și două guri.
    strunjit([[0, -0.98], [0.12, -0.97], [0.21, -0.93], [0.245, -0.86], [0.245, 0.86], [0.21, 0.93], [0.12, 0.97], [0, 0.98]], M.prelucrat, [0, -0.72, -1.52], 'x', 48), sir(2, (i) => [cilindru(0.254, 0.06, M.otelInchis, [i ? 0.42 : -0.42, -0.72, -1.52], 'x', 0.254, 48), inel(0.246, 0.008, M.rugina, [i ? 0.86 : -0.86, -0.72, -1.52], [0, Math.PI / 2, 0])]),
    sir(2, (i) => { const g = grup(gura(0.09, 0.3, M.crom, [0, 0, 0], 'z')); g.rotation.x = Math.PI; return la(g, i ? 0.7 : -0.7, -0.8, -1.66); }),
    // Cureaua ventilatorului e piesă în runda în care o desfaci; atunci fulia de jos iese în dreptul ei.
    fara.has('curea') ? [la(spreAfara(fulie(0.24, 0.1, 'z', 9)), 0, -0.14, -1.72), cilindru(0.07, 0.34, M.prelucrat, [0, -0.14, -1.55], 'z')]
      : [la(spreAfara(fulie(0.24, 0.1, 'z', 9)), 0, -0.14, -1.42), la(curea([[0, 0.86, 0.13], [0, 0, 0.245]], 0.07), 0, -0.14, -1.445)],
  );
  return parti;
}

// Șase cilindri unul după altul: motorul lung al berlinei.
function inLinie(fara) {
  const deschis = fara.has('capac');
  const x = sir(6, (i) => -1.12 + i * 0.44), P = Math.PI / 2;
  const peX = (o) => { o.rotation.y = -P; return o; }; // siluetă desenată în (z, y), trasă de-a lungul motorului
  const parti = [rotunjit(2.72, 0.8, 0.7, 0.05, M.aluminiu, [0, -0.1, 0]), rotunjit(2.76, 0.03, 0.8, 0.008, M.otelInchis, [0, 0.31, 0]), rotunjit(2.72, 0.27, 0.76, 0.04, M.aluminiu, [0, 0.46, 0]),
    sir(7, (i) => [-1, 1].map((s) => rotunjit(0.05, 0.72, 0.07, 0.02, M.aluminiu, [-1.33 + i * 0.443, -0.1, s * 0.35]))), sir(6, (i) => [rotunjit(0.38, 0.04, 0.03, 0.012, M.aluminiu, [x[i], 0.12, 0.35]), cilindru(0.085, 0.03, M.prelucrat, [x[i], -0.12, 0.355], 'z'), inel(0.09, 0.012, M.aluminiu, [x[i], -0.12, 0.36])]),
    sir(3, (i) => rotunjit(0.4, 0.035, 0.03, 0.012, M.aluminiu, [-1.1 + i * 0.44, -0.12, -0.35])),
    // Capacul de supape, cu două cocoașe peste axele cu came, bobinele și firele lor. Scos, se văd axele.
    ...(deschis ? [rotunjit(2.7, 0.035, 0.76, 0.012, M.otelInchis, [0, 0.605, 0])] : [
    peX(profil((s) => { s.moveTo(-0.33, 0.62); s.lineTo(-0.33, 0.7); s.quadraticCurveTo(-0.3, 0.815, -0.19, 0.82); s.quadraticCurveTo(-0.11, 0.82, -0.09, 0.755); s.lineTo(0.09, 0.755); s.quadraticCurveTo(0.11, 0.82, 0.19, 0.82); s.quadraticCurveTo(0.3, 0.815, 0.33, 0.7); s.lineTo(0.33, 0.62); s.closePath(); }, 2.6, M.negru, 0.03)),
    rotunjit(2.7, 0.035, 0.76, 0.012, M.negru, [0, 0.605, 0]), sir(7, (i) => [-1, 1].map((s) => [surub(0.022, M.prelucrat, [-1.26 + i * 0.42, 0.62, s * 0.358]), rotunjit(0.03, 0.13, 0.05, 0.012, M.negru, [-1.26 + i * 0.42 + 0.06, 0.69, s * 0.345])])),
    x.map((q) => [rotunjit(0.17, 0.09, 0.15, 0.025, M.lucios, [q, 0.83, 0]), rotunjit(0.09, 0.05, 0.1, 0.015, M.negru, [q, 0.875, 0.03]), rotunjit(0.08, 0.06, 0.08, 0.015, M.alb, [q, 0.84, 0.1]), surub(0.018, M.prelucrat, [q + 0.065, 0.873, -0.04]), teava([[q, 0.85, 0.13], [q + 0.02, 0.88, 0.2], [q + 0.06, 0.87, 0.25]], 0.014, M.negru, 10, 8)]), teava([[-1.2, 0.86, 0.26], [-0.4, 0.875, 0.26], [0.5, 0.865, 0.26], [1.25, 0.86, 0.25], [1.36, 0.7, 0.3], [1.33, 0.44, 0.38]], 0.028, M.negru, 40, 12), rotunjit(0.1, 0.12, 0.08, 0.02, M.negru, [1.33, 0.4, 0.39]), sir(6, (i) => cilindru(0.033, 0.03, M.albastru, [-0.95 + i * 0.4, 0.868, 0.26], 'x'))]),
    // Joja.
    teava([[1.24, -0.4, 0.42], [1.26, 0.2, 0.46], [1.27, 0.68, 0.48]], 0.014, M.prelucrat, 20, 8), inel(0.04, 0.012, M.galben, [1.27, 0.73, 0.48]),
    // Admisia: șase țevi dintr-un colector cu nervuri; clapeta în față.
    x.map((q) => [rotunjit(0.25, 0.21, 0.03, 0.012, M.negru, [q, 0.46, 0.395]), surub(0.018, M.prelucrat, [q - 0.095, 0.53, 0.41], [0, 0, 1]), surub(0.018, M.prelucrat, [q + 0.095, 0.39, 0.41], [0, 0, 1]), teava([[q, 0.46, 0.38], [q, 0.58, 0.62], [q, 0.5, 0.86], [q, 0.2, 0.96]], 0.092, M.negru, 26, 20), strunjit([[0, 0], [0.03, 0], [0.03, 0.09], [0.022, 0.1], [0.022, 0.16], [0, 0.16]], M.galben, [q + 0.13, 0.56, 0.42]), cilindru(0.03, 0.03, M.lucios, [q + 0.13, 0.71, 0.42])]), teava([[-1.1, 0.745, 0.42], [1.35, 0.745, 0.42]], 0.028, M.prelucrat, 4, 14),
    strunjit([[0, -1.36], [0.14, -1.35], [0.19, -1.29], ...sir(12, (i) => [[0.19, -1.24 + i * 0.216], [0.2, -1.23 + i * 0.216], [0.2, -1.2 + i * 0.216], [0.19, -1.19 + i * 0.216]]).flat(), [0.19, 1.3], [0.14, 1.36], [0, 1.37]], M.negru, [0, 0.06, 0.95], 'x', 44), strunjit([[0.13, -1.62], [0.15, -1.61], [0.15, -1.58], [0.125, -1.57], [0.125, -1.4], [0.16, -1.39], [0.16, -1.34]], M.prelucrat, [0, 0.06, 0.95], 'x'), cilindru(0.125, 0.015, M.auriu, [-1.58, 0.06, 0.95], 'x'), rotunjit(0.1, 0.12, 0.1, 0.02, M.negru, [-1.48, 0.23, 0.95]),
    // Evacuarea: flanșe, țevi colorate de căldură și turbina.
    x.map((q) => [rotunjit(0.27, 0.2, 0.035, 0.015, M.otelInchis, [q, 0.45, -0.395]), [-1, 1].map((k) => surub(0.02, M.auriu, [q + k * 0.1, 0.45 + k * 0.05, -0.412], [0, 0, -1])), teava([[q, 0.45, -0.38], [q - 0.02, 0.46, -0.56], [q * 0.85 - 0.12, 0.34, -0.66], [q * 0.8 - 0.2, 0.22, -0.66]], 0.068, M.rugina, 26, 18)]), strunjit([[0, -1.18], [0.07, -1.17], [0.1, -1.1], [0.1, 0.66], [0.07, 0.72], [0, 0.73]], M.rugina, [0, 0.2, -0.66], 'x'), sir(5, (i) => inel(0.1, 0.012, M.rugina, [-0.95 + i * 0.36, 0.2, -0.66], [0, P, 0]))];
  // Turbina: melcul cald, melcul rece și ieșirea.
  const melc = (m, x0, r) => [sir(20, (i) => { const a = (i * 2 * Math.PI) / 20, g = 0.05 + 0.055 * (i / 20); return bila(g * 1.1, m, [x0, -0.1 + (r + g * 0.2) * Math.cos(a), -0.8 + (r + g * 0.2) * Math.sin(a)], [0.95, 1, 1]); }), cilindru(r, 0.13, m, [x0, -0.1, -0.8], 'x', r, 40)];
  parti.push(melc(M.rugina, -0.5, 0.15), melc(M.aluminiu, -0.86, 0.16), cilindru(0.1, 0.26, M.otelInchis, [-0.68, -0.1, -0.8], 'x'), deJur(8, 0.13, (a, b) => surub(0.014, M.prelucrat, [-0.78, -0.1 + a, -0.8 + b], [1, 0, 0])), strunjit([[0.13, -1.12], [0.14, -1.1], [0.12, -1.04], [0.11, -0.92]], M.aluminiu, [0, -0.1, -0.8], 'x'), strunjit([[0, -1.02], [0.025, -1.02], [0.05, -0.97], [0.1, -0.95]], M.prelucrat, [0, -0.1, -0.8], 'x'), cilindru(0.115, 0.01, M.lucios, [-0.96, -0.1, -0.8], 'x'),
    teava([[-0.45, 0.2, -0.68], [-0.45, 0.08, -0.78], [-0.48, 0, -0.8]], 0.09, M.rugina), teava([[-0.42, -0.1, -0.8], [-0.24, -0.14, -0.78], [-0.14, -0.4, -0.7], [-0.12, -0.86, -0.6]], 0.1, M.rugina, 30, 20), cilindru(0.15, 0.03, M.otelInchis, [-0.12, -0.86, -0.6]),
    // Baia de ulei, cu nervuri, șuruburi și dop.
    rotunjit(2.68, 0.04, 0.72, 0.015, M.otelInchis, [0, -0.515, 0]), sir(8, (i) => [-1, 1].map((s) => surub(0.02, M.prelucrat, [-1.24 + i * 0.354, -0.535, s * 0.335], [0, -1, 0]))), rotunjit(2.4, 0.3, 0.58, 0.09, M.otelInchis, [0.05, -0.67, 0]), sir(8, (i) => rotunjit(0.03, 0.26, 0.61, 0.012, M.otelInchis, [-0.95 + i * 0.29, -0.67, 0])), surub(0.05, M.auriu, [0.9, -0.74, 0.29], [0, 0, 1]),
    // Clopotul cutiei de viteze.
    fara.has('clopot') ? [] : [strunjit([[0.36, 1.34], [0.47, 1.36], [0.47, 1.4], [0.42, 1.42], [0.5, 1.7], [0.55, 1.72], [0.55, 1.78], [0.47, 1.78], [0.4, 1.6], [0, 1.6]], M.aluminiu, [0, -0.12, 0], 'x', 48), deJur(10, 0.45, (a, b, t) => rotunjit(0.3, 0.05, 0.022, 0.008, M.aluminiu, [1.56, -0.12 + a, b], [t, 0, 0.18 * 0])), deJur(10, 0.51, (a, b) => surub(0.024, M.prelucrat, [1.78, -0.12 + a, b], [1, 0, 0])), strunjit([[0.4, 1.62], [0.38, 1.68], [0.2, 1.73], [0.1, 1.73], [0, 1.73]], M.prelucrat, [0, -0.12, 0], 'x')],
    // Capacul de distribuție și curelele din față.
    rotunjit(0.08, 1.12, 0.74, 0.03, M.aluminiu, [-1.37, 0.02, 0]), sir(5, (i) => [-1, 1].map((s) => surub(0.022, M.prelucrat, [-1.41, -0.44 + i * 0.23, s * 0.335], [-1, 0, 0]))),
    strunjit([[0, -1.4], [0.12, -1.4], [0.17, -1.37], [0.18, -1.33], [0.18, -1.12], [0.16, -1.08], [0, -1.07]], M.aluminiu, [0, -0.02, 0.58], 'x'), sir(2, (k) => deJur(12, 0.182, (a, b, t) => rotunjit(0.05, 0.012, 0.04, 0.004, M.cupru, [-1.31 + k * 0.17, -0.02 + a, 0.58 + b], [t, 0, 0]))));
  const F = [[0, -0.34, 0.25, 9], [0.1, 0.3, 0.17, 13], [0.58, -0.02, 0.09, 22], [-0.26, 0.02, 0.08, 24]];
  parti.push(F.map(([z, y, r, v]) => { const g = fulie(r, 0.1, 'x', v); g.scale.x = -1; return la(g, -1.48, y, z); }), la(peX(curea(F.map(([z, y, r]) => [z, y, r + 0.004]), 0.075)), -1.485, 0, 0));
  return parti;
}

// Motorul electric: un cilindru, o cutie cu electronică și două osii. Fără benzină, fără fum.
function electric(fara) {
  const deschis = fara.has('capac');
  // Planetară cu burduf de cauciuc și flanșă.
  const osie = (s) => {
    const g = seInvarte(grup(cilindru(0.055, 0.9, M.prelucrat, [s * 0.65, 0, 0], 'x'), strunjit([[0.17, 0.1], [0.17, 0.2], ...sir(5, (i) => [[0.165 - i * 0.018, 0.22 + i * 0.045], [0.125 - i * 0.012, 0.243 + i * 0.045]]).flat(), [0.065, 0.46], [0.065, 0.5]], M.cauciuc, [0, 0, 0], 'x'), cilindru(0.176, 0.02, M.prelucrat, [0.18, 0, 0], 'x'), cilindru(0.072, 0.02, M.prelucrat, [0.48, 0, 0], 'x'),
      strunjit([[0.06, 0.92], [0.13, 0.95], [0.15, 1.08], [0.24, 1.1], [0.25, 1.12], [0.25, 1.17], [0.12, 1.18], [0.1, 1.22], [0, 1.22]], M.fier, [0, 0, 0], 'x'), deJur(5, 0.185, (a, b) => surub(0.026, M.prelucrat, [1.17, a, b], [1, 0, 0]))), 10, 'x');
    if (s < 0) g.userData.invarte.viteza = -10; // e întoarsă cu spatele, dar se învârte în același sens
    if (s < 0) { g.children.forEach((o) => { if (s * 0.65 === o.position.x) o.position.x = 0.65; }); }
    const tot = grup(g);
    if (s < 0) tot.rotation.y = Math.PI;
    tot.position.x = s * 0.82;
    return tot;
  };
  const fir = (q) => [[q, 0.8, 0.5], [q, 0.8, 0.66], [q, 0.76, 0.8], [q, 0.58, 0.88], [q, 0.3, 0.8], [q, 0.16, 0.6]];
  // Fără capătul din stânga se vede locul statorului: o cavitate cu fundul la x = −0,12.
  const capat = fara.has('capat');
  return [strunjit([...(capat ? [[0, -0.12], [0.55, -0.12], [0.55, -0.82]] : [[0, -0.95], [0.3, -0.95], [0.34, -0.93], [0.36, -0.89], [0.56, -0.87], [0.64, -0.84]]), [0.69, -0.82], [0.69, -0.76], [0.6, -0.74], [0.6, 0.26], [0.69, 0.28], [0.69, 0.36], [0.6, 0.38], [0, 0.38]], M.aluminiu, [0, 0, 0], 'x', 64), deJur(30, 0.605, (a, b, t) => rotunjit(0.96, 0.05, 0.022, 0.008, M.aluminiu, [-0.24, a, b], [t, 0, 0])), sir(2, (i) => strunjit([[0.6, 0], [0.645, 0.01], [0.645, 0.06], [0.6, 0.07]], M.aluminiu, [-0.52 + i * 0.5, 0, 0], 'x', 64)),
    capat ? [] : [deJur(12, 0.665, (a, b) => surub(0.024, M.prelucrat, [-0.82, a, b], [-1, 0, 0])), deJur(8, 0.46, (a, b, t) => rotunjit(0.05, 0.2, 0.03, 0.01, M.aluminiu, [-0.885, a, b], [t, 0, 0]))],
    // Reductorul: carcasă turnată, cu bosaje, nervuri și șuruburi pe margine.
    rotunjit(0.44, 1.06, 1.16, 0.2, M.aluminiu, [0.6, 0, 0.08]), rotunjit(0.05, 1.14, 1.24, 0.02, M.aluminiu, [0.6, 0, 0.08]), strunjit([[0.42, 0], [0.4, 0.05], [0.24, 0.08], [0.22, 0.12], [0, 0.12]], M.aluminiu, [0.8, 0, 0], 'x', 48), strunjit([[0.25, 0], [0.23, 0.05], [0.1, 0.07], [0, 0.07]], M.aluminiu, [0.8, 0.1, 0.38], 'x'), deJur(9, 0.31, (a, b, t) => rotunjit(0.08, 0.2, 0.025, 0.01, M.aluminiu, [0.83, a, b], [t, 0, 0])),
    sir(5, (i) => [surub(0.026, M.prelucrat, [0.63, -0.4 + i * 0.2, 0.685], [1, 0, 0]), surub(0.026, M.prelucrat, [0.63, -0.4 + i * 0.2, -0.525], [1, 0, 0]), surub(0.026, M.prelucrat, [0.63, 0.555, -0.3 + i * 0.19], [1, 0, 0])]), surub(0.045, M.auriu, [0.6, -0.3, 0.66], [0, 0, 1]), capat ? [] : osie(-1), osie(1),
    // Cutia cu electronică: capac prins în șuruburi, nervuri de răcire, semnul de curent.
    rotunjit(1.5, 0.36, 1.05, 0.05, M.aluminiu, [-0.1, 0.84, 0]), rotunjit(1.56, 0.04, 1.11, 0.015, M.otelInchis, [-0.1, 1.02, 0]), ...(deschis ? [] : [rotunjit(1.5, 0.06, 1.05, 0.025, M.aluminiu, [-0.1, 1.06, 0]), sir(12, (i) => rotunjit(0.022, 0.06, 0.72, 0.008, M.aluminiu, [-0.72 + i * 0.085, 1.11, 0])), sir(6, (i) => [-1, 1].map((s) => surub(0.022, M.prelucrat, [-0.8 + i * 0.28, 1.09, s * 0.47]))), sir(8, (i) => rotunjit(0.025, 0.28, 0.03, 0.01, M.aluminiu, [-0.78 + i * 0.195 + (i > 1 && i < 5 ? 5 : 0) * 0, 0.84, 0.53])),
    rotunjit(0.24, 0.01, 0.3, 0.004, M.galben, [0.46, 1.095, 0]), profil((s) => { s.moveTo(0.02, 0.11); s.lineTo(-0.06, -0.015); s.lineTo(-0.008, -0.015); s.lineTo(-0.025, -0.11); s.lineTo(0.06, 0.025); s.lineTo(0.008, 0.025); s.closePath(); }, 0.008, M.lucios, 0).rotateX(-Math.PI / 2).translateZ(1.104).translateX(0.46)]),
    // Trei cabluri de forță, cu presetupe.
    sir(3, (i) => { const q = -0.56 + i * 0.22; return [teava(fir(q), 0.052, M.portocaliu, 36, 16), strunjit([[0.085, 0], [0.085, 0.05], [0.07, 0.07], [0.07, 0.12], [0.055, 0.13]], M.negru, [q, 0.8, 0.52], 'z', 20), rotunjit(0.17, 0.16, 0.16, 0.03, M.negru, [q, 0.14, 0.6])]; }),
    // Apa de răcire: două furtunuri cu coliere.
    sir(2, (i) => { const q = 0.28 + i * 0.22; return [teava([[q, 0.76, 0.5], [q, 0.76, 0.72], [q + 0.02, 0.56, 0.86], [q + 0.02, 0.34, 0.8], [q + 0.02, 0.3, 0.6]], 0.05, M.cauciuc, 32, 16), colier(0.05, [q, 0.76, 0.6], 'z'), colier(0.05, [q + 0.02, 0.305, 0.72], 'z'), cilindru(0.075, 0.14, M.prelucrat, [q + 0.02, 0.3, 0.63], 'z')]; }), rotunjit(0.2, 0.12, 0.1, 0.03, M.negru, [-0.88, 0.86, 0.2]), sir(3, (i) => teava([[-0.96, 0.84 + i * 0.02, 0.17 + i * 0.03], [-1.06, 0.8, 0.18 + i * 0.03], [-1.08, 0.5, 0.12 + i * 0.03], [-0.92, 0.3, 0.1 + i * 0.03]], 0.012, [M.rosu, M.negru, M.albastru][i], 20, 8)),
    // Suporții, cu bucșe de cauciuc.
    sir(4, (i) => { const q = [-0.72, 0.6][i % 2], z = i < 2 ? 0.42 : -0.42; return [rotunjit(0.14, 0.42, 0.12, 0.03, M.fier, [q, -0.58, z]), cilindru(0.11, 0.17, M.prelucrat, [q, -0.8, z], 'x'), cilindru(0.085, 0.18, M.cauciuc, [q, -0.8, z], 'x'), cilindru(0.035, 0.2, M.prelucrat, [q, -0.8, z], 'x')]; })];
}

export const FEL = { sport: boxer, berlina: inLinie, otel: electric };

// Capacul galben: lung și lat cât capacul adevărat, cu flanșă pentru șuruburi și mâner. Stă cu flanșa la z = 0.
const capacul = ({ lat, inalt, adanc }) => grup(rotunjit(lat, inalt, 0.05, 0.02, M.galben, [0, 0, 0.025]), rotunjit(lat - 0.34, inalt - 0.2, adanc, 0.06, M.galben, [0, 0, adanc / 2]),
  sir(7, (i) => rotunjit(0.035, inalt - 0.3, 0.03, 0.012, M.galben, [(i - 3) * (lat - 0.7) / 6, 0, adanc + 0.005])),
  teava([[-0.3, 0, adanc - 0.02], [-0.27, 0, adanc + 0.14], [0.27, 0, adanc + 0.14], [0.3, 0, adanc - 0.02]], 0.035, M.otelInchis, 30, 12));
export const ADANC = { ventilator: 0.28 };

// Cum stă fiecare piesă din stivă (`z`) și cât de mare e pe tavă (`mare`).
const IN_STIVA = { ventilator: [0.03], curea: [0.3, 0.62, [0, 0.14]], fulie: [0.3, 0.19], piulita: [0.36, 0.22], cartus: [0, 0.24], inel: [0.42, 0.26], 'capac-filtru': [0.42, 0.3] };
export function bucataDinStiva(fel, c) {
  if (fel === 'garnitura' || fel === 'siguranta') return pentruCapac(fel, c, false);
  if (fel === 'capac') return Object.assign(topeste(capacul(c)), { fel, z: 0.06, mare: c.lat / 2 });
  const g = topeste(grup(FORME[fel]())), [z, mare, muta] = IN_STIVA[fel];
  // cureaua se desenează de la ax în jos: pe tavă o ridicăm cu `muta`, să stea la mijloc
  return Object.assign(g, { fel, z, mare, muta });
}
export const surubMare = (m = M.prelucrat) => topeste(grup(surub(0.085, m, [0, 0, 0], [0, 0, 1])));

// Un singur strat de sticlă, oricâte piese are obiectul: întâi doar adâncimea, apoi culoarea celei mai apropiate fețe.
// Materialele se înlocuiesc pe copie; cele adevărate rămân neatinse. Roțile rămân pline. Întoarce funcția care o face la loc.
const ADANCIME = new T.MeshBasicMaterial({ colorWrite: false, transparent: true });
const sticla = (color, opacity) => new T.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.25, transparent: true, opacity, depthWrite: false });
const STICLA = sticla('#dcebf0', 0.26);
export function deSticla(o, culoare) {
  const m = culoare ? sticla(culoare, 0.42) : STICLA;
  const bucati = [], aduna = (q) => { if (q.userData.roata) return; if (q.isMesh) bucati.push([q, q.material, q.renderOrder, q.castShadow]); q.children.forEach(aduna); };
  aduna(o);
  for (const [q] of bucati) {
    const strat = new T.Mesh(q.geometry, ADANCIME);
    strat.renderOrder = 2;
    q.material = m;
    q.renderOrder = 3;
    q.castShadow = q.receiveShadow = false;
    q.add(strat);
  }
  return () => bucati.forEach(([q, material, renderOrder, castShadow]) => { q.remove(q.children.at(-1)); Object.assign(q, { material, renderOrder, castShadow, receiveShadow: true }); });
}
// Motorul, cu piesele lui la locuri, mai puțin cele din `goale`. Fiecare loc are +z spre afară; acolo se prinde piesa.
export function motor({ id, locuri }, goale, razaInel = {}, { capac, curea, mufa, fara, unde } = {}) {
  const tot = topeste(grup(FEL[id](new Set([capac && 'capac', curea && 'curea', fara].filter(Boolean)))));
  const toate = locuri.map((l, i) => (mufa && i === 0 ? { ...l, mufa: MUFE[mufa] } : l));
  if (unde) toate.push(unde);
  if (capac) toate.push({ ...capac, mufa: () => DESCOPERIT[id](capac), dreptunghi: true });
  const puse = toate.map(({ fel, loc: [x, y, z], normala, raza, gat = 0, mufa: mufaLui = MUFE[fel], vede = normala, dreptunghi, lat, inalt }, i) => {
    const loc = topeste(grup(mufaLui(), gat ? cilindru(raza * 0.55, gat, M.aluminiu, [0, 0, -gat / 2 - 0.05], 'z') : []));
    loc.position.set(x, y, z);
    loc.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...normala));
    const galben = new T.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: 0.9 });
    // inelul galben: rotund în jurul unei piese, dreptunghi în jurul unui capac
    const lumina = dreptunghi
      ? corp(T.mergeGeometries([[0, 1], [0, -1], [1, 0], [-1, 0]].map(([a, b]) => new T.BoxGeometry(a ? 0.07 : lat + 0.22, a ? inalt + 0.22 : 0.07, 0.04).translate(a * (lat / 2 + 0.11), b * (inalt / 2 + 0.11), 0))), galben, [0, 0, 0.03])
      : corp(new T.TorusGeometry(razaInel[i] ?? raza + 0.13, 0.045, 12, 48), galben, [0, 0, 0.06]);
    lumina.castShadow = lumina.receiveShadow = false;
    lumina.visible = goale.includes(i);
    loc.add(lumina);
    if (!lumina.visible) loc.add(...PIESE[fel]());
    // bușonul stă pe capacul de supape: se dă jos odată cu el
    loc.visible = !(capac && fel === 'buson');
    tot.add(loc);
    return Object.assign(loc, { lumina, normala: vede, raza, fel, gol: lumina.visible });
  });
  return { tot, locuri: puse };
}
