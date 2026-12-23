// Bucățile de drum și de șină, trenul și mașinuța, văzute de sus. O bucată intră pe la stânga unei căsuțe de 140.
import { VEHICULE } from './vehicule.js';
import { desenVehicul, roataSus } from './desen-sus.js';

const LINII = {
  drept: (y) => `M-70 ${y}H70`,
  dreapta: (y) => `M-70 ${y}A${70 - y} ${70 - y} 0 0 1 ${-y} 70`,
  stanga: (y) => `M-70 ${y}A${70 + y} ${70 + y} 0 0 0 ${y} -70`,
};

export function bucata(tip, fel) {
  const d = LINII[fel];
  if (tip === 'sina') return `<path class="pietris" d="${d(0)}"/><path class="traverse" d="${d(0)}"/><path class="sina" d="${d(-20)}"/><path class="sina" d="${d(20)}"/>`;
  return `<path class="asfalt-margine" d="${d(0)}"/><path class="asfalt" d="${d(0)}"/><path class="asfalt-linie" d="${d(0)}"/>`;
}

const bariera = (x, y, s) => `<g transform="translate(${x} ${y})"><path class="stalp-brat" d="M-17 ${-15 * s}H17"/><circle class="lumina-rosie" cx="-17" cy="${-15 * s}" r="9"/><circle class="lumina-rosie" cx="17" cy="${-15 * s}" r="9"/><circle class="stalp" r="9"/><g class="brat"><path class="bariera" d="M0 0V${66 * s}"/><path class="bariera-dungi" d="M0 ${8 * s}V${62 * s}"/></g></g>`;
// Drumul peste șine, cu scânduri între ele și câte o barieră de fiecare parte.
export const TRECERE = `${bucata('strada', 'drept')}<path class="scandura" d="M0 -40V40"/><path class="sina" d="M-20 -70V70M20 -70V70"/>${bariera(-54, -40, 1)}${bariera(54, 40, -1)}`;

const masina = VEHICULE[0];
const MASINUTA = `<g transform="scale(.23)">${masina.osii.flatMap((o) => [-92, 92].map((y) => `<g transform="translate(${o.x} ${y})">${roataSus()}</g>`)).join('')}${desenVehicul(masina, [])}</g>`;
const LOCOMOTIVA = `<rect fill="#e2402f" x="-40" y="-25" width="80" height="50" rx="12"/><rect fill="#2f3437" x="-34" y="-19" width="30" height="38" rx="6"/><rect class="parbriz" x="-29" y="-14" width="20" height="28" rx="4"/>
  <circle fill="#ffc52e" cx="20" r="13"/><circle fill="#2f3437" cx="20" r="7"/><rect class="far-sus" x="36" y="-16" width="6" height="10" rx="3"/><rect class="far-sus" x="36" y="6" width="6" height="10" rx="3"/>`;
const vagon = (culoare, marfa) => `<path class="cupla" d="M34 0H48"/><rect fill="${culoare}" x="-36" y="-24" width="72" height="48" rx="8"/>${marfa}`;
const VAGOANE = [
  vagon('#2f7fc1', '<rect x="-28" y="-16" width="26" height="32" rx="4" fill="#ffc52e"/><rect x="4" y="-16" width="24" height="32" rx="4" fill="#ef7d22"/>'),
  vagon('#2f9e58', '<rect x="-29" y="-17" width="58" height="10" rx="5" fill="#a06a3c"/><rect x="-29" y="-5" width="58" height="10" rx="5" fill="#8a5630"/><rect x="-29" y="7" width="58" height="10" rx="5" fill="#a06a3c"/>'),
];
export const TREN = [LOCOMOTIVA, ...VAGOANE];
export const vehicul = (tip) => (tip === 'sina' ? TREN : [MASINUTA]);

const casa = (perete, acoperis, usa) => `<path fill="${perete}" d="M-44 -8H44V48H-44Z"/><path fill="${acoperis}" d="M-58 -4L0 -54L58 -4Z"/>${usa}`;
export const GARAJ = casa('#fff', '#2f7fc1', '<path fill="#8d9ca2" d="M-28 8H28V48H-28Z"/><path class="coaste" d="M-28 22H28M-28 35H28"/>');
export const CASA = casa('#ffe7a8', '#e2402f', '<rect x="-34" y="8" width="24" height="20" rx="3" fill="#a9dcf3"/><rect x="6" y="6" width="24" height="42" rx="3" fill="#a06a3c"/>');
export const GARA = `<path fill="#ffe7a8" d="M-52 -8H52V48H-52Z"/><path fill="#7b4fa3" d="M-64 -20H64L54 0H-54Z"/><path fill="#ffe7a8" d="M-22 -22V-56H22V-22Z"/><circle cy="-38" r="13" fill="#fff" stroke="#23404a" stroke-width="4"/><path d="M0 -46V-38H6" fill="none" stroke="#23404a" stroke-width="3"/><path fill="#a06a3c" d="M-14 10H14V48H-14Z"/><path fill="#a9dcf3" d="M-42 10H-24V28H-42ZM24 10H42V28H24Z"/>`;
export const BALTA = '<path class="balta" d="M-58 6Q-60 -44 -14 -46Q14 -62 42 -38Q66 -18 56 18Q48 54 6 50Q-48 58 -58 6Z"/><path class="unda" d="M-34 -8Q-24 -18 -14 -8T6 -8M0 22Q10 12 20 22T40 22"/><g transform="translate(16 -14)"><path fill="#ffc52e" d="M-20 4Q-6 -2 2 2Q0 -18 14 -16Q26 -14 22 2Q18 18 -2 18Q-18 18 -20 4Z"/><circle cx="16" cy="-6" r="3" fill="#2a1b12"/><path fill="#ef7d22" d="M24 -6L36 -2L24 3Z"/></g>';
const copac = (x, y, r) => `<circle cx="${x + 5}" cy="${y + 7}" r="${r}" fill="#000" fill-opacity=".12"/><circle class="copac" cx="${x}" cy="${y}" r="${r}"/><circle class="copac-lumina" cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}"/>`;
export const COPACI = `${copac(-24, -18, 32)}${copac(26, -4, 28)}${copac(-6, 30, 30)}`;
export const VACA = `<ellipse cx="0" cy="44" rx="46" ry="8" fill="#000" fill-opacity=".14"/><path stroke="#8a6a55" stroke-width="9" stroke-linecap="round" d="M-32 18V42M-16 18V42M14 18V42M28 18V42"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M-46 -12Q-60 0 -54 20"/>
  <rect x="-48" y="-22" width="86" height="46" rx="20" fill="#fff" stroke="#23404a" stroke-width="3"/><path fill="#2f3437" d="M-34 -21Q-14 -26 -12 -8Q-20 8 -36 0ZM8 6Q24 0 26 16Q18 26 6 22Z"/><ellipse cx="-6" cy="25" rx="11" ry="7" fill="#f3a6a6"/>
  <g class="cap-vaca"><path fill="#e3c79a" d="M34 -46Q30 -58 38 -60L43 -45ZM62 -46Q68 -58 60 -60L54 -45Z"/><rect x="30" y="-48" width="38" height="40" rx="15" fill="#fff" stroke="#23404a" stroke-width="3"/><path fill="#2f3437" d="M31 -34Q32 -48 46 -47L42 -26Q32 -24 31 -34Z"/><rect x="33" y="-24" width="36" height="20" rx="10" fill="#f3a6a6"/><circle cx="44" cy="-14" r="2.6" fill="#7a2318"/><circle cx="58" cy="-14" r="2.6" fill="#7a2318"/><circle cx="42" cy="-34" r="4" fill="#fff"/><circle cx="43" cy="-34" r="2.6" fill="#2a1b12"/><circle cx="58" cy="-34" r="2.6" fill="#2a1b12"/></g>`;
