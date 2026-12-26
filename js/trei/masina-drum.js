// Ce întâlnește „Mașina mea” pe drum (animale, lucrări, semafor, ursul de pe trecere, băltoacă, prag) și ce se vede pe câmp. Toate stau cu baza la x = 0 și se întind spre +x.
import * as T from '../../lib/three.min.js';
import { M, cutie, rotunjit, cilindru, bila, inel, grup, sir, topeste } from './unelte.js';
import { F, plan } from './pista.js';
import { vaca } from './masina-piese.js';
import { ursul } from './casa-urs.js';

const mat = (color, roughness = 0.8, alt) => new T.MeshStandardMaterial({ color, roughness, metalness: 0, ...alt });
const LANA = mat('#f3efe4', 1), GALBEN = mat('#ffc928'), CIOC = mat('#f08a1c'), FAN = mat('#dcb24a', 1), FAN2 = mat('#b98c30', 1), COAJA = mat('#7a4f2e', 1), LEMN = mat('#d9b27c'), APA = mat('#5f93b5', 0.06), ZID = mat('#f2e3c4'), TIGLA = mat('#b8452e'), GEAMURI = mat('#5d7f92', 0.2);
const mobil = (o, x, y, z) => { o.position.set(x, y, z); o.userData.invarte = true; return o; };
// Picioarele se mișcă doar când fuge.
const alearga = (picioare, t, fuge, cat = 0.75) => picioare.forEach((p, i) => { p.rotation.z = fuge ? cat * Math.sin(t * 17 + (i % 3 ? 0 : Math.PI)) : 0; });

function oaie(k) {
  const p = [[-0.3, 0.17], [0.3, 0.17], [-0.3, -0.17], [0.3, -0.17]].map(([x, z]) => mobil(grup(cilindru(0.05, 0.44, F.negru, [0, -0.2, 0], 'y', 0.05, 8)), x, 0.44, z));
  const cap = mobil(grup(rotunjit(0.34, 0.27, 0.24, 0.1, F.negru, [0.12, 0, 0]), bila(0.15, LANA, [-0.02, 0.12, 0]), [-1, 1].map((s) => [bila(0.035, F.alb, [0.2, 0.06, s * 0.11]), bila(0.07, F.negru, [0, 0.04, s * 0.18], [0.6, 0.5, 1])])), 0.55, 0.86, 0);
  const g = topeste(grup(bila(0.42, LANA, [0, 0.76, 0], [1.25, 0.85, 0.85]), sir(16, (i) => { const u = i * 2.4, y = 1 - (i / 15) * 1.3, r = Math.sqrt(1 - Math.min(1, y * y)); return bila(0.17, LANA, [Math.cos(u) * r * 0.45, 0.76 + y * 0.28, Math.sin(u) * r * 0.3]); }), ...p, cap));
  g.scale.setScalar(k);
  return { g, pas(t, fuge) { alearga(p, t, fuge); cap.rotation.z = fuge ? 0.1 : 0.1 * Math.sin(t * 1.7 + k * 9); } };
}

function turma() {
  const l = [oaie(1.15), oaie(0.95), oaie(0.62)];
  [[0.6, 0.25], [1.5, -0.55], [0.5, -0.85]].forEach(([x, z], i) => { l[i].g.position.set(x, 0, z); l[i].g.rotation.y = Math.PI + [0.3, -0.5, 0.2][i]; });
  return { g: grup(l.map((o) => o.g)), pas(t, fuge) { l.forEach((o, i) => { o.pas(t + i, fuge); o.g.position.y = fuge ? 0.1 * Math.abs(Math.sin(t * 9 + i)) : 0; }); } };
}
function rate() {
  const una = () => topeste(grup(bila(0.2, GALBEN, [0, 0.24, 0], [1.3, 0.85, 0.9]), bila(0.13, GALBEN, [0.2, 0.5, 0]), rotunjit(0.13, 0.05, 0.1, 0.02, CIOC, [0.35, 0.48, 0]), bila(0.08, GALBEN, [-0.27, 0.32, 0], [1.3, 0.7, 0.8]), [-1, 1].map((s) => [bila(0.022, F.negru, [0.28, 0.55, s * 0.08]), cilindru(0.018, 0.12, CIOC, [0, 0.05, s * 0.07], 'y', 0.018, 6)])));
  const l = [1.9, 1, 1, 1].map((k) => { const o = una(); o.scale.setScalar(k); return o; });
  const g = grup(l);
  l.forEach((o, i) => { o.position.set(0.5 + (i ? 0.25 + i * 0.42 : 0), 0, -0.5 + (i ? 0.2 + i * 0.3 : 0)); o.rotation.y = Math.PI * 0.72; });
  return { g, pas(t, fuge) { l.forEach((o, i) => { o.rotation.x = 0.13 * Math.sin(t * (fuge ? 15 : 4) + i); o.position.y = fuge ? 0.07 * Math.abs(Math.sin(t * 13 + i)) : 0; }); } };
}
function semafor() {
  const becuri = ['#ff2a1c', '#ffb31c', '#2fe05a'].map((c) => mat(c, 0.4, { emissive: c, emissiveIntensity: 0 }));
  const stalp = topeste(grup(cilindru(0.09, 3.2, F.negru, [0, 1.6, 0]), rotunjit(0.62, 1.75, 0.5, 0.1, F.negru, [0, 3.7, 0]), cutie(0.5, 0.12, 0.5, F.beton, [0, 0.06, 0])));
  // Se vede și din mașină, și dinspre noi.
  const lampi = becuri.map((m, i) => grup(cilindru(0.2, 0.08, m, [0, 4.22 - i * 0.52, 0.25], 'z'), cilindru(0.2, 0.08, m, [-0.31, 4.22 - i * 0.52, 0], 'x')));
  const g = new T.Group(), s = grup(stalp, lampi);
  s.position.set(0.7, 0, -6.1);
  g.add(s, plan(0.35, 3.4, F.alb, 0.1, 0.03, -0.1));
  return { g, pas(t, _, verde) { becuri.forEach((m, i) => { const e = verde ? i === 2 : i === 0; m.emissiveIntensity = e ? 1.7 : 0; m.color.set(e ? ['#ff2a1c', '#ffb31c', '#2fe05a'][i] : ['#4a1512', '#4a3a12', '#123f1d'][i]); }); } };
}
function trecere() {
  const u = ursul(), g = grup(sir(7, (i) => plan(2.2, 0.55, F.alb, 1.2, 0.028, 1.2 - i * 1.02)), u), o = u;
  o.scale.setScalar(1.25);
  // `cat`: 0 = pe marginea de dincolo, 1 = a trecut
  return { g, pas(t, _, __, cat = 0) { o.position.set(1.2, 0.05 * Math.abs(Math.sin(cat * 40)), -6.4 + 9.6 * cat); const p = cat > 0 && cat < 1 ? Math.sin(cat * 40) : 0; o.rotation.z = 0.05 * p; [...u.picioare, ...u.brate].forEach((x, i) => { x.rotation.x = [0.7, -0.7, -0.6, 0.6][i] * p; }); } };
}
const con = (x, z) => [cilindru(0.24, 0.72, CIOC, [x, 0.4, z], 'y', 0.05, 18), cilindru(0.175, 0.16, F.alb, [x, 0.42, z], 'y', 0.13, 18), cutie(0.56, 0.06, 0.56, CIOC, [x, 0.04, z])];
const FACE = {
  vaca() { const v = vaca(), g = grup(v.g); v.g.position.x = 0.9; v.g.rotation.y = Math.PI; return { g, pas: v.pas }; },
  oi: turma, rate, semafor, urs: trecere,
  conuri: () => ({ g: topeste(grup([[0.3, -0.7], [0.3, 0], [0.3, 0.7], [3, -0.75], [3, 0.6]].map(([x, z]) => con(x, z)), plan(1.7, 1.1, F.negru, 1.7, 0.03, 0), bila(0.5, COAJA, [2.5, 0, 0.2], [1, 0.7, 1]), cutie(0.08, 1, 0.08, F.alb, [0.7, 0.5, -0.7]), cutie(0.08, 1, 0.08, F.alb, [0.7, 0.5, 0.7]), sir(6, (i) => cutie(0.06, 0.3, 0.27, i % 2 ? F.alb : F.rosu, [0.66, 0.95, -0.675 + i * 0.27])))) }),
  bustean: () => ({ g: topeste(grup(cilindru(0.34, 2, COAJA, [0.5, 0.33, 0], 'z', 0.3, 18), [-1, 1].map((k) => cilindru(0.27, 0.03, LEMN, [0.5, 0.33, k * 1.005], 'z', 0.27, 18)), cilindru(0.07, 0.6, COAJA, [0.5, 0.8, 0.3], 'y', 0.05, 8), bila(0.24, F.frunze, [0.5, 1.15, 0.3]), bila(0.17, F.frunze2, [0.62, 1, 0.5]))) }),
  baloti: () => { const b = (x, y, z) => [cilindru(0.58, 0.95, FAN, [x, y, z], 'z', 0.58, 22), [-1, 1].map((k) => [inel(0.4, 0.03, FAN2, [x, y, z + k * 0.48]), inel(0.2, 0.03, FAN2, [x, y, z + k * 0.48])])]; return { g: topeste(grup(b(0.62, 0.58, -0.5), b(0.62, 0.58, 0.5), b(1.8, 0.58, 0), b(1.2, 1.55, 0))) }; },
  balta: () => ({ g: grup([[1.3, 0, 1.3, 1], [0.7, 0.55, 0.7, 0.5], [2, -0.6, 0.65, 0.45]].map(([x, z, a, b], i) => { const o = new T.Mesh(new T.CircleGeometry(1, 30), APA); o.rotation.x = -Math.PI / 2; o.scale.set(a, b, 1); o.position.set(x, 0.026 + i * 0.001, z); o.receiveShadow = true; return o; })) }),
  prag: () => ({ g: topeste(grup(sir(8, (i) => { const o = cilindru(0.35, 0.44, i % 2 ? F.negru : GALBEN, [0.35, 0, 1.4 - i * 0.44], 'z', 0.35, 20); o.position.y = -0.24; return o; }))) }),
};
export function obstacolul(fel) { const o = FACE[fel](); o.pas ??= () => {}; o.g.visible = false; return o; }

// ---- câmpul: ceva nou din când în când, dincolo de gard ----
function casuta() {
  return { g: topeste(grup(cutie(5, 3, 4, ZID, [0, 1.5, 0]), [-1, 1].map((k) => cutie(5.6, 0.22, 2.9, TIGLA, [0, 3.75, k * 1.17], [k * 0.66, 0, 0])), [-1.5, 1.5].map((x) => cutie(1, 1, 0.1, GEAMURI, [x, 1.75, 2.01])), cutie(1, 2, 0.1, COAJA, [0, 1, 2.01]), cutie(0.5, 1.3, 0.5, TIGLA, [1.6, 4.6, 0]), cutie(5, 1.2, 0.05, ZID, [0, 3.2, 0]))) };
}
function moara(vant) {
  const pale = mobil(grup(sir(vant ? 3 : 4, (i) => { const o = grup(vant ? cutie(0.42, 5, 0.1, F.alb, [0, 2.6, 0]) : [cutie(0.14, 4, 0.1, COAJA, [0, 2, 0]), cutie(0.9, 2.9, 0.05, F.alb, [0.35, 2.4, 0])]); o.rotation.z = (i * 2 * Math.PI) / (vant ? 3 : 4); return o; }), bila(0.36, F.alb, [0, 0, 0.1])), 0, vant ? 11 : 6.4, vant ? 0.7 : 1.95);
  const g = topeste(grup(vant ? [cilindru(0.42, 11, F.alb, [0, 5.5, 0], 'y', 0.24, 18), rotunjit(0.8, 0.8, 1.6, 0.2, F.alb, [0, 11, 0])] : [cilindru(2.1, 6.4, ZID, [0, 3.2, 0], 'y', 1.4, 24), cilindru(1.7, 1.7, TIGLA, [0, 7.2, 0], 'y', 0.05, 24), cutie(1, 1.9, 0.2, COAJA, [0, 0.95, 2]), cutie(0.7, 0.8, 0.2, GEAMURI, [0, 3.7, 1.72])], pale));
  return { g, pas(t) { pale.rotation.z = -t * (vant ? 0.9 : 0.6); } };
}
const CAMP = [
  { z: -29, f: casuta }, { z: -31, f: () => moara(false) }, { z: -36, f: () => moara(true) },
  { z: -7.6, f: () => { const o = oaie(1), a = oaie(0.8); a.g.position.set(1.7, 0, -0.4); a.g.rotation.y = 2.5; return { g: grup(o.g, a.g), pas(t) { o.pas(t, false); a.pas(t, false); } }; } },
  { z: -7.6, f: () => ({ g: topeste(grup(sir(14, (i) => { const x = ((i * 0.618) % 1) * 4, z = ((i * 0.41) % 1) * 1.2, c = [F.rosu, F.galben, F.alb, CIOC][i % 4]; return [cilindru(0.025, 0.5, F.frunze, [x, 0.25, z], 'y', 0.02, 6), bila(0.13, c, [x, 0.55, z], [1, 0.6, 1])]; }))) }) },
  { z: -7.7, f: () => FACE.baloti() },
  { z: -8, f: () => { const v = vaca(); v.g.rotation.y = 0.4; return { g: v.g, pas: (t) => v.pas(t, false) }; } },
];
export function campul(scena, zar = Math.random) {
  const facute = CAMP.map(() => null), aici = [];
  let pana = 5, ultim = -1;
  return { pas(t, dx, vizibil) {
    pana -= Math.abs(dx);
    if (pana <= 0 && dx) {
      const l = CAMP.map((_, i) => i).filter((i) => i !== ultim && !aici.includes(i)), i = l[Math.floor(zar() * l.length)];
      pana = 16 + 22 * zar(); ultim = i;
      if (!facute[i]) { facute[i] = CAMP[i].f(); facute[i].g.position.z = CAMP[i].z; facute[i].g.traverse((o) => { o.castShadow = false; }); scena.add(facute[i].g); }
      facute[i].g.position.x = dx > 0 ? 75 : -60; aici.push(i);
    }
    for (let j = aici.length - 1; j >= 0; j--) {
      const o = facute[aici[j]];
      o.g.position.x -= dx;
      const x = o.g.position.x;
      o.g.visible = vizibil && x > -62 && x < 77;
      if (x < -62 || x > 77) { aici.splice(j, 1); o.g.visible = false; } else o.pas?.(t, false);
    }
  } };
}

// Curcubeul de după ploaie.
export function curcubeul(scena) {
  const g = grup(['#e8413a', '#f58f2a', '#ffd93b', '#4fc05a', '#3f8fe0', '#8458c9'].map((c, i) => new T.Mesh(new T.TorusGeometry(27 - i * 1.1, 0.56, 6, 60, Math.PI), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, fog: false, depthWrite: false }))));
  g.position.set(-8, -3, -76); g.visible = false;
  scena.add(g);
  return { arata(cat) { g.visible = cat > 0.01; g.children.forEach((o) => { o.material.opacity = 0.5 * cat; }); } };
}
