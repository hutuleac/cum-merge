// Ursul constructor: urcă scara, stă sub acoperiș, deschide ușa. Înalt de circa 1,3 m, cu fața spre +z.
import { S, T, grup, bila, cilindru, topeste } from './santier.js';

const M = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0 });
const blana = M('#7a4722'), bot = M('#c99a68'), ochi = M('#1c1512'), vesta = M('#d9601a');

export function ursul() {
  const corp = topeste(grup(
    bila(0.3, vesta, [0, 0.52, 0], [1, 1.12, 0.86]), bila(0.27, blana, [0, 1.02, 0.02]),
    [-1, 1].map((k) => [bila(0.09, blana, [k * 0.21, 1.2, 0]), bila(0.03, ochi, [k * 0.1, 1.08, 0.26]), bila(0.11, blana, [k * 0.14, 0.12, 0.04], [1, 1.1, 1.3])]),
    bila(0.13, bot, [0, 0.97, 0.22], [1, 0.8, 0.8]), bila(0.04, ochi, [0, 1.01, 0.33]),
  ));
  const casca = topeste(grup(bila(0.26, S.galben, [0, 1.14, 0], [1, 0.75, 1]), cilindru(0.32, 0.03, S.galben, [0, 1.15, 0.05], 'y', 0.32, 24)));
  const brate = [-1, 1].map((k) => { const b = topeste(grup(bila(0.1, blana, [0, -0.17, 0], [0.9, 2.1, 0.9]))), o = grup(b); o.position.set(k * 0.3, 0.72, 0.02); o.rotation.z = k * 0.35; return o; });
  const tot = grup(corp, casca, ...brate);
  return Object.assign(tot, {
    casca, brate,
    // Merge legănat prin punctele date, [x, y, z], cu fața spre drum. Întoarce cât durează.
    mergi(puncte, viteza = 1.5) {
      const t = gsap.timeline();
      let din = tot.position.toArray(), cat = 0;
      for (const p of puncte) {
        const d = Math.hypot(p[0] - din[0], p[1] - din[1], p[2] - din[2]) / viteza, u = Math.atan2(p[0] - din[0], p[2] - din[2]), s = { k: 0 }, a = din;
        t.to(tot.rotation, { y: u, duration: 0.15 }, cat).to(s, { k: 1, duration: d, ease: 'none', onUpdate() { const h = Math.abs(Math.sin(s.k * d * 9)) * 0.05; tot.position.set(a[0] + (p[0] - a[0]) * s.k, a[1] + (p[1] - a[1]) * s.k + h, a[2] + (p[2] - a[2]) * s.k); tot.rotation.z = Math.sin(s.k * d * 9) * 0.06; } }, cat);
        cat += d; din = p;
      }
      return cat;
    },
    saluta() { gsap.fromTo(brate[1].rotation, { z: 2.3 }, { z: 2.9, duration: 0.22, repeat: 7, yoyo: true, onComplete: () => gsap.to(brate[1].rotation, { z: 0.35, duration: 0.3 }) }); },
  });
}
