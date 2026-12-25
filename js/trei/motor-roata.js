// Roata pusă în mișcare de motor și frâna ei: discul în față, la vedere, iar roata în spatele lui, pe același ax.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, inel, strunjit, teava, surub, grup, sir, deJur, topeste } from './unelte.js';

export const ROATA = { x: 4.75, y: 0 };
const P = Math.PI / 2, ETRIER = 0.47, copie = (m, plus) => Object.assign(m.clone(), plus);

// Axul care vine de la volantă până la diferențial (sau între `de` și `la`); grupul din interior se rotește în lungul lui.
export function ax(de = new T.Vector3(1.54, 0, 0), la = new T.Vector3(ROATA.x - 0.2, 0, -0.98)) {
  const dir = la.clone().sub(de), l = dir.length();
  const rotor = topeste(grup(cilindru(0.052, l, M.prelucrat, [0, 0, 0], 'x'), [-1, 1].map((k) => [rotunjit(0.13, 0.16, 0.06, 0.02, M.otelInchis, [k * (l / 2 - 0.05), 0, 0]), rotunjit(0.13, 0.06, 0.16, 0.02, M.otelInchis, [k * (l / 2 - 0.12), 0, 0])]), rotunjit(0.1, 0.03, 0.125, 0.01, M.galben, [0.3, 0, 0])));
  const g = grup(rotor);
  g.position.copy(de).add(la).multiplyScalar(0.5);
  g.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), dir.normalize());
  return { g, rotor };
}

// `loc`: unde stă butucul; fără frână, nu are etrier, plăcuțe și conductă (`axul`: între ce puncte vine axul).
export function roata({ loc: unde = ROATA, frana = true, axul = [] } = {}) {
  const DISC = copie(M.prelucrat, { emissive: new T.Color('#ff3800'), emissiveIntensity: 0, roughness: 0.32 }), LICHID = copie(M.auriu, { emissive: new T.Color('#ff9a1a'), emissiveIntensity: 0 });
  // Ce se rotește odată cu roata: discul găurit, butucul, janta și anvelopa.
  const disc = topeste(grup(strunjit([[0.33, -0.035], [0.545, -0.035], [0.545, 0.035], [0.33, 0.035]], DISC, [0, 0, 0], 'z', 72)));
  const restul = topeste(grup(
    // Doar banda pe care freacă plăcuțele se încinge; mijlocul și marginea rămân reci.
    [[0.2, 0.33], [0.545, 0.56]].map(([d, l]) => strunjit([[d, -0.034], [l, -0.034], [l, 0.034], [d, 0.034]], M.prelucrat, [0, 0, 0], 'z', 72)),
    sir(3, (k) => deJur(12, 0.3 + k * 0.095, (a, b) => { const u = k * 0.17, x = a * Math.cos(u) - b * Math.sin(u), y = a * Math.sin(u) + b * Math.cos(u); return cilindru(0.017, 0.074, M.lucios, [x, y, 0], 'z', 0.017, 10); })),
    strunjit([[0, 0.12], [0.1, 0.12], [0.11, 0.1], [0.2, 0.09], [0.22, 0.06], [0.22, -0.05], [0, -0.05]], M.otelInchis, [0, 0, 0], 'z', 48), deJur(5, 0.15, (a, b) => surub(0.024, M.crom, [a, b, 0.105], [0, 0, 1])), cilindru(0.05, 0.05, M.crom, [0, 0, 0.13], 'z'),
    cilindru(0.075, 0.95, M.prelucrat, [0, 0, -0.5], 'z'),
    strunjit([[0.7, -0.62], [0.74, -0.61], [0.72, -0.56], [0.68, -0.5], [0.68, -0.32], [0.72, -0.27], [0.74, -0.22], [0.7, -0.21], [0.64, -0.3], [0.64, -0.54], [0.7, -0.62]], M.aluminiu, [0, 0, 0], 'z', 64), deJur(5, 0.38, (a, b, t) => rotunjit(0.62, 0.1, 0.07, 0.03, M.aluminiu, [a, b, -0.3], [0, 0, t])), cilindru(0.17, 0.1, M.aluminiu, [0, 0, -0.3], 'z'),
    strunjit([[0.72, -0.62], [0.84, -0.63], [0.94, -0.6], [0.975, -0.55], [0.98, -0.42], [0.975, -0.29], [0.94, -0.24], [0.84, -0.21], [0.72, -0.22]], M.cauciuc, [0, 0, 0], 'z', 72), deJur(48, 0.98, (a, b, t) => cutie(0.02, 0.05, 0.3, M.cauciuc, [a, b, -0.42], [0, 0, t])),
    // Trei semne albe pe anvelopă: după ele se vede cât de repede se învârte.
    deJur(3, 0.86, (a, b, t) => rotunjit(0.12, 0.07, 0.01, 0.004, M.alb, [a, b, -0.206], [0, 0, t]))));
  const seInvarte = grup(disc, restul), a = ax(...axul);
  // Etrierul galben, cu câte un piston și o plăcuță pe fiecare față a discului.
  const placuta = (k) => { const g = topeste(grup(rotunjit(0.2, 0.54, 0.028, 0.02, M.otelInchis, [0, 0, k * 0.036]), rotunjit(0.18, 0.5, 0.036, 0.02, copie(M.fier, { color: new T.Color('#8a6a4a'), roughness: 0.9, metalness: 0.1 }), [0, 0, k * 0.004]), cilindru(0.05, 0.08, M.crom, [0, 0, k * 0.085], 'z'))); g.position.x = ETRIER; return g; };
  const placute = frana ? [placuta(1), placuta(-1)] : [];
  const etrier = !frana ? [] : topeste(grup([1, -1].map((k) => rotunjit(0.24, 0.3, 0.1, 0.035, M.galben, [ETRIER + 0.02, 0, k * 0.23])), [1, -1].map((k) => rotunjit(0.08, 0.07, 0.5, 0.02, M.galben, [ETRIER + 0.15, k * 0.115, 0])), [1, -1].map((k) => cilindru(0.02, 0.5, M.prelucrat, [ETRIER + 0.08, k * 0.17, 0], 'z')), surub(0.022, M.auriu, [ETRIER + 0.05, 0.15, 0.23]), rotunjit(0.08, 0.95, 0.08, 0.015, M.negru, [ETRIER + 0.2, -0.56, -0.12])));
  const conducta = !frana ? [] : teava([[ETRIER + 0.05, 0.17, 0.23], [ETRIER + 0.1, 0.34, 0.26], [ETRIER + 0.3, 0.32, 0.26], [ETRIER + 0.36, -0.2, 0.3], [ETRIER + 0.3, -0.9, 0.4], [ETRIER - 0.4, -1.0, 0.62], [-1.0, -1.02, 0.85], [-1.45, -1.03, 1.1], [-1.5, -1.3, 1.24], [-1.5, -1.8, 1.26]], 0.022, LICHID, 90, 10);
  const fix = topeste(grup(strunjit([[0, -1.24], [0.14, -1.23], [0.24, -1.14], [0.27, -0.98], [0.24, -0.82], [0.12, -0.74], [0.1, -0.7]], M.fier, [0, 0, 0], 'z', 40), deJur(8, 0.27, (x, y) => surub(0.02, M.prelucrat, [x, y, -0.96], [0, 0, 1])), rotunjit(0.14, 1.0 + unde.y, 0.14, 0.02, M.negru, [0, -0.56 - unde.y / 2, -1.0]), rotunjit(0.5, 0.05, 0.4, 0.015, M.negru, [0, -1.03 - unde.y, -0.95])));
  const loc = grup(seInvarte, placute, etrier, conducta, fix);
  loc.position.set(unde.x, unde.y, 0);
  const g = grup(loc, a.g);
  for (const o of [restul, a.rotor, ...placute]) o.traverse((q) => { q.castShadow = false; });
  return {
    g,
    // `u` = cât s-a rotit axul, în radiani; `apasa` = pedala, 0…1; `cald` = discul, 0…1.
    // `sens`: -1 când axul vine dintr-o cutie care îi întoarce sensul.
    pune(u, apasa, cald, sens = 1) {
      a.rotor.rotation.x = sens * u;
      seInvarte.rotation.z = -u / 3; // diferențialul: trei ture de ax la una de roată
      placute.forEach((p, i) => { p.position.z = (i ? -1 : 1) * (0.054 + 0.062 * (1 - Math.min(1, apasa * 1.6))); });
      LICHID.emissiveIntensity = 0.9 * apasa;
      DISC.emissiveIntensity = 0.62 * cald ** 1.5;
    },
    freaca: new T.Vector3(ROATA.x + ETRIER, 0.2, 0.05),
    disc: new T.Vector3(ROATA.x, 0, 0.1),
  };
}
