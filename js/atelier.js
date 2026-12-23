// Atelierul văzut de sus: podeaua, alegerea vehiculului și plecarea lui.
import { desenTractor } from './desen-sus.js';
import * as sunet from './sunet.js';

export const CX = 566, CY = 290;
export const LAZI = [270, 566, 862], LADA_Y = 640;
export const RANDURI = [128, 372, 616];
// Roțile duble ies mai mult în afară, deci vehiculul e mai mic pe banda lui.
const scara = (v) => (v.osii.some((o) => o.dubla) ? 0.62 : 0.76);
export const NUMERE = Array.from({ length: 10 }, (_, i) => `nr-${i + 1}`);
export const REPLICI_PLECARE = ['cate-vira', 'cate-vira-doua', 'cate-tractor'];

export const PODEA = `
  <rect class="podea" x="-2000" y="-1500" width="5200" height="4000"/>
  <path class="marcaj" d="M-2000 250H3200M-2000 494H3200"/>`;
export const BANC = `<g id="bancul"><rect class="banc" x="-2000" y="544" width="5200" height="2000"/><rect class="muchie" x="-2000" y="544" width="5200" height="10"/></g>`;

export const lada = (n) => `<rect class="atins" x="-110" y="-84" width="220" height="180"/>
  <rect class="lada" x="-96" y="-72" width="192" height="156" rx="14"/>
  <path class="scanduri" d="M-96 -20H96M-96 32H96"/>
  <rect class="eticheta" x="-54" y="-60" width="108" height="132" rx="16"/><text class="cifra" y="8" dy=".35em">${n}</text>`;

// Trei vehicule pe trei benzi; ales(vehicul, y) la atingere.
export function parcheaza(svg, trei, desen, ales) {
  gsap.set('#bancul', { y: 260 });
  gsap.set('#vehicul', { autoAlpha: 0 });
  const parcare = svg.querySelector('#parcare');
  parcare.innerHTML = trei.map((v, i) => `<g class="rand"><rect class="atins" x="-300" y="${RANDURI[i] - 120}" width="1733" height="240"/>
    <g transform="translate(${CX} ${RANDURI[i]}) scale(${scara(v)})">${desen(v)}</g></g>`).join('');
  const randuri = [...parcare.children];
  gsap.from(randuri, { x: -1500, duration: 0.8, stagger: 0.12, ease: 'power2.out' });
  randuri.forEach((el, i) => el.addEventListener('pointerdown', () => ales(trei[i], RANDURI[i])));
}

// Vehiculul ales vine la mijloc, iar bancul urcă.
export function aduLaMijloc(svg, v, poz, aseaza, y) {
  sunet.prinde();
  gsap.killTweensOf('.rand');
  svg.querySelector('#parcare').replaceChildren();
  gsap.set('#vehicul', { autoAlpha: 1 });
  Object.assign(poz, { x: CX, y, rot: 0, s: scara(v) });
  aseaza();
  gsap.to(poz, { y: CY, s: 1, duration: 0.6, ease: 'power2.inOut', onUpdate: aseaza });
  gsap.to('#bancul', { y: 0, duration: 0.6, ease: 'power2.inOut' });
}

// Roțile din față virează, apoi vehiculul iese. Platformele sunt luate de un cap tractor.
export function pleaca(svg, v, poz, aseaza, spune, gata) {
  svg.querySelector('#lazile').replaceChildren();
  svg.querySelector('#degete').replaceChildren(); // altfel ar acoperi următoarea alegere
  gsap.to('#total', { autoAlpha: 0, duration: 0.3 });
  gsap.to('#bancul', { y: 260, duration: 0.5 });
  const osiiCareVireaza = v.osii.filter((o) => o.vireaza).length;
  const tl = gsap.timeline();
  if (!osiiCareVireaza) {
    svg.querySelector('#vehicul .tractor').innerHTML = desenTractor(v.lung / 2);
    spune('cate-tractor');
    tl.to(poz, { s: 0.72, x: CX - 68, y: 372, duration: 0.6, ease: 'power2.inOut', onUpdate: aseaza }, 0)
      .fromTo('#vehicul .tractor', { x: 1300 }, { x: 0, duration: 1.7, ease: 'power2.out' }, 0.2)
      .call(sunet.buf);
  } else {
    tl.to(poz, { y: 372, duration: 0.5, ease: 'power2.inOut', onUpdate: aseaza }, 0);
  }
  const viraj = { g: 0 };
  const roti = [...svg.querySelectorAll('#vehicul .vireaza')];
  const vireaza = () => roti.forEach((r) => r.setAttribute('transform', `rotate(${viraj.g})`));
  tl.call(() => spune(osiiCareVireaza > 1 ? 'cate-vira-doua' : 'cate-vira'), null, '+=0.3')
    .to(viraj, { g: 24, duration: 0.6, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.3')
    .to(viraj, { g: -24, duration: 0.9, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.15')
    .to(viraj, { g: 0, duration: 0.5, ease: 'sine.inOut', onUpdate: vireaza }, '+=0.15')
    .call(sunet.vruum)
    .to(poz, { x: 2300, duration: 2.2, ease: 'power2.in', onUpdate: aseaza })
    .call(gata);
}
