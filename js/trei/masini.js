// Trei mașini recognoscibile după siluetă. Fără sigle și nume de mărci. Botul e spre +x.
import { M, cutie, cilindru, inel, grup, profil, corp, sir } from './unelte.js';
import * as T from '../../lib/three.min.js';

function roata(r, lat, spite, m) {
  const g = grup(cilindru(r, lat, M.cauciuc, [0, 0, 0], 'z', r, 40), cilindru(r * 0.7, lat + 0.01, M.negru, [0, 0, 0], 'z'), inel(r * 0.7, 0.022, m, [0, 0, lat / 2]), inel(r * 0.7, 0.022, m, [0, 0, -lat / 2]),
    sir(spite, (i) => { const a = (i * 2 * Math.PI) / spite; return cutie(r * 0.66, r * 0.17, lat + 0.03, m, [r * 0.36 * Math.cos(a), r * 0.36 * Math.sin(a), 0], [0, 0, a]); }), cilindru(r * 0.16, lat + 0.05, m, [0, 0, 0], 'z'));
  g.userData.roata = r;
  return g;
}
function roti(r, lat, xs, z, spite, m) {
  return xs.flatMap((x) => [z, -z].map((q) => { const g = roata(r, lat, spite, m); g.position.set(x, r, q); return g; }));
}
// Partea de jos a caroseriei, cu locurile roților scobite.
const jos = (s, xs, r, y) => { for (const x of xs) { s.lineTo(x - r, y); s.absarc(x, r * 0.92, r, Math.PI, 0, true); s.lineTo(x + r, y); } };

function sport() {
  const v = M.rosu, xs = [-1.2, 1.22];
  const caroserie = profil((s) => {
    s.moveTo(-1.95, 0.3); jos(s, xs, 0.42, 0.24); s.lineTo(1.85, 0.26);
    s.quadraticCurveTo(2.02, 0.3, 1.98, 0.42); s.quadraticCurveTo(1.8, 0.62, 1.3, 0.72); s.quadraticCurveTo(1.0, 0.79, 0.7, 0.82); s.lineTo(-0.9, 0.86); s.quadraticCurveTo(-1.75, 0.86, -2.02, 0.68); s.quadraticCurveTo(-2.08, 0.45, -1.95, 0.3);
  }, 1.62, v, 0.12);
  const geamuri = profil((s) => { s.moveTo(-1.65, 0.8); s.quadraticCurveTo(-0.85, 1.3, -0.1, 1.31); s.quadraticCurveTo(0.35, 1.3, 0.95, 0.8); s.closePath(); }, 1.26, M.geam, 0.1);
  const plafon = profil((s) => { s.moveTo(-1.85, 0.82); s.quadraticCurveTo(-0.9, 1.37, -0.1, 1.38); s.quadraticCurveTo(0.16, 1.37, 0.34, 1.28); s.lineTo(0.3, 1.24); s.quadraticCurveTo(0.1, 1.31, -0.1, 1.31); s.quadraticCurveTo(-0.85, 1.29, -1.6, 0.8); s.closePath(); }, 1.2, v, 0.03);
  // Aripile din față ies peste capotă și se termină cu farurile rotunde; în spate, șoldurile sunt mai late.
  // Aripile din față ies peste capotă și se termină cu farurile rotunde; în spate, șoldurile sunt puțin mai late.
  const oval = (loc, dim) => { const g = corp(new T.SphereGeometry(1, 36, 24), v, loc); g.scale.set(...dim); return g; };
  const aripi = [-1, 1].flatMap((z) => [oval([1.12, 0.62, z * 0.63], [0.7, 0.22, 0.185]), oval([-1.2, 0.62, z * 0.7], [0.75, 0.26, 0.135]), xs.map((x) => corp(new T.TorusGeometry(0.42, 0.035, 10, 32, Math.PI), v, [x, 0.35, z * 0.79]))]);
  const faruri = [-1, 1].flatMap((z) => { const g = grup(cilindru(0.165, 0.42, v, [-0.2, 0, 0], 'x'), inel(0.15, 0.022, M.crom, [0.025, 0, 0], [0, Math.PI / 2, 0])), f = corp(new T.SphereGeometry(0.142, 24, 16), M.lumina, [0.02, 0, 0]); f.scale.x = 0.45; g.add(f); g.position.set(1.78, 0.665, z * 0.63); g.rotation.z = 0.32; return g; });
  return grup(caroserie, geamuri, plafon, aripi, faruri, cutie(0.06, 0.08, 1.34, M.stop, [-2.18, 0.68, 0]), cutie(0.62, 0.03, 0.92, M.geam, [-0.84, 1.29, 0], [0, 0, 0.33]), cutie(0.06, 0.12, 1.1, M.negru, [2.02, 0.36, 0]), sir(5, (i) => cutie(0.03, 0.03, 0.8, M.negru, [-1.36 - i * 0.075, 1.075 - i * 0.034, 0])), sir(2, (i) => cilindru(0.06, 0.2, M.crom, [-2.05, 0.3, i ? 0.4 : -0.4], 'x')),
    [-1, 1].map((z) => cutie(0.12, 0.1, 0.16, v, [0.62, 0.93, z * 0.88])), roti(0.36, 0.24, xs, 0.74, 5, M.crom));
}

function berlina() {
  const v = M.albastru, xs = [-1.3, 1.32];
  const caroserie = profil((s) => {
    s.moveTo(-2.1, 0.34); jos(s, xs, 0.42, 0.26); s.lineTo(2.08, 0.3);
    s.quadraticCurveTo(2.2, 0.5, 2.14, 0.76); s.quadraticCurveTo(1.7, 0.9, 0.85, 0.93); s.lineTo(-1.35, 0.95); s.lineTo(-2.08, 0.92); s.quadraticCurveTo(-2.18, 0.6, -2.1, 0.34);
  }, 1.66, v, 0.08);
  const geamuri = profil((s) => { s.moveTo(-1.5, 0.92); s.quadraticCurveTo(-1.0, 1.38, -0.7, 1.4); s.lineTo(0.05, 1.41); s.quadraticCurveTo(0.35, 1.38, 0.98, 0.92); s.closePath(); }, 1.36, M.geam, 0.08);
  const plafon = profil((s) => { s.moveTo(-1.0, 1.36); s.quadraticCurveTo(-0.8, 1.46, -0.6, 1.47); s.lineTo(0.05, 1.47); s.quadraticCurveTo(0.2, 1.46, 0.35, 1.37); s.lineTo(0.05, 1.4); s.lineTo(-0.7, 1.4); s.closePath(); }, 1.32, v, 0.03);
  const fata = [-1, 1].flatMap((z) => [cutie(0.06, 0.3, 0.2, M.crom, [2.14, 0.6, z * 0.14]), cutie(0.08, 0.24, 0.14, M.negru, [2.14, 0.6, z * 0.14]), cutie(0.08, 0.13, 0.36, M.lumina, [2.13, 0.68, z * 0.58]), cutie(0.06, 0.13, 0.42, M.stop, [-2.12, 0.76, z * 0.56]), cutie(0.13, 0.1, 0.16, v, [0.72, 1.0, z * 0.9])]);
  return grup(caroserie, geamuri, plafon, fata, [-1, 1].map((z) => cutie(0.05, 0.5, 0.02, v, [-0.32, 1.16, z * 0.675])), cutie(0.08, 0.13, 1.3, M.negru, [2.12, 0.38, 0]), sir(2, (i) => cilindru(0.05, 0.16, M.crom, [-2.14, 0.32, i ? 0.5 : -0.5], 'x')), roti(0.37, 0.24, xs, 0.76, 10, M.aluminiu));
}

function otel() {
  const v = M.otel, xs = [-1.42, 1.42];
  const caroserie = profil((s) => { s.moveTo(-2.25, 0.55); jos(s, xs, 0.5, 0.42); s.lineTo(2.2, 0.5); s.lineTo(2.28, 0.86); s.lineTo(0.2, 1.72); s.lineTo(-2.28, 1.12); s.closePath(); }, 1.78, v, 0);
  const lateral = [-1, 1].map((z) => { const g = profil((s) => { s.moveTo(1.3, 1.16); s.lineTo(0.2, 1.6); s.lineTo(-0.95, 1.33); s.lineTo(-0.75, 1.16); s.closePath(); }, 0.02, M.geam, 0); g.position.z = z * 0.9; return g; });
  // Parbrizul și capota sunt pe același plan înclinat.
  const u = Math.atan2(0.86, 2.08), parbriz = cutie(1.15, 0.02, 1.62, M.geam, [0.2 + 0.72 * Math.cos(u), 1.725 - 0.72 * Math.sin(u), 0], [0, 0, -u]);
  const praguri = [-1, 1].flatMap((z) => [cutie(1.85, 0.16, 0.08, M.negru, [0, 0.47, z * 0.89]), xs.map((x) => { const g = profil((s) => { s.moveTo(x - 0.62, 0.45); s.lineTo(x - 0.36, 0.98); s.lineTo(x + 0.36, 0.98); s.lineTo(x + 0.62, 0.45); s.lineTo(x + 0.5, 0.45); s.lineTo(x + 0.3, 0.87); s.lineTo(x - 0.3, 0.87); s.lineTo(x - 0.5, 0.45); s.closePath(); }, 0.09, M.negru, 0); g.position.z = z * 0.9; return g; })]);
  return grup(caroserie, lateral, parbriz, praguri, cutie(0.04, 0.045, 1.76, M.lumina, [2.28, 0.87, 0]), cutie(0.04, 0.045, 1.76, M.stop, [-2.28, 1.08, 0]), cutie(0.08, 0.2, 1.6, M.negru, [2.22, 0.56, 0]), cutie(0.08, 0.2, 1.6, M.negru, [-2.25, 0.62, 0]), roti(0.45, 0.3, xs, 0.76, 7, M.fier));
}

export const MODELE = { sport, berlina, otel };
// Unde stă motorul în mașina adevărată: în spate, în față, respectiv la osia din spate.
export const LOC_MOTOR = { sport: [-1.5, 0.6, 0], berlina: [1.35, 0.65, 0], otel: [-1.42, 0.5, 0] };
