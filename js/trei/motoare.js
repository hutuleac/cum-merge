// Trei motoare adevărate, văzute din afară: șase cilindri culcați, șase în linie și unul electric.
import { M, cutie, cilindru, inel, teava, grup, corp, sir } from './unelte.js';
import * as T from '../../lib/three.min.js';

const seInvarte = (g, viteza, axa = 'z') => { g.userData.invarte = { viteza, axa }; return g; };

// Piesele au spatele la z = 0 și ies spre +z, ca să se prindă toate la fel.
export const PIESE = {
  ventilator() {
    const palete = sir(11, (i) => { const p = cutie(0.13, 0.4, 0.025, M.aluminiu, [0, 0.33, 0.1], [0, 0.6, 0]), g = grup(p); g.rotation.z = (i * 2 * Math.PI) / 11; return g; });
    const rotor = seInvarte(grup(palete, cilindru(0.17, 0.2, M.negru, [0, 0, 0.1], 'z'), cilindru(0.07, 0.06, M.crom, [0, 0, 0.23], 'z', 0.07, 6)), 14);
    return grup(rotor, inel(0.56, 0.045, M.negru, [0, 0, 0.1]));
  },
  filtru() {
    return grup(cilindru(0.24, 0.5, M.galben, [0, 0, 0.3], 'z'), inel(0.235, 0.025, M.negru, [0, 0, 0.05]), sir(12, (i) => { const a = (i * Math.PI) / 6; return cutie(0.05, 0.05, 0.14, M.galben, [0.235 * Math.cos(a), 0.235 * Math.sin(a), 0.47], [0, 0, a]); }), cilindru(0.19, 0.03, M.alb, [0, 0, 0.56], 'z'));
  },
  bujie() {
    return grup(cilindru(0.05, 0.14, M.crom, [0, 0, 0.05], 'z'), cilindru(0.13, 0.12, M.crom, [0, 0, 0.2], 'z', 0.13, 6), cilindru(0.085, 0.34, M.alb, [0, 0, 0.42], 'z', 0.06), cilindru(0.045, 0.1, M.crom, [0, 0, 0.63], 'z'));
  },
  cablu() {
    return grup(cutie(0.42, 0.26, 0.2, M.portocaliu, [0, 0, 0.12]), cutie(0.3, 0.16, 0.12, M.negru, [0, 0, 0.0]), teava([[-0.1, 0, 0.2], [-0.12, -0.02, 0.4], [-0.3, -0.25, 0.5], [-0.62, -0.42, 0.42]], 0.06, M.portocaliu), teava([[0.1, 0, 0.2], [0.08, -0.02, 0.45], [-0.15, -0.36, 0.55], [-0.6, -0.58, 0.42]], 0.06, M.portocaliu));
  },
};

// Ce se vede la locul gol, după piesa care lipsește.
const MUFE = {
  ventilator: () => grup(inel(0.6, 0.05, M.fier, [0, 0, -0.02]), cilindru(0.6, 0.02, M.negru, [0, 0, -0.03], 'z'), cilindru(0.06, 0.16, M.crom, [0, 0, 0.04], 'z')),
  filtru: () => grup(cilindru(0.26, 0.06, M.aluminiu, [0, 0, -0.03], 'z'), cilindru(0.2, 0.02, M.negru, [0, 0, 0.005], 'z'), cilindru(0.07, 0.12, M.crom, [0, 0, 0.05], 'z')),
  cablu: () => grup(cutie(0.46, 0.3, 0.05, M.aluminiu, [0, 0, -0.02]), cutie(0.34, 0.2, 0.02, M.negru, [0, 0, 0.01]), sir(2, (i) => cilindru(0.045, 0.05, M.portocaliu, [i ? 0.09 : -0.09, 0, 0.03], 'z'))),
};

// Doi cilindri față în față, de trei ori: motorul lat și jos al mașinii sport.
function boxer() {
  const parti = [cutie(1.05, 0.85, 2.5, M.aluminiu), cutie(0.8, 0.12, 2.1, M.fier, [0, -0.46, 0]), sir(6, (i) => cutie(1.09, 0.89, 0.05, M.fier, [0, 0, -1.05 + i * 0.42])),
    cilindru(0.48, 0.16, M.fier, [0, 0, 1.32], 'z'), cilindru(0.4, 0.1, M.negru, [0, 0, 1.42], 'z'), sir(8, (i) => cilindru(0.035, 0.05, M.crom, [0.3 * Math.cos(i * 0.785), 0.3 * Math.sin(i * 0.785), 1.48], 'z'))];
  for (const s of [-1, 1]) {
    for (const z of [-0.75, 0, 0.75]) {
      parti.push(cilindru(0.27, 0.8, M.fier, [s * 0.9, 0, z], 'x'), sir(7, (i) => cilindru(0.35, 0.035, M.aluminiu, [s * (0.6 + i * 0.09), 0, z], 'x')),
        cutie(0.2, 0.66, 0.68, M.aluminiu, [s * 1.3, 0, z]),
        cilindru(0.06, 0.2, M.alb, [s * 1.36, 0.36, z]), teava([[s * 1.36, 0.45, z], [s * 1.25, 0.72, z], [s * 0.6, 0.78, z * 0.7], [s * 0.35, 0.7, z * 0.5]], 0.025, M.rosu),
        teava([[s * 0.3, 0.86, z * 0.8], [s * 0.72, 0.95, z], [s * 1.12, 0.66, z], [s * 1.2, 0.3, z]], 0.1, M.aluminiu),
        teava([[s * 1.25, -0.3, z], [s * 1.2, -0.62, z], [s * 0.95, -0.7, z - 0.3], [s * 0.8, -0.7, -1.2]], 0.075, M.rugina));
    }
    parti.push(cutie(0.2, 0.5, 2.3, M.negru, [s * 1.48, 0, 0]), sir(6, (i) => cilindru(0.045, 0.05, M.crom, [s * 1.59, i % 2 ? 0.17 : -0.17, -0.95 + Math.floor(i / 2) * 0.95], 'x')));
  }
  parti.push(cilindru(0.32, 1.8, M.negru, [0, 0.9, 0.2], 'z'), cilindru(0.66, 0.24, M.rosu, [0, 0.72, -1.3], 'z'), cilindru(0.24, 1.9, M.crom, [0, -0.72, -1.5], 'x'), sir(2, (i) => cilindru(0.09, 0.4, M.crom, [i ? 0.75 : -0.75, -0.78, -1.75], 'z')));
  parti.push(seInvarte(grup(cilindru(0.26, 0.1, M.fier, [0, 0, 0], 'z'), sir(3, (i) => { const a = i * 2.09; return cilindru(0.05, 0.12, M.negru, [0.14 * Math.cos(a), 0.14 * Math.sin(a), 0], 'z'); })), 9));
  parti.at(-1).position.set(0, -0.14, -1.36);
  parti.push(teava([[-0.26, -0.14, -1.37], [-0.2, 0.3, -1.37], [-0.12, 0.6, -1.37]], 0.03, M.cauciuc), teava([[0.26, -0.14, -1.37], [0.2, 0.3, -1.37], [0.12, 0.6, -1.37]], 0.03, M.cauciuc));
  return parti;
}

// Șase cilindri unul după altul: motorul lung al berlinei.
function inLinie() {
  const x = sir(6, (i) => -1.12 + i * 0.44);
  const parti = [cutie(2.75, 0.85, 0.72, M.aluminiu, [0, -0.1, 0]), cutie(2.7, 0.3, 0.8, M.fier, [0, 0.46, 0]), cutie(2.65, 0.2, 0.62, M.negru, [0, 0.7, 0]), cutie(2.3, 0.32, 0.6, M.negru, [0.1, -0.68, 0]),
    sir(7, (i) => cutie(0.035, 0.74, 0.76, M.fier, [-1.34 + i * 0.446, -0.1, 0])),
    x.map((q) => [cutie(0.2, 0.12, 0.24, M.fier, [q, 0.84, 0]), cilindru(0.05, 0.12, M.crom, [q, 0.93, 0]), teava([[q, 0.92, 0.02], [q + 0.03, 1.05, 0.12], [q, 0.98, 0.36], [q, 0.8, 0.42]], 0.022, M.albastru)]),
    // Aerul intră pe o parte, fumul iese pe cealaltă.
    x.map((q) => teava([[q, 0.46, 0.38], [q, 0.56, 0.66], [q, 0.4, 0.9], [q, 0.12, 0.92]], 0.095, M.aluminiu)), cilindru(0.19, 2.75, M.albastru, [0, 0.06, 0.95], 'x'), cilindru(0.14, 0.3, M.negru, [-1.5, 0.06, 0.95], 'x'),
    x.map((q) => teava([[q, 0.44, -0.38], [q, 0.44, -0.58], [q * 0.8 - 0.2, 0.24, -0.66]], 0.07, M.rugina)), cilindru(0.1, 1.95, M.rugina, [-0.2, 0.2, -0.66], 'x'), teava([[-0.75, 0.2, -0.66], [-0.85, -0.2, -0.68], [-0.8, -0.8, -0.5]], 0.11, M.rugina),
    cilindru(0.5, 0.5, M.fier, [1.62, -0.12, 0], 'x', 0.34)];
  // Curelele din față.
  const roata = (y, z, r, v) => { const g = seInvarte(grup(cilindru(r, 0.12, M.fier, [0, 0, 0], 'x'), cilindru(r * 0.35, 0.15, M.crom, [0, 0, 0], 'x'), sir(3, (i) => cilindru(r * 0.14, 0.14, M.negru, [0, r * 0.62 * Math.cos(i * 2.09), r * 0.62 * Math.sin(i * 2.09)], 'x'))), v, 'x'); g.position.set(-1.47, y, z); return g; };
  parti.push(roata(-0.34, 0, 0.27, 9), roata(0.32, 0.12, 0.2, 12), roata(0.02, 0.4, 0.13, 18), teava([[-1.47, -0.45, -0.25], [-1.47, 0, -0.18], [-1.47, 0.4, -0.06], [-1.47, 0.53, 0.14], [-1.47, 0.36, 0.34], [-1.47, 0.02, 0.54], [-1.47, -0.4, 0.26], [-1.47, -0.62, 0]], 0.028, M.cauciuc));
  return parti;
}

// Motorul electric: un cilindru, o cutie cu electronică și două osii. Fără benzină, fără fum.
function electric() {
  const rotor = (s) => { const g = seInvarte(grup(cilindru(0.09, 1.1, M.crom, [s * 0.6, 0, 0], 'x'), cilindru(0.18, 0.24, M.negru, [s * 0.2, 0, 0], 'x', 0.12), cilindru(0.24, 0.08, M.fier, [s * 1.15, 0, 0], 'x'), sir(5, (i) => cilindru(0.035, 0.12, M.crom, [s * 1.19, 0.16 * Math.cos(i * 1.257), 0.16 * Math.sin(i * 1.257)], 'x'))), 10, 'x'); g.position.x = s * 0.85; return g; };
  return [cilindru(0.62, 1.25, M.aluminiu, [-0.25, 0, 0], 'x', 0.62, 48), sir(9, (i) => cilindru(0.66, 0.035, M.fier, [-0.77 + i * 0.13, 0, 0], 'x', 0.66, 48)), cilindru(0.52, 0.12, M.negru, [-0.93, 0, 0], 'x'),
    cutie(0.5, 1.05, 1.15, M.aluminiu, [0.62, 0, 0.08]), sir(6, (i) => cilindru(0.045, 0.06, M.crom, [0.89, 0.4 - (i % 3) * 0.4, i < 3 ? 0.5 : -0.36], 'x')), rotor(-1), rotor(1),
    cutie(1.5, 0.42, 1.05, M.fier, [-0.1, 0.86, 0]), cutie(1.3, 0.05, 0.86, M.negru, [-0.1, 1.09, 0]), sir(6, (i) => cutie(0.06, 0.09, 0.8, M.aluminiu, [-0.6 + i * 0.2, 1.14, 0])),
    sir(3, (i) => teava([[-0.5 + i * 0.25, 0.8, 0.52], [-0.5 + i * 0.25, 0.8, 0.78], [-0.5 + i * 0.25, 0.4, 0.84], [-0.5 + i * 0.25, 0.1, 0.62]], 0.055, M.portocaliu)), sir(4, (i) => cutie(0.16, 0.34, 0.16, M.negru, [-0.8 + (i % 2) * 1.35, -0.72, i < 2 ? 0.35 : -0.35]))];
}

const FEL = { sport: boxer, berlina: inLinie, otel: electric };

// Motorul fără o piesă. `loc` ține mufa goală, cu +z spre afară; acolo se prinde piesa.
export function motor({ id, loc: [x, y, z], normala, buna, raza }) {
  const tot = grup(FEL[id]()), loc = grup(MUFE[buna]());
  loc.position.set(x, y, z);
  loc.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...normala));
  const lumina = corp(new T.TorusGeometry(raza + 0.13, 0.045, 12, 48), new T.MeshBasicMaterial({ color: '#ffd23c', transparent: true, opacity: 0.9 }), [0, 0, 0.06]);
  lumina.castShadow = lumina.receiveShadow = false;
  loc.add(lumina);
  tot.add(loc);
  return { tot, loc, lumina };
}
