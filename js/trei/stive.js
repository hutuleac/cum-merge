// Piesele din stivele mari ale „Desfă motorul” (rundele 9 și 10). Au spatele la z = 0 și ies spre +z, ca celelalte.
import { M, cutie, cilindru, rotunjit, inel, strunjit, teava, surub, grup, sir, deJur, topeste } from './unelte.js';
import { bucataDinStiva, seInvarte } from './motoare.js';

// Rulment: două inele și bilele dintre ele.
const rulment = (r1, r2, h, n) => { const m = (r1 + r2) / 2, g = (r2 - r1) * 0.24; return [strunjit([[r1, 0], [r1 + g, 0], [r1 + g, h], [r1, h], [r1, 0]], M.crom, [0, 0, 0], 'z'), strunjit([[r2 - g, 0], [r2, 0], [r2, h], [r2 - g, h], [r2 - g, 0]], M.crom, [0, 0, 0], 'z'), strunjit([[r1 + g, h * 0.3], [r2 - g, h * 0.3]], M.auriu, [0, 0, 0], 'z'), deJur(n, m, (x, y) => strunjit([[0, 0], [g, g * 0.6], [g * 1.15, g * 1.2], [g, g * 1.8], [0, g * 2.4]], M.prelucrat, [x, y, h / 2 - g * 1.2], 'z', 12))]; };
// O jumătate de fulie: talerul conic care strânge cureaua. A doua stă cu fața invers.
const taler = [[0.07, 0], [0.18, 0], [0.19, 0.012], [0.135, 0.045], [0.07, 0.045], [0.07, 0]];

const FORME = {
  'fulie-spate': () => [strunjit(taler, M.otelInchis, [0, 0, 0], 'z', 48), deJur(5, 0.125, (x, y) => cilindru(0.016, 0.01, M.lucios, [x, y, 0.043], 'z', 0.016, 14))],
  'fulie-fata': () => [strunjit(taler.map(([r, y]) => [r, 0.045 - y]).reverse(), M.prelucrat, [0, 0, 0], 'z', 48), deJur(5, 0.125, (x, y) => cilindru(0.016, 0.006, M.lucios, [x, y, 0.045], 'z', 0.016, 14))],
  saiba: () => strunjit([[0.07, 0], [0.16, 0], [0.165, 0.008], [0.165, 0.018], [0.16, 0.026], [0.07, 0.026], [0.07, 0]], M.auriu, [0, 0, 0], 'z', 48),

  // Volanta: disc greu, cu coroana dințată de care prinde demarorul.
  volanta: () => [strunjit([[0.1, 0], [0.47, 0], [0.47, 0.085], [0.43, 0.09], [0.42, 0.075], [0.2, 0.075], [0.19, 0.05], [0.1, 0.05], [0.1, 0]], M.prelucrat, [0, 0, 0], 'z', 72), strunjit([[0.47, 0.01], [0.49, 0.01], [0.49, 0.06], [0.47, 0.06]], M.otelInchis, [0, 0, 0], 'z', 72),
    deJur(60, 0.497, (x, y, a) => cutie(0.03, 0.024, 0.05, M.otelInchis, [x, y, 0.035], [0, 0, a])), deJur(6, 0.145, (x, y) => surub(0.018, M.otelInchis, [x, y, 0.05], [0, 0, 1])), deJur(6, 0.45, (x, y) => cilindru(0.012, 0.03, M.lucios, [x, y, 0.09], 'z', 0.012, 10))],
  'rulment-mic': () => rulment(0.045, 0.1, 0.05, 9),
  // Discul: două fețe de fricțiune prinse cu nituri, patru arcuri și butucul canelat.
  'disc-ambreiaj': () => [strunjit([[0.25, 0], [0.4, 0], [0.4, 0.05], [0.25, 0.05], [0.25, 0]], M.rugina, [0, 0, 0], 'z', 64), deJur(16, 0.325, (x, y, a) => cutie(0.15, 0.008, 0.004, M.lucios, [x, y, 0.051], [0, 0, a])), strunjit([[0.06, 0.015], [0.26, 0.015], [0.26, 0.035], [0.06, 0.035]], M.otelInchis, [0, 0, 0], 'z', 48),
    deJur(4, 0.17, (x, y, a) => { const g = grup(strunjit(sir(11, (i) => [i % 2 ? 0.034 : 0.022, (i - 5) * 0.0105]), M.galben, [0, 0, 0], 'x', 12)); g.position.set(x, y, 0.045); g.rotation.z = a + Math.PI / 2; return g; }), strunjit([[0.05, 0], [0.09, 0], [0.09, 0.09], [0.05, 0.09], [0.05, 0]], M.prelucrat, [0, 0, 0], 'z', 32), deJur(12, 0.05, (x, y, a) => cutie(0.014, 0.012, 0.088, M.prelucrat, [x, y, 0.045], [0, 0, a]))],
  // Placa de presiune: capac de tablă cu arcul în formă de petale.
  'placa-presiune': () => [strunjit([[0.24, 0], [0.4, 0], [0.4, 0.03], [0.24, 0.03], [0.24, 0]], M.fier, [0, 0, 0], 'z', 56), strunjit([[0.46, 0.0], [0.46, 0.02], [0.42, 0.03], [0.4, 0.12], [0.3, 0.14], [0.3, 0.125], [0.38, 0.11], [0.4, 0.02]], M.otelInchis, [0, 0, 0], 'z', 56),
    deJur(14, 0.2, (x, y, a) => cutie(0.2, 0.062, 0.012, M.prelucrat, [x, y, 0.145], [0, 0, a])), strunjit([[0.285, 0.14], [0.31, 0.14], [0.31, 0.155], [0.285, 0.155], [0.285, 0.14]], M.prelucrat, [0, 0, 0], 'z', 56), deJur(6, 0.435, (x, y) => surub(0.017, M.auriu, [x, y, 0.024], [0, 0, 1])), deJur(3, 0.36, (x, y, a) => rotunjit(0.06, 0.1, 0.02, 0.008, M.otelInchis, [x, y, 0.13], [0, 0, a]))],
  rulment: () => [rulment(0.09, 0.175, 0.07, 12), strunjit([[0.075, 0.03], [0.12, 0.07], [0.12, 0.12], [0.075, 0.12], [0.075, 0.03]], M.negru, [0, 0, 0], 'z', 36), [-1, 1].map((k) => rotunjit(0.09, 0.07, 0.05, 0.015, M.negru, [k * 0.17, 0, 0.09]))],
  // Clopotul: carcasa cutiei de viteze, cu nervuri și șuruburi pe margine.
  clopot: () => [strunjit([[0.52, 0], [0.62, 0], [0.62, 0.05], [0.56, 0.07], [0.54, 0.24], [0.42, 0.44], [0.34, 0.47], [0.34, 0.54], [0.28, 0.56], [0.12, 0.56], [0.12, 0.62], [0.075, 0.62], [0.075, 0.5], [0, 0.5]], M.aluminiu, [0, 0, 0], 'z', 56), deJur(10, 0.52, (x, y, a) => rotunjit(0.1, 0.028, 0.34, 0.01, M.aluminiu, [x * 0.98, y * 0.98, 0.2], [0, 0, a])), deJur(10, 0.59, (x, y, a) => surub(0.022, M.prelucrat, [0.59 * Math.cos(a + 0.31), 0.59 * Math.sin(a + 0.31), 0.05], [0, 0, 1])),
    deJur(6, 0.31, (x, y) => surub(0.018, M.prelucrat, [x, y, 0.54], [0, 0, 1])), cilindru(0.05, 0.16, M.prelucrat, [0, 0, 0.6], 'z')],

  // Statorul: inelul de tablă cu bobinele de cupru, cât locul din carcasă.
  stator: () => [strunjit([[0.43, -0.62], [0.54, -0.62], [0.54, -0.08], [0.43, -0.08], [0.43, -0.62]], M.otelInchis, [0, 0, 0], 'z', 64), deJur(12, 0.4, (x, y, a) => { const g = grup(cutie(0.09, 0.11, 0.6, M.otelInchis), sir(9, (k) => cutie(0.075, 0.165, 0.05, M.cupru, [0, 0, (k - 4) * 0.062]))); g.position.set(x, y, -0.35); g.rotation.z = a; return g; }), inel(0.47, 0.026, M.portocaliu, [0, 0, -0.06]), sir(3, (i) => { const a = 1.2 + i * 0.25; return teava([[0.47 * Math.cos(a), 0.47 * Math.sin(a), -0.06], [0.5 * Math.cos(a), 0.5 * Math.sin(a), 0]], 0.02, M.portocaliu, 6, 10); })],
  // Rotorul: tole de oțel, magneți și axul lung.
  rotor: () => [cilindru(0.3, 0.52, M.otelInchis, [0, 0, -0.36], 'z', 0.3, 48), sir(4, (i) => { const a = (i * Math.PI) / 2; return rotunjit(0.28, 0.07, 0.53, 0.025, i % 2 ? M.albastru : M.rosu, [0.285 * Math.cos(a), 0.285 * Math.sin(a), -0.36], [0, 0, a + Math.PI / 2]); }), strunjit([[0, -0.68], [0.085, -0.68], [0.085, -0.1], [0.11, -0.1], [0.11, -0.05], [0.08, -0.05], [0.08, 0.1], [0, 0.1]], M.prelucrat, [0, 0, 0], 'z', 32), cilindru(0.045, 0.01, M.lucios, [0, 0, 0.1], 'z')],
  'rulment-motor': () => rulment(0.08, 0.19, 0.08, 9),
  'capac-motor': () => [strunjit([[0.2, 0.02], [0.69, 0], [0.69, 0.05], [0.6, 0.07], [0.4, 0.1], [0.3, 0.16], [0.2, 0.17], [0.2, 0.02]], M.aluminiu, [0, 0, 0], 'z', 64), deJur(12, 0.645, (x, y) => surub(0.024, M.prelucrat, [x, y, 0.05], [0, 0, 1])), deJur(8, 0.46, (x, y, a) => rotunjit(0.26, 0.03, 0.05, 0.01, M.aluminiu, [x, y, 0.09], [0, 0, a]))],
  simering: () => [strunjit([[0.1, 0], [0.2, 0], [0.2, 0.04], [0.17, 0.05], [0.11, 0.035], [0.1, 0]], M.portocaliu, [0, 0, 0], 'z', 48), inel(0.115, 0.012, M.crom, [0, 0, 0.03])],
  // Planetara: burduf de cauciuc, ax și flanșa pentru roată.
  osie: () => seInvarte(grup(cilindru(0.055, 0.9, M.prelucrat, [0, 0, 0.5], 'z'), strunjit([[0.09, -0.02], [0.17, 0], [0.17, 0.08], ...sir(5, (i) => [[0.165 - i * 0.018, 0.1 + i * 0.045], [0.125 - i * 0.012, 0.123 + i * 0.045]]).flat(), [0.065, 0.34], [0.065, 0.38]], M.cauciuc, [0, 0, 0], 'z'), cilindru(0.176, 0.02, M.prelucrat, [0, 0, 0.06], 'z'),
    strunjit([[0.06, 0.8], [0.13, 0.83], [0.15, 0.96], [0.24, 0.98], [0.25, 1.0], [0.25, 1.05], [0.12, 1.06], [0.1, 1.1], [0, 1.1]], M.fier, [0, 0, 0], 'z'), deJur(5, 0.185, (x, y) => surub(0.026, M.prelucrat, [x, y, 1.05], [0, 0, 1]))), 10),
};

// Unde stă fiecare (`z`), cât de mare e pe tavă (`mare`) și cât o mutăm acolo, ca să fie pe mijloc. `fel` se repetă la două motoare: rulmentul.
const STA = { ventilator: [0.03], 'fulie-spate': [0.27, 0.2], curea: [0.33, 0.62, [0, 0.14]], 'fulie-fata': [0.345, 0.2], saiba: [0.39, 0.2], piulita: [0.41, 0.24], volanta: [0.05, 0.54], 'rulment-mic': [0.09, 0.14], 'disc-ambreiaj': [0.14, 0.44], 'placa-presiune': [0.19, 0.48], rulment: [0.34, 0.22], clopot: [0, 0.64],
  stator: [0, 0.6, [-0.05, 0.03]], rotor: [0, 0.42, [-0.09, 0.03]], 'rulment-motor': [0, 0.22], 'capac-motor': [0.02, 0.7], simering: [0.17, 0.24], osie: [0.18, 0.62, [0.12, 0.04]] };
export function bucataMare(fel, d) {
  const forma = d.electric && fel === 'rulment' ? 'rulment-motor' : fel, [z, mare, muta] = STA[forma];
  return Object.assign(FORME[forma] ? topeste(grup(FORME[forma]())) : bucataDinStiva(fel), { fel, z, mare, muta });
}
