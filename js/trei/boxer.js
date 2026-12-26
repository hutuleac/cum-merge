// Boxerul cu șase cilindri al lui Porsche 911, răcit cu aer: trei cilindri pe stânga, trei pe dreapta, culcați. Tăiat pe sus, ca să se vadă pistoanele cum se depărtează și se apropie doi câte doi.
// Arborele stă de-a lungul lui x, cu volanta spre botul mașinii (+x) și ventilatorul spre spate. Fiecare rând e un șir de cilindri ca la motorul obișnuit, culcat: y-ul lui e în afară, z-ul lui în sus.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, cilindru, inel, strunjit, teava, grup, sir, deJur, topeste } from './unelte.js';
import { jumatate, chiulasa, axulCuCame, cilindrul, miscaCilindrul, TAIAT } from './motor-piese.js';
import { M4 } from '../turatie.js';
import { DECALAJE } from '../cilindru.js';

const RAD = Math.PI / 180, P = Math.PI / 2, X3 = [-1, 0, 1].map((k) => k * M4.pas), LAT = 2.06, DECAL = 0.09, CAME = 1.62, VENT = { x: -1.42, y: 0.62, r: 0.5 };
const vopsit = (m, plus) => Object.assign(m.clone(), plus);
const ALAMA = vopsit(M.auriu, { side: 2 }), ALUMINIU = vopsit(M.aluminiu, { side: 2 }), ROSU = TAIAT;

export function boxerul() {
  const cald = vopsit(M.rugina, { side: 2, emissive: new T.Color('#ff2402'), emissiveIntensity: 0 }), lumina = new T.PointLight('#ff9a3c', 0, 2.2, 1.6), g = new T.Group();
  // Un rând: cămășile cu aripioare de răcire, chiulasa cu supape și axul cu came.
  const randul = (semn, dec) => {
    const r = new T.Group(), fix = topeste(grup(
      chiulasa(false, X3, LAT, sir(4, (i) => (i - 1.5) * M4.pas)),
      X3.map((x) => [jumatate([[0.25, 0.4], [0.268, 0.4], [0.268, 0.94], [0.25, 0.94]], ALUMINIU, [x, 0, 0], 'y'), [-1, 1].map((k) => cutie(0.016, 0.54, 0.008, ROSU, [x + k * 0.259, 0.67, 0.002])),
        sir(8, (i) => jumatate([[0.262, 0.46 + i * 0.062], [0.322, 0.46 + i * 0.062], [0.322, 0.474 + i * 0.062], [0.262, 0.474 + i * 0.062]], ALUMINIU, [x, 0, 0], 'y', 24))]),
      X3.map((x) => teava([[x + 0.115, 1.1, -0.22], [x + 0.1, 1.08, -0.5], [x * 0.6 - 0.2, 0.8, -0.66], [-1.0, 0.72, -0.7]], 0.058, cald, 22, 10)), teava([[-0.9, 0.72, -0.7], [-1.45, 0.72, -0.7], [-1.62, 0.72, -0.6]], 0.085, cald, 14, 12),
    )), came = axulCuCame(X3, dec, -1.12, 1.12);
    came.position.y = CAME;
    r.add(fix, came);
    const cil = X3.map((x, i) => cilindrul(r, x, dec[i]));
    // y → în afară, z → în sus; rândul de aproape e oglindit
    const o = new T.Group();
    r.applyMatrix4(new T.Matrix4().set(1, 0, 0, 0, 0, 0, 1, 0, 0, semn, 0, 0, 0, 0, 0, 1));
    o.add(r); o.position.x = semn * DECAL;
    return { o, came, cil, semn, dec };
  };
  const D = DECALAJE[6], randuri = [randul(-1, D.slice(0, 3)), randul(1, D.slice(3))];
  // Arborele: șase manetoane, câte două față în față.
  const ax = topeste(grup(
    cilindru(0.075, 0.42, M.prelucrat, [-1.24, 0, 0], 'x'), cilindru(0.075, 0.3, M.prelucrat, [1.2, 0, 0], 'x'), [-1, 1].map((k) => cilindru(0.075, 0.14, M.prelucrat, [k * 0.33, 0, 0], 'x')),
    randuri.flatMap(({ semn, dec }) => X3.map((x, i) => { const q = grup(cilindru(0.058, 0.13, M.prelucrat, [x + semn * DECAL, 0, semn * M4.r], 'x'), [-1, 1].map((k) => { const b = cilindru(0.115, 0.035, M.otelInchis, [x + semn * DECAL + k * 0.08, 0, semn * 0.1], 'x'); b.scale.x = 2.1; return b; })); q.rotation.x = dec[i] * RAD; return q; })),
    strunjit([[0, 1.32], [0.2, 1.32], [0.4, 1.34], [0.445, 1.32], [0.445, 1.42], [0, 1.42]], M.prelucrat, [0, 0, 0], 'x', 56), deJur(56, 0.452, (a, b, q) => cutie(0.06, 0.026, 0.02, M.fier, [1.37, a, b], [q, 0, 0])),
    cilindru(0.17, 0.08, M.negru, [VENT.x, 0, 0], 'x')));
  // Carterul: jumătatea de jos.
  const carter = grup(jumatate([[0.34, -1.06], [0.37, -1.06], [0.37, 1.1], [0.34, 1.1]], ALUMINIU, [0, 0, 0], 'x'), sir(5, (i) => jumatate([[0.37, -0.96 + i * 0.49], [0.4, -0.96 + i * 0.49], [0.4, -0.93 + i * 0.49], [0.37, -0.93 + i * 0.49]], ALUMINIU, [0, 0, 0], 'x')));
  carter.rotation.x = -P;
  // Ventilatorul: suflă aer peste aripioare. Îl trage cureaua de la arbore.
  const pale = topeste(grup(cilindru(0.15, 0.14, M.negru, [0, 0, 0], 'x'), sir(11, (i) => { const q = grup(cutie(0.02, 0.31, 0.13, ALAMA, [0, 0.3, 0], [0, 0.75, 0])); q.rotation.x = (i / 11) * 2 * Math.PI; return q; })));
  pale.position.set(VENT.x, VENT.y, 0);
  const fix = topeste(grup(carter, inel(VENT.r, 0.035, ALUMINIU, [VENT.x, VENT.y, 0], [0, P, 0]), [-1, 1].map((k) => cutie(0.03, VENT.y - 0.05, 0.02, M.cauciuc, [VENT.x - 0.02, VENT.y / 2, k * 0.155]))));
  const bloc = grup(fix, ax, randuri.map((r) => r.o), pale, lumina);
  g.add(bloc);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return {
    g, bloc, lumina,
    doarBlocul() {}, demaror() {}, turbina() {},
    incalzeste(v) { cald.emissiveIntensity = 0.62 * v * v; },
    pune(u, arde) {
      ax.rotation.x = u * RAD; pale.rotation.x = 1.6 * u * RAD;
      lumina.intensity = 0;
      for (const { came, cil, semn } of randuri) {
        came.rotation.x = (u * RAD) / 2;
        for (const c of cil) { const foc = miscaCilindrul(c, u + c.d, arde, false, false, -semn); if (foc) { lumina.position.set(c.x + semn * DECAL, 0.35, semn * foc.y); lumina.intensity = foc.tare; } }
      }
    },
  };
}
