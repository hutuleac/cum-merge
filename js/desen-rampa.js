// Desenele jocului „Proba pe rampă”: rampele, garajul, drumurile, dealul și pârâul. `translate` pe drum e la y = 0.
import { DRUM } from './desen.js';
import { BAZA, BUZA, MAL, TRAMBULINE, pornire, trambulina, deal } from './rampe.js';

export const pana = (h, s = 1) => `<path class="rampa-lemn" d="M${-160 * s} 0 V${-h * s} H0 L${BAZA * s} 0Z"/><path class="scanduri" d="M${-120 * s} ${-h * s + 8} V-6 M${-60 * s} ${-h * s + 8} V-6 M0 ${-h * s + 8} V-6"/>`;
export const GARAJ_SPATE = `<rect class="garaj-spate" x="-104" y="-112" width="208" height="112"/>`;
export const GARAJ_FATA = `<path class="garaj" d="M-122 -118 H122 V0 H98 V-92 H-98 V0 H-122Z"/><path class="garaj-acoperis" d="M-142 -112 L0 -178 L142 -112Z"/><circle class="disc" cy="-134" r="15"/>`;
// O bucată de drum, pe tavă: asfalt, gheață sau nisip.
export const petic = (drum) => `<g class="suprafata ${drum}"><rect class="fond-drum" x="-84" y="-40" width="168" height="92" rx="14"/><path class="semne-drum" d="M-60 -18H-20M4 6H50M-46 30H0"/></g>`;
// Rampa cu drumul ei dedesubt.
export const rampaCuDrum = (p) => `<g transform="translate(0 56) scale(1 .5)">${petic(p.drum)}</g><g transform="translate(-10 28)">${pana(p.h, 0.5)}</g>`;
export const SUPRAFATA = `<g id="suprafata" class="suprafata"><rect class="fond-drum" x="-2000" y="${DRUM}" width="5200" height="44"/><path class="semne-drum" d="${Array.from({ length: 34 }, (_, i) => `M${i * 92 - 900} ${DRUM + 12 + (i % 3) * 9}h${26 + (i % 4) * 9}`).join('')}"/></g>`;

// Un contur după înălțimea drumului, de la a la b.
const contur = (sol, a, b, pas = 5) => Array.from({ length: Math.round((b - a) / pas) + 1 }, (_, i) => `${a + i * pas} ${(-sol(a + i * pas)).toFixed(1)}`).join('L');
const lemn = (sol, a, b, scanduri) => `<path class="rampa-lemn" d="M${a} 0L${contur(sol, a, b)}L${b} 0Z"/><path class="scanduri" d="${scanduri.filter((x) => sol(x) > 26).map((x) => `M${x} ${(-sol(x) + 9).toFixed(1)}V-6`).join('')}"/>`;
export const rampaDeAfara = (h) => lemn(pornire(h), -60, 390, [-20, 30, 80, 130, 180, 230, 280]);
export const trambulinaMare = (fel) => { const t = TRAMBULINE[fel]; return lemn(trambulina(t), t.de - t.w, BUZA, [480, 505, 530]); };
export const trambulinaMica = (fel, s = 0.72) => `<g transform="scale(${s}) translate(${-(TRAMBULINE[fel].de - TRAMBULINE[fel].w + BUZA) / 2} 0)">${trambulinaMare(fel)}</g>`;

// Afară. Cerul și copacii stau pe loc, drumul e în lumea micșorată.
const copac = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#8a6446" d="M-7 0L-5 -46H5L7 0Z"/><circle fill="#5fa866" cx="-20" cy="-58" r="26"/><circle fill="#5fa866" cx="21" cy="-56" r="25"/><circle fill="#6fb873" cy="-82" r="31"/></g>`;
const nor = (x, y, s) => `<path fill="#fff" opacity=".85" transform="translate(${x} ${y}) scale(${s})" d="M-60 20A22 22 0 0 1 -44 -18A34 34 0 0 1 18 -28A26 26 0 0 1 56 -4A13 13 0 0 1 54 20Z"/>`;
export const AFARA = `<rect fill="#bfe6f7" x="-2000" y="-1500" width="5200" height="2100"/>${nor(330, 190, 0.9)}${nor(880, 150, 1.1)}${nor(-160, 170, 1)}${nor(1330, 200, 0.9)}
  <path fill="#b5dcae" d="M-2000 400Q-1500 260 -900 380T100 370T760 380T1400 350T2400 390T3200 370V620H-2000Z"/><path fill="#9ccf90" d="M-2000 450Q-1200 380 -500 440T420 430T1000 440T1700 420T3200 450V620H-2000Z"/>
  ${[[-300, 450, 1], [420, 452, 0.8], [505, 456, 1], [1010, 452, 0.9], [1085, 458, 0.7], [1420, 446, 1]].map((c) => copac(...c)).join('')}
  <rect class="iarba" x="-2000" y="470" width="5200" height="2500"/>`;
// Pământul văzut din tăietură, cu asfaltul deasupra; în față, iarba.
const PAMANT = '#b98d62';
export const IARBA_FATA = '<rect class="iarba" x="-2500" y="66" width="6500" height="2500"/><path fill="none" stroke="#86bb6b" stroke-width="6" d="M-2500 66H4000"/>';
export const drumDeal = `<path fill="${PAMANT}" d="M-2500 80V10H430L${contur((x) => deal(x) - 10, 430, 970, 10)}L4000 10V80Z"/><path fill="none" stroke="#59656b" stroke-width="20" stroke-linejoin="round" d="M-2500 10H430L${contur((x) => deal(x) - 10, 430, 970, 10)}L4000 10"/>`;
const smocuri = Array.from({ length: 60 }, (_, i) => `M${MAL + 14 + i * 44} 4q-3 -9 -8 -12m8 12v-15m0 15q3 -9 8 -12`).join('');
export const drumParau = `<path fill="${PAMANT}" d="M-2500 80V6H${BUZA}V80Z"/><path fill="#59656b" d="M-2500 0H${BUZA}V20H-2500Z"/><path fill="${PAMANT}" d="M${MAL} 80V6H4000V80Z"/><path fill="#7dbb63" d="M${MAL} 0H4000V20H${MAL}Z"/><path fill="none" stroke="#5f9f4c" stroke-width="4" stroke-linecap="round" d="${smocuri}"/><rect fill="#8a6446" x="${BUZA}" y="58" width="${MAL - BUZA}" height="22"/>`;
export const APA = `<path fill="#3da5dc" opacity=".72" d="M${BUZA} 14q15 -7 30 0t30 0t30 0t30 0t30 0t30 0V70H${BUZA}Z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8" d="M${BUZA + 24} 34h34M${BUZA + 96} 44h44M${BUZA + 60} 54h22"/>`;

// Stâlpul cu gradații și mânerul care ridică rampa. `h` maxim: 215.
export const STALP = `<rect fill="#fff" stroke="#23404a" stroke-width="4" x="-9" y="-232" width="18" height="232" rx="5"/><path stroke="#23404a" stroke-width="4" d="${Array.from({ length: 11 }, (_, i) => `M-9 ${-i * 20 - 16}H${i % 2 ? 2 : -2}`).join('')}"/>`;
export const MANER = '<circle r="34" fill="#ffd84d" stroke="#23404a" stroke-width="5"/><path fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M0 -20V20M-10 -11L0 -21L10 -11M-10 11L0 21L10 11"/>';
export const fanion = (c) => `<path class="bat" d="M0 0V-104"/><path fill="${c}" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M0 -104L52 -86L0 -68Z"/>`;
export const STEAG_TINTA = `<path class="bat" d="M0 0V-190"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${(i % 5) * 20 + 3}" y="${-190 + Math.floor(i / 5) * 20}" width="20" height="20" fill="${i % 2 ? '#23404a' : '#fff'}"/>`).join('')}<path fill="none" stroke="#23404a" stroke-width="4" d="M3 -190H103V-130H3Z"/>`;
export const COVOR = Array.from({ length: 20 }, (_, i) => `<rect x="${(i % 10) * 16 - 80}" y="${3 + Math.floor(i / 10) * 9}" width="16" height="9" fill="${(i + Math.floor(i / 10)) % 2 ? '#23404a' : '#fff'}"/>`).join('');

// Bagajele: unul peste altul în spatele ursului, cu mijlocul jos în 0,0, la mărimea mașinii nemicșorate.
const L = 'stroke="#23404a" stroke-width="5" stroke-linejoin="round"';
export const BAGAJE = [
  `<rect fill="#c98f4e" ${L} x="-62" y="-54" width="124" height="54" rx="4"/><path fill="none" stroke="#8a5f2c" stroke-width="5" d="M-60 -36H60M-60 -18H60"/><path fill="none" stroke="#8a5f2c" stroke-width="9" d="M-40 -51V-3M40 -51V-3"/>`,
  `<path fill="none" ${L} d="M-16 -50V-62H16V-50"/><rect fill="#2f7fc1" ${L} x="-54" y="-50" width="108" height="50" rx="9"/><path fill="none" ${L} d="M-30 -48V-2M30 -48V-2"/>`,
  `<ellipse fill="#3f9a4a" ${L} cy="-29" rx="46" ry="29"/><path fill="none" stroke="#2b6e35" stroke-width="6" stroke-linecap="round" d="M-22 -51Q-34 -29 -22 -7M0 -55V-3M22 -51Q34 -29 22 -7"/>`,
];
export const BAGAJ_Y = [-94, -148, -198]; // unde stă fiecare, față de osii
export const BAGAJ_X = -176;
// Chingile macaralei care scoate mașina din apă.
export const CHINGI = '<path fill="none" stroke="#5d666a" stroke-width="5" d="M0 -2000V-150"/><path fill="none" stroke="#e58a2b" stroke-width="6" stroke-linejoin="round" d="M-78 -12L0 -132L76 -12"/><path fill="none" stroke="#23404a" stroke-width="8" stroke-linecap="round" d="M0 -152V-142A10 10 0 1 1 -10 -132"/>';
