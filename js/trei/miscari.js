// Mișcări comune: cum apare o piesă, cum cade la locul ei, cum zboară înapoi.
import * as sunet from '../sunet.js';

// Apare pe jos, la locul ei, cu un mic salt. `k` e mărimea la care rămâne.
export function vino(scena, o, x, y, z, i = 0, k = 1) {
  o.acasa = { x, y, z };
  o.position.set(x, y, z);
  scena.add(o);
  gsap.fromTo(o.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: k, y: k, z: k, duration: 0.55, delay: i * 0.1, ease: 'back.out(1.9)' });
  gsap.from(o.position, { y: y + 0.7, duration: 0.6, delay: i * 0.1, ease: 'bounce.out' });
  return o;
}
// Cade de la `sus` metri mai sus, sare puțin și ridică praf în punctele `praf`.
export function cade(A, o, cand, { sus = 1.6, suna = sunet.lemn, praf } = {}) {
  const y = o.position.y;
  o.visible = false;
  A.scena.add(o);
  gsap.delayedCall(cand, () => {
    o.visible = true;
    gsap.timeline().fromTo(o.position, { y: y + sus }, { y, duration: 0.32, ease: 'power2.in', onComplete() { suna(); praf?.forEach((p) => A.bucati.praf(p, { cat: 5, raza: 0.4, tare: 0.3, culoare: '#c9b7a0', marime: 0.7 })); } })
      .to(o.position, { y: y + Math.min(0.07, sus * 0.05), duration: 0.09, ease: 'power1.out' }).to(o.position, { y, duration: 0.1, ease: 'power1.in' });
  });
  return o;
}
// Zboară în arc, nu în linie dreaptă.
export function zboara(o, la, durata = 0.5, inalt = 0.8) {
  const d = o.position.clone(), u = { t: 0 };
  gsap.killTweensOf(o.position);
  return gsap.to(o.position, { x: la.x, z: la.z, duration: durata, ease: 'sine.inOut', onUpdate() { u.t = this.progress(); o.position.y = d.y + (la.y - d.y) * u.t + inalt * 4 * u.t * (1 - u.t); } });
}
