import { la, sageata, golul, trei, deget, casuta, CALDURA } from './cerinte-bucati.js';
import { LINIE, PANOU, SOARE, CELULE, POM_UMBRA } from './cerinte-bloc.js';

// Desenele jocului „Construim o casă”, rundele 13–20: cerințele din balon și semnele rotunde de peste scenă, fiecare în jurul lui (0, 0).
export const PANOU_MIC = PANOU, SOARE_MIC = SOARE, UMBRA_MICA = `<g transform="translate(6 -2) scale(.82)">${POM_UMBRA}</g>`;
export const baterieMica = (n) => `<g transform="scale(.95)">${CELULE(n)}</g>`;
export const DESEN_APARAT = {
  bec: `<circle cy="-8" r="25" fill="#ffe08a" ${LINIE}/><rect x="-11" y="16" width="22" height="16" rx="3" fill="#e2b13c" ${LINIE}/>`,
  frigider: `<rect x="-22" y="-42" width="44" height="80" rx="6" fill="#eef4f5" ${LINIE}/><path ${LINIE} fill="none" d="M-22 -14H22M-12 -32V-22M-12 -4V14"/>`,
  televizor: `<rect x="-42" y="-34" width="84" height="54" rx="6" fill="#5fb8ff" ${LINIE}/><path ${LINIE} fill="none" d="M0 20V32M-20 33H20"/>`,
  cuptor: `<rect x="-36" y="-36" width="72" height="72" rx="6" fill="#c9ced0" ${LINIE}/><rect x="-24" y="-8" width="48" height="32" rx="4" fill="#ff8a3a" ${LINIE}/><path ${LINIE} fill="none" d="M-22 -22H-14M-4 -22H4M14 -22H22"/>`,
};
const { cuptor } = DESEN_APARAT;
const ACOPERIS = casuta('#f0bf4c');
export const PUNE_PANOU = `${la(-140, 0, 1, PANOU, 'balon-pleaca')}${sageata(-66)}${la(50, 6, 1.1, ACOPERIS)}${la(150, -14, 0.9, SOARE)}`;
const locuri = (n) => Array.from({ length: n }, (_, i) => golul(56 + i * 64, 0, 54, 60)).join('');
export const TREI_LUCRURI = `${la(-140, 0, 0.95, CELULE(3))}${sageata(-62)}${locuri(3)}${deget(120, 18)}`;
export const CU_CUPTOR = `${la(-140, 0, 0.95, CELULE(3))}${sageata(-62)}${la(24, 0, 0.8, cuptor, 'balon-sare')}${golul(112, 0, 58, 62)}`;
const BUTOI = `<path fill="#c98f4e" ${LINIE} d="M-30 -34H30Q38 0 30 38H-30Q-38 0 -30 -34Z"/><path stroke="#23404a" stroke-width="7" d="M-34 -14H34M-34 18H34"/>`;
const STROP = (x, y, k = 1) => la(x, y, k, '<path d="M0 -18Q13 0 0 12Q-13 0 0 -18Z" fill="#3fb2ff" stroke="#23404a" stroke-width="3"/>', 'balon-pic');
export const UNDE_BUTOI = `${la(-150, 0, 1, BUTOI, 'balon-pleaca')}${sageata(-76)}${la(40, 8, 1, ACOPERIS)}${golul(136, 26, 46, 44)}${STROP(-10, -52)}${STROP(40, -62)}${STROP(96, -40)}${STROP(140, -46)}`;
const STROPITOARE = `<path fill="#2f74b8" ${LINIE} d="M-14 -18H30V32H-14ZM-14 12L-46 -16L-52 -8L-14 28Z"/><path fill="none" ${LINIE} d="M30 -8Q54 4 30 22"/>`;
const FLOARE = (u) => `<path fill="none" stroke="#5c9440" stroke-width="8" stroke-linecap="round" d="${u ? 'M0 42Q0 -10 30 6' : 'M0 42V-14'}"/><g transform="translate(${u ? '34 16' : '0 -22'})">${[0, 60, 120, 180, 240, 300].map((r) => `<circle transform="rotate(${r}) translate(15 0)" r="9" fill="#ffce3a" ${LINIE}/>`).join('')}<circle r="9" fill="#5b3a1e"/></g>`;
export const UMPLE = `${la(-100, 0, 1, STROPITOARE, 'balon-pleaca')}${sageata(-18)}${la(90, 0, 1.05, BUTOI)}`;
export const UDA = `${la(-90, -8, 1, `<g transform="scale(-1 1)">${STROPITOARE}</g>`, 'balon-pleaca')}${STROP(-24, 6)}${STROP(-10, 26)}${la(56, 0, 1, FLOARE(true))}${sageata(118)}${la(178, 0, 0.9, FLOARE(false))}`;
const POMPITA = `<rect x="-34" y="-28" width="68" height="58" rx="6" fill="#f0ece0" ${LINIE}/><circle r="19" fill="#a9b3b7" ${LINIE}/><path ${LINIE} d="M0 -17V17M-17 0H17"/>`;
export const PRIN_CAMERE = `<rect x="-92" y="-56" width="160" height="112" fill="#f5dc9a" ${LINIE}/><path ${LINIE} d="M-12 -56V56M-92 0H68"/><path fill="none" stroke="#f0502a" stroke-width="8" stroke-linejoin="round" stroke-dasharray="14 9" d="M120 34H-54V-28H120V4"/>${la(120, 30, 0.8, POMPITA)}${la(-150, 0, 0.8, CALDURA)}${deget(30, 34)}`;
export const UNDE_PLANTA = `${la(-140, 0, 1, FLOARE(false), 'balon-pleaca')}${sageata(-70)}${la(16, -4, 0.95, SOARE)}${golul(76, 0, 6, 80)}${la(142, 0, 0.95, POM_UMBRA)}`;
const STALP = `<path fill="#9c6a37" ${LINIE} d="M-9 40V-34H9V40Z"/>`, SCANDURI = `<path fill="#fff" ${LINIE} d="M-34 -18H34V-8H-34ZM-34 14H34V24H-34ZM-28 38V-26H-16V38ZM-6 38V-26H6V38ZM16 38V-26H28V38Z"/>`;
export const CE_URMEAZA = `${la(-170, 0, 0.9, STALP)}${la(-124, 0, 0.9, SCANDURI)}${la(-78, 0, 0.9, STALP)}${golul(-30, 0, 62, 70)}${sageata(34)}${trei([STALP, SCANDURI], 90, 62, 0.8)}`;
const AUTO = `<path fill="#2b6fd0" ${LINIE} d="M-52 20V-2H-32L-18 -24H24L38 -2H52V20Z"/><circle cx="-28" cy="22" r="12" fill="#25292c" ${LINIE}/><circle cx="28" cy="22" r="12" fill="#25292c" ${LINIE}/>`;
export const INCARCA_MASINA = `${la(-136, 0, 1, AUTO)}<path fill="none" stroke="#f2701c" stroke-width="7" stroke-linecap="round" stroke-dasharray="12 10" d="M-80 4Q-40 34 -8 4"/>${la(50, 0, 0.9, PANOU, 'balon-pleaca')}${la(142, 0, 0.9, CELULE(2), 'balon-pleaca')}`;
