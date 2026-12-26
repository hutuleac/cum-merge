// Tractorul, combina, camionul și ce se leagă de tractor. Botul spre +x, roțile pe y = 0; `mergi(x)` le rostogolește.
import { S, T, grup, cutie, cilindru, corp, sir, topeste } from './santier.js';
import { rotunjit, M, teava } from './unelte.js';

const verde = new T.MeshStandardMaterial({ color: '#3c8f3a', roughness: 0.4, metalness: 0 }), rosu = new T.MeshStandardMaterial({ color: '#cf3527', roughness: 0.4, metalness: 0 }), galben = S.galben, cauciuc = S.negru, sticla = S.sticla;
function roata(r, lat, x, z, janta = galben) {
  const g = topeste(grup(cilindru(r, lat, cauciuc, [0, 0, 0], 'z', r, 28), cilindru(r * 0.6, lat + 0.03, janta, [0, 0, 0], 'z', r * 0.6, 20), cilindru(r * 0.18, lat + 0.07, cauciuc, [0, 0, 0], 'z', r * 0.18, 12),
    sir(14, (i) => { const u = (i / 14) * 6.283; return cutie(r * 0.16, r * 0.1, lat + 0.02, cauciuc, [Math.cos(u) * r, Math.sin(u) * r, 0], [0, 0, u + Math.PI / 2]); }), sir(5, (i) => { const u = (i / 5) * 6.283; return cutie(r * 0.14, r * 0.14, lat + 0.05, cauciuc, [Math.cos(u) * r * 0.4, Math.sin(u) * r * 0.4, 0], [0, 0, u]); })));
  g.position.set(x, r, z);
  g.r = r;
  return g;
}
// Trupul tremură puțin cât merge; roțile se învârt după drum.
function vehicul(trup, roti, plus = {}) {
  const c = grup(topeste(grup(trup))), tot = grup(c, ...roti), g = Object.assign(tot, {
    caroserie: c, roti,
    rostogoleste(d) { for (const r of roti) r.rotation.z -= d / r.r; c.position.y = Math.abs(d) > 0.001 ? Math.sin(performance.now() / 38) * 0.012 : 0; },
    ...plus,
  });
  return g;
}
export const tractor = () => vehicul([
  rotunjit(1.15, 0.5, 0.62, 0.12, verde, [0.62, 0.92, 0]), cutie(0.06, 0.34, 0.5, cauciuc, [1.2, 0.9, 0]), [-1, 1].map((k) => cilindru(0.075, 0.05, M.lumina, [1.21, 1.02, k * 0.2], 'x', 0.075, 14)),
  rotunjit(0.95, 0.4, 0.8, 0.08, verde, [-0.42, 0.86, 0]), cutie(0.8, 0.85, 0.78, sticla, [-0.36, 1.45, 0]), rotunjit(1, 0.1, 0.96, 0.05, verde, [-0.36, 1.92, 0]), [[-0.74, -0.38], [-0.74, 0.38], [0.03, -0.38], [0.03, 0.38]].map(([x, z]) => cutie(0.06, 0.88, 0.06, verde, [x, 1.45, z])),
  cilindru(0.045, 0.6, cauciuc, [0.7, 1.4, -0.16], 'y', 0.045, 12), [-1, 1].map((k) => corp(new T.TorusGeometry(0.62, 0.05, 8, 18, 2.4), verde, [-0.5, 0.56, k * 0.55], [0, 0, 0.35])), cutie(0.5, 0.12, 0.14, S.tabla, [-1.05, 0.5, 0]),
], [roata(0.56, 0.3, -0.5, -0.56), roata(0.56, 0.3, -0.5, 0.56), roata(0.34, 0.22, 0.78, -0.45), roata(0.34, 0.22, 0.78, 0.45)]);

export function combina() {
  const tambur = topeste(grup(cilindru(0.05, 2, S.tabla, [0, 0, 0], 'z', 0.05, 8), sir(6, (i) => { const u = (i / 6) * 6.283; return [cutie(0.05, 0.05, 1.9, galben, [Math.cos(u) * 0.36, Math.sin(u) * 0.36, 0]), [-0.92, 0, 0.92].map((z) => cutie(0.36, 0.03, 0.03, S.tabla, [Math.cos(u) * 0.18, Math.sin(u) * 0.18, z], [0, 0, u]))]; })));
  tambur.position.set(1.72, 0.55, 0);
  const boabe = cutie(1.15, 0.5, 0.9, new T.MeshStandardMaterial({ color: '#e9b63c', roughness: 0.9 }), [-0.6, 1.85, 0]);
  boabe.visible = false;
  const g = vehicul([
    rotunjit(2, 0.9, 1.1, 0.12, rosu, [-0.45, 1.2, 0]), rotunjit(0.75, 0.85, 1, 0.08, sticla, [0.75, 1.75, 0]), rotunjit(0.85, 0.09, 1.1, 0.04, rosu, [0.75, 2.2, 0]), [[0.42, -0.46], [0.42, 0.46], [1.08, -0.46], [1.08, 0.46]].map(([x, z]) => cutie(0.06, 0.85, 0.06, rosu, [x, 1.75, z])),
    [-1, 1].map((k) => [cutie(1.35, 0.42, 0.06, rosu, [-0.6, 1.84, k * 0.5]), cutie(0.06, 0.42, 1, rosu, [-0.6 + k * 0.66, 1.84, 0])]), cutie(0.9, 0.3, 0.5, rosu, [1, 0.62, 0], [0, 0, -0.35]),
    cutie(0.5, 0.08, 2.1, S.tabla, [1.6, 0.14, 0]), cutie(0.06, 0.55, 2.1, rosu, [1.3, 0.42, 0]), [-1, 1].map((k) => cutie(0.8, 0.45, 0.05, rosu, [1.65, 0.36, k * 1.05])), teava([[-0.4, 1.9, -0.55], [-0.5, 2.3, -0.8], [-0.9, 2.45, -1.5]], 0.1, galben, 12, 8),
  ], [roata(0.55, 0.36, 0.5, -0.68), roata(0.55, 0.36, 0.5, 0.68), roata(0.32, 0.24, -1.15, -0.5), roata(0.32, 0.24, -1.15, 0.5)]);
  g.add(tambur, boabe);
  const { rostogoleste } = g;
  return Object.assign(g, { rostogoleste(d) { rostogoleste(d); tambur.rotation.z -= d * 2.2; }, plin(k) { boabe.visible = k > 0.02; boabe.scale.y = Math.max(0.05, k); boabe.position.y = 1.62 + 0.27 * k; } });
}
// Ce se leagă de tractor: cârligul e în origine, unealta stă în spate, spre −x.
const bara = () => cutie(0.7, 0.09, 0.12, S.tabla, [-0.3, 0.5, 0]);
export const plugul = () => vehicul([bara(), cutie(0.12, 0.12, 1.5, rosu, [-0.62, 0.55, 0]), sir(4, (i) => [cutie(0.1, 0.5, 0.08, rosu, [-0.66, 0.34, -0.6 + i * 0.4]), cutie(0.36, 0.3, 0.06, S.tabla, [-0.72, 0.13, -0.56 + i * 0.4], [0, 0.55, 0.35])])], []);
export const semanatoarea = () => vehicul([bara(), rotunjit(0.5, 0.42, 1.5, 0.08, S.albastru, [-0.7, 0.85, 0]), cutie(0.54, 0.05, 1.54, S.galben, [-0.7, 1.08, 0]), sir(5, (i) => cilindru(0.04, 0.55, S.tabla, [-0.75, 0.42, -0.6 + i * 0.3], 'y', 0.05, 8))], [roata(0.3, 0.12, -0.7, -0.86, S.albastru), roata(0.3, 0.12, -0.7, 0.86, S.albastru)]);
export const remorca = (m = S.scandura) => {
  const boabe = corp(new T.SphereGeometry(1, 18, 8, 0, 6.283, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: '#e9b63c', roughness: 0.9 }), [-1.35, 0.85, 0]);
  boabe.scale.set(0.82, 0.4, 0.52); boabe.visible = false;
  const g = vehicul([bara(), cutie(1.8, 0.1, 1.2, S.scandura2, [-1.35, 0.6, 0]), [-1, 1].map((k) => [cutie(1.8, 0.42, 0.07, m, [-1.35, 0.85, k * 0.58]), cutie(0.07, 0.42, 1.2, m, [-1.35 + k * 0.88, 0.85, 0])])], [roata(0.32, 0.18, -1.5, -0.7, S.rosu), roata(0.32, 0.18, -1.5, 0.7, S.rosu)]);
  g.add(boabe);
  return Object.assign(g, { boabe });
};
export const UNELTE = { plug: plugul, semanatoare: semanatoarea, remorca };
export const camion = () => vehicul([
  rotunjit(0.95, 1, 1.25, 0.12, S.albastru, [1.25, 1.02, 0]), cutie(0.5, 0.42, 1.1, sticla, [1.5, 1.28, 0]), [-1, 1].map((k) => [cilindru(0.09, 0.05, M.lumina, [1.74, 0.75, k * 0.42], 'x', 0.09, 14), cutie(2.5, 0.35, 0.07, S.scandura, [-0.55, 0.98, k * 0.62])]), cutie(2.6, 0.12, 1.3, S.scandura2, [-0.55, 0.75, 0]), cutie(0.07, 0.35, 1.3, S.scandura, [-1.8, 0.98, 0]), cutie(3.2, 0.14, 0.7, cauciuc, [0, 0.58, 0]),
], [roata(0.36, 0.24, 1.15, -0.55, S.tabla), roata(0.36, 0.24, 1.15, 0.55, S.tabla), roata(0.36, 0.24, -1.1, -0.55, S.tabla), roata(0.36, 0.24, -1.1, 0.55, S.tabla)]);
