// Camionul din lateral, marfa lui, poarta și podul de la „Osia care se ridică”.
import { URS } from './desen.js';
import { desenRoata } from './scene/roti.js';

export const RAZA = 62, PODIUM = 142; // înălțimea platformei camionului față de drum
export const SUS = 34;                // cât se ridică o osie

const LOCURI_MARFA = [-300, -105, 90], CULORI = ['#e2402f', '#2f7fc1', '#2f9e58'];
const container = (culoare) => `<rect x="-82" y="-60" width="164" height="120" rx="10" fill="${culoare}"/><path class="nervuri" d="M-50 -46V46M-25 -46V46M0 -46V46M25 -46V46M50 -46V46"/>`;
const butoaie = (culoare) => [-41, 41].map((x) => `<g transform="translate(${x} 0)"><path fill="${culoare}" d="M-36 -52Q-40 0 -36 52Q0 66 36 52Q40 0 36 -52Z"/><ellipse cy="-52" rx="36" ry="8" fill="${culoare}"/><ellipse cy="-52" rx="36" ry="8" fill="#fff" fill-opacity=".35"/><path class="nervuri" d="M-33 -20Q0 -10 33 -20M-33 20Q0 30 33 20"/></g>`).join('');
// Trei bușteni, unul peste altul; capătul tăiat, în dreapta, are inele. Chinga ține culoarea.
const busteni = (culoare) => `${[-40, 0, 40].map((y, i) => `<rect x="${-82 + (i % 2) * 6}" y="${y - 20}" width="${156 - (i % 2) * 6}" height="40" rx="14" fill="${['#9a6a3c', '#a87545', '#8f6136'][i]}"/><path fill="none" stroke="#6f4824" stroke-width="4" stroke-linecap="round" d="M-60 ${y - 6}H-22M4 ${y + 6}H40M-46 ${y + 9}H-30"/><ellipse cx="70" cy="${y}" rx="12" ry="19" fill="#e8c48e"/><ellipse cx="70" cy="${y}" rx="6" ry="10" fill="none" stroke="#b98a50" stroke-width="3"/>`).join('')}<path fill="none" stroke="${culoare}" stroke-width="9" d="M-44 -60V60M30 -60V60"/>`;
const FELURI = { containere: container, butoaie, busteni };
export const atins = (desen) => `<rect class="atins" x="-90" y="-70" width="180" height="140"/>${desen}`;
export const marfa = (fel = 'containere') => LOCURI_MARFA.map((x, i) => ({ x, desen: FELURI[fel](CULORI[i]) }));

// Marfa care vine singură, la urmă: una, dar grea.
export const GREA = {
  bolovan: `<path fill="#8f989c" d="M-80 60L-86 12L-58 -34L-14 -60L40 -52L74 -16L84 30L76 60Z"/><path fill="#aab3b7" d="M-58 -34L-14 -60L40 -52L18 -18L-34 -8Z"/><path fill="#7b8589" d="M18 -18L40 -52L74 -16L84 30L76 60H30Z"/><path fill="none" stroke="#6b7579" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M-34 -8L-46 26L-30 44M18 -18L6 14"/>`,
  rezervor: `<path fill="#5b686e" d="M-62 60L-54 30H-26L-18 60ZM18 60L26 30H54L62 60Z"/><rect x="-14" y="-60" width="28" height="18" rx="5" fill="#5b686e"/><rect x="-86" y="-48" width="172" height="92" rx="42" fill="#e9eef0"/><rect x="-86" y="-10" width="172" height="16" fill="#ef7d22"/><path class="nervuri" d="M-44 -46V42M44 -46V42"/>`,
};

export const camion = (v) => `<g id="sasiu-lateral">
    <rect class="sasiu" x="-404" y="-118" width="660" height="26" rx="8"/>
    <rect class="punte" x="-410" y="${-PODIUM}" width="640" height="26" rx="6"/>
    <rect class="stop" x="-414" y="-112" width="12" height="26" rx="4"/>
    <path fill="${v.culoare}" d="M244 -72 V-310 Q244 -332 266 -332 H362 Q386 -332 394 -308 L424 -214 Q430 -200 430 -180 V-52 H404 A76 76 0 0 0 256 -72Z"/>
    <path class="geam" d="M290 -304 H352 Q364 -304 368 -292 L394 -212 H290Z"/>
    <clipPath id="geam-cabina"><path d="M290 -304 H352 Q364 -304 368 -292 L394 -212 H290Z"/></clipPath>
    <g clip-path="url(#geam-cabina)"><g transform="translate(342 -146) scale(.62)">${URS}</g></g>
    <path class="nervuri" d="M280 -320 V-140 H398"/><rect class="oglinda" x="396" y="-262" width="14" height="40" rx="6"/>
    <rect class="far" x="410" y="-128" width="18" height="34" rx="8"/><rect class="bara" x="398" y="-72" width="42" height="26" rx="8"/>
  </g>
  <g id="rotile">${v.roti.map(() => `<g><g>${desenRoata('rotunda')}</g></g>`).join('')}</g>
  <g id="cifre"></g>`;

export const cifra = (x, y, n, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle class="disc" r="24"/><text class="cifra mica" dy=".35em">${n}</text></g>`;

// Un rând de roți mici, pe un panou: câte erau (la poartă) sau câte cere podul.
const roataMica = (x) => `<g transform="translate(${x} 0)"><g class="roata-mica"><g transform="scale(.34)">${desenRoata('rotunda')}</g></g></g>`;
export const panou = (x, y, n) => `<g id="panou" transform="translate(${x} ${y})"><rect x="${-n * 25 - 14}" y="-29" width="${n * 50 + 28}" height="58" rx="16" fill="#fff" stroke="#23404a" stroke-width="5"/>${Array.from({ length: n }, (_, i) => roataMica((i - (n - 1) / 2) * 50)).join('')}</g>`;

// Poarta rulou: `#rulou` coboară peste camion. Deschisă, stă strânsă sub grindă.
export const RULOU = 324; // cât are de coborât, din grindă până la drum
export const poarta = (n) => `<clipPath id="golul-portii"><rect x="118" y="170" width="896" height="332"/></clipPath>
  <g clip-path="url(#golul-portii)"><g id="rulou"><rect x="118" y="${500 - RULOU - 6}" width="896" height="${RULOU + 6}" fill="#c3ced2"/>
    <path fill="none" stroke="#9fadb3" stroke-width="5" d="${Array.from({ length: 10 }, (_, i) => `M118 ${196 + i * 30}H1014`).join('')}"/><rect x="118" y="482" width="896" height="18" fill="#6d7a80"/><rect x="530" y="450" width="72" height="14" rx="7" fill="#6d7a80"/></g></g>
  <rect x="80" y="150" width="40" height="350" fill="#ef7d22"/><rect x="1012" y="150" width="40" height="350" fill="#ef7d22"/>
  <rect x="68" y="118" width="996" height="62" rx="12" fill="#d96a14"/>${panou(566, 149, n)}`;
