import { la, sageata, golul, deget } from './cerinte-bucati.js';
import { LINIE, SOARE } from './cerinte-bloc.js';

// Desenele jocului „Ferma noastră”: cerințele din balon și semnele rotunde de peste scenă, fiecare în jurul lui (0, 0).
const G = '#23404a', gros = (w, c = G) => `stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"`;
export const PLANTA = {
  grau: `<path ${gros(6, '#b98a2c')} d="M0 44V-10"/>${[[0, -30], [-11, -16], [11, -16], [-11, 2], [11, 2]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="12" transform="rotate(${x * 2} ${x} ${y})" fill="#f0bf3c" stroke="${G}" stroke-width="3"/>`).join('')}`,
  porumb: `<path fill="#ffd23a" ${LINIE} d="M0 -42Q20 -30 16 24H-16Q-20 -30 0 -42Z"/><path ${gros(2.5, '#c98f1c')} d="M-7 -28V20M7 -28V20M-14 -14H14M-16 0H16M-16 13H16"/><path fill="#5f9a35" ${LINIE} d="M0 44Q-32 30 -26 -10Q-10 6 0 30Q10 6 26 -10Q32 30 0 44Z"/>`,
  floare: `<path ${gros(7, '#5c9440')} d="M0 46V0"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse transform="translate(0 -10) rotate(${r}) translate(21 0)" rx="12" ry="8" fill="#ffce3a" stroke="${G}" stroke-width="3"/>`).join('')}<circle cy="-10" r="14" fill="#5b3a1e" ${LINIE}/>`,
};
// Aceeași plantă, încă necoaptă.
export const verde = (fel) => PLANTA[fel].replace(/#(b98a2c|f0bf3c|ffd23a|c98f1c|ffce3a|5b3a1e)/g, '#8fc46a');
const bob = (x, y, r, f, extra = '') => `<g transform="translate(${x} ${y}) rotate(${r})">${f}${extra}</g>`;
export const SAMANTA = {
  grau: [[-16, -14, 20], [14, -18, -25], [0, 8, 10], [-18, 24, -30], [20, 20, 40]].map((q) => bob(...q, `<ellipse rx="8" ry="14" fill="#e0a83c" stroke="${G}" stroke-width="3"/><path stroke="${G}" stroke-width="2" d="M0 -8V8"/>`)).join(''),
  porumb: [[-17, -14, 10], [15, -16, -15], [0, 12, 0], [-24, 22, 25], [24, 18, -20]].map((q) => bob(...q, `<path d="M-11 -10Q0 -16 11 -10Q12 6 0 15Q-12 6 -11 -10Z" fill="#ffc928" stroke="${G}" stroke-width="3"/>`)).join(''),
  floare: [[-17, -12, 15], [15, -16, -20], [2, 14, 5], [-24, 24, -25], [25, 20, 30]].map((q) => bob(...q, `<path d="M0 -17Q13 4 0 16Q-13 4 0 -17Z" fill="#fff" stroke="${G}" stroke-width="3"/><path stroke="${G}" stroke-width="3.5" d="M-4 -4V10M4 -4V10"/>`)).join(''),
};
export const GRAJD_MIC = `<path fill="#a93326" ${LINIE} d="M-42 40V-10H42V40Z"/><path fill="#cf4a34" ${LINIE} d="M-52 -8L0 -46L52 -8Z"/><path fill="#7a241b" stroke="#fff" stroke-width="4" d="M-15 40V8H15V40"/>`;
const SCHELET = `<path ${gros(8, '#9c6a37')} d="M-40 40V-8L0 -40L40 -8V40M-40 -8H40"/>`;
export const VACUTA = `<ellipse cx="-6" cy="4" rx="40" ry="24" fill="#f6f1e6" ${LINIE}/><path fill="#3a302b" d="M-32 -10Q-14 -20 -8 -4Q-18 12 -30 6ZM10 8Q24 2 26 16Q16 24 8 18Z"/><path ${gros(8)} d="M-32 24V42M-14 28V42M8 28V42M24 22V42"/><path fill="#f6f1e6" ${LINIE} d="M26 -30H54V-2Q40 10 26 -2Z"/><ellipse cx="40" cy="-1" rx="15" ry="9" fill="#eea39a" ${LINIE}/><circle cx="34" cy="-18" r="3.5"/><circle cx="47" cy="-18" r="3.5"/><path ${gros(5)} d="M28 -32L22 -42M52 -32L58 -42"/>`;
const usita = (l, h) => `<path fill="#a93326" stroke="#fff" stroke-width="4" d="M${-l / 2} 40V${40 - h}H${l / 2}V40Z"/>`;
const inel = (w, y) => `<rect x="${-w / 2}" y="${y}" width="${w}" height="24" fill="#a9b3b7" ${LINIE}/>`, capac = (w, y) => `<path fill="#d8382a" ${LINIE} d="M${-w / 2} ${y}Q0 ${y - w * 0.7} ${w / 2} ${y}Z"/>`;
const scandura = (l) => `<path fill="#fff" ${LINIE} d="M${-l / 2} -14H${l / 2}V-2H${-l / 2}ZM${-l / 2} 10H${l / 2}V22H${-l / 2}Z"/>`, stalpul = '<path fill="#fff" stroke="#23404a" stroke-width="4" d="M-7 36V-28H7V36Z"/>';
const SERA = '<path fill="#c9ecfa" stroke="#23404a" stroke-width="4" d="M-46 36V-4Q0 -58 46 -4V36Z"/><path stroke="#23404a" stroke-width="3" d="M-16 36V-27M16 36V-27M-46 6H46"/>';
const ROSIE = `<path ${gros(6, '#5c9440')} d="M0 40V-26M0 6Q-18 0 -20 -14M0 -4Q18 -10 20 -24"/><circle cx="-20" cy="-6" r="11" fill="#d8382a" ${LINIE}/><circle cx="20" cy="-14" r="11" fill="#d8382a" ${LINIE}/><circle cy="-30" r="11" fill="#d8382a" ${LINIE}/>`;
export const TRACTOR = `<path fill="#3c8f3a" ${LINIE} d="M-44 12V-8H-34V-44H8V-12H48V16Z"/><path fill="#c9ecfa" ${LINIE} d="M-26 -36H0V-12H-26Z"/><path ${gros(6)} d="M30 -14V-34"/><circle cx="-24" cy="18" r="24" fill="#25292c"/><circle cx="-24" cy="18" r="11" fill="#eeb01c"/><circle cx="34" cy="26" r="15" fill="#25292c"/><circle cx="34" cy="26" r="7" fill="#eeb01c"/>`;
export const COMBINA = `<path fill="#cf3527" ${LINIE} d="M-50 14V-28H8V-44H34V0L48 14Z"/><path fill="#c9ecfa" ${LINIE} d="M12 -38H30V-8H12Z"/><g ${gros(5, '#eeb01c')}><circle cx="58" cy="20" r="15"/><path d="M43 20H73M58 5V35"/></g><circle cx="8" cy="22" r="19" fill="#25292c"/><circle cx="8" cy="22" r="9" fill="#eeb01c"/><circle cx="-34" cy="28" r="12" fill="#25292c"/>`;
const BRAZDE = '<path fill="#6d4527" stroke="#23404a" stroke-width="4" d="M-60 22L-44 -18H44L60 22Z"/><path stroke="#4a2d18" stroke-width="6" d="M-26 -14L-36 18M0 -14V18M26 -14L36 18"/>';
const sac = (d) => `<path fill="#d9caa6" ${LINIE} d="M-32 42Q-44 0 -20 -26L-26 -42H26L20 -26Q44 0 32 42Z"/>${la(0, 12, 0.62, d)}`;
const STROPI = (l) => l.map(([x, y]) => la(x, y, 0.9, '<path d="M0 -14Q11 0 0 10Q-11 0 0 -14Z" fill="#3fb2ff" stroke="#23404a" stroke-width="3"/>', 'balon-pic')).join('');
const ASPERSOR = `<path ${gros(8, '#7b8a90')} d="M0 38V-8M-16 40H16M-16 -10H16"/>`;
export const SILOZ = `${inel(56, 16)}${inel(48, -8)}${capac(48, -8)}`;
export const COTET = `<path fill="#eeb01c" ${LINIE} d="M-32 26V-10H32V26Z"/><path fill="#9c3a22" ${LINIE} d="M-42 -8L0 -40L42 -8Z"/><circle cx="0" cy="8" r="11" fill="#2b1c14"/><path ${gros(6, '#9c6a37')} d="M-24 28V42M24 28V42"/>`;
export const DESENE_FERMA = {
  'ferma-grajd': `${la(-150, 0, 0.8, SCHELET, 'balon-pleaca')}${la(-56, 0, 0.8, `<path fill="#cf4a34" ${LINIE} d="M-52 16L0 -22L52 16Z"/>`, 'balon-pleaca')}${sageata(20)}${la(112, 0, 1, GRAJD_MIC)}`,
  'ferma-usa': `${la(-120, 0, 1, VACUTA, 'balon-pleaca')}${sageata(-34)}${la(34, 0, 0.9, usita(38, 32))}${la(92, 0, 0.9, usita(20, 76))}${la(148, 0, 0.9, usita(42, 76))}`,
  'ferma-siloz': `${la(-160, 0, 0.8, inel(44, -12))}${la(-104, 0, 0.8, capac(44, 8))}${la(-44, 0, 0.8, inel(66, -12))}${sageata(20)}${golul(98, 28, 72, 24)}${golul(98, 2, 60, 24)}${golul(98, -24, 48, 24)}`,
  'ferma-gard': `${la(-150, -26, 0.8, scandura(34), 'balon-pleaca')}${la(-130, 22, 0.8, scandura(92), 'balon-pleaca')}${sageata(-46)}${la(20, 0, 1, stalpul)}${golul(68, 2, 70, 50)}${la(116, 0, 1, stalpul)}${la(170, 6, 0.6, VACUTA)}`,
  'ferma-husa': `${la(-140, 0, 1, SERA, 'balon-pleaca')}${sageata(-62)}${la(4, 4, 0.55, ROSIE)}${sageata(56)}${la(120, 0, 1, ROSIE, 'balon-sare')}`,
  'ferma-unealta': `${la(-150, 0, 0.9, TRACTOR)}${golul(-66, 10, 56, 48)}${sageata(-4)}${la(110, 0, 1.1, BRAZDE)}`,
  'ferma-condu': `${la(-96, -4, 0.9, TRACTOR, 'balon-pleaca')}${deget(-84, 18)}${sageata(-14)}${la(100, 0, 1.2, BRAZDE)}`,
  'ferma-samanta': `${la(-150, 0, 0.95, sac(SAMANTA.porumb))}${la(-66, 0, 0.95, sac(SAMANTA.grau))}${sageata(6)}${la(70, 0, 0.9, PLANTA.porumb, 'balon-sare')}${la(130, 0, 0.9, PLANTA.grau, 'balon-sare')}`,
  'ferma-apa': `${la(-136, 0, 1, ASPERSOR, 'balon-pleaca')}${STROPI([[-168, -22], [-104, -22], [-150, -38], [-122, -38]])}${sageata(-52)}${la(80, 6, 1.4, BRAZDE)}${STROPI([[24, -24], [80, -30], [136, -24]])}`,
  'ferma-copt': `${la(-136, 0, 0.95, COMBINA, 'balon-pleaca')}${sageata(-34)}${la(36, 0, 1, PLANTA.grau, 'balon-sare')}${la(120, 0, 0.8, SOARE)}`,
  'ferma-combina': `${la(-100, 0, 0.95, COMBINA, 'balon-pleaca')}${deget(-80, 20)}${sageata(2)}${la(66, 0, 0.95, PLANTA.grau)}${la(110, 0, 0.95, PLANTA.grau)}${la(154, 0, 0.95, PLANTA.grau)}`,
  'ferma-boabe': `${la(-140, 0, 0.95, SAMANTA.grau, 'balon-pleaca')}${sageata(-70)}${la(4, 0, 0.9, SERA)}${la(92, 0, 0.9, COTET)}${la(166, 0, 0.95, SILOZ)}`,
};

// ---- animalele, mâncarea, marfa ----
export const OITA = `${[[-24, -4], [-10, -16], [8, -16], [22, -4], [10, 8], [-10, 8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="#f3ecdc" ${LINIE}/>`).join('')}<circle cy="-3" r="19" fill="#f3ecdc"/><path ${gros(8)} d="M-16 22V40M12 22V40"/><ellipse cx="34" cy="-8" rx="13" ry="16" fill="#38322f"/><circle cx="37" cy="-12" r="3.5" fill="#fff"/>`;
export const PORCUSOR = `<ellipse cx="-6" cy="2" rx="38" ry="27" fill="#f0a3a0" ${LINIE}/><path ${gros(8)} d="M-26 26V40M8 26V40"/><circle cx="28" cy="-6" r="21" fill="#f0a3a0" ${LINIE}/><path fill="#dd817f" ${LINIE} d="M16 -22L18 -38L30 -26Z"/><ellipse cx="42" cy="-3" rx="8" ry="10" fill="#dd817f" ${LINIE}/><circle cx="28" cy="-12" r="3.5"/>`;
export const GAINUSA = `<path fill="#c96f35" ${LINIE} d="M-40 -26Q-30 -4 -6 -8Q2 -40 22 -38Q38 -34 34 -14Q36 26 0 28Q-34 26 -40 -26Z"/><path fill="#d8332a" ${LINIE} d="M10 -36Q8 -50 18 -48Q24 -56 30 -46Q38 -44 32 -34Z"/><path fill="#f0a52a" ${LINIE} d="M36 -28L52 -21L36 -15Z"/><circle cx="26" cy="-26" r="3.5"/><path ${gros(5, '#d98a1c')} d="M-6 28V42M8 28V42"/>`;
export const IEPURAS = `<path fill="#b59a80" ${LINIE} d="M6 -14Q-6 -52 6 -52Q16 -50 16 -18ZM20 -18Q24 -54 34 -50Q42 -44 30 -14Z"/><ellipse cx="-8" cy="20" rx="30" ry="22" fill="#b59a80" ${LINIE}/><circle cx="20" cy="-4" r="20" fill="#b59a80" ${LINIE}/><circle cx="-38" cy="20" r="9" fill="#efe3d2" ${LINIE}/><circle cx="26" cy="-8" r="3.5"/><circle cx="38" cy="-1" r="4" fill="#eea39a"/>`;
const FAN = `<circle r="32" fill="#e2b85a" ${LINIE}/><path ${gros(4, '#a87a26')} d="M0 0Q10 -8 14 4Q8 20 -10 14Q-24 0 -10 -16Q12 -28 24 -6"/>`;
const MORCOV = `<path fill="#f28a2a" ${LINIE} d="M-14 -14Q0 -24 14 -14Q12 18 0 42Q-12 18 -14 -14Z"/><path ${gros(6, '#4f9a35')} d="M0 -18V-42M-2 -18L-14 -38M2 -18L14 -38"/>`;
const MAR = `<path fill="#d8332a" ${LINIE} d="M0 -14Q24 -28 32 -4Q34 32 6 34Q0 30 -6 34Q-34 32 -32 -4Q-24 -28 0 -14Z"/><path ${gros(5, '#7a4320')} d="M0 -14Q0 -28 8 -34"/>`;
export const GALEATA = `<path fill="#a9b3b7" ${LINIE} d="M-30 -18H30L22 34H-22Z"/><ellipse cy="-18" rx="30" ry="9" fill="#fff" ${LINIE}/><path ${gros(4)} d="M-30 -18Q0 -62 30 -18"/>`;
export const BIDON = `<path fill="#c3ccd0" ${LINIE} d="M-24 38V-8L-12 -24V-36H12V-24L24 -8V38Z"/><path fill="#fff" ${LINIE} d="M-24 4H24V22H-24Z"/>`;
export const OU = '<path fill="#fbf1dd" stroke="#23404a" stroke-width="4" d="M0 -22Q18 -8 16 8Q14 22 0 22Q-14 22 -16 8Q-18 -8 0 -22Z"/>';
export const COFRAJ = `${[-26, 0, 26].map((x) => la(x, -8, 0.72, OU)).join('')}<path fill="#9aa7ad" ${LINIE} d="M-42 0H42L36 30H-36Z"/>`;
export const DOVLEAC = `<ellipse cx="-17" cy="6" rx="18" ry="25" fill="#ee8424" ${LINIE}/><ellipse cx="17" cy="6" rx="18" ry="25" fill="#ee8424" ${LINIE}/><ellipse cy="6" rx="17" ry="27" fill="#f69a3a" ${LINIE}/><path ${gros(8, '#5c8a3a')} d="M0 -20Q0 -32 8 -36"/>`;
export const MARFA_MICA = { lapte: BIDON, oua: COFRAJ, dovleac: DOVLEAC };
const CAMION_F = `<path fill="#c98f4e" ${LINIE} d="M-60 -8H20V18H-60Z"/><path fill="#2b6fd0" ${LINIE} d="M22 18V-28H44L58 -4V18Z"/><circle cx="-36" cy="24" r="14" fill="#25292c"/><circle cx="38" cy="24" r="14" fill="#25292c"/>`;
const LUNA = `<path fill="#ffe08a" ${LINIE} d="M10 -30A32 32 0 1 0 28 16A26 26 0 0 1 10 -30Z"/>`;
const POM = `<path ${gros(12, '#7c5a3d')} d="M0 42V6"/><circle cy="-14" r="28" fill="#5c9440" ${LINIE}/>`;
export const DE_PUS_MIC = { vaca: VACUTA, oaie: OITA, porc: PORCUSOR, gaina: GAINUSA, iepure: IEPURAS, copac: POM, dovleac: DOVLEAC };
const CUIB = '<path fill="#c98f4e" stroke="#23404a" stroke-width="4" d="M-42 8Q0 -8 42 8Q34 34 0 34Q-34 34 -42 8Z"/>';
Object.assign(DESENE_FERMA, {
  'ferma-hrana': `${la(-160, 0, 0.7, FAN)}${la(-104, 0, 0.75, MORCOV, 'balon-pleaca')}${la(-50, 0, 0.7, MAR)}${sageata(4)}${la(72, 0, 0.75, VACUTA)}${la(148, 0, 0.75, GAINUSA)}`,
  'ferma-galeata': `${la(-130, 0, 1, GALEATA, 'balon-pleaca')}${sageata(-56)}${la(60, 0, 1.15, VACUTA)}${golul(4, 34, 34, 20)}${golul(60, 40, 34, 20)}${golul(116, 34, 34, 20)}`,
  'ferma-mulge': `${la(-110, 0, 1, VACUTA)}${deget(-104, 26)}${sageata(-14)}${STROPI([[36, -26], [36, -4]]).replaceAll('#3fb2ff', '#fff')}${la(96, 4, 1, GALEATA)}`,
  'ferma-oua': `${la(-120, -6, 0.95, GAINUSA, 'balon-sare')}${la(-120, 22, 0.9, CUIB)}${sageata(-36)}${la(20, 0, 0.9, OU, 'balon-pleaca')}${sageata(76)}${la(146, 0, 0.9, COFRAJ)}`,
  'ferma-piata': `${la(-150, 0, 0.75, BIDON)}${la(-96, 0, 0.75, DOVLEAC)}${la(-34, 0, 0.75, COFRAJ, 'balon-pleaca')}${sageata(30)}${la(122, 0, 1, CAMION_F)}`,
  'ferma-seara': `${la(-160, -6, 0.65, LUNA)}${la(-96, 0, 0.75, VACUTA, 'balon-pleaca')}${la(-24, 0, 0.75, GAINUSA, 'balon-pleaca')}${sageata(38)}${la(104, 0, 0.85, COTET)}${la(172, 0, 0.7, GRAJD_MIC)}`,
  'ferma-libera': `${la(-130, 0, 0.9, VACUTA, 'balon-pleaca')}${deget(-116, 18)}${sageata(-44)}${la(36, 0, 1, GRAJD_MIC)}${la(124, 0, 0.9, TRACTOR, 'balon-sare')}`,
});
