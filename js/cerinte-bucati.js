// Bucățile din care se compun cerințele desenate. Fără id-uri, ca să nu se încurce cu piesele din scenă.
import { MASINA, desenRoata } from './scene/roti.js';
import { MANA } from './desen.js';

export const la = (x, y, s, desen, clasa = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${clasa}">${desen}</g></g>`;
const linie = (d, culoare = '#23404a', gros = 7) => `<path fill="none" stroke="${culoare}" stroke-width="${gros}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const plin = (d, culoare) => `<path fill="${culoare}" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="${d}"/>`;

export const sageata = (x, y = 0) => la(x, y, 1, '<path class="balon-sageata" d="M-26 0H22M6 -16L24 0L6 16"/>');
export const deget = (x, y) => la(x, y, 0.42, MANA.replace(' id="mana"', ''), 'balon-deget');
export const golul = (x, y, w, h) => `<rect class="balon-gol" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="9"/>`;
export const loc = (x, y, pus) => (pus ? `<rect class="balon-plin" x="${x - 26}" y="${y - 14}" width="52" height="28" rx="9"/>` : golul(x, y, 52, 28));
export const LADA = `<rect class="lada" x="-46" y="-40" width="92" height="80" rx="10"/>${golul(0, 0, 56, 52)}`;
export const bulina = (n) => `<circle class="disc" r="38"/><text class="cifra mica" dy=".35em">${n}</text>`;
// Trei variante, una lângă alta, care se leagănă pe rând.
export const trei = (lista, x, pas, s, y = 0) => lista.map((d, i) => la(x + i * pas, y, s, d, 'balon-pleaca')).join('');

const FARA_MIRAT = MASINA.replaceAll(' id="', ' data-id="').replace(/<g data-id="mirat">[\s\S]*?<\/g>/, '');
export const FARA_ROTI = FARA_MIRAT;
export const CU_ROTI = `${FARA_MIRAT}${[-150, 150].map((x) => la(x, 0, 1, desenRoata('rotunda'))).join('')}`;

// Remorca văzută de sus: camionul are roți, remorca le așteaptă.
export const TIR = `<rect class="balon-sasiu" x="-105" y="-20" width="70" height="40" rx="8"/>${linie('M-35 0H-18')}<rect class="balon-sasiu" x="-18" y="-20" width="84" height="40" rx="8"/><rect x="70" y="-20" width="36" height="40" rx="9" fill="#e2402f"/>${[-36, 36].map((y) => `${golul(-70, y, 46, 24)}<rect class="balon-plin" x="-12" y="${y - 12}" width="44" height="24" rx="8"/><rect class="balon-plin" x="60" y="${y - 12}" width="44" height="24" rx="8"/>`).join('')}`;
// Camion cu două remorci, văzut de sus: câte osii are fiecare remorcă; 0 = fără roți, null = remorca lipsește.
const osie = (x, w = 26) => [-30, 30].map((y) => `<rect class="balon-plin" x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="6"/>`).join('');
export const vagon = (x, n, l = 62) => (n === null ? golul(x, 0, l, 44) : `<rect class="balon-sasiu" x="${x - l / 2}" y="-20" width="${l}" height="40" rx="7"/>${n ? Array.from({ length: n }, (_, i) => osie(x + (i - (n - 1) / 2) * 30)).join('') : [-30, 30].map((y) => golul(x, y, 32, 18)).join('')}`);
// Un camion singur, cu atâtea osii.
export const camionul = (n) => `<rect class="balon-sasiu" x="-52" y="-20" width="74" height="40" rx="7"/><rect x="24" y="-20" width="30" height="40" rx="8" fill="#e2402f"/>${osie(38)}${Array.from({ length: n - 1 }, (_, i) => osie(-36 + i * 30)).join('')}`;
export const osiaMica = `<rect x="-4" y="-34" width="8" height="68" fill="#7b8a90"/>${osie(0, 34)}`;
export const trenul = (a, b) => `${linie('M-60 0H30')}${vagon(-94, a)}${vagon(-22, b)}<rect class="balon-sasiu" x="20" y="-20" width="48" height="40" rx="7"/><rect x="70" y="-20" width="30" height="40" rx="8" fill="#e2402f"/>${osie(38)}${osie(84)}`;

// Camion din lateral; `sus`: osia din mijloc e ridicată.
const roata = (x, y) => la(x, y, 0.26, desenRoata('rotunda'));
export const CUTIE = '<rect x="-24" y="-18" width="48" height="36" rx="5" fill="#2f7fc1" stroke="#23404a" stroke-width="4"/><path d="M-10 -10V10M0 -10V10M10 -10V10" stroke="#23404a" stroke-width="3"/>';
export const camion = (sus) => `<path fill="#c98f4e" d="M-84 4H44V16H-84Z"/>${plin('M44 16V-34H68Q82 -34 86 -8V16Z', '#e2402f')}${roata(-62, 30)}${roata(-22, sus ? 20 : 30)}${roata(64, 30)}${linie('M-96 49H98', '#4d5459', 6)}`;
// Poarta care lasă să se vadă doar talpa roților, și podețul de scânduri peste apă.
export const POARTA = `${roata(-34, 30)}${roata(34, 30)}<rect x="-66" y="-40" width="132" height="76" fill="#c3ced2" stroke="#23404a" stroke-width="4"/>${linie('M-60 -4H60M-60 16H60', '#9fadb3', 4)}<rect x="-72" y="-48" width="144" height="24" rx="6" fill="#ef7d22" stroke="#23404a" stroke-width="4"/>${linie('M-80 49H80', '#4d5459', 6)}`;
export const PODET = `<rect x="-52" y="26" width="104" height="22" rx="6" fill="#3da5dc"/>${linie('M-42 6V40M0 6V40M42 6V40', '#8a5f2c', 9)}${linie('M-72 0H72', '#d8a868', 14)}${linie('M-72 9H72', '#8a5f2c', 5)}`;

export const garaj = (drum = '#5c666b') => `${plin('M-46 -8L0 -44L46 -8Z', '#b3402b')}${plin('M-38 -8H38V40H-38Z', '#e2402f')}<path fill="#7a2a20" d="M-27 4H27V40H-27Z"/>${linie('M-66 44H66', drum, 9)}`;
export const pana = (h) => `<path class="rampa-lemn" d="M-36 26V${26 - h}H-16L34 26Z"/>`;
export const petic = (fel) => `<g class="suprafata ${fel}"><rect class="fond-drum" x="-84" y="-40" width="168" height="92" rx="14"/><path class="semne-drum" d="M-60 -18H-20M4 6H50M-46 30H0"/></g>`;
export const FUM = '<circle class="abur" cx="0" cy="0" r="9"/><circle class="abur" cx="12" cy="-18" r="13"/>';

export const invarte = (r) => linie(`M${-r} 0A${r} ${r} 0 1 1 ${-r * 0.5} ${r * 0.87}M${-r * 0.5 + 18} ${r * 0.87 - 14}L${-r * 0.5} ${r * 0.87}L${-r * 0.5 + 20} ${r * 0.87 + 10}`, '#2f8f5b', 8);
export const BATERIE = `<rect x="-52" y="-16" width="104" height="54" rx="8" fill="#3d7a4f" stroke="#23404a" stroke-width="4"/><circle cx="-28" cy="-20" r="11" fill="#e2402f"/><circle cx="28" cy="-20" r="11" fill="#23404a"/>`;
export const FIRE = `${linie('M-120 -40Q-70 -70 -28 -24', '#e2402f', 8)}${linie('M120 -40Q70 -70 28 -24', '#23404a', 8)}<circle cx="-124" cy="-34" r="13" fill="#e2402f"/><circle cx="124" cy="-34" r="13" fill="#23404a"/>`;
export const PIC = '<path fill="#4aa5d0" d="M0 -14Q12 2 0 10Q-12 2 0 -14Z"/>';
export const SCANTEIE = '<path fill="#ffc42e" stroke="#23404a" stroke-width="3" stroke-linejoin="round" d="M6 -24L-14 4H0L-6 24L16 -6H2Z"/>';

// Cilindrul cu pistonul sus sau jos și bujia deasupra.
export const cilindru = (sus) => `<rect x="-34" y="-28" width="68" height="76" rx="5" fill="#8fd0ee" stroke="#4d5a60" stroke-width="7"/><rect x="-9" y="-54" width="18" height="26" rx="4" fill="#fff" stroke="#23404a" stroke-width="4"/><rect x="-30" y="${sus ? -8 : 22}" width="60" height="22" fill="#9aa5aa" stroke="#4d5a60" stroke-width="3"/>${linie(`M0 ${sus ? 14 : 40}V56`, '#4d5a60', 9)}`;
export const MANIVELA = '<circle r="40" fill="#e2402f" stroke="#b7c0c4" stroke-width="9"/><circle r="13" fill="#6d787d"/><circle cy="26" r="10" fill="#ffd23c" stroke="#23404a" stroke-width="3"/>';
export const dintata = (r) => `<path fill="#7b878c" stroke="#4d5a60" stroke-width="3" stroke-linejoin="round" d="${Array.from({ length: Math.round(r / 2.2) * 4 }, (_, i, t = Math.round(r / 2.2) * 4) => { const a = (i * 2 * Math.PI) / t, q = i % 4 < 2 ? r + 5 : r - 2; return `${i ? 'L' : 'M'}${(q * Math.cos(a)).toFixed(1)} ${(q * Math.sin(a)).toFixed(1)}`; }).join('')}Z"/><circle r="5" fill="#e2402f"/>`;
export const MOTOR = `<rect x="-52" y="-30" width="104" height="66" rx="10" fill="#6d787d" stroke="#23404a" stroke-width="5"/>${linie('M-34 -44V-30M0 -44V-30M34 -44V-30', '#23404a', 13)}`;

const PATRATELE = Array.from({ length: 12 }, (_, i) => `<rect x="${(i % 4) * 13}" y="${Math.floor(i / 4) * 13}" width="13" height="13" fill="${(i + Math.floor(i / 4)) % 2 ? '#fff' : '#23404a'}"/>`).join('');
export const FINIS = `${linie('M0 44V-46')}<g transform="translate(3 -46)">${PATRATELE}<path fill="none" stroke="#23404a" stroke-width="3" d="M0 0H52V39H0Z"/></g>`;
export const stegulet = (c) => `${linie('M0 40V-40', '#23404a', 6)}${plin('M2 -40H40V-12H2Z', c)}`;
// Mașinile de la curse, după culoare.
export const masina = (c, x = 0) => `<g transform="translate(${x} 0)">${plin('M-44 14V-2Q-42 -10 -26 -12L-12 -28H14L28 -11Q44 -9 45 2V14Z', c)}<path fill="#dff1f8" d="M-14 -13L-7 -23H11L19 -13Z"/><circle cx="-24" cy="15" r="11" fill="#2f3437"/><circle cx="24" cy="15" r="11" fill="#2f3437"/><circle cx="-24" cy="15" r="4" fill="#fff"/><circle cx="24" cy="15" r="4" fill="#fff"/></g>`;
export const GALBENA = '#f5b800', ALBASTRA = '#2f63c1', GRI = '#8d989d';
export const MOV = '#7a45c4';
export const CUPA = `<path fill="none" stroke="#d99a1c" stroke-width="7" d="M-24 -34H-40Q-40 -8 -18 -6M24 -34H40Q40 -8 18 -6"/>${plin('M-26 -42H26Q26 0 6 8V22H18V34H-18V22H-6V8Q-26 0 -26 -42Z', '#ffc42e')}`;
export const OM_DE_ZAPADA = `<circle cy="26" r="22" fill="#fff" stroke="#23404a" stroke-width="4"/><circle cy="-8" r="16" fill="#fff" stroke="#23404a" stroke-width="4"/><path fill="#f0761f" d="M-4 -10L-26 -5L-4 -2Z"/><circle cx="-6" cy="-14" r="2.5" fill="#23404a"/><path fill="#23404a" d="M-12 -40H12V-24H18V-19H-18V-24H-12Z"/>`;
export const VITEZA = linie('M-12 -16H-40M-8 0H-48M-12 16H-36', '#8fb9c9', 6);
export const cauciuc = (d) => `<rect x="-20" y="-32" width="40" height="64" rx="9" fill="#23282b"/>${linie(d, '#8d989d', 4)}`;
export const SEMAFOR = `<path stroke="#5b6b75" stroke-width="7" d="M-96 -46H96"/>${[-56, 0, 56].map((x) => `<rect x="${x - 20}" y="-46" width="40" height="92" rx="9" fill="#1b2329"/>${['#ff3b2f', '#ffc42e', '#3fdc74'].map((c, i) => `<circle cx="${x}" cy="${(i - 1) * 27}" r="11" fill="${c}"/>`).join('')}`).join('')}`;
export const deal = (sus) => `<path fill="#8dce97" stroke="#5c666b" stroke-width="6" stroke-linejoin="round" d="M-90 46Q-40 44 0 ${sus} T80 ${sus - 16}V46Z"/>`;

// Șantierul
export const PAMANT = '#8a5a3c';
export const cupa = (plina) => `${linie('M30 -52L6 -24', '#f0b429', 13)}${plina ? `<path fill="${PAMANT}" d="M-30 -10Q-6 -40 24 -12Z"/>` : ''}${plin('M-32 -10H28Q30 24 4 28H-8Q-30 20 -32 -10Z', '#4d5459')}`;
export const GROAPA = `<path fill="${PAMANT}" d="M-86 -14H-52V32H52V-14H86V50H-86Z"/>`;
export const BASCULANTA = `${plin('M-70 -26H26L18 16H-62Z', '#f0a07c')}${plin('M32 16V-20H54Q66 -18 70 0V16Z', '#f0a07c')}${[-44, 0, 50].map((x) => `<circle cx="${x}" cy="22" r="12" fill="#2f3437"/><circle cx="${x}" cy="22" r="4" fill="#fff"/>`).join('')}`;
export const FIER = linie('M-44 -12H44M-44 12H44M-34 -12V12M-12 -12V12M12 -12V12M34 -12V12', '#c4552f', 5);
export const PIETRE = [[-24, 18], [0, 18], [24, 18], [-12, 0], [12, 0], [0, -18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#c9c6bb" stroke="#6d787d" stroke-width="3"/>`).join('');
export const FOLIE = '<rect x="-40" y="-15" width="80" height="30" rx="14" fill="#2f7fe0" stroke="#23404a" stroke-width="4"/><circle cx="26" r="7" fill="#9cc6f5"/>';
export const PLASA = linie('M-30 -30H30M-30 -10H30M-30 10H30M-30 30H30M-30 -30V30M-10 -30V30M10 -30V30M30 -30V30', '#c4552f', 4);
// Groapa cu straturile puse; următorul e gol.
export const straturi = (puse, apa) => `${GROAPA}${puse.map((c, i) => `<rect x="-52" y="${20 - i * 14}" width="104" height="12" fill="${c}"/>`).join('')}${golul(0, 25 - puse.length * 14, 100, 14)}${apa ? [-34, 0, 34].map((x) => la(x, 26, 0.9, PIC, 'balon-pic')).join('') : ''}`;
export const caramizi = (randuri, x0 = -78) => Array.from({ length: randuri }, (_, r) => Array.from({ length: r % 2 ? 3 : 4 }, (_, i) => `<rect x="${x0 + i * 40 + (r % 2 ? 20 : 0)}" y="${28 - r * 21}" width="37" height="18" rx="2" fill="#c4643c"/>`).join('')).join('');
export const CARAMIDA = '<rect x="-30" y="-15" width="60" height="30" rx="4" fill="#c4643c" stroke="#7d3a20" stroke-width="4"/>';
export const USA = '<rect x="-17" y="-34" width="34" height="68" rx="3" fill="none" stroke="#c98f4e" stroke-width="8"/>';
export const GEAM = '<rect x="-25" y="-20" width="50" height="40" rx="3" fill="#cfe6f5" stroke="#c98f4e" stroke-width="8"/>';
export const susJos = (x, sus) => la(x, 0, 1, sus ? linie('M0 28V-22M-15 -8L0 -26L15 -8') : linie('M0 -28V22M-15 8L0 26L15 8'), sus ? 'balon-sare' : 'balon-pleaca');
export const stangaDreapta = `${linie('M-134 0H-190M-172 -16L-192 0L-172 16', '#2f8f5b', 9)}${linie('M134 0H190M172 -16L192 0L172 16', '#2f8f5b', 9)}`;
export const FUNDA = '<path fill="#e0457b" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M0 0L-42 -26V24ZM0 0L42 -26V24ZM0 4L-20 42H-6L0 12L8 42H22Z"/><circle r="10" fill="#f58ab0" stroke="#23404a" stroke-width="4"/>';
export const INEL_FIER = linie('M-44 -26H44V26H-44ZM-30 -12H30V12H-30ZM-44 -26L-30 -12M44 -26L30 -12M44 26L30 12M-44 26L-30 12M0 -26V-12M0 26V12', '#c4552f', 5);
// Casa văzută de sus, cu colțurile goale.
export const PLAN = `${linie('M-56 -40H56M-56 40H56M-78 -20V20M78 -20V20', '#c4643c', 20)}${[[-78, -40], [78, -40], [-78, 40], [78, 40]].map(([x, y]) => golul(x, y, 28, 28)).join('')}`;
export const sprijin = (h) => linie(`M0 ${52 - h}V52M-13 52H13M-13 ${52 - h}H13`, '#e0a020', 9);
export const PLACA = `<rect x="-86" y="-34" width="172" height="16" rx="3" fill="#c98f4e" stroke="#8a5f2c" stroke-width="4"/>${linie('M-86 48H86', '#aab4b8', 9)}`;
export const SCARA = plin('M-44 40V26H-28V12H-12V-2H4V-16H20V-30H44V40Z', '#aab4b8');
export const PARTER = `${linie('M-88 44H88M-88 -20H88', '#aab4b8', 10)}${linie('M-84 44V-20M84 44V-20', '#c4643c', 12)}`;
export const PATRAT = linie('M-32 -30H32V32H-32Z', '#c98f4e', 11);
export const TRIUNGHI = linie('M-42 30H42L0 -34Z', '#c98f4e', 11);
export const ETAJ = `<rect x="-60" y="4" width="120" height="44" fill="#c4643c"/><rect x="-60" y="-4" width="120" height="10" fill="#aab4b8"/>`;
export const FERME = `${ETAJ}${linie('M-76 6L0 -44L76 6M-50 -2V-10M-25 -2V-26M0 -2V-42M25 -2V-26M50 -2V-10', '#c98f4e', 7)}`;
export const TIGLA = '<path fill="#b8432c" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M-30 -24H30V20Q15 34 0 20Q-15 34 -30 20Z"/><path fill="none" stroke="#7a2a1c" stroke-width="4" d="M0 -22V18"/>';
// Panta, cu un loc jos și unul sus.
export const PANTA = `${linie('M-86 44L70 -44', '#c98f4e', 12)}<g transform="rotate(-29.4)">${golul(-68, -22, 48, 20)}${golul(56, -12, 48, 20)}</g>`;
export const USA_PLINA = '<rect x="-20" y="-38" width="40" height="76" rx="3" fill="#2a639f" stroke="#23404a" stroke-width="5"/><circle cx="11" cy="2" r="4" fill="#ffc42e"/>';
export const GEAM_MIC = '<rect x="-16" y="-16" width="32" height="32" rx="3" fill="#cfe6f5" stroke="#c98f4e" stroke-width="8"/>';
// O bobină de cupru, văzută din lateral.
export const BOBINA = `<rect x="-10" y="-34" width="20" height="68" rx="4" fill="#4d5a60"/>${linie('M-20 -20H20M-20 -7H20M-20 7H20M-20 20H20', '#c46a35', 9)}`;
// Capacul galben, un șurub văzut de sus și garnitura, pentru „Desfă motorul”.
export const COLTURI = [[-31, -31], [31, -31], [-31, 31], [31, 31]];
export const CAPAC = '<rect x="-46" y="-46" width="92" height="92" rx="24" fill="#f0b429" stroke="#23404a" stroke-width="5"/><circle r="24" fill="#ffd666" stroke="#23404a" stroke-width="4"/><path stroke="#23404a" stroke-width="8" stroke-linecap="round" d="M-12 0H12"/>';
export const SURUB = '<path fill="#8d989d" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M-12 0L-6 -10.5H6L12 0L6 10.5H-6Z"/>';
export const GARNITURA = '<circle r="26" fill="none" stroke="#23404a" stroke-width="16"/><circle r="26" fill="none" stroke="#ef7d22" stroke-width="9"/>';
// Casa, etapele 9–12: țevi, curent, haina casei, mobila.
const TV = '#d98a4a';
export const TEAVA = { drept: linie('M0 -28V28', TV, 14), cot: linie('M0 28V0H28', TV, 14), teu: linie('M0 -28V28M0 0H28', TV, 14) };
export const TEVI = `${linie('M-60 48V20M-60 -20V-44M-20 0H20V24', TV, 14)}`;
export const ROBINET = `${linie('M-70 26H70', TV, 16)}${linie('M0 26V0', '#e2b13c', 12)}<circle r="26" cy="-16" fill="none" stroke="#d8382a" stroke-width="11"/>${linie('M-24 -16H24M0 -40V8', '#d8382a', 8)}`;
export const CADA = `<path fill="#fff" stroke="#23404a" stroke-width="5" d="M-54 -30H54V-6Q54 18 30 18H-30Q-54 18 -54 -6Z"/><path fill="#6cc3ea" d="M-48 -18H48V-6Q48 12 30 12H-30Q-48 12 -48 -6Z"/>`;
export const PE_JOS = (d) => linie(`M-36 ${-d}L36 ${d}`, '#8f979c', 16);
export const TABLOU = '<rect x="-34" y="-42" width="68" height="84" rx="10" fill="#f0ece0" stroke="#23404a" stroke-width="5"/><rect x="-12" y="-26" width="24" height="52" rx="5" fill="#8d979b"/><rect x="-15" y="-22" width="30" height="24" rx="5" fill="#d8382a"/>';
export const FIR = { cupru: `${linie('M-34 0H34', '#d98a4a', 7)}${linie('M-22 0H22', '#7a4320', 15)}`, sfoara: '<path fill="none" stroke="#c9ad7a" stroke-width="12" stroke-dasharray="9 3" d="M-34 0H34"/>', furtun: `${linie('M-34 0H34', '#5c8a3a', 20)}`, albastru: `${linie('M-34 0H34', '#d98a4a', 7)}${linie('M-22 0H22', '#2b6fd0', 15)}` };
export const LAMPA = '<circle r="26" cy="-6" fill="#ffe08a" stroke="#23404a" stroke-width="5"/><rect x="-11" y="19" width="22" height="15" rx="3" fill="#e2b13c" stroke="#23404a" stroke-width="4"/>';
export const HAINE = ['<path fill="#ecd27a" stroke="#8a7430" stroke-width="4" d="M-36 -26H36V-9H-36ZM-36 -9H36V9H-36ZM-36 9H36V26H-36Z"/>', `<rect x="-32" y="-28" width="64" height="56" fill="#e6ebea"/>${linie('M-32 -28H32V28H-32ZM-11 -28V28M11 -28V28M-32 -9H32M-32 9H32', '#2b6fd0', 4)}`, '<path fill="#a9b3b7" stroke="#23404a" stroke-width="4" d="M-28 -18H28L22 30H-22Z"/><ellipse cy="-18" rx="28" ry="8" fill="#f4f0e6" stroke="#23404a" stroke-width="4"/>'];
export const galeata = (c) => `<path fill="#a9b3b7" stroke="#23404a" stroke-width="4" d="M-28 -18H28L22 30H-22Z"/><ellipse cy="-18" rx="28" ry="9" fill="${c}" stroke="#23404a" stroke-width="4"/>`;
export const casuta = (perete) => `<path fill="${perete}" stroke="#23404a" stroke-width="5" d="M-46 -8H46V46H-46Z"/><path fill="#b0482b" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-58 -8L0 -48L58 -8Z"/><rect x="-32" y="10" width="20" height="36" fill="#24609f"/><rect x="8" y="8" width="26" height="20" fill="#a9d8f0"/>`;
export const CALDURA = linie('M60 -20q10 -8 20 0t20 0M60 4q10 -8 20 0t20 0M60 28q10 -8 20 0t20 0', '#ff5a1c', 6);
export const ROLA = `<rect x="-34" y="-34" width="68" height="24" rx="8" fill="#f0bf4c" stroke="#23404a" stroke-width="4"/>${linie('M34 -22H46V4H0V14', '#8d979b', 6)}${linie('M0 14V40', '#d8382a', 13)}`;
export const MOBILE = ['<path fill="#c98f55" d="M-36 -22H-28V20H-36ZM28 -6H36V20H28Z"/><path fill="#3d7fc4" d="M-28 -6H28V10H-28Z"/><path fill="#fff" d="M-28 -14H-10V-4H-28Z"/>', '<path fill="#e0693f" d="M-26 -22H26V0H-26ZM-38 -8H-26V18H-38ZM26 -8H38V18H26ZM-26 2H26V18H-26Z"/>', '<rect x="-17" y="-32" width="34" height="62" rx="4" fill="#dfe8ea" stroke="#23404a" stroke-width="4"/><path stroke="#23404a" stroke-width="4" d="M-17 -10H17M8 -24V-16M8 -4V8"/>'];
export const CAMERE = `<path fill="#f1e4c9" stroke="#23404a" stroke-width="5" d="M-62 -10H62V46H-62ZM-62 -10"/><path fill="#f0d3b4" stroke="#23404a" stroke-width="5" d="M-62 -10V-50H62V-10Z"/>`;
// Butonul de pornire, pedala de accelerație și cadranul de turație.
export const START = '<circle r="46" fill="#aab4b8" stroke="#23404a" stroke-width="5"/><circle r="34" fill="#c8201c"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M0 -20V-2M-13 -13A17 17 0 1 0 13 -13"/>';
export const PEDALA = `<rect x="-24" y="-46" width="48" height="88" rx="9" fill="#aab4b8" stroke="#23404a" stroke-width="5"/>${linie('M-10 -28H10M-10 -10H10M-10 8H10M-10 26H10', '#23404a', 7)}`;
export const TURATIE = `<path fill="#23404a" d="M-62 34A62 62 0 1 1 62 34Z"/>${linie('M34 -34A48 48 0 0 1 48 14', '#e2402f', 9)}${linie('M0 14L26 -26', '#ffc42e', 7)}<circle cy="14" r="9" fill="#ffc42e"/>`;
export const FRANA = `<rect x="-40" y="-32" width="80" height="58" rx="10" fill="#aab4b8" stroke="#23404a" stroke-width="5"/>${linie('M-24 -16H24M-24 -2H24M-24 12H24', '#23404a', 7)}${linie('M0 28V46', '#23404a', 9)}`;
// Discul de frână cu etrierul galben.
// Piesele motorului 3D: filtrul, furtunul, rezervorul, turbina, fișa bujiei.
export const FILTRU = `${plin('M-30 -30L30 -40V40L-30 30Z', '#c4261c')}${linie('M-16 -30V30M0 -33V33M16 -35V35', '#7d120c', 4)}<rect x="-46" y="-22" width="18" height="44" rx="5" fill="#3c4347" stroke="#23404a" stroke-width="4"/>`;
export const FURTUN = `${linie('M-36 28C6 30 -6 -26 36 -28', '#15191b', 36)}${linie('M-31 14V42M31 -42V-14', '#dfe6e8', 7)}${linie('M-36 28C6 30 -6 -26 36 -28', '#3c4347', 26)}`;
export const REZERVOR = `<rect x="-62" y="-26" width="124" height="68" rx="14" fill="#2b3236" stroke="#23404a" stroke-width="5"/><rect x="-46" y="-10" width="92" height="36" rx="6" fill="#fff"/><rect x="-46" y="20" width="92" height="6" fill="#e09a1c"/>${linie('M-36 -28V-46', '#23404a', 15)}`;
export const TURBINA = `<circle r="46" fill="#aab4b8" stroke="#23404a" stroke-width="5"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" fill="#5d686d" d="M0 -8Q16 -20 8 -40Q-10 -30 0 -8Z"/>`).join('')}<circle r="10" fill="#e2402f"/>`;
export const FISA = `${linie('M34 -40Q34 4 0 0', '#23404a', 9)}<rect x="-16" y="-8" width="26" height="44" rx="7" fill="#c4261c" stroke="#23404a" stroke-width="4"/>`;
export const DISC = `<circle r="46" fill="#c3cacd" stroke="#23404a" stroke-width="5"/><circle r="17" fill="#6d787d" stroke="#23404a" stroke-width="4"/>${[0, 60, 120, 180, 240, 300].map((a) => `<circle transform="rotate(${a})" cx="30" r="4" fill="#23404a"/>`).join('')}<path fill="#f5b800" stroke="#23404a" stroke-width="4" d="M30 -26H58Q64 0 58 26H30Q38 0 30 -26Z"/>`;
// Rundele 10–14: bobițele de amestec, robinetul de apă, termometrul, ventilatorul, canistra de ulei, stropitoarea, roțile dințate, iepurele.
export const AMESTEC = [[-22, -20], [-10, -14], [2, -21], [13, -14], [23, -20], [-17, -13], [8, -17]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#23404a" stroke-width="1.5"/>`).join('');
export const ROATA_ROBINET = `<circle r="34" fill="none" stroke="#23404a" stroke-width="17"/>${linie('M0 -30V30M-26 -15L26 15M-26 15L26 -15', '#23404a', 13)}<circle r="34" fill="none" stroke="#d8382a" stroke-width="10"/>${linie('M0 -30V30M-26 -15L26 15M-26 15L26 -15', '#d8382a', 7)}<circle r="9" fill="#e2b13c" stroke="#23404a" stroke-width="3"/>`;
export const termometru = (culoare, sus) => `${linie('M0 -36V22', '#23404a', 25)}<circle cy="28" r="20" fill="#23404a"/>${linie('M0 -36V22', '#fff', 16)}${linie(`M0 ${sus}V22`, culoare, 9)}<circle cy="28" r="14" fill="${culoare}"/>`;
export const RADIATOR = `<rect x="-50" y="-34" width="100" height="70" fill="#8d979b"/>${linie('M-38 -28V28M-23 -28V28M-8 -28V28M8 -28V28M23 -28V28M38 -28V28', '#4d5a60', 6)}<rect x="-56" y="-44" width="112" height="16" rx="7" fill="#23404a"/><rect x="-56" y="28" width="112" height="16" rx="7" fill="#23404a"/>`;
export const VENTILATOR = `<circle r="46" fill="#fff" stroke="#23404a" stroke-width="7"/>${[0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" fill="#f0b429" stroke="#23404a" stroke-width="2.5" d="M-5 -8L-13 -34Q0 -42 13 -36L6 -8Z"/>`).join('')}<circle r="11" fill="#23404a"/>`;
export const CANISTRA = `${linie('M10 -34Q10 -52 30 -56', '#23404a', 17)}${linie('M10 -34Q10 -52 30 -56', '#f0b429', 9)}${linie('M-26 -34V-46H-4V-34', '#23404a', 9)}<rect x="-36" y="-34" width="70" height="80" rx="10" fill="#2b3236" stroke="#23404a" stroke-width="5"/><rect x="-26" y="-18" width="50" height="54" rx="6" fill="#f0b429"/><path fill="#7a3f06" d="M-1 -10Q22 18 -1 28Q-24 18 -1 -10Z"/>`;
export const STROPITOARE = `${linie('M22 26L52 -26', '#23404a', 17)}${linie('M22 26L52 -26', '#2277cf', 9)}${linie('M42 -36L64 -20', '#23404a', 12)}${linie('M-26 -20Q-20 -56 18 -20', '#23404a', 9)}${plin('M-34 -20H24L30 40H-40Z', '#2277cf')}${linie('M-22 -6H14', '#8fd0ff', 7)}`;
// Perechea unei trepte: roata motorului jos, a roții sus.
export const pereche = (z1, z2, culoare) => [[z2, -z1], [z1, z2]].map(([z, y]) => `<g transform="translate(0 ${y * 1.05})"><circle r="${z * 1.05}" fill="none" stroke="#23404a" stroke-width="8" stroke-dasharray="4 3"/><circle r="${z * 1.05}" fill="${culoare}" stroke="#23404a" stroke-width="2"/><circle r="4" fill="#23404a"/></g>`).join('');
export const TREI_TREPTE = [[13, 33, '#e4572e'], [20, 26, '#f0b429'], [28, 18, '#2f86d6']].map(([a, z, c], i) => la(-184 + i * 70, 0, 0.76, pereche(a, z, c))).join('');
export const IEPURE = `<ellipse cx="-4" cy="14" rx="34" ry="21" fill="#a9835c" stroke="#23404a" stroke-width="4"/><path fill="#a9835c" stroke="#23404a" stroke-width="4" d="M22 -18Q-4 -46 -6 -58Q14 -58 34 -22Z"/><circle cx="32" cy="-6" r="18" fill="#a9835c" stroke="#23404a" stroke-width="4"/><circle cx="37" cy="-10" r="3.5" fill="#23404a"/><circle cx="-40" cy="8" r="10" fill="#fff" stroke="#23404a" stroke-width="4"/>${linie('M-22 32L-34 44M14 32L30 42', '#23404a', 9)}`;
