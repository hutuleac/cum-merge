// Ecranul de acasă: câte un desen pentru fiecare joc. Sus, cum merg lucrurile; jos, numerele.
import { VEHICULE, REMORCI, DUBLE } from './vehicule.js';
import { desenVehicul, roataSus } from './desen-sus.js';
import { bucata, vehicul, CASA } from './desen-drum.js';
import { MASINA, desenRoata } from './scene/roti.js';
import * as sunet from './sunet.js';

export const REPLICI = ['acasa-cere'];
const LAT = 236, INALT = 262;

const masinuta = (extra = '') => `${MASINA.replaceAll(' id="', ' data-id="').replace(/<g data-id="(osii|mirat)">[\s\S]*?<\/g>/g, '')}${extra}`;
const roti = `<g transform="translate(-150 0)">${desenRoata('rotunda')}</g><g transform="translate(150 0)">${desenRoata('rotunda')}</g>`;
const deSus = (v, scara) => `<g transform="scale(${scara})">${v.osii.flatMap((o) => (o.dubla ? [-130, -100, 100, 130] : [-100, 100]).map((y) => `<g transform="translate(${o.x} ${y})">${roataSus()}</g>`)).join('')}${desenVehicul(v, [])}</g>`;
const cifra = (n, x, y) => `<g transform="translate(${x} ${y})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${n}</text></g>`;

const CARDURI = [
  { id: 'roti', nume: 'Ce roți punem?', fond: '#ffe2b8', desen: `<g transform="translate(-58 12) scale(.72)">${desenRoata('rotunda')}</g><g transform="translate(52 -34) scale(.62)">${desenRoata('patrata')}</g><g transform="translate(46 60) scale(.62)">${desenRoata('triunghi')}</g>` },
  { id: 'rampa', nume: 'Proba pe rampă', fond: '#ffe2b8', desen: `<path class="rampa-lemn" d="M-100 78V-22H-46L88 78Z"/><g transform="translate(-14 -26) rotate(36.7) scale(.24)">${masinuta(roti)}</g>` },
  { id: 'defect', nume: 'Ce s-a stricat?', fond: '#ffe2b8', desen: `<g transform="translate(0 40) scale(.4)">${masinuta(roti)}</g><circle class="abur" cx="62" cy="-8" r="13"/><circle class="abur" cx="76" cy="-38" r="18"/><circle class="abur" cx="60" cy="-72" r="23"/><path class="cheie" d="M-88 -40L-44 -84"/><circle class="cheie-cap" cx="-38" cy="-90" r="17"/>` },
  { id: 'drum', nume: 'Construiește drumul', fond: '#cfe9b9', desen: `<g transform="translate(-52 50) scale(.72)">${bucata('strada', 'stanga')}</g><g transform="translate(-52 -50) rotate(-90) scale(.72)">${bucata('sina', 'dreapta')}</g><g transform="translate(56 -50) scale(.72)">${bucata('sina', 'drept')}</g><g transform="translate(-60 -18) rotate(-90) scale(.8)">${vehicul('strada')[0]}</g><g transform="translate(60 -50) scale(.8)">${vehicul('sina')[0]}</g><g transform="translate(58 56) scale(.72)">${CASA}</g>` },
  { id: 'cate', nume: 'Câte roți?', fond: '#cfe6f5', desen: `<g transform="translate(0 24)">${deSus(VEHICULE[0], 0.4)}</g>${cifra(4, 0, -66)}` },
  { id: 'remorca', nume: 'Remorca', fond: '#cfe6f5', desen: `<g transform="translate(0 24)">${deSus(REMORCI[1], 0.2)}</g>${cifra(4, 48, -46)}${cifra(4, -48, -46)}` },
  { id: 'perechi', nume: 'Roți duble', fond: '#cfe6f5', desen: `<g transform="translate(0 26)">${deSus(DUBLE[0], 0.32)}</g>${cifra(2, -58, -62)}` },
  { id: 'ridica', nume: 'Osia care se ridică', fond: '#cfe6f5', desen: `<rect class="sasiu" x="-100" y="-30" width="200" height="16" rx="6"/><rect x="-92" y="-88" width="84" height="56" rx="8" fill="#2f7fc1"/><g transform="translate(-62 32) scale(.5)">${desenRoata('rotunda')}</g><g transform="translate(4 12) scale(.5)">${desenRoata('rotunda')}</g><g transform="translate(68 32) scale(.5)">${desenRoata('rotunda')}</g><rect class="drum" x="-104" y="64" width="208" height="14" rx="7"/>` },
];

export function arataAcasa(svg, alege) {
  svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>${CARDURI.map((c, i) => `
    <g transform="translate(${162 + (i % 4) * 270} ${222 + Math.floor(i / 4) * 298})"><g class="piesa card" role="button" aria-label="${c.nume}" data-joc="${c.id}">
      <rect class="card-umbra" x="${-LAT / 2}" y="${-INALT / 2 + 8}" width="${LAT}" height="${INALT}" rx="34"/><rect fill="${c.fond}" x="${-LAT / 2}" y="${-INALT / 2}" width="${LAT}" height="${INALT}" rx="34"/>
      ${c.desen}<text class="card-nume" y="${INALT / 2 - 16}">${c.nume}</text></g></g>`).join('')}`;
  svg.onpointerdown = null;
  let ales = false;
  for (const el of svg.querySelectorAll('.card')) {
    el.addEventListener('pointerdown', () => gsap.to(el, { scale: 0.95, duration: 0.1, transformOrigin: '50% 50%' }));
    for (const tip of ['pointerleave', 'pointercancel']) el.addEventListener(tip, () => gsap.to(el, { scale: 1, duration: 0.15 }));
    el.addEventListener('pointerup', () => {
      if (ales) return;
      ales = true;
      sunet.prinde();
      alege(el.dataset.joc);
    });
  }
}
