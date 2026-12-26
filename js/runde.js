// `antet`: ce stă deasupra rundelor, în locul desenului jocului (mașinile din garaj).
// Rundele unui joc, ca imagini din ele: chenar verde = jucată, numărul în pătrat = aici ai rămas (galben, dacă nu e jucată încă). Orice imagine se poate atinge.
import { DESENE } from './acasa.js';
import { aseaza, poza } from './poze.js';
import * as sunet from './sunet.js';

const PERETE = '<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>';
const rama = (l, h) => `<rect class="bulina-rama" x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" rx="${16 * Math.max(1, l / 200)}"/>`;
const numar = (i, acum, s) => `<g transform="scale(${s})">${acum ? '<rect class="bulina-fond" x="-23" y="-23" width="46" height="46" rx="9"/>' : '<circle class="bulina-fond" r="23"/>'}<text class="cifra" dy=".35em" style="font-size:${i > 8 ? 27 : 32}px">${i + 1}</text></g>`;

// `plansa`: numele planșei cu imagini (jocul sau jocul și mașina).
export function arataRunde(svg, { joc, plansa = joc, total, facute, acum, final, alege, antet }) {
  const { l, h, pas, rand, randuri, loc } = aseaza(total), [susul, scara] = [[140, 0.88], [124, 0.78], [72, 0.44]][randuri - 2];
  svg.innerHTML = `${PERETE}
    ${antet ?? `<g transform="translate(566 ${susul}) scale(${scara})"><rect fill="${DESENE[joc].fond}" x="-130" y="-140" width="260" height="280" rx="40"/>${DESENE[joc].desen}</g>`}
    ${Array.from({ length: total }, (_, i) => `<g transform="translate(${loc(i).x} ${loc(i).y})"><g class="piesa bulina${facute.includes(i) ? ' jucata' : ''}${i === acum ? ' acum' : ''}" role="button" aria-label="Runda ${i + 1}" data-runda="${i}">
      <rect class="atins" x="${-pas / 2}" y="${-rand / 2}" width="${pas}" height="${rand}"/><rect fill="#fff" x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" rx="16"/>${poza(plansa, i, total, l, h)}${rama(l, h)}<g transform="translate(${-l / 2 + 15} ${-h / 2 + 15})">${numar(i, i === acum, 1)}</g></g></g>`).join('')}`;
  svg.onpointerdown = null;
  gsap.from(svg.querySelectorAll('.bulina'), { scale: 0.6, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.3, stagger: 0.03, ease: 'back.out(1.8)' });
  if (final) gsap.to(svg.querySelectorAll('.bulina'), { y: -22, duration: 0.28, delay: 0.6, stagger: 0.06, repeat: 3, yoyo: true, ease: 'power2.out' });
  let ales = false;
  svg.querySelectorAll('.bulina').forEach((el, i) => el.addEventListener('pointerup', () => {
    if (ales) return;
    ales = true;
    sunet.ia();
    alege(i);
  }));
}

// Între două runde: ce urmează, o clipă. O atingere trece direct mai departe.
export function arataUrmeaza(svg, { plansa, total, runda, gata }) {
  const l = 600, h = 400;
  svg.innerHTML = `${PERETE}<g transform="translate(566 360)"><g id="urmeaza"><rect fill="#fff" x="${-l / 2}" y="${-h / 2}" width="${l}" height="${h}" rx="48"/>${poza(plansa, runda, total, l, h, '-mare')}${rama(l, h)}<g transform="translate(${-l / 2 + 22} ${-h / 2 + 22})">${numar(runda, true, 1.7)}</g></g></g>`;
  let dus = false;
  const mai = () => { if (dus) return; dus = true; svg.onpointerdown = null; gata(); };
  gsap.from('#urmeaza', { x: 420, autoAlpha: 0, duration: 0.35, ease: 'power3.out' });
  gsap.to('#urmeaza', { scale: 1.05, transformOrigin: '50% 50%', duration: 0.8, delay: 0.4, ease: 'sine.inOut' });
  gsap.delayedCall(1.2, mai);
  // Degetul care tocmai a terminat runda nu sare peste imagine.
  gsap.delayedCall(0.35, () => { svg.onpointerdown = mai; });
}
