// Garajul: mașinile unui joc, fiecare cu rundele ei. Inelul se umple pe măsură ce joacă, iar mașina terminată primește o bifă.
import { DESENE, inel } from './acasa.js';
import * as sunet from './sunet.js';

const NUME = { sport: 'Mașina albastră', berlina: 'Mașina galbenă', otel: 'Mașina electrică' };
const BIFA = '<g class="bifa"><circle r="33"/><path d="M-15 1L-4 13L16 -11"/></g>';

// `stadii[i]` = { total, facute, acum, gata }, ca pe ecranul de acasă.
const loc = (p, s, { x, y, lat, inalt, ales, fond }) => `<g transform="translate(${x} ${y})"><g class="piesa masina-garaj${ales ? ' aleasa' : ''}" role="button" aria-label="${NUME[p.id]}: ${s.facute.length} din ${s.total}" data-masina="${p.id}">
  <rect class="card-umbra" x="${-lat / 2}" y="${-inalt / 2 + 8}" width="${lat}" height="${inalt}" rx="34"/><rect class="loc-garaj" fill="${fond}" x="${-lat / 2}" y="${-inalt / 2}" width="${lat}" height="${inalt}" rx="34"/>
  <image href="modele/poze/${p.id}.webp" x="${-lat * 0.47}" y="${-inalt / 2 + inalt * 0.04}" width="${lat * 0.94}" height="${lat * 0.504}" pointer-events="none"/>
  <g transform="translate(0 ${inalt / 2 - lat * 0.2}) scale(${lat / 210})">${s.gata ? BIFA : inel(s.total, s)}</g></g></g>`;

function asculta(svg, alege) {
  let ales = false;
  for (const el of svg.querySelectorAll('.masina-garaj:not(.aleasa)')) {
    let apasat = false;
    el.addEventListener('pointerdown', () => { apasat = true; gsap.to(el, { scale: 0.95, duration: 0.1, transformOrigin: '50% 50%' }); });
    for (const tip of ['pointerleave', 'pointercancel']) el.addEventListener(tip, () => { apasat = false; gsap.to(el, { scale: 1, duration: 0.15 }); });
    el.addEventListener('pointerup', () => {
      if (ales || !apasat) return;
      ales = true;
      sunet.prinde();
      alege(el.dataset.masina);
    });
  }
}

// `abia`: mașina tocmai terminată, care sare de bucurie.
export function arataGarajul(svg, { joc, parti, stadii, abia, alege }) {
  svg.onpointerdown = null;
  svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>${parti.map((p, i) => loc(p, stadii[i], { x: 566 + (i - 1) * 358, y: 352, lat: 334, inalt: 372, fond: DESENE[joc].fond })).join('')}`;
  gsap.from(svg.querySelectorAll('.masina-garaj'), { scale: 0.7, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.35, stagger: 0.08, ease: 'back.out(1.6)' });
  const el = abia && svg.querySelector(`[data-masina="${abia}"]`);
  if (el) {
    gsap.to(el, { y: -30, duration: 0.28, delay: 0.7, repeat: 5, yoyo: true, ease: 'power2.out' });
    gsap.from(el.querySelector('.bifa'), { scale: 0, transformOrigin: '50% 50%', duration: 0.6, delay: 0.7, ease: 'back.out(2.4)' });
  }
  asculta(svg, alege);
}

// Deasupra bulinelor stau toate mașinile; cealaltă atinsă își arată bulinele ei.
export const antetul = (joc, parti, stadii, aleasa) => parti.map((p, i) => loc(p, stadii[i], { x: 566 + (i - 1) * 236, y: 128, lat: 206, inalt: 208, ales: p.id === aleasa, fond: DESENE[joc].fond })).join('');
export const ascultaAntetul = asculta;
