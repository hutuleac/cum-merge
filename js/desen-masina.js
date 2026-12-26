// Butoanele desenate din „Mașina mea” și cerințele ei: semne ca la bordul unei mașini, fără cuvinte.
import { cutie } from './desen-alegeri.js';

const LINIE = 'fill="none" stroke="#23404a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
export const SEMNE = {
  far: `<path d="M4 -20C-26 -20 -26 20 4 20Z" fill="#ffd54a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path ${LINIE} d="M14 -16L32 -20M14 0H34M14 16L32 20"/>`,
  semnal: '<path d="M-7 -21L-35 0L-7 21ZM7 -21L35 0L7 21Z" fill="#ff9a1a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/>',
  sterge: `<path d="M-34 6Q0 -32 34 6L22 24Q0 4 -22 24Z" fill="#bfe3f5" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path ${LINIE} d="M0 24L18 -8"/><path fill="#2f7fe0" d="M-18 -34q7 9 0 13q-7 -4 0 -13M4 -40q7 9 0 13q-7 -4 0 -13"/>`,
  buson: '<path d="M-22 26V-20Q-22 -26 -16 -26H4Q10 -26 10 -20V26Z" fill="#d8322a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><rect x="-13" y="-17" width="14" height="12" rx="2" fill="#fff"/><path fill="none" stroke="#23404a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M10 2H18V16Q24 22 28 16V-8L18 -20"/>',
  claxon: `<path d="M-28 -8H-12L10 -24V24L-12 8H-28Z" fill="#ffd54a" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path ${LINIE} d="M20 -12Q28 0 20 12"/>`,
  vopsea: `<g transform="translate(0 -4) scale(.72)">${cutie('#e2402f')}</g>`,
  schimba: `<path ${LINIE} d="M-24 -6A25 25 0 0 1 20 -16M24 6A25 25 0 0 1 -20 16"/><path fill="#23404a" d="M12 -4L30 -8L24 -28ZM-12 4L-30 8L-24 28Z"/>`,
};
export const semn = (fel, s = 1) => `<g transform="scale(${s})"><circle class="fata" r="40" fill="#fff" stroke="#23404a" stroke-width="5"/><g transform="scale(.82)">${SEMNE[fel]}</g></g>`;

// Schimbătorul: P, R, N, D, ca la o mașină automată. Săgeata spune încotro merge.
export const PAS_TREAPTA = 126;
const PICTE = { P: '<rect x="-9" y="-9" width="18" height="18" rx="3" fill="currentColor"/>', R: '<path fill="currentColor" d="M-14 0L6 -12V12Z"/>', N: '<circle r="8" fill="none" stroke="currentColor" stroke-width="5"/>', D: '<path fill="currentColor" d="M14 0L-6 -12V12Z"/>' };
export const maneta = (trepte) => `<rect x="-56" y="-62" width="112" height="${(trepte.length - 1) * PAS_TREAPTA + 124}" rx="50" fill="#1b2023" stroke="#4b555a" stroke-width="4"/><path stroke="#3a4347" stroke-width="14" stroke-linecap="round" d="M0 0V${(trepte.length - 1) * PAS_TREAPTA}"/>
  <circle class="maneta-cap" r="47" fill="#ffd54a" stroke="#fff" stroke-width="5"/>${trepte.map((t, i) => `<g class="treapta" data-treapta="${t}" transform="translate(0 ${i * PAS_TREAPTA})" color="#dfe6e8"><text x="-13" dy=".35em" text-anchor="middle" font-size="46" font-weight="800" font-family="system-ui" fill="currentColor">${t}</text><g transform="translate(23 0) scale(.9)">${PICTE[t]}</g></g>`).join('')}`;

export const MASINUTA = '<path d="M-70 14V-4Q-68 -14 -52 -16L-34 -40Q-30 -46 -20 -46H12Q20 -46 26 -40L44 -18Q68 -14 70 0V14Q70 20 62 20H-62Q-70 20 -70 14Z" fill="#ffcf00" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><path d="M-36 -18L-22 -36H-6V-18ZM4 -18V-36H12L28 -18Z" fill="#bfe3f5" stroke="#23404a" stroke-width="4" stroke-linejoin="round"/><g fill="#2b3a40" stroke="#23404a" stroke-width="4"><circle cx="-38" cy="20" r="16"/><circle cx="38" cy="20" r="16"/></g><g fill="#cfd8db"><circle cx="-38" cy="20" r="7"/><circle cx="38" cy="20" r="7"/></g>';
export const MANETA_MICA = '<rect x="-24" y="-50" width="48" height="100" rx="22" fill="#1b2023"/><path stroke="#4b555a" stroke-width="8" stroke-linecap="round" d="M0 -26V26"/><path stroke="#ffd54a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 11" d="M0 -22V8"/><circle cy="26" r="17" fill="#ffd54a" stroke="#fff" stroke-width="3"/><path fill="#23404a" d="M10 26L-5 17V35Z"/>';
export const OAIE = '<path stroke="#23404a" stroke-width="8" stroke-linecap="round" d="M-24 14V38M-8 16V38M12 16V38M26 14V38"/><path d="M-40 0Q-50 -20 -30 -26Q-22 -44 -4 -34Q14 -46 24 -30Q44 -28 38 -8Q46 12 26 16Q12 28 -4 18Q-24 28 -32 14Q-46 14 -40 0Z" fill="#fff" stroke="#23404a" stroke-width="5" stroke-linejoin="round"/><rect x="32" y="-30" width="32" height="28" rx="12" fill="#23404a"/><circle cx="52" cy="-18" r="4" fill="#fff"/>';
