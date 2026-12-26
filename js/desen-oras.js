// Desenele din „Orașul meu”: străzile de sus, clădirile din față (ca pe o hartă de copii), focul și ce e în tavă.
import { MASINUTE } from './desen-drum.js';
import { vehicul as dinSemafor } from './desen-semafor.js';
import { X, Y, DRUM, LINIE, LOCURI, STATII, CLADIRI } from './oras.js';

const L = 'stroke="#23404a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const GEAM = '#bfe0ee';
// Ferestrele, ca să se aprindă: [x, y, lățime, înalt]. Ursul se arată la prima.
export const GEAMURI = {
  casa: [[-32, 8, 20, 18], [12, 8, 20, 18]],
  bloc: [-38, -14, 10].flatMap((y) => [-26, -8, 10].map((x) => [x, y, 15, 15])),
  magazin: [[-44, 4, 48, 30]],
  parc: [[-5, -28, 10, 13]],
};
const geamuri = (fel, culoare) => GEAMURI[fel].map(([x, y, l, h]) => `<rect fill="${culoare}" ${L} x="${x}" y="${y}" width="${l}" height="${h}" rx="3"/>`).join('');
const CORP = {
  casa: `<rect fill="#f6dfae" ${L} x="-42" y="-10" width="84" height="60" rx="4"/><path fill="#d8503f" ${L} d="M-54 -8L0 -50L54 -8Z"/><rect fill="#9a6238" ${L} x="-9" y="22" width="18" height="28" rx="3"/>`,
  bloc: `<rect fill="#7fb4d6" ${L} x="-34" y="-50" width="68" height="100" rx="5"/><rect fill="#e9f1f4" ${L} x="-9" y="31" width="18" height="19" rx="2"/>`,
  magazin: `<rect fill="#fff4e2" ${L} x="-52" y="-22" width="104" height="72" rx="4"/><rect fill="#9a6238" ${L} x="16" y="6" width="24" height="44" rx="3"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path fill="${i % 2 ? '#fff' : '#e8463a'}" ${L} d="M${-57 + i * 22.8} -28h22.8v18a11.4 9 0 0 1 -22.8 0Z"/>`).join('')}<circle fill="#e8463a" ${L} cx="-6" cy="-40" r="10"/><path fill="none" ${L} d="M-6 -50q2 -6 8 -6"/>`,
  parc: `<rect fill="#a5d684" x="-56" y="-48" width="112" height="98" rx="22"/><path fill="none" stroke="#f0dcae" stroke-width="13" stroke-linecap="round" d="M-46 40Q0 26 46 40"/>
    ${[[-34, -4, 20], [34, -22, 18]].map(([x, y, r]) => `<rect fill="#8a5a34" x="${x - 4}" y="${y}" width="8" height="${r + 14}" rx="3"/><circle fill="#4f9d47" cx="${x}" cy="${y - 4}" r="${r}"/><circle fill="#6fba5d" cx="${x - 5}" cy="${y - 10}" r="${r * 0.55}"/>`).join('')}
    <path fill="none" ${L} stroke-width="5" d="M0 30V-14"/><path fill="none" stroke="#e8463a" stroke-width="7" stroke-linecap="round" d="M20 8Q34 10 40 26"/><path fill="none" ${L} d="M20 6V28M12 6V28M12 14H20M12 21H20"/>`,
};
const TINE = { casa: '#f0a92e' };
export const cladire = (fel) => `${CORP[fel]}${geamuri(fel, GEAM)}${TINE[fel] ? `<circle fill="${TINE[fel]}" cx="4" cy="37" r="2"/>` : ''}`;
const capUrs = (x, y) => `<g transform="translate(${x} ${y})"><circle fill="#8a5a34" cx="-6" cy="-6" r="3.4"/><circle fill="#8a5a34" cx="6" cy="-6" r="3.4"/><circle fill="#a8703f" r="7.6"/><ellipse fill="#e6c096" cy="2.6" rx="4" ry="3"/><path stroke="#23404a" stroke-width="2.2" stroke-linecap="round" d="M-3 -1.6v0M3 -1.6v0M0 1.6v0"/></g>`;
// Ce luminează stă deasupra nopții: ferestrele aprinse și ursul.
export const luminile = (fel) => {
  const [x, y, l, h] = GEAMURI[fel][0];
  return `<g class="raza-oras">${GEAMURI[fel].map(([gx, gy, gl, gh]) => `<rect fill="#ffdf6b" opacity=".28" x="${gx - 7}" y="${gy - 7}" width="${gl + 14}" height="${gh + 14}" rx="9"/>`).join('')}</g>${geamuri(fel, '#ffe27a')}${fel === 'parc' ? '' : capUrs(x + l / 2, y + h - 8)}`;
};
export const FOC = `<g class="fum-oras" fill="#6d777c" opacity=".55"><circle cx="-8" cy="-62" r="12"/><circle cx="10" cy="-78" r="15"/><circle cx="-4" cy="-96" r="11"/></g>
  <g class="flacari"><path fill="#f0802e" d="M-26 -30Q-34 -52 -18 -66Q-16 -54 -8 -56Q-8 -78 6 -88Q8 -70 18 -64Q30 -50 24 -30Z"/><path fill="#ffd44d" d="M-13 -30Q-17 -44 -6 -52Q-2 -44 4 -50Q14 -42 11 -30Z"/></g>`;

export const vehicul = (fel, id = 0) => ({
  auto: () => `<g transform="scale(.965)">${MASINUTE[[0, 1, 3][id % 3]].desen}</g>`,
  politie: () => `<g transform="scale(.603)">${dinSemafor('politie')}</g>`,
  pompieri: () => `<g transform="scale(.6 .53)">${dinSemafor('pompieri')}</g>`,
  autobuz: () => `<rect fill="#d8342a" stroke="#8d1c15" stroke-width="2" x="-54" y="-17.5" width="108" height="35" rx="8"/><rect fill="#bfe0ee" stroke="#23404a" stroke-width="2" x="40" y="-14" width="9" height="28" rx="4"/>
    <rect fill="#f3ece0" x="-46" y="-12" width="80" height="24" rx="5"/><path stroke="#d9cfbd" stroke-width="2" d="M-24 -12V12M12 -12V12"/>`,
})[fel]();
export const FARURI = (l) => `<path fill="#fff2b0" opacity=".42" d="M${l / 2 - 3} -11L${l / 2 + 62} -30V6ZM${l / 2 - 3} 11L${l / 2 + 62} 30V-6Z"/><circle fill="#ffe27a" cx="${l / 2 - 3}" cy="-11" r="3.5"/><circle fill="#ffe27a" cx="${l / 2 - 3}" cy="11" r="3.5"/>`;

const copac = (x, y, r) => `<circle fill="#5d9e4c" cx="${x}" cy="${y}" r="${r}"/><circle fill="#78b862" cx="${x - r / 4}" cy="${y - r / 4}" r="${r * 0.6}"/>`;
export const LOC_GOL = '<rect fill="#d5ecc1" stroke="#8fbf74" stroke-width="4" stroke-dasharray="11 10" x="-56" y="-48" width="112" height="98" rx="16"/>';
const strada = (o, v) => (o ? `<rect fill="#8b949a" x="-2000" y="${v - DRUM}" width="5200" height="${2 * DRUM}"/>` : `<rect fill="#8b949a" x="${v - DRUM}" y="-1500" width="${2 * DRUM}" height="4000"/>`);
const trotuar = (o, v) => (o ? `<rect fill="#dcd8cc" x="-2000" y="${v - DRUM - 8}" width="5200" height="${2 * DRUM + 16}"/>` : `<rect fill="#dcd8cc" x="${v - DRUM - 8}" y="-1500" width="${2 * DRUM + 16}" height="4000"/>`);
const linii = () => {
  const intre = (c, a, z) => [[a, c[0] - LINIE], [c[0] + LINIE, c[1] - LINIE], [c[1] + LINIE, z]];
  return Y.flatMap((y) => intre(X, -400, 1540).map(([a, z]) => `M${a} ${y}H${z}`)).concat(X.flatMap((x) => intre(Y, -400, 1160).map(([a, z]) => `M${x} ${a}V${z}`))).join('');
};
export const STRAZI = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#c3e3a8"/>${[566].flatMap((x) => [copac(x, 60, 20), copac(x, 118, 15), copac(x, 628, 16), copac(x, 690, 20)]).join('')}
  ${Y.map((y) => trotuar(true, y)).join('')}${X.map((x) => trotuar(false, x)).join('')}${Y.map((y) => strada(true, y)).join('')}${X.map((x) => strada(false, x)).join('')}
  <path fill="none" stroke="#eef2f3" stroke-width="4" stroke-dasharray="16 15" d="${linii()}"/>
  ${STATII.map(({ y }, i) => `<rect fill="none" stroke="#f0c53c" stroke-width="4" x="510" y="${i ? Y[1] - DRUM + 4 : Y[0] + 4}" width="112" height="${DRUM - 8}" rx="6"/><g transform="translate(566 ${i ? 414 : 300})"><rect fill="#2262a8" ${L} x="-29" y="-14" width="58" height="9" rx="4"/><path ${L} d="M-25 -5V40M25 -5V40"/></g>`).join('')}`;

// Semafoarele unei intersecții: câte unul la fiecare linie de oprire, culcat pe trotuar, cu linia colorată la fel.
const LAMPI = { rosu: '#ff4a3d', galben: '#ffc93c', verde: '#35d169' };
const cutia = (x, y, culcat, ax) => `<g transform="translate(${x} ${y})${culcat ? ' rotate(-90)' : ''}"><rect fill="#23404a" x="-10" y="-25" width="20" height="50" rx="8"/>${['rosu', 'galben', 'verde'].map((c, i) => `<circle data-bec="${ax}-${c}" fill="#4d646b" cy="${-15 + i * 15}" r="6.2"/>`).join('')}</g>`;
export const semafoare = (c, r) => {
  const x = X[c], y = Y[r], d = DRUM + 12, bara = (ax, cale) => `<path data-bara="${ax}" stroke="#ff4a3d" stroke-width="7" stroke-linecap="round" d="${cale}"/>`;
  return `${bara('h', `M${x - LINIE + 5} ${y + 5}v${DRUM - 10}`)}${bara('h', `M${x + LINIE - 5} ${y - 5}v${10 - DRUM}`)}${bara('v', `M${x - 5} ${y - LINIE + 5}h${10 - DRUM}`)}${bara('v', `M${x + 5} ${y + LINIE - 5}h${DRUM - 10}`)}
    ${cutia(x - d, y + d + 16, false, 'h')}${cutia(x + d, y - d - 16, false, 'h')}${cutia(x - d - 16, y - d, true, 'v')}${cutia(x + d + 16, y + d, true, 'v')}`;
};
export function aprinde(el, ax, culoare) {
  for (const b of el.querySelectorAll(`[data-bec^="${ax}-"]`)) b.setAttribute('fill', b.dataset.bec === `${ax}-${culoare}` ? LAMPI[culoare] : '#4d646b');
  for (const b of el.querySelectorAll(`[data-bara="${ax}"]`)) b.setAttribute('stroke', LAMPI[culoare]);
}

export const LOCURI_GOALE = LOCURI.map(({ x, y }, i) => `<g data-loc="${i}" transform="translate(${x} ${y})"></g>`).join('');
export const PE_TAVA = Object.fromEntries([...CLADIRI.map((f) => [f, `<g transform="scale(.9)">${cladire(f)}</g>`]), ...['auto', 'autobuz', 'politie', 'pompieri'].map((f) => [f, `<g transform="rotate(-28) scale(${f === 'auto' || f === 'politie' ? 1.35 : 1.02})">${vehicul(f, 1)}</g>`])]);
export const SOARE = `<circle fill="#ffc93c" ${L} r="19"/><path fill="none" stroke="#f0a92e" stroke-width="6" stroke-linecap="round" d="${Array.from({ length: 8 }, (_, i) => { const u = (i * Math.PI) / 4; return `M${(29 * Math.cos(u)).toFixed(1)} ${(29 * Math.sin(u)).toFixed(1)}L${(38 * Math.cos(u)).toFixed(1)} ${(38 * Math.sin(u)).toFixed(1)}`; }).join('')}"/>`;
export const LUNA = `<path fill="#ffd968" ${L} d="M10 -34A34 34 0 1 0 32 14A28 28 0 0 1 10 -34Z"/>`;
export const COS = `<path fill="#8fa3a6" ${L} stroke-width="5" d="M-30 -24H30L23 38H-23Z"/><path ${L} stroke-width="5" d="M-37 -26H37M-9 -34H9M-11 -10L-8 25M0 -10V25M11 -10L8 25"/>`;
// Pentru cardul de acasă și pentru cerință.
export const INTERSECTIE = `<rect fill="#8b949a" x="-78" y="-22" width="156" height="44"/><rect fill="#8b949a" x="-22" y="-78" width="44" height="156"/><path fill="none" stroke="#eef2f3" stroke-width="3" stroke-dasharray="9 8" d="M-78 0H-26M26 0H78M0 -78V-26M0 26V78"/>`;
