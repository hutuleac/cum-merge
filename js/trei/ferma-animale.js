// Animalele fermei, din forme simple, ca ursul. Toate au fața spre +z și labele pe y = 0.
import { S, T, grup, cilindru, sir, topeste } from './santier.js';
import { corp } from './unelte.js';
import { detaliu } from './materiale.js';

const M = (c, r = 0.9) => detaliu(new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 }), 'iarba', 1.6, 0.45), simplu = (c, r = 0.6) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const alb = M('#f6f1e6'), pata = M('#3a302b'), roz = M('#eea39a'), copita = M('#4a3b33'), corn = simplu('#d9c9a0'), lana = M('#efe8d8'), negru = M('#38322f'), porc = M('#f0a3a0'), rat = M('#dd817f'), pana = M('#c96f35'), penaj = M('#8e4722'), creasta = simplu('#d8332a'), cioc = simplu('#f0a52a'), iepure = M('#b59a80'), burta = M('#efe3d2'), pui = M('#ffd84a'), ochi = simplu('#17100d', 0.15), licar = simplu('#ffffff', 0.3);
export const o = (r, m, loc, k = [1, 1, 1], rot) => { const q = corp(new T.SphereGeometry(r, 16, 11), m, loc, rot); q.scale.set(...k); return q; };
const ochii = (x, y, z, r) => [-1, 1].map((k) => [o(r, ochi, [k * x, y, z]), o(r * 0.34, licar, [k * x + r * 0.35, y + r * 0.4, z + r * 0.75])]);
const picior = (x, z, h, r, m, capat) => { const g = grup(topeste(grup(cilindru(r, h * 0.8, m, [0, -h * 0.4, 0], 'y', r * 1.15, 10), cilindru(r * 1.08, h * 0.24, capat, [0, -h * 0.88, 0], 'y', r, 10)))); g.position.set(x, h, z); return g; };

// Trupul stă pe picioare; capul e separat, ca să mănânce și să clatine din el.
function animal({ trup, cap, gat, picioare, coada }) {
  const c = grup(topeste(grup(cap))), t = grup(topeste(grup(trup))), sus = grup(t, c, ...(coada ? [coada] : [])), tot = grup(sus, ...picioare);
  c.position.set(...gat);
  // Umbra o dă doar trupul: restul s-ar desena încă o dată degeaba.
  tot.traverse((q) => { if (q.isMesh) q.castShadow = q === t.children[0].children[0] || q === t.children[0]; });
  gsap.to(t.scale, { x: 1.02, y: 1.02, duration: 1.2 + Math.random() * 0.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  if (coada) gsap.fromTo(coada.rotation, { z: -0.25 }, { z: 0.25, duration: 0.7 + Math.random() * 0.4, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  return Object.assign(tot, {
    cap: c, sus,
    // Merge prin punctele [x, z]; întoarce cât durează.
    mergi(puncte, viteza = 1.6) {
      const tl = gsap.timeline(), pas = 7 / viteza;
      let din = [tot.position.x, tot.position.z], unghi = tot.rotation.y, cat = 0;
      for (const p of puncte) {
        const a = din, d = Math.hypot(p[0] - a[0], p[1] - a[1]) / viteza, s = { k: 0 }, u = Math.atan2(p[0] - a[0], p[1] - a[1]), nou = unghi + Math.atan2(Math.sin(u - unghi), Math.cos(u - unghi));
        tl.to(tot.rotation, { y: nou, duration: Math.min(0.35, d) }, cat).to(s, { k: 1, duration: d, ease: 'none', onUpdate() {
          const f = Math.sin(s.k * d * viteza * pas) * Math.min(1, (1 - s.k) * d * 5);
          tot.position.x = a[0] + (p[0] - a[0]) * s.k; tot.position.z = a[1] + (p[1] - a[1]) * s.k;
          sus.position.y = Math.abs(f) * 0.05;
          picioare.forEach((q, i) => { q.rotation.x = (i % 3 ? -f : f) * 0.5; });
        } }, cat);
        cat += d; din = p; unghi = nou;
      }
      return cat;
    },
    mananca(ori = 4) { gsap.timeline().to(c.rotation, { x: 0.75, duration: 0.3 }).to(c.rotation, { x: 0.5, duration: 0.16, repeat: ori * 2 - 1, yoyo: true }).to(c.rotation, { x: 0, duration: 0.3 }); return 0.6 + ori * 0.32; },
    nu() { gsap.timeline().to(c.rotation, { y: 0.55, duration: 0.14 }).to(c.rotation, { y: -0.55, duration: 0.2, repeat: 3, yoyo: true }).to(c.rotation, { y: 0, duration: 0.14 }); return 1.1; },
    sare(ori = 2) { gsap.to(sus.position, { y: 0.3, duration: 0.18, repeat: ori * 2 - 1, yoyo: true, ease: 'power1.out' }); },
  });
}
const patru = (x, z1, z2, h, r, m, capat) => [[-x, z1], [x, z1], [-x, z2], [x, z2]].map(([a, b]) => picior(a, b, h, r, m, capat));
const coadaCu = (loc, ...f) => { const c = grup(topeste(grup(f))); c.position.set(...loc); return c; };

export const vaca = () => animal({
  trup: [o(0.42, alb, [0, 0.95, 0], [0.98, 0.92, 1.65]), o(0.24, pata, [0.24, 1.1, 0.25], [0.8, 0.9, 1.1]), o(0.27, pata, [-0.22, 1.08, -0.3], [0.85, 0.9, 1.1]), o(0.2, pata, [0.25, 0.92, -0.42], [0.8, 1, 0.9]), o(0.17, roz, [0, 0.62, -0.28], [1.1, 0.8, 1.1]), [-1, 1].map((k) => cilindru(0.028, 0.13, roz, [k * 0.07, 0.47, -0.24], 'y', 0.035, 8)), o(0.2, alb, [0, 1.12, 0.6], [0.8, 1, 1])],
  cap: [o(0.23, alb, [0, 0.08, 0.1], [0.92, 1, 1.05]), o(0.15, pata, [0.11, 0.17, 0.14], [0.8, 1, 0.9]), o(0.165, roz, [0, -0.05, 0.3], [1.05, 0.75, 0.8]), [-1, 1].map((k) => [o(0.022, copita, [k * 0.06, -0.03, 0.425]), o(0.1, k > 0 ? pata : alb, [k * 0.28, 0.13, 0.02], [1.3, 0.6, 0.45], [0, 0, k * -0.3]), cilindru(0.042, 0.17, corn, [k * 0.13, 0.33, 0.02], 'y', 0.012, 8)]), ochii(0.12, 0.14, 0.295, 0.036)],
  gat: [0, 1.22, 0.72], picioare: patru(0.24, 0.45, -0.45, 0.62, 0.095, alb, copita),
  coada: coadaCu([0, 1.15, -0.68], cilindru(0.025, 0.55, alb, [0, -0.27, -0.03], 'y', 0.03, 6), o(0.07, pata, [0, -0.57, -0.03], [1, 1.4, 1])),
});
export const oaie = () => animal({
  trup: [o(0.34, lana, [0, 0.66, 0], [1, 0.92, 1.35]), sir(18, (i) => { const u = i * 2.4, h = -0.5 + (i / 17) * 1.4, r = Math.sqrt(Math.max(0, 1 - Math.min(1, h * h))); return o(0.15, lana, [Math.cos(u) * r * 0.3, 0.68 + h * 0.27, Math.sin(u) * r * 0.42]); })],
  cap: [o(0.15, negru, [0, 0, 0.1], [0.9, 1, 1.25]), o(0.14, lana, [0, 0.12, 0.01]), [-1, 1].map((k) => o(0.07, negru, [k * 0.17, 0.04, 0.02], [1.3, 0.55, 0.5], [0, 0, k * -0.4])), [-1, 1].map((k) => [o(0.032, licar, [k * 0.075, 0.04, 0.235]), o(0.017, ochi, [k * 0.075, 0.04, 0.262])])],
  gat: [0, 0.85, 0.46], picioare: patru(0.17, 0.26, -0.26, 0.42, 0.055, negru, copita),
});
export const porcul = () => animal({
  trup: [o(0.36, porc, [0, 0.55, 0], [1, 0.92, 1.42])],
  cap: [o(0.24, porc, [0, 0, 0.06]), cilindru(0.095, 0.1, rat, [0, -0.04, 0.3], 'z', 0.09, 16), [-1, 1].map((k) => [o(0.018, copita, [k * 0.035, -0.04, 0.352]), o(0.09, rat, [k * 0.15, 0.21, 0.06], [0.8, 1.2, 0.4], [0.5, 0, k * -0.35])]), ochii(0.1, 0.07, 0.262, 0.03)],
  gat: [0, 0.66, 0.5], picioare: patru(0.18, 0.28, -0.28, 0.3, 0.075, porc, copita),
  coada: coadaCu([0, 0.65, -0.5], corp(new T.TorusGeometry(0.06, 0.02, 6, 14), rat, [0, 0, -0.03], [0, 1.2, 0])),
});
export const iepurele = () => animal({
  trup: [o(0.24, iepure, [0, 0.3, -0.05], [0.95, 1, 1.25]), o(0.15, burta, [0, 0.28, 0.14], [0.9, 1.1, 0.8]), o(0.09, burta, [0, 0.3, -0.35])],
  cap: [o(0.17, iepure, [0, 0, 0.03]), [-1, 1].map((k) => [o(0.07, iepure, [k * 0.075, 0.29, -0.02], [0.75, 2.7, 0.5], [0, 0, k * -0.14]), o(0.045, roz, [k * 0.078, 0.29, 0.015], [0.7, 2.8, 0.4], [0, 0, k * -0.14]), o(0.06, burta, [k * 0.04, -0.06, 0.165], [1, 0.8, 0.7])]), o(0.024, roz, [0, -0.015, 0.215]), ochii(0.085, 0.04, 0.16, 0.026)],
  gat: [0, 0.57, 0.17], picioare: patru(0.13, 0.17, -0.2, 0.14, 0.06, iepure, burta),
});
export const gaina = () => animal({
  trup: [o(0.2, pana, [0, 0.36, 0], [0.95, 0.95, 1.25]), [-1, 1].map((k) => o(0.14, penaj, [k * 0.16, 0.38, -0.02], [0.4, 0.8, 1.15])), sir(3, (i) => o(0.1, penaj, [0, 0.5 + i * 0.035, -0.25 - i * 0.02], [0.5 + i * 0.1, 1.5, 0.6], [-0.5, 0, (i - 1) * 0.45]))],
  cap: [o(0.095, pana, [0, 0.07, 0.02]), o(0.1, pana, [0, -0.03, -0.02], [0.8, 1.2, 0.8]), corp(new T.CylinderGeometry(0, 0.035, 0.1, 8), cioc, [0, 0.06, 0.14], [Math.PI / 2, 0, 0]), sir(3, (i) => o(0.034, creasta, [0, 0.175 - Math.abs(i - 1) * 0.012, 0.055 - i * 0.045], [0.6, 1.2, 1])), o(0.026, creasta, [0, -0.005, 0.12], [0.7, 1.4, 0.7]), ochii(0.058, 0.09, 0.075, 0.016)],
  gat: [0, 0.55, 0.17], picioare: [-1, 1].map((k) => picior(k * 0.08, 0, 0.2, 0.018, cioc, cioc)),
});
export const puisorul = () => animal({
  trup: [o(0.12, pui, [0, 0.16, 0], [1, 0.95, 1.1])], cap: [o(0.085, pui, [0, 0, 0]), corp(new T.CylinderGeometry(0, 0.025, 0.06, 6), cioc, [0, -0.005, 0.1], [Math.PI / 2, 0, 0]), ochii(0.045, 0.02, 0.068, 0.013)],
  gat: [0, 0.3, 0.06], picioare: [-1, 1].map((k) => picior(k * 0.045, 0, 0.08, 0.012, cioc, cioc)),
});
export const ANIMALE = { vaca, oaie, porc: porcul, iepure: iepurele, gaina };
// Fermierul: ursul cu pălărie de paie în loc de cască.
export const palarie = () => { const paie = simplu('#e6c46a', 0.9), g = topeste(grup(cilindru(0.44, 0.03, paie, [0, 1.25, 0], 'y', 0.44, 26), cilindru(0.24, 0.2, paie, [0, 1.35, 0], 'y', 0.19, 22), cilindru(0.243, 0.05, S.rosu, [0, 1.29, 0], 'y', 0.238, 22))); g.rotation.x = -0.1; return g; };
