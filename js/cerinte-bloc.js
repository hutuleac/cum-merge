import { la, sageata, golul, trei, susJos, deget } from './cerinte-bucati.js';

// Bucățile desenate din care se compun cerințele jocului „Construim un bloc”, fiecare în jurul lui (0, 0).
export const LINIE = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round"';
export const PLASA = `<path fill="none" stroke="#a3552b" stroke-width="6" stroke-linecap="round" d="${[-48, -24, 0, 24, 48].map((x) => `M${x} -34V34`).join('')}${[-26, 0, 26].map((y) => `M-58 ${y}H58`).join('')}"/>`;
export const TRONSON = '<path fill="none" stroke="#e0a011" stroke-width="6" stroke-linejoin="round" d="M-16 -40H16V40H-16ZM-16 -40L16 0L-16 40"/>';
export const GREUTATE = `<rect x="-24" y="-20" width="48" height="44" rx="5" fill="#a9b0b0" ${LINIE}/><path fill="none" ${LINIE} d="M-9 -20Q0 -38 9 -20"/>`;
export const MACARA = '<path fill="none" stroke="#e0a011" stroke-width="7" stroke-linejoin="round" d="M0 52V-52L70 -38H-46L0 -52M-14 52H14"/><path stroke="#23404a" stroke-width="3" d="M52 -36V-6"/><rect x="42" y="-6" width="20" height="16" fill="#b0482b" stroke="#23404a" stroke-width="3"/>';
export const SCHELET = `<path fill="#c3c8c6" ${LINIE} d="M-52 -28H52V-14H36V40H22V-14H-22V40H-36V-14H-52Z"/>`;
const FIER = '<path fill="none" stroke="#a3552b" stroke-width="5" d="M-26 34V-34M-12 34V-34M12 34V-34M26 34V-34M-32 -20H-6M-32 0H-6M-32 20H-6M6 -20H32M6 0H32M6 20H32"/>';
const COFRAJ = '<path fill="#c98f4e" stroke="#8a5f2c" stroke-width="4" d="M-34 -30H34V-18H-34ZM-28 -18H-12V34H-28ZM12 -18H28V34H12Z"/>';
const BENA = `<path fill="#f2701c" ${LINIE} d="M-30 -20H30L12 26H-12Z"/><path fill="none" ${LINIE} d="M-20 -20L0 -40L20 -20"/>`;
// Aceeași mărime și același rând pentru toate trei: ordinea o află copilul.
export const ETAJ = `${[BENA, FIER, COFRAJ].map((d, i) => `<g transform="translate(${-180 + i * 78} 0) scale(.82)"><g class="balon-pic">${d}</g></g>`).join('')}<path class="balon-arc" d="M38 0H70"/><rect class="balon-gol" x="96" y="-44" width="112" height="84" rx="8"/>`;

const CADRU = `<path fill="#c3c8c6" ${LINIE} d="M-40 -54H40V54H-40Z"/>`;
const PALET = `<path fill="#e8e2d3" ${LINIE} d="M-34 -26H34V22H-34ZM-34 -2H34M0 -26V-2M-16 -2V22M18 -2V22"/><path fill="#c98f4e" ${LINIE} d="M-38 22H38V32H-38Z"/>`;
// Toate etajele sunt goale: la care ajunge paletul spune cifra de pe el.
export const ZID = `${la(-120, 0, 1, PALET, 'balon-pleaca')}${sageata(-44)}${la(80, 0, 0.85, `${CADRU}${[-36, 0, 36].map((y) => golul(0, y, 62, 28)).join('')}`)}${susJos(156, true)}`;
export const CABINA = `<path ${LINIE} fill="none" d="M0 -56V-34"/><rect x="-26" y="-34" width="52" height="70" rx="5" fill="#f5dc9a" ${LINIE}/><path ${LINIE} d="M0 -34V36"/>`;
const greutati = (n) => Array.from({ length: n }, (_, i) => `<rect x="-17" y="${14 - i * 22}" width="34" height="19" rx="3" fill="#a9b0b0" ${LINIE}/>`).join('');
export const CONTRA = `${trei([2, 1, 3].map(greutati), -190, 58, 0.95)}${sageata(-18)}${la(74, 4, 0.8, CABINA)}<path fill="none" ${LINIE} d="M74 -41Q104 -62 134 -41V-26"/>${golul(134, 6, 40, 62)}`;
const teava = (l) => `<path stroke="#23404a" stroke-width="24" d="M0 ${-l}V${l}"/><path stroke="#a9d8f0" stroke-width="16" d="M0 ${4 - l}V${l - 4}"/>`;
export const TEAVA = `${trei([22, 38, 11].map(teava), -170, 52, 1)}${sageata(10)}${la(110, -46, 1, teava(12))}${la(110, 46, 1, teava(12))}${golul(110, 0, 34, 56)}`;
export const TABLOU = `<rect x="-34" y="-44" width="68" height="88" rx="8" fill="#eeb01c" ${LINIE}/><rect x="-12" y="-26" width="24" height="52" rx="6" fill="#23404a"/><rect x="-9" y="2" width="18" height="21" rx="4" fill="#e0533b"/>`;
const panou = (y, c) => `<rect x="-44" y="${y}" width="88" height="24" fill="${c}" ${LINIE}/>`;
export const FATADA = `${trei(['#e07b52', '#f5dc9a', '#6fafcf'].map((c) => panou(-12, c)), -190, 72, 0.68)}${sageata(26)}${la(126, 14, 0.85, `${panou(24, '#fff')}${panou(0, '#c3c8c6')}${golul(0, -14, 88, 24)}${golul(0, -40, 88, 24)}`)}`;
export const URS = `<g fill="#8f5a30" ${LINIE}><circle cx="-20" cy="-22" r="11"/><circle cx="20" cy="-22" r="11"/><circle r="29"/></g><ellipse cy="10" rx="13" ry="10" fill="#dcb384"/><circle cx="-10" cy="-5" r="3.5" fill="#23404a"/><circle cx="10" cy="-5" r="3.5" fill="#23404a"/><circle cy="6" r="4" fill="#23404a"/>`;
export const VECIN = `${la(-130, 4, 1, URS, 'balon-pleaca')}${sageata(-66)}${la(6, 0, 0.9, CABINA)}${susJos(62, true)}${la(136, 0, 0.85, `${CADRU}${[-36, 0, 36].map((y) => golul(0, y, 62, 28)).join('')}`)}`;
// ---- blocul locuit ----
const trepte = (de, pana, sare = 0) => Array.from({ length: pana - de + 1 }, (_, i) => de + i).filter((k) => k !== sare).map((k) => `<rect x="${-66 + (k - 1) * 26}" y="${46 - k * 18}" width="25" height="${k * 18}" fill="#f0ece0" stroke="#23404a" stroke-width="3"/><rect x="${-67 + (k - 1) * 26}" y="${42 - k * 18}" width="27" height="7" rx="2" fill="#c89150" stroke="#23404a" stroke-width="3"/>`).join('');
export const TREAPTA = `${[2, 3, 4].map((k, i) => `<g transform="translate(${-190 + i * 44} ${0})"><g class="balon-pic"><rect x="0" y="${46 - k * 18}" width="25" height="${k * 18}" fill="#f0ece0" ${LINIE}/><rect x="-2" y="${41 - k * 18}" width="29" height="8" rx="2" fill="#c89150" ${LINIE}/></g></g>`).join('')}${sageata(-32)}${la(96, 0, 1, `${trepte(1, 5, 3)}${golul(-1.5, 0, 24, 92)}`)}`;
const RAMPA = `<path fill="#f0ece0" ${LINIE} d="M-44 32V20H-26V8H-8V-4H10V-16H28V-28H44V-6L-14 32Z"/>`;
export const INCOTRO = `${la(-150, 0, 0.9, RAMPA, 'balon-pic')}${la(-56, 0, 0.9, `<g transform="scale(-1 1)">${RAMPA}</g>`, 'balon-pic')}${sageata(34)}${la(136, 0, 0.8, `<path fill="none" stroke="#23404a" stroke-width="5" d="M-60 54H60M-60 6H-40M44 6H60"/><g transform="translate(0 31) scale(.95 .8)">${RAMPA}</g>${golul(0, -28, 92, 52)}`)}`;
const gard = (d) => `<path fill="none" stroke="#2f74b8" stroke-width="6" stroke-linecap="round" d="${d}"/>`;
export const BALUSTRADA = `${la(-150, 0, 1, gard('M-34 20L34 -34M-34 20V44M-11 2V26M11 -16V8M34 -34V-10'), 'balon-pleaca')}${sageata(-72)}${la(76, 4, 0.95, `${trepte(1, 5)}<path class="balon-gol" d="M-60 -16L60 -100V-62L-60 22Z" transform="translate(0 8) scale(1 .72)"/>`)}`;

export const PANOU = '<path stroke="#23404a" stroke-width="5" d="M0 4V36M-14 38H14"/><g transform="rotate(-14)"><rect x="-44" y="-22" width="88" height="34" rx="4" fill="#1d4a9c" stroke="#f0ece0" stroke-width="5"/><path stroke="#f0ece0" stroke-width="3" d="M-15 -20V10M15 -20V10M-42 -5H42"/></g>';
export const SOARE = `<circle r="21" fill="#ffd63d" stroke="#e59a00" stroke-width="4"/><path stroke="#e59a00" stroke-width="6" stroke-linecap="round" d="${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, p = (r) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; return `M${p(30)}L${p(38)}`; }).join('')}"/>`;
const CLADIRE = `<rect x="-40" y="-14" width="80" height="62" fill="#f5dc9a" ${LINIE}/><path fill="#86b7d4" ${LINIE} d="M-26 -2H-8V16H-26ZM8 -2H26V16H8ZM-26 26H-8V44H-26ZM8 26H26V44H8Z"/>`;
export const URCA_PANOU = `${la(-134, 4, 1, PANOU, 'balon-pleaca')}${sageata(-42)}${la(76, 0, 0.95, `${CLADIRE}${golul(0, -34, 76, 34)}`)}${susJos(162, true)}`;
export const SPRE_SOARE = `${la(-110, 6, 1, PANOU, 'balon-sare')}${la(-20, 0, 1, '<path fill="none" stroke="#23404a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M-24 14Q0 -26 24 14M-26 -2L-24 15L-8 10M26 -2L24 15L8 10"/>')}${la(90, 0, 1, SOARE)}${deget(-104, 22)}`;
const LEAGAN = '<path fill="none" stroke="#2f74b8" stroke-width="7" stroke-linecap="round" d="M-44 40L-34 -36L-24 40M24 40L34 -36L44 40M-34 -36H34"/><path stroke="#23404a" stroke-width="3" d="M-12 -34V14M12 -34V14"/><path stroke="#d23c32" stroke-width="8" stroke-linecap="round" d="M-16 16H16"/>';
const urme = (n) => `<path fill="#c96a4a" ${LINIE} d="M-52 -4H52L66 30H-66Z"/>${[[0, 13], [-34, 4], [34, 4], [-42, 22], [42, 22]].slice(n === 1 ? 0 : 1, n === 1 ? 1 : 5).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#25292c" stroke="#d5dadb" stroke-width="4"/>`).join('')}`;
export const URME = `${la(-130, 0, 1, LEAGAN, 'balon-pleaca')}${sageata(-54)}${la(48, 0, 0.72, urme(1), 'balon-pic')}${la(150, 0, 0.72, urme(4), 'balon-pic')}`;
const BRAD = `<path fill="#8a5f2c" ${LINIE} d="M-6 26H6V44H-6Z"/><path fill="#3f7a34" ${LINIE} d="M0 -46L18 -14H10L26 28H-26L-10 -14H-18Z"/>`, MAR = `<path fill="#8a5f2c" ${LINIE} d="M-6 6H6V44H-6Z"/><circle cy="-14" r="28" fill="#5c9440" ${LINIE}/><path fill="#d23c32" d="M-14 -20a6 6 0 1 0 .1 0M8 -34a6 6 0 1 0 .1 0M12 -8a6 6 0 1 0 .1 0"/>`;
export const RAND = `${[BRAD, MAR, BRAD, MAR].map((d, i) => la(-150 + i * 68, 2, 0.9, d, 'balon-pic')).join('')}${golul(132, -2, 62, 88)}`;
const BUTOANE = [-34, 0, 34].map((y) => `<circle cy="${y}" r="14" fill="#ffe9a8" ${LINIE}/>`).join('');
export const LA_ETAJ = `${la(-124, 2, 1, URS, 'balon-sare')}${la(-52, 0, 0.9, `<path fill="#fff" ${LINIE} d="M-22 -40H34V40H-22V10L-36 0L-22 -10Z"/>${[-24, 0, 24].map((y) => `<rect x="-10" y="${y - 10}" width="32" height="20" fill="${y ? '#e3e8e8' : '#ffc42e'}" ${LINIE}/>`).join('')}`)}${sageata(14)}${la(96, 0, 1, `<rect x="-26" y="-56" width="52" height="112" rx="10" fill="#c3c8c6" ${LINIE}/>${BUTOANE}`)}${deget(104, 20)}`;

// ---- rundele 15–20 ----
const saptica = (s) => `<path fill="#ffc42e" ${LINIE} d="${s > 0 ? 'M0 -26L22 0H9V24H-9V0H-22Z' : 'M0 26L22 0H9V-24H-9V0H-22Z'}"/>`;
export const CELULE = (n) => `<rect x="-24" y="-38" width="48" height="78" rx="7" fill="#25292c" ${LINIE}/><rect x="-9" y="-47" width="18" height="9" fill="#a9b3b7" ${LINIE}/>${[20, -4, -28].map((y, i) => `<rect x="-16" y="${y - 2}" width="32" height="18" rx="3" fill="${i < n ? '#45e06a' : '#5a6a64'}"/>`).join('')}`;
export const LUMINI = `${la(-140, 0, 1, CELULE(2), 'balon-sare')}${sageata(-66)}${la(40, 0, 1, CLADIRE)}${la(132, 0, 0.9, URS, 'balon-pic')}${deget(56, 22)}`;
export const LIFT_MIC = `<rect x="-30" y="-46" width="60" height="92" rx="6" fill="#ffe9a8" ${LINIE}/><path stroke="#23404a" stroke-width="5" d="M0 -66V-46"/><g transform="translate(0 6) scale(.68)">${URS}</g>`;
export const PE_DRUM = `${la(-128, 4, 0.9, LIFT_MIC, 'balon-sare')}${la(-72, 0, 0.9, saptica(1))}${[1, -1].map((s, i) => `${la(40 + i * 104, 0, 0.72, URS, 'balon-pic')}${la(84 + i * 104, 0, 0.7, saptica(s))}`).join('')}${golul(62, 0, 98, 76)}${golul(166, 0, 98, 76)}`;
const puncte = (n) => Array.from({ length: n }, (_, i) => `<circle cx="${(i - (n - 1) / 2) * 20}" cy="36" r="8" fill="#ffc42e" ${LINIE}/>`).join('');
export const INCARCA = `${la(-140, 0, 1, `<path fill="#c98f4e" ${LINIE} d="M-26 -18H26V20H-26Z"/>${puncte(1)}`, 'balon-pleaca')}${la(-66, 0, 1, `<path fill="#25292c" ${LINIE} d="M-32 -26H32V20H-32Z"/><path stroke="#f0ece0" stroke-width="7" d="M-26 0H26"/>${puncte(3)}`, 'balon-pleaca')}${sageata(8)}${la(108, 0, 1, `<rect x="-52" y="-48" width="104" height="72" rx="6" fill="#ffe9a8" ${LINIE}/>${[0, 1, 2, 3].map((i) => `<circle cx="${(i - 1.5) * 24}" cy="42" r="9" fill="#fff" ${LINIE}/>`).join('')}`)}`;
export const POM_UMBRA = `<ellipse cx="-30" cy="42" rx="44" ry="11" fill="#5f7f4a"/>${MAR.replaceAll(/<path fill="#d23c32"[^>]*>/g, '')}`;
const umbros = (d) => `${la(-140, 0, 1, d, 'balon-pleaca')}${sageata(-66)}${la(44, 0, 1.05, POM_UMBRA)}${la(136, -4, 1, SOARE)}`;
export const NISIPAR = `<path fill="#d3ad6d" ${LINIE} d="M-40 -6H40L48 28H-48Z"/><path fill="#2f74b8" ${LINIE} d="M-48 28H48V42H-48Z"/><path fill="#e0c084" d="M-6 -2L10 -26L26 -2Z"/>`;
const BANCA = `<path fill="#c98f4e" ${LINIE} d="M-44 -24H44V-10H-44ZM-46 4H46V16H-46Z"/><path stroke="#23404a" stroke-width="7" d="M-34 18V42M34 18V42"/>`;
export const UMBRA_NISIP = umbros(NISIPAR), UMBRA_BANCA = umbros(BANCA);
export const LOC_LEAGAN = `${la(-130, 0, 1, LEAGAN, 'balon-sare')}${sageata(-52)}${la(72, 0, 1, `${golul(0, 0, 130, 92)}<path fill="none" stroke="#23404a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M-44 0H44M-30 -14L-46 0L-30 14M30 -14L46 0L30 14"/>`)}`;
const GARDUT = `<path fill="#fff" ${LINIE} d="M-46 -14H46V-4H-46ZM-46 14H46V24H-46Z"/><path fill="#fff" ${LINIE} d="${[-38, -13, 13, 38].map((x) => `M${x - 7} 38V-22L${x} -32L${x + 7} -22V38Z`).join('')}"/>`;
export const PUNE_GARD = `${la(-140, 0, 0.95, GARDUT, 'balon-pleaca')}${sageata(-66)}${la(14, 6, 1, `<circle r="19" fill="#d8382a" ${LINIE}/><path stroke="#fff" stroke-width="6" d="M-15 -8Q0 4 15 -8"/>`, 'balon-sare')}${golul(64, 0, 26, 88)}${la(136, 0, 1, `<path fill="#5d6468" ${LINIE} d="M-34 46L-14 -46H14L34 46Z"/><path stroke="#fff" stroke-width="6" stroke-dasharray="14 10" d="M0 40V-40"/>`)}`;
export const TRAGE_ALEEA = `${[[-150, 30], [-116, 22], [-82, 26], [-48, 30], [-14, 22], [20, 26], [54, 30]].map(([x, y], i) => la(x, y, 1, `<ellipse rx="15" ry="9" fill="#c3c8c6" ${LINIE}/>`, i > 3 ? 'balon-pic' : '')).join('')}${la(-60, -24, 0.55, NISIPAR)}${la(118, 0, 0.95, LEAGAN)}${deget(58, 18)}`;
export const FELINAR = `<path stroke="#23404a" stroke-width="8" stroke-linecap="round" d="M0 -18V52M-16 54H16"/><circle cy="-32" r="19" fill="#ffd98a" ${LINIE}/><path fill="#23404a" d="M-22 -48H22L10 -62H-10Z"/>`;
export const BECULETE = `<path fill="none" stroke="#23404a" stroke-width="5" d="M-56 -22Q-28 14 0 -14Q28 14 56 -22"/>${[[-42, 4, '#ff5a4a'], [-16, 8, '#ffd23d'], [16, 8, '#4fd66a'], [42, 4, '#4fa8ff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 8}" r="12" fill="${c}" ${LINIE}/>`).join('')}`;
export const PANA_CURENT = `${la(-140, 0, 1, CELULE(3), 'balon-sare')}${sageata(-66)}${[LIFT_MIC, FELINAR, BECULETE].map((d, i) => la(20 + i * 76, 0, 0.66, d, 'balon-pic')).join('')}`;
