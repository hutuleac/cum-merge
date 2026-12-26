// Robotul văzut de sus, cu fața spre dreapta, și cartonașele cu comenzi (100 × 100, cu mijlocul în 0, 0).
import { LUCRURI } from './desen-drum.js';

const LINIE = 'stroke="#23404a" stroke-width="5" stroke-linejoin="round"';
export const ROBOT = `<g ${LINIE}><rect x="-44" y="-52" width="36" height="16" rx="7" fill="#23404a"/><rect x="10" y="-52" width="30" height="16" rx="7" fill="#23404a"/><rect x="-44" y="36" width="36" height="16" rx="7" fill="#23404a"/><rect x="10" y="36" width="30" height="16" rx="7" fill="#23404a"/>
  <rect x="-50" y="-40" width="98" height="80" rx="24" fill="#ff8a3c"/><rect x="-40" y="-26" width="44" height="52" rx="12" fill="#ffd9b8"/></g>
  <g class="ochi-robot"><circle cx="30" cy="-19" r="15" fill="#fff" ${LINIE}/><circle cx="30" cy="19" r="15" fill="#fff" ${LINIE}/><circle cx="36" cy="-19" r="6" fill="#23404a"/><circle cx="36" cy="19" r="6" fill="#23404a"/></g>
  <path stroke="#23404a" stroke-width="5" stroke-linecap="round" d="M-18 0H-34"/><circle cx="-18" r="8" fill="#e2402f" ${LINIE}/>`;

const alb = (d, alt = '') => `<path fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" d="${d}" ${alt}/>`;
const VIRAJ = alb('M-22 32V6Q-22 -18 2 -18H24M8 -36L27 -18L8 0');
const FATA = {
  inainte: ['#2f7fc1', alb('M0 32V-28M-22 -8L0 -30L22 -8')],
  dreapta: ['#8a55b8', VIRAJ],
  stanga: ['#d9741a', `<g transform="scale(-1 1)">${VIRAJ}</g>`],
  ia: ['#2f9e58', `<g transform="translate(0 14) scale(.72)">${LUCRURI.cadou}</g>${alb('M-30 -4V-24Q-30 -34 -20 -34H20Q30 -34 30 -24V-4', 'style="stroke-width:9"')}`],
  claxon: ['#e0a011', `<path fill="#fff" ${LINIE} d="M-34 -11H-18L10 -30V30L-18 11H-34Z"/>${alb('M22 -14Q31 0 22 14M33 -25Q48 0 33 25', 'style="stroke-width:7"')}`],
  iar: ['#c43d6b', alb('M27 -12A30 30 0 1 0 30 8M31 -34V-11H8', 'style="stroke-width:11"')],
};
export const cartonas = (comanda) => `<rect x="-50" y="-46" width="100" height="100" rx="20" fill="#23404a" fill-opacity=".22"/><rect class="fata" x="-50" y="-50" width="100" height="100" rx="20" fill="${FATA[comanda][0]}" stroke="#fff" stroke-width="5"/>${FATA[comanda][1]}`;
