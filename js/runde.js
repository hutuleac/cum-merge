// `antet`: ce stă deasupra bulinelor, în locul desenului jocului (mașinile din garaj).
// Rundele unui joc, ca buline mari: verde = jucată, pătrat = aici ai rămas (galben, dacă nu e jucată încă). Orice bulină se poate atinge.
import { DESENE } from './acasa.js';
import * as sunet from './sunet.js';

export function arataRunde(svg, { joc, total, facute, acum, final, alege, antet }) {
  // Peste 14 runde, pe trei rânduri: bulinele rămân destul de mari pentru deget.
  const randuri = total > 14 ? 3 : 2, peRand = Math.ceil(total / randuri), pas = Math.min(randuri === 3 ? 154 : 196, 1080 / peRand), s = pas / 196;
  // Un ultim rând mai scurt stă la mijloc. Sub buline rămâne loc pentru butoanele din stânga jos.
  const pe = (i) => Math.min(peRand, total - Math.floor(i / peRand) * peRand);
  const loc = (i) => ({ x: 566 + ((i % peRand) - ((randuri === 3 ? pe(i) : peRand) - 1) / 2) * pas, y: randuri === 3 ? 330 + Math.floor(i / peRand) * 134 : i < peRand ? 372 : 568 });
  svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>
    ${antet ?? `<g transform="translate(566 ${randuri === 3 ? 132 : 146}) scale(${randuri === 3 ? 0.8 : 0.9})"><rect fill="${DESENE[joc].fond}" x="-130" y="-140" width="260" height="280" rx="40"/>${DESENE[joc].desen}</g>`}
    ${Array.from({ length: total }, (_, i) => `<g transform="translate(${loc(i).x} ${loc(i).y}) scale(${s})"><g class="piesa bulina${facute.includes(i) ? ' jucata' : ''}${i === acum ? ' acum' : ''}" data-runda="${i}">
      <circle class="atins" r="96"/>${i === acum ? '<rect class="bulina-fond" x="-70" y="-70" width="140" height="140" rx="30"/>' : '<circle class="bulina-fond" r="70"/>'}<text class="cifra" dy=".35em"${i > 8 ? ' style="font-size:84px"' : ''}>${i + 1}</text></g></g>`).join('')}`;
  svg.onpointerdown = null;
  gsap.from(svg.querySelectorAll('.bulina'), { scale: 0.6, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.3, stagger: 0.04, ease: 'back.out(1.8)' });
  if (final) gsap.to(svg.querySelectorAll('.bulina'), { y: -34, duration: 0.28, delay: 0.6, stagger: 0.09, repeat: 3, yoyo: true, ease: 'power2.out' });
  let ales = false;
  svg.querySelectorAll('.bulina').forEach((el, i) => el.addEventListener('pointerup', () => {
    if (ales) return;
    ales = true;
    sunet.ia();
    alege(i);
  }));
}
