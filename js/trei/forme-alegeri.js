// Ce mai poate deveni corpul din „Din plat în 3D”: câte două lucruri în plus la fiecare, la alegerea copilului. Toate sunt bune.
// Fiecare are `culoare`, noua culoare a corpului, și `face()`, podoabele; în coordonatele corpului, ca în `PODOABE`.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, inel, bila, teava, strunjit, grup, sir, deJur, topeste } from './unelte.js';
import { TRASE, PIRAMIDA } from '../forme.js';

const P = Math.PI, CULCAT = [P / 2, 0, 0];
const vopsea = (color, plus) => new T.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...plus });
const ALB = '#f7f5ee', NEGRU = '#22282b', ROSU = '#d8322a', AUR = '#ffc42e', VERDE = '#3fa860', LEMN = '#8a5a33';
const lumina = (c, k = 0.8) => vopsea(c, { emissive: c, emissiveIntensity: k });
const intors = (a, ...copii) => { const g = grup(...copii); g.rotation.y = a; return g; };
const VESEL = [ROSU, AUR, '#2f7fe0', VERDE, '#f08cc0', ALB];

// Prisma culcată: fețele înclinate și capetele ei, înainte să se culce.
const L3 = TRASE.triunghi.puncte[1][0] * 2, H3 = L3 * Math.sqrt(3) / 2, LUNG = TRASE.triunghi.inalt;
const pePante = (f) => [P / 6, (5 * P) / 6].map((a, i) => intors(a, f(H3 / 3, i)));

export const ALEGERI = {
  // ---- cubul ----
  zar: { culoare: ALB, face() {
    const m = vopsea(NEGRU), d = 0.4, L = { 1: [[0, 0]], 2: [[-d, d], [d, -d]], 3: [[-d, d], [0, 0], [d, -d]], 4: [[-d, d], [d, d], [-d, -d], [d, -d]], 5: [[-d, d], [d, d], [0, 0], [-d, -d], [d, -d]] };
    const pe = (n) => L[n].map(([x, y]) => cilindru(0.14, 0.02, m, [x, 0.75 + y, 0.752], 'z', 0.14, 24));
    return topeste(grup(L[1].map(([x, z]) => cilindru(0.17, 0.02, vopsea(ROSU), [x, 1.502, z])), pe(2), intors(P / 2, pe(3)), intors(P, pe(5)), intors(-P / 2, pe(4))));
  } },
  robot: { culoare: '#8fb0bd', face() {
    const otel = M.otel, ochi = lumina('#45d6ff', 0.9);
    return topeste(grup([-1, 1].map((k) => [cilindru(0.24, 0.08, vopsea(NEGRU), [k * 0.34, 0.95, 0.77], 'z'), cilindru(0.16, 0.1, ochi, [k * 0.34, 0.95, 0.79], 'z'), cilindru(0.2, 0.16, otel, [k * 0.82, 0.85, 0], 'x'), cilindru(0.1, 0.24, vopsea(ROSU), [k * 0.86, 0.85, 0], 'x')]),
      rotunjit(0.9, 0.3, 0.06, 0.03, vopsea(NEGRU), [0, 0.38, 0.76]), sir(5, (i) => cutie(0.09, 0.2, 0.05, vopsea(ALB), [-0.32 + i * 0.16, 0.38, 0.785])), cilindru(0.03, 0.42, otel, [0, 1.7, 0]), bila(0.12, lumina(ROSU, 0.7), [0, 1.95, 0]), cilindru(0.16, 0.06, otel, [0, 1.52, 0])));
  } },
  spalat: { culoare: '#eef2f3', face() {
    const gri = vopsea('#aab6bb');
    return topeste(grup(inel(0.42, 0.07, M.crom, [0, 0.6, 0.72]), cilindru(0.38, 0.03, vopsea('#5fb4e6', { roughness: 0.1 }), [0, 0.6, 0.71], 'z'), sir(6, (i) => bila(0.06, vopsea(ALB), [-0.2 + (i % 3) * 0.2, 0.52 + Math.floor(i / 3) * 0.16, 0.73])), cutie(0.1, 0.2, 0.06, gri, [0.46, 0.6, 0.76]),
      cutie(1.34, 0.22, 0.03, gri, [0, 1.24, 0.71]), rotunjit(0.42, 0.13, 0.05, 0.02, vopsea(ALB), [-0.4, 1.24, 0.72]), cilindru(0.085, 0.08, vopsea('#2f7fe0'), [0.18, 1.24, 0.74], 'z'), [0.4, 0.54].map((x, i) => cilindru(0.04, 0.05, lumina([VERDE, ROSU][i], 0.6), [x, 1.24, 0.73], 'z')), [-1, 1].flatMap((x) => [-1, 1].map((z) => cutie(0.16, 0.05, 0.16, vopsea(NEGRU), [x * 0.58, 0.02, z * 0.58])))));
  } },
  pasari: { culoare: '#d79a56', face() {
    const fronton = new T.Shape(); fronton.moveTo(-0.7, 0); fronton.lineTo(0.7, 0); fronton.lineTo(0, 0.5);
    const l = 1.08, u = 0.62, tigla = vopsea(ROSU), galben = vopsea(AUR);
    return topeste(grup([-1, 1].map((k) => cutie(l, 0.09, 1.72, tigla, [k * 0.42, 1.66, 0], [0, 0, -k * u])), corp(new T.ExtrudeGeometry(fronton, { depth: 1.38, bevelEnabled: false }), vopsea('#c98a4b'), [0, 1.38, -0.69]), cilindru(0.24, 0.03, vopsea(NEGRU), [0, 0.88, 0.71], 'z'), inel(0.25, 0.035, vopsea(LEMN), [0, 0.88, 0.715]), cilindru(0.035, 0.4, vopsea(LEMN), [0, 0.5, 0.85], 'z'),
      bila(0.17, galben, [0, 0.7, 0.96], [0.9, 0.9, 1.1]), bila(0.12, galben, [0, 0.88, 1.06]), cilindru(0.045, 0.12, vopsea('#f2690d'), [0, 0.87, 1.2], 'z', 0.005, 10), [-1, 1].map((k) => [bila(0.022, vopsea(NEGRU), [k * 0.07, 0.92, 1.14]), bila(0.09, vopsea('#e0a012'), [k * 0.14, 0.7, 0.92], [0.4, 0.8, 1.2])])));
  } },
  // ---- cilindrul ----
  toba: { culoare: ROSU, face() {
    const aur = vopsea(AUR), n = 10, r = 0.775;
    return topeste(grup([0.1, 1.7].map((y) => cilindru(0.81, 0.17, aur, [0, y, 0], 'y', 0.81, 48)), cilindru(0.76, 0.05, vopsea('#fbf6e6'), [0, 1.79, 0], 'y', 0.76, 48),
      sir(n * 2, (i) => { const a = (i * P) / n, b = ((i + 1) * P) / n, [y0, y1] = i % 2 ? [0.2, 1.6] : [1.6, 0.2]; return teava([[r * Math.cos(a), y0, r * Math.sin(a)], [r * 1.01 * Math.cos((a + b) / 2), (y0 + y1) / 2, r * 1.01 * Math.sin((a + b) / 2)], [r * Math.cos(b), y1, r * Math.sin(b)]], 0.018, vopsea(ALB), 6, 6); }),
      [-1, 1].map((k) => [teava([[k * 0.62, 2.02, 0.5], [k * 0.1, 1.88, -0.12]], 0.035, vopsea(LEMN), 4, 8), bila(0.08, vopsea('#f0d9ae'), [k * 0.1, 1.9, -0.12])])));
  } },
  tort: { culoare: '#e9b88a', face() {
    const roz = vopsea('#f59ac0'), alb = vopsea('#fffaf0');
    return topeste(grup([0.62, 1.2].map((y) => cilindru(0.765, 0.1, alb, [0, y, 0], 'y', 0.765, 48)), cilindru(0.79, 0.14, roz, [0, 1.8, 0], 'y', 0.77, 48), deJur(14, 0.755, (x, z, a) => bila(0.1, roz, [x, 1.72 - 0.07 * Math.sin(a * 3), z], [0.8, 1.7, 0.8])), deJur(10, 0.62, (x, z) => bila(0.09, alb, [x, 1.92, z])),
      deJur(5, 0.32, (x, z, a) => [cilindru(0.04, 0.4, vopsea(VESEL[Math.round((a / P) * 2.5) % 5]), [x, 2.06, z]), bila(0.055, lumina('#ffb02e', 1.2), [x, 2.34, z], [0.8, 1.5, 0.8])]), bila(0.12, vopsea('#c4140c'), [0, 1.96, 0]), cilindru(0.95, 0.05, vopsea('#cfe3ea'), [0, 0.02, 0], 'y', 0.95, 48)));
  } },
  // ---- cutia lungă ----
  autobuz: { culoare: AUR, face() {
    const geam = vopsea('#29454f', { roughness: 0.12 }), negru = vopsea(NEGRU);
    return topeste(grup([-1, 1].map((z) => [sir(4, (i) => rotunjit(0.44, 0.4, 0.03, 0.012, geam, [-1.06 + i * 0.52, 0.82, z * 0.605])), cutie(0.36, 0.78, 0.03, geam, [1.04, 0.62, z * 0.605]), cutie(2.8, 0.05, 0.03, negru, [0, 0.46, z * 0.605]), [-0.8, 0.75].map((x) => [cilindru(0.24, 0.14, M.cauciuc, [x, 0.21, z * 0.58], 'z'), cilindru(0.12, 0.16, vopsea('#cfd8db'), [x, 0.21, z * 0.58], 'z')])]),
      rotunjit(0.03, 0.46, 1.02, 0.012, geam, [1.405, 0.8, 0]), [-1, 1].map((z) => [cilindru(0.09, 0.04, lumina('#fff1c0', 0.8), [1.41, 0.32, z * 0.42], 'x'), cilindru(0.07, 0.04, lumina(ROSU, 0.6), [-1.41, 0.34, z * 0.42], 'x')]), rotunjit(2.5, 0.07, 0.94, 0.03, vopsea(ALB), [0, 1.23, 0]), cutie(0.05, 0.1, 1.16, negru, [1.42, 0.12, 0])));
  } },
  geamantan: { culoare: '#a5603a', face() {
    const piele = vopsea('#5d3218'), aur = M.auriu;
    return topeste(grup([-0.8, 0.8].map((x) => [cutie(0.16, 0.02, 1.22, piele, [x, 1.21, 0]), cutie(0.16, 1.2, 0.02, piele, [x, 0.6, 0.61]), cutie(0.16, 1.2, 0.02, piele, [x, 0.6, -0.61]), rotunjit(0.24, 0.16, 0.05, 0.02, aur, [x, 0.84, 0.63])]), cutie(2.82, 0.03, 1.22, piele, [0, 0.95, 0]),
      teava([[-0.34, 1.2, 0], [-0.3, 1.42, 0], [0.3, 1.42, 0], [0.34, 1.2, 0]], 0.055, piele, 20, 10), [-1.3, 1.3].flatMap((x) => [0.1, 1.1].flatMap((y) => [-0.5, 0.5].map((z) => rotunjit(0.24, 0.24, 0.24, 0.06, aur, [x, y, z])))),
      cilindru(0.24, 0.02, vopsea('#2f7fe0'), [-0.2, 0.48, 0.612], 'z'), bila(0.1, vopsea(AUR), [-0.2, 0.48, 0.61], [1, 1, 0.3]), cutie(0.44, 0.28, 0.02, vopsea(VERDE), [0.36, 0.55, 0.612], [0, 0, 0.2]), cutie(0.16, 0.16, 0.03, vopsea(ALB), [0.36, 0.55, 0.614], [0, 0, 0.2])));
  } },
  // ---- prisma, culcată ----
  cascaval: { culoare: '#ffd23c', face() {
    const gaura = vopsea('#dba017'), rotund = (r, x, y) => cilindru(r, 0.02, gaura, [H3 / 3 + 0.002, x, y], 'x', r, 24);
    return topeste(grup(pePante((_, i) => [rotund(0.2, 0.5, i ? 0.15 : -0.2), rotund(0.13, 1.05, 0.3), rotund(0.24, 1.5, i ? 0.05 : -0.25), rotund(0.1, 1.85, 0.25), rotund(0.1, 0.18, -0.15)]), [0, LUNG].map((y) => [[0, 0.14, 0.17], [-0.36, 0.26, 0.12], [0.34, 0.3, 0.1], [0.02, -0.35, 0.09]].map(([x, z, r]) => cilindru(r, 0.02, gaura, [x, y, z], 'y', r, 24)))));
  } },
  pepene: { culoare: '#e8392e', face() {
    const samanta = vopsea('#2a1a14'), z = H3 / 3;
    return topeste(grup(cutie(L3 + 0.12, LUNG + 0.02, 0.14, vopsea('#2f8a3a'), [0, LUNG / 2, z + 0.03]), cutie(L3 - 0.1, LUNG + 0.012, 0.09, vopsea('#e9f5d0'), [0, LUNG / 2, z - 0.08]), [0, LUNG].map((y) => [[-0.3, 0.12], [0, 0.16], [0.3, 0.12], [-0.16, -0.14], [0.16, -0.14], [0, -0.42]].map(([x, zz]) => bila(0.055, samanta, [x, y, zz], [0.7, 0.3, 1.2]))),
      pePante((raza) => sir(9, (i) => bila(0.055, samanta, [raza, 0.25 + Math.floor(i / 3) * 0.75 + (i % 3) * 0.16, -0.35 + (i % 3) * 0.27], [0.3, 1.2, 0.7])))));
  } },
  // ---- piramida ----
  piramida: { culoare: '#e3bb6c', face() {
    const { latura: l, inalt: h } = PIRAMIDA, rost = vopsea('#a9803a'), verde = vopsea('#3f9a45');
    const palmier = (x, z, s) => { const g = grup(teava([[0, 0, 0], [0.05, 0.35, 0], [0, 0.72, 0]], 0.05, vopsea(LEMN), 8, 8), sir(7, (i) => intors((i * 2 * P) / 7, teava([[0, 0.72, 0], [0.2, 0.84, 0], [0.42, 0.62, 0]], 0.045, verde, 8, 5)))); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
    return topeste(grup(sir(7, (k) => { const t = (k + 1) / 8, a = l * (1 - t) + 0.016; return cutie(a, 0.018, a, rost, [0, h * t, 0]); }), sir(4, (i) => intors((i * P) / 2, sir(7, (k) => { const n = 6 - Math.floor(k * 0.8), y = h * ((k + 0.5) / 8), afara = (l / 2) * (1 - (k + 0.5) / 8) + 0.004; return sir(n - 1, (j) => cutie(0.014, h / 8.4, 0.014, rost, [((j + 1) / n - 0.5) * l * (1 - (k + 1) / 8), y, afara], [-0.545, 0, 0])); }))),
      cutie(0.3, 0.34, 0.1, vopsea('#3a2a18'), [0, 0.17, 0.79]), cutie(0.44, 0.07, 0.14, rost, [0, 0.36, 0.77]), palmier(1.15, 0.75, 1), palmier(-1.2, 0.5, 0.8), cilindru(1.75, 0.03, vopsea('#f0d592'), [0, 0, 0], 'y', 1.75, 48)));
  } },
  brad: { culoare: '#237a3f', face() {
    const { latura: l, inalt: h } = PIRAMIDA, aur = lumina(AUR, 0.5), stea = corp(new T.CylinderGeometry(0.17, 0.17, 0.05, 5), aur, [0, h + 0.13, 0], [P / 2, 0, 0]);
    const cerc = (t, rr) => sir(4, (i) => intors((i * P) / 2, sir(rr, (j) => { const a = (l / 2) * (1 - t); return bila(0.075, vopsea(VESEL[(i * rr + j) % 5], { roughness: 0.2 }), [((j + 0.5) / rr - 0.5) * 2 * a, h * t - 0.02, a + 0.03]); })));
    const lant = (t) => { const a = (l / 2) * (1 - t) + 0.02; return sir(4, (i) => intors((i * P) / 2, teava([[-a, h * t + 0.05, a], [0, h * t - 0.05, a + 0.04], [a, h * t + 0.05, a]], 0.022, aur, 10, 6))); };
    return topeste(grup(stea, bila(0.06, aur, [0, h + 0.02, 0]), cerc(0.1, 4), cerc(0.38, 3), cerc(0.64, 2), [0.22, 0.5, 0.75].map(lant), [[0.95, 0.75, ROSU, AUR], [-1, 0.7, '#2f7fe0', ALB], [0.4, 1.12, '#f08cc0', ALB]].map(([x, z, a, b]) => [cutie(0.34, 0.3, 0.34, vopsea(a), [x, 0.15, z]), cutie(0.35, 0.31, 0.08, vopsea(b), [x, 0.15, z]), cutie(0.08, 0.31, 0.35, vopsea(b), [x, 0.15, z])])));
  } },
  // ---- conul ----
  coif: { culoare: '#7a45c8', face() {
    const r = (y) => 0.8 * (1 - y / 1.9);
    return topeste(grup(sir(22, (i) => { const y = 0.2 + ((i * 0.37) % 1) * 1.25, a = i * 2.4; return bila(0.09, vopsea(VESEL[i % 6]), [r(y) * Math.cos(a), y, r(y) * Math.sin(a)], [1, 1, 1]); }), sir(16, (i) => { const a = i * 2.4, u = 0.4 + ((i * 0.31) % 1) * 1.7; return teava([[0, 1.86, 0], [0.24 * Math.cos(a) * Math.sin(u), 1.92 + 0.28 * Math.cos(u) * 0.8, 0.24 * Math.sin(a) * Math.sin(u)]], 0.03, vopsea(VESEL[i % 5]), 3, 5); }), bila(0.12, vopsea(AUR), [0, 1.9, 0]), deJur(18, 0.8, (x, z, a) => bila(0.085, vopsea(AUR), [x, 0.05, z]))));
  } },
  vulcan: { culoare: '#6d4a38', face() {
    const lava = lumina('#ff5a14', 0.9), r = (y) => 0.8 * (1 - y / 1.9) + 0.02, iarba = vopsea('#4a8a3a');
    return topeste(grup(strunjit([[r(1.3), 1.3], [r(1.75), 1.75], [0.001, 1.86]], lava, [0, 0, 0], 'y', 40), [[0.3, 0.35], [1.5, 0.75], [2.6, 0.2], [4.1, 0.6], [5.3, 0.4]].map(([a, jos]) => teava(sir(6, (i) => { const y = 1.5 - ((1.5 - jos) * i) / 5, b = a + 0.12 * Math.sin(i * 1.7); return [r(y) * Math.cos(b), y, r(y) * Math.sin(b)]; }), 0.07, lava, 14, 8)),
      sir(7, (i) => bila(0.15 + i * 0.035, vopsea(['#8b9094', '#a7acb0', '#c3c8cb'][i % 3]), [0.12 * Math.sin(i * 1.9) + i * 0.04, 1.98 + i * 0.12, 0.1 * Math.cos(i * 2.3)])), deJur(9, 0.98, (x, z, a) => bila(0.17, iarba, [x, 0.05, z], [1, 0.9 + 0.3 * Math.sin(a * 5), 1]))));
  } },
  // ---- sfera ----
  pamant: { culoare: '#2f7fe0', face() {
    const verde = vopsea('#4aa04a'), nor = vopsea(ALB), pe = (la, lo, cat, m, p = 0.02) => { // o calotă: `cat` radiani împrejur, ieșită cu `p`
      const a = (la * P) / 180, b = (lo * P) / 180, R = 0.95, k = ((R + p) ** 2 - R * R) / (2 * (R + p) - 2 * R * Math.cos(cat)), r = R + p - k; return bila(r, m, [k * Math.cos(a) * Math.sin(b), 0.95 + k * Math.sin(a), k * Math.cos(a) * Math.cos(b)]); };
    return topeste(grup([[20, 10, 0.5], [0, 22, 0.46], [-20, 25, 0.36], [48, 20, 0.36], [50, 60, 0.42], [35, 85, 0.5], [55, 110, 0.4], [-25, 130, 0.36], [45, -100, 0.46], [25, -95, 0.36], [-5, -60, 0.4], [-28, -65, 0.34], [60, -45, 0.28]].map(([a, b, r]) => pe(a, b, r * 0.68, verde)), pe(90, 0, 0.5, nor), pe(-90, 0, 0.5, nor),
      [[30, -35, 0.2], [35, -22, 0.24], [-10, 55, 0.22], [-5, 68, 0.18], [5, -12, 0.17]].map(([a, b, r]) => pe(a, b, r * 0.8, nor, 0.05))));
  } },
  saturn: { culoare: '#e3b36a', face() {
    const disc = (r0, r1, c) => corp(new T.RingGeometry(r0, r1, 64), vopsea(c, { side: 2 }), [0, 0, 0], CULCAT), inele = grup(disc(1.14, 1.34, '#cfa565'), disc(1.38, 1.62, '#f0dcae'), disc(1.65, 1.74, '#b98c50'));
    inele.rotation.set(0.32, 0, 0.22); inele.position.y = 0.95;
    return topeste(grup(inele, [[0.4, '#f3d79c'], [0.05, '#c98f4a'], [-0.35, '#f3d79c'], [0.65, '#c98f4a']].map(([y, c]) => inel(Math.sqrt(0.95 ** 2 - y * y) - 0.05, 0.06, vopsea(c), [0, 0.95 + y, 0], CULCAT))));
  } },
  // ---- prisma cu șase fețe ----
  turn: { culoare: '#cbb994', face() {
    const { inalt: h } = TRASE.hexagon, inchis = vopsea('#4a3322'), piatra = vopsea('#b8a47c');
    return topeste(grup(cilindru(0.52, 0.16, piatra, [0, h + 0.02, 0], 'y', 0.52, 6), deJur(6, 0.45, (x, z, a) => cutie(0.2, 0.18, 0.12, piatra, [x, h + 0.17, z], [0, P / 2 - a, 0])), cilindru(0.44, 0.7, vopsea(ROSU), [0, h + 0.6, 0], 'y', 0.01, 24), cilindru(0.015, 0.36, M.otel, [0, h + 1.1, 0]), cutie(0.28, 0.16, 0.015, vopsea(AUR), [0.15, h + 1.18, 0]),
      sir(6, (i) => intors(i * P / 3 + P / 6 + P / 6, [0.8, 1.3].map((y) => [cutie(0.12, 0.22, 0.03, inchis, [0, y, 0.365]), cilindru(0.06, 0.03, inchis, [0, y + 0.11, 0.365], 'z')]))), cutie(0.26, 0.4, 0.05, inchis, [0, 0.2, 0.37]), cilindru(0.13, 0.05, inchis, [0, 0.4, 0.37], 'z'), sir(5, (i) => cilindru(0.435, 0.014, piatra, [0, 0.28 + i * 0.3, 0], 'y', 0.435, 6)), deJur(9, 0.7, (x, z) => bila(0.14, vopsea('#4a8a3a'), [x, 0.04, z]))));
  } },
  lanterna: { culoare: '#2c4a86', face() {
    const { inalt: h } = TRASE.hexagon, raza = new T.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.28, depthWrite: false, side: 2 }), con = new T.Mesh(new T.CylinderGeometry(1.05, 0.5, 1.1, 32, 1, true), raza);
    con.position.y = h + 0.95;
    return grup(topeste(grup(strunjit([[0.42, h - 0.05], [0.58, h + 0.18], [0.62, h + 0.38], [0.56, h + 0.38]], M.otel, [0, 0, 0], 'y', 40), cilindru(0.56, 0.03, lumina('#fff3c0', 1.3), [0, h + 0.36, 0]), rotunjit(0.16, 0.34, 0.08, 0.03, vopsea(ROSU), [0, 1.05, 0.39]), sir(6, (i) => cilindru(0.435, 0.03, vopsea(NEGRU), [0, 0.12 + i * 0.09, 0], 'y', 0.435, 6)), cilindru(0.44, 0.1, M.otel, [0, 0.03, 0]))), con);
  } },
  // ---- roata cu dinți ----
  soare: { culoare: '#ffb81c', face() {
    const { inalt: h } = TRASE.dintata, negru = vopsea(NEGRU), y = h + 0.03;
    return topeste(grup(cilindru(0.68, 0.05, vopsea('#ffd95a'), [0, h, 0], 'y', 0.68, 48), [-1, 1].map((k) => [bila(0.09, negru, [k * 0.24, y, -0.14], [0.8, 0.4, 1.2]), bila(0.028, vopsea('#ffffff'), [k * 0.24 + 0.03, y + 0.035, -0.18]), bila(0.12, vopsea('#ff8f6a'), [k * 0.42, y - 0.01, 0.1], [1, 0.25, 0.8])]), teava(sir(9, (i) => { const a = 0.45 + (i / 8) * (P - 0.9); return [0.32 * Math.cos(a), y, 0.02 + 0.32 * Math.sin(a)]; }), 0.034, negru, 20, 8)));
  } },
  biscuit: { culoare: '#cf9450', face() {
    const { inalt: h } = TRASE.dintata, alb = vopsea('#fff7ea');
    return topeste(grup(teava(sir(60, (i) => { const a = i * 0.32, r = 0.05 + i * 0.0105; return [r * Math.cos(a), h + 0.02, r * Math.sin(a)]; }), 0.045, alb, 160, 8), deJur(12, 0.84, (x, z, a) => bila(0.055, vopsea(VESEL[Math.round((a * 6) / P) % 5]), [x, h + 0.02, z])), bila(0.13, vopsea('#c4140c'), [0, h + 0.09, 0])));
  } },
  // ---- colacul ----
  gogoasa: { culoare: '#d9a05c', face() {
    const glazura = corp(new T.TorusGeometry(0.75, 0.312, 18, 60), vopsea('#f283b4', { roughness: 0.3 }), [0, 0.36, 0], CULCAT);
    glazura.scale.z = 0.82;
    return topeste(grup(glazura, sir(70, (i) => { const a = i * 2.4, u = 0.45 + ((i * 0.618) % 1) * 2.2, r = 0.75 + 0.315 * Math.cos(u); return cutie(0.1, 0.03, 0.03, vopsea(VESEL[i % 6]), [r * Math.cos(a), 0.36 + 0.262 * Math.sin(u), r * Math.sin(a)], [0, i * 1.7, 0]); })));
  } },
  colac: { culoare: ALB, face() {
    const rosu = vopsea(ROSU), arc = P / 5;
    return topeste(grup(sir(4, (i) => { const o = corp(new T.TorusGeometry(0.75, 0.31, 18, 12, arc), rosu, [0, 0, 0], CULCAT), g = intors((i * P) / 2 + P / 4 + arc / 2, o); g.position.y = 0.3; return g; }),
      sir(4, (i) => { const a = (i * P) / 2 + P / 4, p = (u, r) => [r * Math.cos(u), 0.3, r * Math.sin(u)]; return teava([p(a, 1.07), p(a + P / 8, 1.2), p(a + P / 4, 1.24), p(a + (3 * P) / 8, 1.2), p(a + P / 2, 1.07)], 0.03, vopsea('#e0c48a'), 20, 8); })));
  } },
};

// Ce se așază altfel la sfârșit: culcate pe o față, respectiv ridicate în picioare (la ce înălțime stă mijlocul și câtă grosime are).
export const CULCATE = ['cort', 'cascaval', 'pepene'];
export const IN_PICIOARE = { cauciuc: [1.05, 0.3], colac: [1.05, 0.3], soare: [0.96, TRASE.dintata.inalt / 2] };
