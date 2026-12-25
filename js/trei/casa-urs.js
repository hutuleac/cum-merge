// Ursul constructor: urcă scara, stă sub acoperiș, deschide ușa. Înalt de circa 1,3 m, cu fața spre +z.
import { S, T, grup, bila as bilaFina, cilindru, cutie, topeste } from './santier.js';
import { corp as piesa } from './unelte.js';
import { detaliu } from './materiale.js';

const M = (c, r = 0.9) => detaliu(new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 }), 'iarba', 1.6, 0.5);
const blana = M('#8f5a30'), bot = M('#dcb384'), ochi = new T.MeshStandardMaterial({ color: '#17100d', roughness: 0.15 }), vesta = M('#ea6a1e'), dunga = M('#ffe45c', 0.4), ghete = M('#4c3526'), alb = M('#ffffff', 0.3), obraz = M('#c97a55');

// `haine`: { blana, vesta }, culori pentru alt urs; fără ele, constructorul. `mic: true` = văzut de departe, din bile mai simple: de trei ori mai puține triunghiuri.
export function ursul(haine = {}) {
  const bila = haine.mic ? (r, m, loc, k = [1, 1, 1]) => { const o = piesa(new T.SphereGeometry(r, 16, 11), m, loc); o.scale.set(...k); return o; } : bilaFina;
  const cap = topeste(grup(
    bila(0.29, blana, [0, 1.04, 0.02], [1.04, 0.96, 0.96]),
    [-1, 1].map((k) => [bila(0.1, blana, [k * 0.23, 1.24, -0.02], [1, 1, 0.6]), bila(0.06, bot, [k * 0.23, 1.24, 0.035], [1, 1, 0.4]), bila(0.036, ochi, [k * 0.11, 1.09, 0.272]), bila(0.011, alb, [k * 0.11 + 0.012, 1.105, 0.304]), bila(0.05, obraz, [k * 0.19, 1, 0.215], [1, 0.7, 0.4])]),
    bila(0.135, bot, [0, 0.975, 0.235], [1.05, 0.78, 0.75]), bila(0.045, ochi, [0, 1.02, 0.335], [1.2, 0.85, 0.8]),
  ));
  const corp = topeste(grup(bila(0.3, blana, [0, 0.52, 0], [0.97, 1.1, 0.84]), bila(0.31, vesta, [0, 0.56, -0.005], [1, 0.95, 0.88]), bila(0.2, bot, [0, 0.5, 0.17], [0.8, 1.15, 0.6]),
    [-1, 1].map((k) => cutie(0.055, 0.42, 0.03, dunga, [k * 0.17, 0.58, 0.235], [-0.05, k * 0.55, 0]))));
  const casca = topeste(grup(bila(0.275, S.galben, [0, 1.17, 0], [1, 0.78, 1]), cilindru(0.34, 0.03, S.galben, [0, 1.18, 0.05], 'y', 0.34, 28), cutie(0.06, 0.05, 0.46, S.galben, [0, 1.385, 0])));
  const madular = (x, y, r, l, m, capat, z) => { const o = grup(topeste(grup(bila(r, m, [0, -l / 2, 0], [0.92, l / r / 1.7, 0.92]), capat))); o.position.set(x, y, z); return o; };
  const brate = [-1, 1].map((k) => { const o = madular(k * 0.29, 0.74, 0.1, 0.34, blana, bila(0.095, blana, [0, -0.34, 0.02]), 0.02); o.rotation.z = k * 0.35; return o; });
  const picioare = [-1, 1].map((k) => madular(k * 0.14, 0.32, 0.115, 0.24, blana, bila(0.12, ghete, [0, -0.25, 0.05], [0.95, 0.6, 1.35]), 0));
  const sus = grup(corp, cap, casca, ...brate), tot = grup(sus, ...picioare);
  const alte = new Map(Object.entries({ blana, vesta }).filter(([k]) => haine[k]).map(([k, m]) => { const o = m.clone(); o.color.set(haine[k]); return [m, o]; }));
  if (alte.size) tot.traverse((o) => { if (alte.has(o.material)) o.material = alte.get(o.material); });
  // De departe, umbra o dau blana și vesta; ochii, botul și ghetele s-ar desena degeaba încă o dată.
  if (haine.mic) tot.traverse((o) => { if (o.isMesh && ![blana, vesta, alte.get(blana), alte.get(vesta)].includes(o.material)) o.castShadow = false; });
  // Respiră, chiar și când stă.
  gsap.to(corp.scale, { x: 1.025, z: 1.04, duration: 1.3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  return Object.assign(tot, {
    casca, brate, picioare,
    // Merge legănat prin punctele date, [x, y, z], cu fața spre drum. Întoarce cât durează.
    mergi(puncte, viteza = 1.5) {
      const t = gsap.timeline();
      let din = tot.position.toArray(), cat = 0;
      for (const p of puncte) {
        const d = Math.hypot(p[0] - din[0], p[1] - din[1], p[2] - din[2]) / viteza, u = Math.atan2(p[0] - din[0], p[2] - din[2]), s = { k: 0 }, a = din;
        t.to(tot.rotation, { y: u, duration: 0.15 }, cat).to(s, { k: 1, duration: d, ease: 'none', onUpdate() {
          const f = s.k * d * 9, pas = Math.sin(f) * Math.min(1, (1 - s.k) * d * 6);
          tot.position.set(a[0] + (p[0] - a[0]) * s.k, a[1] + (p[1] - a[1]) * s.k + Math.abs(Math.cos(f)) * 0.045, a[2] + (p[2] - a[2]) * s.k);
          picioare[0].rotation.x = pas * 0.75; picioare[1].rotation.x = -pas * 0.75;
          brate[0].rotation.x = -pas * 0.6; brate[1].rotation.x = pas * 0.6;
          sus.rotation.z = pas * 0.07;
        } }, cat);
        cat += d; din = p;
      }
      return cat;
    },
    saluta() {
      gsap.fromTo(brate[1].rotation, { z: 2.3 }, { z: 2.9, duration: 0.22, repeat: 7, yoyo: true, onComplete: () => gsap.to(brate[1].rotation, { z: 0.35, duration: 0.3 }) });
      gsap.fromTo(cap.rotation, { z: -0.07 }, { z: 0.07, duration: 0.3, repeat: 5, yoyo: true, ease: 'sine.inOut', onComplete: () => gsap.to(cap.rotation, { z: 0, duration: 0.2 }) });
    },
    // Sare de bucurie.
    sare(ori = 3) { gsap.to(tot.position, { y: '+=0.35', duration: 0.2, repeat: ori * 2 - 1, yoyo: true, ease: 'power1.out' }); brate.forEach((b, i) => gsap.to(b.rotation, { z: (i ? 1 : -1) * 2.6, duration: 0.2, repeat: 1, repeatDelay: ori * 0.4, yoyo: true })); },
  });
}
