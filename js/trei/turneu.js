// Turneul de la „Curse”: tabloul cu cele patru mașini, arătat înaintea fiecărei curse, și cupa de la final.
import { M, cilindru, strunjit, grup, teava, topeste } from './unelte.js';
import { masina as masinaDesenata, CUPA } from '../cerinte-bucati.js';
import * as sunet from '../sunet.js';

// Unde stă fiecare pereche și cele două locuri goale din finală.
const PERECHI = [{ y: 290, sir: [250, 330] }, { y: 510, sir: [470, 550] }], FINALA = [{ x: 660, y: 355 }, { x: 660, y: 445 }];
const X = 390;

export function creeazaTurneul(loc, curse, { culori, vederi }) {
  const [, , finala] = curse, car = (id) => `<g transform="scale(1.25)">${masinaDesenata(culori[id])}</g>`;
  const vedere = (r, x, y) => `<g transform="translate(${x} ${y}) scale(.62)">${vederi[r.noroi ? 'noroi' : r.relief ? 'deal' : 'drept']}</g>`;
  loc.innerHTML = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#14283c" fill-opacity=".28"/><rect x="133" y="170" width="866" height="470" rx="44" fill="#fff"/>
    ${PERECHI.map(({ y, sir }, i) => `<rect data-cursa="${i}" x="150" y="${y - 92}" width="318" height="184" rx="30" fill="#ffe3b0"/>${vedere(curse[i], 232, y)}<path d="M480 ${y - 40}H520V${y + 40}H480M520 ${y}H556V${FINALA[i].y}H588" fill="none" stroke="#9fb0b6" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>
      ${curse[i].masini.map((id, k) => `<g data-car="${id}" transform="translate(${X} ${sir[k]})">${car(id)}</g>`).join('')}`).join('')}
    <rect data-cursa="2" x="582" y="190" width="156" height="312" rx="30" fill="#ffe3b0"/>${vedere(finala, 660, 252)}
    ${FINALA.map(({ x, y }) => `<rect x="${x - 60}" y="${y - 36}" width="120" height="72" rx="24" fill="none" stroke="#9fb0b6" stroke-width="5" stroke-dasharray="12 10"/>`).join('')}
    ${finala.masini.map((id, i) => `<g transform="translate(${FINALA[i].x} ${FINALA[i].y})"><g data-castiga="${i}">${car(id)}</g></g>`).join('')}
    <path d="M750 400H790" fill="none" stroke="#9fb0b6" stroke-width="8" stroke-linecap="round"/><g transform="translate(880 400) scale(1.9)"><g data-cupa>${CUPA}</g></g>`;
  gsap.set(loc, { autoAlpha: 0 });
  const el = (ce) => loc.querySelector(ce);
  return {
    // `n`: cursa care urmează. Câștigătoarea cursei dinainte trece în finală, iar cealaltă rămâne ștearsă.
    arata(n) {
      gsap.set(loc.querySelectorAll('[data-cursa]'), { autoAlpha: (i) => (i === n ? 1 : 0) });
      finala.masini.forEach((id, i) => {
        gsap.set(el(`[data-castiga="${i}"]`), { autoAlpha: i < n ? 1 : 0, x: 0, y: 0 });
        curse[i].masini.forEach((q) => { el(`[data-car="${q}"]`).style.opacity = i < n && q !== id ? 0.3 : 1; });
      });
      const t = gsap.timeline().to(loc, { autoAlpha: 1, duration: 0.35 });
      if (n) {
        const i = n - 1, id = finala.masini[i], k = curse[i].masini.indexOf(id);
        t.call(sunet.sus).from(el(`[data-castiga="${i}"]`), { x: X - FINALA[i].x, y: PERECHI[i].sir[k] - FINALA[i].y, duration: 0.9, ease: 'power2.inOut' }).call(sunet.lumina);
      }
      return t.fromTo(el('[data-cupa]'), { scale: 1 }, { scale: 1.15, svgOrigin: '0 0', duration: 0.3, repeat: 3, yoyo: true, ease: 'sine.inOut' }).to(loc, { autoAlpha: 0, duration: 0.35, delay: 0.7 }).then(() => {});
    },
  };
}

// Cupa de aur, cât o mașină de înaltă, cu două toarte și soclu negru.
export function cupa() {
  const profil = [[0, 0.62], [0.42, 0.62], [0.34, 0.74], [0.12, 0.86], [0.1, 1.2], [0.2, 1.32], [0.52, 1.56], [0.7, 1.95], [0.76, 2.5], [0.8, 2.55], [0.72, 2.55], [0.62, 1.98], [0.4, 1.62], [0, 1.5]];
  return topeste(grup(
    cilindru(0.62, 0.34, M.lucios, [0, 0.17, 0], 'y', 0.62, 32), cilindru(0.5, 0.3, M.lucios, [0, 0.47, 0], 'y', 0.46, 32),
    strunjit(profil, M.auriu, [0, 0, 0]),
    [-1, 1].map((k) => teava([[0, 2.35, k * 0.72], [0, 2.42, k * 1.08], [0, 2.1, k * 1.2], [0, 1.75, k * 0.98], [0, 1.6, k * 0.5]], 0.07, M.auriu)),
  ));
}
