// Vehiculele convoiului, din lateral, cu botul spre stânga: mijlocul roților de jos e în (0, 0), late de cel mult 104.
import { MASINA_MICA } from './scene/roti.js';

const LINIE = 'stroke="#23404a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
export const RAZA = 13;
const roata = (x, r = RAZA) => `<g transform="translate(${x} ${-r})"><g class="roata" data-raza="${r}"><circle fill="#2f3437" r="${r}"/><circle fill="#dfe4e5" r="${r * 0.55}"/><path stroke="#6d787d" stroke-width="2.5" d="M${-r * 0.5} 0H${r * 0.5}M0 ${-r * 0.5}V${r * 0.5}"/></g></g>`;
const GEAM = '#cfe6f5';

const DESENE = {
  // mereu albastru: în șir contează culoarea
  porsche: () => `<g style="--masina:#2f63c1;--masina-lucire:#7fa8ea;--masina-usa:#1d4488" transform="translate(0 -13) scale(-.205 .205)">${MASINA_MICA}</g>`,
  masina: (c) => `<path fill="${c}" ${LINIE} d="M-50 -14V-30Q-50 -36 -42 -37L-28 -40L-16 -57Q-13 -61 -7 -61H18Q24 -61 28 -56L39 -40Q50 -39 50 -30V-14Z"/><path fill="${GEAM}" ${LINIE} d="M-18 -40L-8 -53H3V-40ZM10 -40V-53H18L28 -40Z"/><rect fill="#ffe27a" x="-50" y="-32" width="7" height="8" rx="3"/>${roata(-28)}${roata(28)}`,
  camion: (c) => `<path fill="#5d666a" ${LINIE} d="M-46 -22H50V-14H-46Z"/><path fill="${c}" ${LINIE} d="M-14 -66H52L44 -24H-8Z"/><path fill="none" ${LINIE} opacity=".45" d="M6 -58L9 -32M20 -58V-32M34 -58L31 -32"/><path fill="${c}" ${LINIE} d="M-51 -16V-38L-42 -60Q-41 -63 -37 -63H-20V-16Z"/><path fill="${GEAM}" ${LINIE} d="M-44 -40L-37 -55H-27V-40Z"/><rect fill="#ffe27a" x="-51" y="-30" width="7" height="8" rx="3"/>${roata(-32)}${roata(12)}${roata(37)}`,
  autobuz: (c) => `<rect fill="${c}" ${LINIE} x="-51" y="-72" width="102" height="60" rx="10"/><path fill="${GEAM}" ${LINIE} d="M-46 -60H-31V-38H-46ZM-23 -60H-7V-42H-23ZM1 -60H17V-42H1ZM25 -60H42V-42H25Z"/><path fill="#fff" opacity=".8" d="M-49 -33H49V-28H-49Z"/><rect fill="#ffe27a" x="-51" y="-25" width="7" height="8" rx="3"/>${roata(-28)}${roata(29)}`,
  tractor: (c) => `<path stroke="#23404a" stroke-width="7" stroke-linecap="round" d="M-24 -48V-72"/><path fill="${c}" ${LINIE} d="M-46 -20V-42Q-46 -48 -40 -48H4V-20Z"/><path fill="${GEAM}" ${LINIE} d="M0 -46L5 -76H36L40 -30H0Z"/><path fill="${c}" ${LINIE} d="M-2 -84H42V-75H-2ZM0 -46H18V-20H0Z"/><path stroke="#23404a" stroke-width="3" opacity=".5" d="M-36 -40V-28M-28 -40V-28M-20 -40V-28"/>${roata(-32, 14)}${roata(24, 24)}`,
  pompieri: () => `<rect fill="#d8322a" ${LINIE} x="-51" y="-58" width="102" height="44" rx="6"/><path fill="${GEAM}" ${LINIE} d="M-46 -52H-24V-34H-46Z"/><path fill="none" stroke="#fff" stroke-width="4" d="M-12 -26H46"/><path fill="#f1f3f3" ${LINIE} d="M-14 -50H12V-34H-14ZM20 -50H46V-34H20Z"/><path fill="none" stroke="#23404a" stroke-width="8" stroke-linecap="round" d="M-16 -68H50"/><path stroke="#e5e9ea" stroke-width="3" d="M-16 -68H50"/><path stroke="#23404a" stroke-width="3" d="M-6 -72V-64M8 -72V-64M22 -72V-64M36 -72V-64"/><rect fill="#2f7fe0" ${LINIE} x="-44" y="-68" width="16" height="10" rx="4"/>${roata(-30)}${roata(30)}`,
};
// `v`: „fel” sau „fel:culoare”.
export const convoiul = (v) => { const [fel, culoare] = v.split(':'); return DESENE[fel](culoare); };

export const LOC = '<rect fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="5" stroke-dasharray="12 9" stroke-linecap="round" x="-49" y="-80" width="98" height="84" rx="14"/>';
export const NOR = '<g fill="#8b949a"><circle r="13"/><circle cx="17" cy="-9" r="17"/><circle cx="36" cy="-1" r="12"/></g>';
