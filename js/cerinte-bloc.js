import { la, sageata, golul, trei, susJos } from './cerinte-bucati.js';

// Bucățile desenate din care se compun cerințele jocului „Construim un bloc”, fiecare în jurul lui (0, 0).
const LINIE = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round"';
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
const URS = `<g fill="#8f5a30" ${LINIE}><circle cx="-20" cy="-22" r="11"/><circle cx="20" cy="-22" r="11"/><circle r="29"/></g><ellipse cy="10" rx="13" ry="10" fill="#dcb384"/><circle cx="-10" cy="-5" r="3.5" fill="#23404a"/><circle cx="10" cy="-5" r="3.5" fill="#23404a"/><circle cy="6" r="4" fill="#23404a"/>`;
export const VECIN = `${la(-130, 4, 1, URS, 'balon-pleaca')}${sageata(-66)}${la(6, 0, 0.9, CABINA)}${susJos(62, true)}${la(136, 0, 0.85, `${CADRU}${[-36, 0, 36].map((y) => golul(0, y, 62, 28)).join('')}`)}`;
