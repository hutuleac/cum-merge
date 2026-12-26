// Stația de autobuz: oamenii, autobuzul cu etaj văzut din lateral, covrigul.
import { URS } from './desen.js';
import { desenRoata } from './scene/roti.js';
import { LOCURI } from './statie.js';

const LINIE = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

// Tricou, piele, păr, coafură. Fiecare altfel, ca un om coborât să nu pară că s-a întors.
const FELURI = [
  ['#e8463a', '#f3c9a5', '#6b4a33', 'scurt'], ['#2f7fc1', '#d9a273', '#2b2320', 'coada'], ['#8a5bb0', '#f3d3b8', '#d9dde0', 'coc'],
  ['#2f9e58', '#8d5a3a', '#1f1a18', 'cret'], ['#f0a92e', '#f3c9a5', '#c9762c', 'coada'], ['#3a5a68', '#f0c39b', '#3d3029', 'palarie'],
  ['#ef7fae', '#c98a5c', '#3a2a22', 'coc'], ['#1f9aa5', '#f3d3b8', '#e2b04a', 'scurt'], ['#c4643c', '#d9a273', '#4a3427', 'cret'],
  ['#6d8f2f', '#8d5a3a', '#1f1a18', 'coada'], ['#5560c4', '#f0c39b', '#b5532a', 'palarie'],
  ['#d9dfe2', '#c98a5c', '#4a3427', 'scurt'],
];
export const CATI = FELURI.length;

const PAR = {
  scurt: (c) => `<path fill="${c}" ${LINIE} d="M-28 -4Q-32 -34 0 -34Q32 -34 28 -4Q20 -18 4 -19Q-14 -18 -28 -4Z"/>`,
  coada: (c) => `<path fill="${c}" ${LINIE} d="M-28 -4Q-32 -34 0 -34Q32 -34 28 -4Q14 -20 -6 -18Q-20 -14 -28 -4Z"/>`,
  coc: (c) => `<circle fill="${c}" ${LINIE} cy="-34" r="8.5"/><path fill="${c}" ${LINIE} d="M-28 -2Q-32 -33 0 -33Q32 -33 28 -2Q20 -18 0 -19Q-20 -18 -28 -2Z"/>`,
  cret: (c) => `<path fill="${c}" ${LINIE} d="M-28 0Q-40 -10 -31 -20Q-32 -34 -18 -33Q-8 -43 3 -35Q18 -42 23 -29Q36 -25 30 -13Q36 -4 28 0Q22 -16 0 -17Q-22 -16 -28 0Z"/>`,
  palarie: (c) => `<path fill="${c}" ${LINIE} d="M-22 -16V-32Q-22 -41 0 -41Q22 -41 22 -32V-16Z"/><path fill="${c}" ${LINIE} d="M-38 -14H38"/>`,
};

// Capul e în (0, 0), tălpile la 130. În scaun se vede doar bustul, până la marginea geamului (y = 70).
export function om(i) {
  const [haina, piele, par, coafura] = FELURI[i % CATI];
  const picior = (x) => `<g class="picior"><path stroke="#23404a" stroke-width="19" stroke-linecap="round" d="M${x} 86V118"/><path stroke="#3f5f8a" stroke-width="13" stroke-linecap="round" d="M${x} 84V114"/><path fill="#23404a" d="M${x - 10} 116H${x + 8}Q${x + 18} 118 ${x + 18} 130H${x - 10}Z"/></g>`;
  const brat = (d) => `<path fill="none" stroke="#23404a" stroke-width="18" stroke-linecap="round" d="${d}"/><path fill="none" stroke="${haina}" stroke-width="11" stroke-linecap="round" d="${d}"/>`;
  const palma = (x, y) => `<circle fill="${piele}" ${LINIE} cx="${x}" cy="${y}" r="8"/>`;
  return `${coafura === 'coada' ? `<path fill="${par}" ${LINIE} d="M-22 -14Q-46 -8 -40 26Q-26 20 -20 4Z"/>` : ''}
    <g class="om-jos">${picior(-11)}${picior(11)}<path fill="${haina}" ${LINIE} d="M-26 60H26V88Q0 96 -26 88Z"/><g class="lasate">${brat('M-26 44L-34 78')}${palma(-35, 82)}${brat('M26 44L34 78')}${palma(35, 82)}</g></g>
    <path fill="${piele}" ${LINIE} d="M-9 18H9V36H-9Z"/>
    <path fill="${haina}" ${LINIE} d="M-32 70V48Q-30 32 -10 32Q0 39 10 32Q30 32 32 48V70Z"/>
    <g class="ridicat">${brat('M28 50L43 26')}${palma(45, 16)}</g>
    <circle fill="${piele}" ${LINIE} r="27"/>${PAR[coafura](par)}
    <circle fill="#23404a" cx="-9" cy="-1" r="3.6"/><circle fill="#23404a" cx="11" cy="-1" r="3.6"/>
    <path class="om-vesel" fill="none" ${LINIE} d="M-8 10Q1 19 11 10"/><path class="om-trist" fill="none" ${LINIE} d="M-7 16Q1 8 10 16"/>`;
}

export const COVRIG = '<circle fill="none" stroke="#7d4518" stroke-width="17" r="13"/><circle fill="none" stroke="#d08a3c" stroke-width="11" r="13"/><path stroke="#fff3d6" stroke-width="3.5" stroke-linecap="round" d="M-3 -14L1 -13M10 -8L12 -5M13 5L11 8M1 13L-3 14M-11 8L-13 4M-13 -5L-10 -8"/>';

// Uitat pe scaun de cine a coborât.
export const GHIOZDAN = `<path fill="none" ${LINIE} d="M-9 -20Q-9 -31 0 -31Q9 -31 9 -20"/><rect fill="#ffb81c" ${LINIE} x="-23" y="-22" width="46" height="46" rx="13"/><rect fill="#e2402f" ${LINIE} x="-15" y="0" width="30" height="18" rx="6"/><path ${LINIE} d="M-23 -8H23"/>`;

const [ROSU, INCHIS] = ['var(--autobuz, #d63b30)', 'var(--autobuz-inchis, #a32920)'];
export const USA = { x: 822, y: 326 }; // capul celui care trece prin ușă
export const VOLAN = { x: 936, y: 350 };
const ROATA = 42;
export const ROTI = [286, 930];

// Totul e la locul din stație: autobuzul oprit are deplasarea 0.
export const AUTOBUZ = `
  <path style="fill:${ROSU}" ${LINIE} d="M116 456V140Q116 118 138 118H972Q1000 118 1006 146L1020 290Q1024 330 1024 380V456Z"/>
  <path style="fill:${INCHIS}" d="M118 254H1014L1016 276H118Z"/><path fill="#fff" opacity=".85" d="M118 414H1021V424H118Z"/>
  ${LOCURI.map((l) => `<g transform="translate(${l.x} ${l.y})"><rect fill="#cfe6f5" ${LINIE} x="-56" y="-46" width="112" height="116" rx="12"/><path fill="#7fa0b3" d="M-34 68V34Q-34 22 -22 22H22Q34 22 34 34V68Z"/></g>`).join('')}
  <path fill="#cfe6f5" ${LINIE} d="M790 134H966Q982 134 984 148L992 250H790Z"/>
  <clipPath id="cabina"><path d="M876 284H992Q1000 284 1002 296L1006 396H876Z"/></clipPath>
  <path fill="#cfe6f5" d="M876 284H992Q1000 284 1002 296L1006 396H876Z"/>
  <g clip-path="url(#cabina)"><g transform="translate(944 430) scale(.56)">${URS}</g></g>
  <path fill="none" ${LINIE} d="M876 284H992Q1000 284 1002 296L1006 396H876Z"/>
  <rect fill="#3b4a52" ${LINIE} x="778" y="280" width="88" height="172" rx="6"/>
  <g id="usa">${[780, 822].map((x) => `<g><rect style="fill:${ROSU}" ${LINIE} x="${x}" y="282" width="42" height="168" rx="4"/><rect fill="#cfe6f5" x="${x + 8}" y="292" width="26" height="112" rx="5"/></g>`).join('')}</g>
  <rect fill="#ffe27a" ${LINIE} x="1006" y="418" width="18" height="24" rx="7"/><rect fill="#8a1f18" x="116" y="380" width="10" height="30" rx="4"/>
  ${ROTI.map((x) => `<path fill="#23404a" d="M${x - 54} 456A54 54 0 0 1 ${x + 54} 456Z"/><g class="roata-bus" transform="translate(${x} ${500 - ROATA})"><g><g transform="scale(${ROATA / 62})">${desenRoata('rotunda')}</g></g></g>`).join('')}`;
export const RAZA_ROTII = ROATA;

export const geamAburit = (l) => `<g transform="translate(${l.x} ${l.y})"><rect fill="#e9f1f4" ${LINIE} x="-56" y="-46" width="112" height="116" rx="12"/><path fill="none" stroke="#c3d5dd" stroke-width="5" stroke-linecap="round" d="M-36 -30V8M-14 -34V-14M10 -30V26M34 -34V-4M-28 28V52M26 30V54"/></g>`;

export const ORAS = `
  <rect fill="#bfe3f5" x="-2000" y="-1500" width="7000" height="2000"/>
  ${Array.from({ length: 13 }, (_, i) => [-560 + i * 315, ...[[250, '#e8c9a0'], [330, '#c9d7dd'], [270, '#efb8a0'], [360, '#d8cfe6'], [290, '#e8d79a'], [340, '#bcd6c4']][i % 6]]).map(([x, h, c]) => `<path fill="${c}" d="M${x} 480V${480 - h}H${x + 270}V480Z"/><g fill="#fff" opacity=".6">${[0, 1, 2].map((k) => `<rect x="${x + 30 + k * 80}" y="${510 - h}" width="46" height="54" rx="5"/>`).join('')}</g>`).join('')}
  <rect fill="#a9b7a0" x="-2000" y="452" width="7000" height="30"/>
  <rect class="drum" x="-2000" y="476" width="7000" height="70"/>
  <rect fill="#d9d3c5" x="-2000" y="544" width="7000" height="2000"/><rect fill="#b3ab99" x="-2000" y="544" width="7000" height="12"/>
  <path stroke="#c6bfae" stroke-width="4" d="M-2000 640H5000${Array.from({ length: 40 }, (_, i) => `M${-1000 + i * 150} 556V1400`).join('')}"/>`;

// Pictograma autobuzului: pe stâlpul stației, pe cardul de acasă și în cerințe. `oameni`: capete la geamuri.
export const autobuzMic = (oameni = 0) => `<rect style="fill:${ROSU}" ${LINIE} x="-74" y="-44" width="148" height="80" rx="13"/>${[0, 1, 2, 3].map((i) => `<rect fill="#cfe6f5" ${LINIE} x="${-64 + i * 33}" y="-33" width="28" height="34" rx="5"/>${i < oameni ? `<g fill="${FELURI[i][0]}"><path d="M${-61 + i * 33} -1Q${-50 + i * 33} -17 ${-39 + i * 33} -1Z"/><circle fill="${FELURI[i][1]}" cx="${-50 + i * 33}" cy="-18" r="8"/></g>` : ''}`).join('')}${[-42, 42].map((x) => `<circle fill="#2f3437" stroke="#23404a" stroke-width="4" cx="${x}" cy="38" r="15"/><circle fill="#cfd6d8" cx="${x}" cy="38" r="6"/>`).join('')}`;
export const STALP = `<path stroke="#5d666a" stroke-width="12" stroke-linecap="round" d="M0 -40V150"/><rect fill="#24609f" ${LINIE} x="-48" y="-92" width="96" height="80" rx="12"/><g transform="translate(0 -52) scale(.5)">${autobuzMic()}</g>`;
