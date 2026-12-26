// Bucățile de drum și de șină, trenul și mașinuța, văzute de sus. O bucată intră pe la stânga unei căsuțe de 140.
import { VEHICULE } from './vehicule.js';
import { desenVehicul, roataSus, VOPSEA } from './desen-sus.js';

const LINII = {
  drept: (y) => `M-70 ${y}H70`,
  dreapta: (y) => `M-70 ${y}A${70 - y} ${70 - y} 0 0 1 ${-y} 70`,
  stanga: (y) => `M-70 ${y}A${70 + y} ${70 + y} 0 0 0 ${y} -70`,
};

export function bucata(tip, fel) {
  const d = LINII[fel];
  if (tip === 'sina') return `<path class="pietris" d="${d(0)}"/><path class="traverse" d="${d(0)}"/><path class="sina" d="${d(-20)}"/><path class="sina" d="${d(20)}"/>`;
  if (tip === 'apa') return `<path class="canal-mal" d="${d(0)}"/><path class="canal" d="${d(0)}"/><path class="canal-val" d="${d(-17)}"/><path class="canal-val invers" d="${d(17)}"/>`;
  return `<path class="asfalt-margine" d="${d(0)}"/><path class="asfalt" d="${d(0)}"/><path class="asfalt-linie" d="${d(0)}"/>`;
}

const bariera = (x, y, s) => `<g transform="translate(${x} ${y})"><path class="stalp-brat" d="M-17 ${-15 * s}H17"/><circle class="lumina-rosie" cx="-17" cy="${-15 * s}" r="9"/><circle class="lumina-rosie" cx="17" cy="${-15 * s}" r="9"/><circle class="stalp" r="9"/><g class="brat"><path class="bariera" d="M0 0V${66 * s}"/><path class="bariera-dungi" d="M0 ${8 * s}V${62 * s}"/></g></g>`;
// Drumul peste șine, cu scânduri între ele și câte o barieră de fiecare parte.
export const TRECERE = `${bucata('strada', 'drept')}<path class="scandura" d="M0 -40V40"/><path class="sina" d="M-20 -70V70M20 -70V70"/>${bariera(-54, -40, 1)}${bariera(54, 40, -1)}`;

// O căsuță din traseul liber: oricâte brațe (0 dreapta, 1 jos, 2 stânga, 3 sus), desenate strat cu strat, ca intersecția să fie întreagă.
const SPRE = [[1, 0], [0, 1], [-1, 0], [0, -1]];
function legatura(a, b, r = 0) {
  const [[ax, ay], [bx, by]] = [SPRE[a], SPRE[b]];
  if ((a + 2) % 4 === b) return `M${70 * ax - r * ay} ${70 * ay + r * ax}L${70 * bx - r * ay} ${70 * by + r * ax}`;
  const q = 70 + r;
  return `M${70 * ax + (70 - q) * bx} ${70 * ay + (70 - q) * by}A${q} ${q} 0 0 ${(a + 3) % 4 === b ? 1 : 0} ${70 * bx + (70 - q) * ax} ${70 * by + (70 - q) * ay}`;
}
export function nod(tip, brate) {
  const perechi = brate.flatMap((a, i) => brate.slice(i + 1).map((b) => [a, b])), d = (r = 0) => perechi.map(([a, b]) => legatura(a, b, r)).join('');
  const strat = (clasa, cale) => `<path class="${clasa}" d="${cale}"/>`;
  if (tip === 'apa') return strat('canal-mal', d()) + strat('canal', d()) + (brate.length === 2 ? strat('canal-val', d(-17)) + strat('canal-val invers', d(17)) : '');
  if (tip === 'strada') {
    // La capăt de stradă e un loc rotund, de întors.
    const capat = brate.length < 2, cale = capat ? (brate.length ? `M0 0H70` : 'M0 0') : d(), rotit = capat && brate.length ? ` transform="rotate(${brate[0] * 90})"` : '';
    // Peste marginea dintre două căsuțe, ca să nu se vadă un fir subțire.
    const cusaturi = brate.map((b) => ['M68 0H72', 'M0 68V72', 'M-68 0H-72', 'M0 -68V-72'][b]).join('');
    const rotund = (r, culoare) => (capat ? `<circle r="${r}" fill="${culoare}"/>` : '');
    return `<g${rotit}>${strat('asfalt-margine', cale)}${rotund(62, '#f2f4f4')}${strat('asfalt', cale)}${rotund(57, '#59656b')}${strat('asfalt', capat ? (brate.length ? 'M68 0H72' : '') : cusaturi)}${brate.length === 2 ? strat('asfalt-linie', cale) : ''}</g>`;
  }
  if (brate.length < 2) return `<g transform="rotate(${(brate[0] ?? 0) * 90})">${['pietris', 'traverse'].map((c) => strat(c, brate.length ? 'M0 0H70' : 'M-36 0H36')).join('')}${strat('sina', brate.length ? 'M0 -20H70M0 20H70' : 'M-36 -20H36M-36 20H36')}${brate.length ? '<path stroke="#23404a" stroke-width="18" stroke-linecap="round" d="M2 -34V34"/><path stroke="#e2402f" stroke-width="11" d="M2 -34V34"/><path stroke="#fff" stroke-width="11" stroke-dasharray="11 12" d="M2 -28V34"/>' : ''}</g>`;
  return strat('pietris', d()) + strat('traverse', d()) + strat('sina', d(-20) + d(20));
}

// Râul curge de sus în jos; podul are balustrade și stâlpi în apă.
// Valurile sunt șerpuite: drepte, ar semăna cu dungile unui drum.
const val = (x, y) => `M${x} ${y}${'q9 12.5 0 25t0 25'.repeat(90)}`;
export const RAU = '<path fill="none" stroke="#4aa5d0" stroke-width="122" d="M0 -1500V3000"/><path fill="none" stroke="#6cc3ea" stroke-width="112" d="M0 -1500V3000"/><path class="unda rau-unda" stroke-dasharray="34 92" d="' + val(-34, -1500) + val(0, -1460) + val(32, -1535) + '"/>';
export const pod = (tip) => `<path stroke="#8a5f2c" stroke-width="16" stroke-linecap="round" d="M-34 -58V58M34 -58V58"/>${bucata(tip, 'drept')}<path stroke="#c98f4e" stroke-width="12" stroke-linecap="round" d="M-68 -46H68M-68 46H68"/><path stroke="#8a5f2c" stroke-width="5" d="M-48 -52V-40M-16 -52V-40M16 -52V-40M48 -52V-40M-48 40V52M-16 40V52M16 40V52M48 40V52"/>`;
export const POD = pod('strada');
// Podul de sub șine, unde calea ferată trece peste un râu.
export const POD_SINE = '<path stroke="#c98f4e" stroke-width="100" d="M-66 0H66"/><path stroke="#8a5f2c" stroke-width="11" stroke-linecap="round" d="M-66 -50H66M-66 50H66"/>';
// Podul peste propriul drum: umbra pe drumul de jos, tablierul de beton și parapetele.
const viaduct = (tip) => `<path stroke="#000" stroke-opacity=".2" stroke-width="124" d="M-52 0H52"/><path stroke="#c3cdd0" stroke-width="104" d="M-70 0H70"/>${bucata(tip, 'drept')}<path stroke="#7b8a90" stroke-width="10" d="M-70 -50H70M-70 50H70"/><path stroke="#eef2f3" stroke-width="4" d="M-70 -52H70M-70 48H70"/>`;
// Podul care se ridică: două aripi, văzute de sus tot mai scurte când se ridică spre maluri (`ridicaPodul`), și câte un bec pe fiecare mal.
const aripa = (s) => `<g class="aripa" data-mal="${64 * s}"><path stroke="#6d7a80" stroke-width="102" d="M${68 * s} 0H0"/><path class="asfalt-margine" d="M${70 * s} 0H0"/><path class="asfalt" d="M${70 * s} 0H0"/><path class="asfalt-linie" d="M${62 * s} 0H${8 * s}"/><path stroke="#e2402f" stroke-width="10" d="M${66 * s} -48H0M${66 * s} 48H0"/><path stroke="#fff" stroke-width="10" stroke-dasharray="11 11" d="M${66 * s} -48H0M${66 * s} 48H0"/><path stroke="#23404a" stroke-width="3" d="M${s} -53V53"/></g>`;
const POD_MOBIL = `<path stroke="#23404a" stroke-width="14" stroke-linecap="round" d="M-64 -58V58M64 -58V58"/>${aripa(-1)}${aripa(1)}<circle class="lumina-rosie" cx="-64" cy="-58" r="9"/><circle class="lumina-rosie" cx="64" cy="58" r="9"/>`;
// Șoseaua peste canalul vaporului: același pod, dar aici așteaptă mașinile.
export const SOSEA = '<path class="asfalt-margine" d="M0 -1500V3800"/><path class="asfalt" d="M0 -1500V3800"/><path class="asfalt-linie" d="M0 -1500V3800"/>';
export const ridicaPodul = (el, cat) => el.setAttribute('transform', `translate(${el.dataset.mal} 0) scale(${1 - 0.76 * cat} 1) translate(${-el.dataset.mal} 0)`);
// Vaporul, văzut de sus, cu botul spre dreapta.
export const VAPOR = '<path fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round" d="M-78 -22Q-100 -30 -122 -28M-78 22Q-100 30 -122 28"/><path fill="#fff" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M-74 -26H28Q62 -20 82 0Q62 20 28 26H-74Q-80 0 -74 -26Z"/><path fill="#c98f4e" d="M-66 -18H26Q50 -14 66 0Q50 14 26 18H-66Z"/><rect x="-50" y="-14" width="58" height="28" rx="5" fill="#2f7fc1"/><circle cx="-32" r="10" fill="#e2402f" stroke="#23404a" stroke-width="3"/><circle cx="-32" r="4" fill="#2f3437"/><rect x="-10" y="-10" width="13" height="20" rx="3" fill="#a9dcf3"/>';
// Un munte din lanț; stă drept, oricum merge drumul. Tunelul are câte o gură de piatră la fiecare capăt.
export const MUNTE = '<path fill="#000" fill-opacity=".12" d="M-60 60Q0 78 70 60L52 20H-50Z"/><path fill="#8b938f" stroke="#59645f" stroke-width="4" stroke-linejoin="round" d="M-68 58Q-64 14 -40 -12L-16 -56Q-4 -72 12 -58L42 -10Q66 18 68 58Q0 70 -68 58Z"/><path fill="#a7afaa" d="M-60 54Q-56 16 -34 -8L-12 -52L-4 -10L-22 20L-12 56Q-38 58 -60 54Z"/><path fill="#fff" stroke="#dfe7ea" stroke-width="2" stroke-linejoin="round" d="M-28 -34L-16 -56Q-4 -72 12 -58L26 -35L14 -26L4 -36L-8 -24L-16 -34Z"/>';
const GURI = [-1, 1].map((s) => `<path stroke="#6f6a60" stroke-width="24" stroke-linecap="round" d="M${48 * s} -44V44"/><path stroke="#d8cfbd" stroke-width="13" stroke-linecap="round" d="M${53 * s} -42V42"/><path stroke="#1d2529" stroke-width="7" d="M${61 * s} -34V34"/>`).join('');
// Muntele de deasupra vehiculului: `.lumina-tunel` se aprinde la ieșire când vehiculul e înăuntru.
export const tunel = (dir) => `<path class="lumina-tunel" opacity="0" fill="#ffe98a" fill-opacity=".75" d="M62 -20L128 -44V44L62 20Z"/><g transform="rotate(${-dir * 90})">${MUNTE}</g>${GURI}`;
// Bucata dreaptă pentru ce e de trecut: 'sina', 'rau', 'vapor', 'sosea', 'munte' sau 'drum'. `dir`: încotro merge drumul.
export const peste = (tip, ce, dir = 0) => (ce === 'sina' ? TRECERE : ce === 'rau' ? pod(tip) : ce === 'vapor' ? POD_MOBIL : ce === 'sosea' ? `${bucata(tip, 'drept')}<g transform="rotate(90)">${POD_MOBIL}</g>` : ce === 'munte' ? bucata(tip, 'drept') + tunel(dir) : viaduct(tip));
export const PISICA = '<path fill="none" stroke="#e08a3c" stroke-width="9" stroke-linecap="round" d="M20 34Q44 30 36 6"/><ellipse cy="24" rx="22" ry="24" fill="#f0a04b" stroke="#23404a" stroke-width="3"/><ellipse cy="30" rx="11" ry="14" fill="#fff3e0"/><g class="cap-pisica"><path fill="#f0a04b" stroke="#23404a" stroke-width="3" stroke-linejoin="round" d="M-24 -20L-26 -48L-8 -36H8L26 -48L24 -20Q22 2 0 2Q-22 2 -24 -20Z"/><circle cx="-9" cy="-19" r="4" fill="#23404a"/><circle cx="9" cy="-19" r="4" fill="#23404a"/><path fill="#e2402f" d="M-4 -11H4L0 -6Z"/><path fill="none" stroke="#23404a" stroke-width="2.5" stroke-linecap="round" d="M-12 -8H-26M12 -8H26"/></g>';

const mic = (masina, scara) => `<g transform="scale(${scara})">${masina.osii.flatMap((o) => [-92, 92].map((y) => `<g transform="translate(${o.x} ${y})"><g${o.vireaza ? ' class="vireaza"' : ''}>${roataSus()}</g></g>`)).join('')}${desenVehicul(masina, [])}</g>`;
const MASINUTA = mic(VEHICULE[0], 0.23);
// Mașinile din traseul liber, în ordinea din `MASINI` (js/liber.js): destul de înguste cât să încapă două alături. `osii`: jumătate din distanța dintre osii.
const vehiculul = (id) => VEHICULE.find((v) => v.id === id), vopsita = (culoare) => mic(VEHICULE[0], 0.15).replaceAll(VOPSEA, culoare);
export const MASINUTE = [
  { desen: mic(VEHICULE[0], 0.15), osii: 22.5 },
  { desen: vopsita('#f7c325'), osii: 22.5 },
  { desen: mic(vehiculul('camion-1-1'), 0.14), osii: 27.6 },
  { desen: vopsita('#3fa564'), osii: 22.5 },
  { desen: mic(vehiculul('autobuz'), 0.14), osii: 31.5 },
];
const LOCOMOTIVA = `<rect style="fill:var(--tren, #e2402f)" x="-40" y="-25" width="80" height="50" rx="12"/><rect fill="#2f3437" x="-34" y="-19" width="30" height="38" rx="6"/><rect class="parbriz" x="-29" y="-14" width="20" height="28" rx="4"/>
  <circle fill="#ffc52e" cx="20" r="13"/><circle fill="#2f3437" cx="20" r="7"/><rect class="far-sus" x="36" y="-16" width="6" height="10" rx="3"/><rect class="far-sus" x="36" y="6" width="6" height="10" rx="3"/>`;
const vagon = (culoare, marfa) => `<path class="cupla" d="M34 0H48"/><rect fill="${culoare}" x="-36" y="-24" width="72" height="48" rx="8"/>${marfa}`;
const VAGOANE = [
  vagon('#2f7fc1', '<rect x="-28" y="-16" width="26" height="32" rx="4" fill="#ffc52e"/><rect x="4" y="-16" width="24" height="32" rx="4" fill="#ef7d22"/>'),
  vagon('#2f9e58', '<rect x="-29" y="-17" width="58" height="10" rx="5" fill="#a06a3c"/><rect x="-29" y="-5" width="58" height="10" rx="5" fill="#8a5630"/><rect x="-29" y="7" width="58" height="10" rx="5" fill="#a06a3c"/>'),
];
export const TREN = [LOCOMOTIVA, ...VAGOANE];
// Vagoanele din „Traseul meu”, pline sau goale, văzute de sus.
const cap = (x, y, par) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${par}" stroke="#23404a" stroke-width="1.5"/><circle cx="${x + 3}" cy="${y}" r="3" fill="#f1c7a0"/>`;
const vacuta = (x) => `<ellipse cx="${x}" rx="13" ry="10" fill="#fff" stroke="#23404a" stroke-width="1.5"/><path fill="#2f3437" d="M${x - 9} -5q6 -5 8 1q-2 6 -8 4z"/><circle cx="${x + 12}" r="6" fill="#fff" stroke="#23404a" stroke-width="1.5"/><circle cx="${x + 15}" r="3" fill="#f3a6a6"/>`;
const buturuga = (y, c) => `<rect x="-30" y="${y}" width="60" height="11" rx="5.5" fill="${c}"/><circle cx="26" cy="${y + 5.5}" r="4" fill="#e6bd86"/>`;
const FELURI = {
  calatori: ['#2f7fc1', (p) => `<rect x="-31" y="-18" width="62" height="36" rx="5" fill="${p ? '#ffe9a8' : '#dbe7ec'}"/><path stroke="#2f7fc1" stroke-width="3" d="M-10 -18V18M11 -18V18"/>${p ? cap(-22, -8, '#6b4a33') + cap(-22, 9, '#e0a93a') + cap(-1, -8, '#23404a') + cap(-1, 9, '#d9dde0') + cap(20, 0, '#a8452e') : ''}`],
  lemne: ['#2f9e58', (p) => (p ? buturuga(-18, '#a06a3c') + buturuga(-5.5, '#8a5630') + buturuga(7, '#a06a3c') : '<rect x="-30" y="-18" width="60" height="36" rx="3" fill="#22753f"/><path stroke="#2f9e58" stroke-width="3" d="M-15 -18V18M0 -18V18M15 -18V18"/>')],
  animale: ['#a8642f', (p) => `<rect x="-31" y="-19" width="62" height="38" rx="3" fill="#f0d27c"/>${p ? vacuta(-17) + vacuta(13) : '<path stroke="#d3ab4a" stroke-width="2.5" d="M-24 -8l9 5M-6 6l10 -4M12 -9l8 6M-20 11l8 -4M14 10l9 2"/>'}`],
  cisterna: ['#4b5a62', (p) => `<rect x="-34" y="-19" width="68" height="38" rx="19" fill="#dfe6e9" stroke="#8d9ca2" stroke-width="2.5"/><path stroke="#fff" stroke-width="5" stroke-linecap="round" d="M-20 -10H18"/><path fill="${p ? '#2f8fd8' : '#b4c0c5'}" d="M0 -11Q13 5 0 13Q-13 5 0 -11Z"/>`],
  containere: ['#39464d', (p) => (p ? '<rect x="-32" y="-19" width="31" height="38" rx="2" fill="#ef7d22"/><rect x="2" y="-19" width="31" height="38" rx="2" fill="#7b4fa3"/><path stroke="#23404a" stroke-opacity=".35" stroke-width="2.5" d="M-26 -19V19M-19 -19V19M-12 -19V19M8 -19V19M15 -19V19M22 -19V19"/>' : '<path stroke="#6d7c84" stroke-width="4" d="M-30 -13H30M-30 13H30M-30 -13L30 13M30 -13L-30 13"/>')],
};
export const LOCOMOTIVA_SUS = LOCOMOTIVA;
export const vagonul = ({ fel, plin }) => vagon(FELURI[fel][0], FELURI[fel][1](plin));
// Gara și depozitul stau de o parte a șinei, pe marginea căsuței. `are`: oamenii coborâți sau marfa descărcată.
const PERON = '<rect x="-62" y="-60" width="124" height="22" rx="4" fill="#d8dcd6" stroke="#9aa5a0" stroke-width="2"/><path stroke="#ffc52e" stroke-width="3" d="M-58 -41H58"/>';
const CLADIRI = {
  gara: (are) => `<rect x="-44" y="-96" width="88" height="44" rx="5" fill="#7b4fa3"/><path stroke="#5f3a82" stroke-width="3" d="M-44 -74H44"/><circle cy="-74" r="14" fill="#fff" stroke="#23404a" stroke-width="3"/><path d="M0 -83V-74H7" fill="none" stroke="#23404a" stroke-width="3" stroke-linecap="round"/>${PERON}${are ? [[-50, '#6b4a33'], [-33, '#e0a93a'], [-16, '#23404a'], [18, '#d9dde0'], [36, '#a8452e']].map(([x, c]) => `<g transform="translate(${x} -49) rotate(90)">${cap(0, 0, c)}</g>`).join('') : ''}`,
  depozit: (are) => `<rect x="-52" y="-96" width="104" height="44" rx="3" fill="#8d9ca2"/><path stroke="#74848b" stroke-width="3" d="M-34 -96V-52M-17 -96V-52M0 -96V-52M17 -96V-52M34 -96V-52"/><path stroke="#ffc52e" stroke-width="7" d="M-52 -74H52"/><path stroke="#ffc52e" stroke-width="6" stroke-linecap="round" d="M52 -74V-44"/>${PERON}${are ? `<g transform="translate(-34 -49) scale(.6)">${buturuga(-5, '#a06a3c')}</g><rect x="-8" y="-59" width="20" height="19" rx="2" fill="#ef7d22"/><rect x="16" y="-59" width="20" height="19" rx="2" fill="#7b4fa3"/>` : ''}`,
};
export const cladirea = (fel, are) => CLADIRI[fel](are);
export const vehicul = (tip) => (tip === 'sina' ? TREN : tip === 'apa' ? [`<g transform="scale(.62)">${VAPOR}</g>`] : [MASINUTA]);

const casa = (perete, acoperis, usa) => `<path fill="${perete}" d="M-44 -8H44V48H-44Z"/><path fill="${acoperis}" d="M-58 -4L0 -54L58 -4Z"/>${usa}`;
export const GARAJ = casa('#fff', '#2f7fc1', '<path fill="#8d9ca2" d="M-28 8H28V48H-28Z"/><path class="coaste" d="M-28 22H28M-28 35H28"/>');
export const CASA = casa('#ffe7a8', '#e2402f', '<rect x="-34" y="8" width="24" height="20" rx="3" fill="#a9dcf3"/><rect x="6" y="6" width="24" height="42" rx="3" fill="#a06a3c"/>');
// La vapor: hangarul de la chei și farul.
export const PORT = casa('#fff', '#2f7fc1', '<path fill="#6cc3ea" d="M-28 8H28V48H-28Z"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M-20 26q7 -7 14 0t14 0t12 0"/>') + '<circle cy="-22" r="10" fill="none" stroke="#fff" stroke-width="5"/>';
export const FAR = '<path fill="#8b938f" stroke="#59645f" stroke-width="3" stroke-linejoin="round" d="M-52 50L-40 26L-14 18L18 20L42 28L54 50Z"/><path fill="#fff" stroke="#23404a" stroke-width="3" stroke-linejoin="round" d="M-22 30L-14 -34H14L22 30Z"/><path fill="#e2402f" d="M-17 -8L-15 -26H15L17 -8ZM-20 24L-18 8H18L20 24Z"/><path fill="#ffe98a" stroke="#23404a" stroke-width="3" d="M-11 -54H11V-34H-11Z"/><path fill="#e2402f" stroke="#23404a" stroke-width="3" stroke-linejoin="round" d="M-16 -54L0 -70L16 -54Z"/><path fill="#ffe98a" fill-opacity=".7" d="M12 -48L62 -62V-28L12 -40Z"/>';
// Căsuța care așteaptă un lucru: îl arată într-un balon, stins după ce l-a primit.
export const casuta = (fel) => `<g transform="translate(-14 12) scale(.92)">${casa('#fff', '#2f9e58', '<rect x="-34" y="8" width="24" height="20" rx="3" fill="#a9dcf3"/><rect x="6" y="6" width="24" height="42" rx="3" fill="#a06a3c"/>')}</g><g class="vrea"><path fill="#fff" stroke="#23404a" stroke-width="3" d="M4 -8L10 -22A29 29 0 1 1 24 -9Z"/><g transform="translate(36 -36) scale(.56)">${LUCRURI[fel]}</g></g>`;
export const GARA = `<path fill="#ffe7a8" d="M-52 -8H52V48H-52Z"/><path fill="#7b4fa3" d="M-64 -20H64L54 0H-54Z"/><path fill="#ffe7a8" d="M-22 -22V-56H22V-22Z"/><circle cy="-38" r="13" fill="#fff" stroke="#23404a" stroke-width="4"/><path d="M0 -46V-38H6" fill="none" stroke="#23404a" stroke-width="3"/><path fill="#a06a3c" d="M-14 10H14V48H-14Z"/><path fill="#a9dcf3" d="M-42 10H-24V28H-42ZM24 10H42V28H24Z"/>`;
export const BALTA = '<path class="balta" d="M-58 6Q-60 -44 -14 -46Q14 -62 42 -38Q66 -18 56 18Q48 54 6 50Q-48 58 -58 6Z"/><path class="unda" d="M-34 -8Q-24 -18 -14 -8T6 -8M0 22Q10 12 20 22T40 22"/><g transform="translate(16 -14)"><path fill="#ffc52e" d="M-20 4Q-6 -2 2 2Q0 -18 14 -16Q26 -14 22 2Q18 18 -2 18Q-18 18 -20 4Z"/><circle cx="16" cy="-6" r="3" fill="#2a1b12"/><path fill="#ef7d22" d="M24 -6L36 -2L24 3Z"/></g>';
const copac = (x, y, r) => `<circle cx="${x + 5}" cy="${y + 7}" r="${r}" fill="#000" fill-opacity=".12"/><circle class="copac" cx="${x}" cy="${y}" r="${r}"/><circle class="copac-lumina" cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.55}"/>`;
export const COPACI = `${copac(-24, -18, 32)}${copac(26, -4, 28)}${copac(-6, 30, 30)}`;
export const VACA = `<ellipse cx="0" cy="44" rx="46" ry="8" fill="#000" fill-opacity=".14"/><path stroke="#8a6a55" stroke-width="9" stroke-linecap="round" d="M-32 18V42M-16 18V42M14 18V42M28 18V42"/><path fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" d="M-46 -12Q-60 0 -54 20"/>
  <rect x="-48" y="-22" width="86" height="46" rx="20" fill="#fff" stroke="#23404a" stroke-width="3"/><path fill="#2f3437" d="M-34 -21Q-14 -26 -12 -8Q-20 8 -36 0ZM8 6Q24 0 26 16Q18 26 6 22Z"/><ellipse cx="-6" cy="25" rx="11" ry="7" fill="#f3a6a6"/>
  <g class="cap-vaca"><path fill="#e3c79a" d="M34 -46Q30 -58 38 -60L43 -45ZM62 -46Q68 -58 60 -60L54 -45Z"/><rect x="30" y="-48" width="38" height="40" rx="15" fill="#fff" stroke="#23404a" stroke-width="3"/><path fill="#2f3437" d="M31 -34Q32 -48 46 -47L42 -26Q32 -24 31 -34Z"/><rect x="33" y="-24" width="36" height="20" rx="10" fill="#f3a6a6"/><circle cx="44" cy="-14" r="2.6" fill="#7a2318"/><circle cx="58" cy="-14" r="2.6" fill="#7a2318"/><circle cx="42" cy="-34" r="4" fill="#fff"/><circle cx="43" cy="-34" r="2.6" fill="#2a1b12"/><circle cx="58" cy="-34" r="2.6" fill="#2a1b12"/></g>`;

// Ce se culege pe drum.
export const LUCRURI = {
  capsuna: '<path fill="#e2402f" stroke="#8f2318" stroke-width="3" d="M0 36Q-32 14 -28 -10Q-24 -24 0 -18Q24 -24 28 -10Q32 14 0 36Z"/><path stroke="#ffe7a8" stroke-width="4" stroke-linecap="round" d="M-13 -4V0M0 2V6M13 -4V0M-7 14V18M8 14V18"/><path fill="#2f9e58" stroke="#1f6d3c" stroke-width="3" stroke-linejoin="round" d="M0 -34L6 -22L24 -24L10 -10L0 -14L-10 -10L-24 -24L-6 -22Z"/>',
  mar: '<path fill="#7cc142" stroke="#3f7a1d" stroke-width="3" d="M0 -14Q18 -26 30 -8Q36 14 14 33Q6 37 0 32Q-6 37 -14 33Q-36 14 -30 -8Q-18 -26 0 -14Z"/><path fill="none" stroke="#5c3d1e" stroke-width="5" stroke-linecap="round" d="M0 -13Q0 -26 6 -34"/><path fill="#2f9e58" d="M6 -25Q18 -40 30 -30Q22 -18 6 -25Z"/><ellipse cx="-15" cy="-1" rx="5" ry="9" fill="#fff" opacity=".5"/>',
  cadou: '<rect x="-30" y="-12" width="60" height="46" rx="5" fill="#7b4fa3" stroke="#4a2a68" stroke-width="3"/><rect x="-34" y="-20" width="68" height="17" rx="5" fill="#9a6cc4" stroke="#4a2a68" stroke-width="3"/><path stroke="#ffd84d" stroke-width="10" d="M0 -19V33"/><path fill="none" stroke="#ffd84d" stroke-width="7" stroke-linejoin="round" d="M0 -20Q-26 -22 -20 -36Q-8 -42 0 -20Q8 -42 20 -36Q26 -22 0 -20"/>',
  floare: `<path fill="none" stroke="#2f7a3f" stroke-width="7" stroke-linecap="round" d="M0 0V38M0 30Q14 28 18 18"/><g transform="translate(0 -10)">${[0, 72, 144, 216, 288].map((a) => `<circle transform="rotate(${a}) translate(0 -16)" r="12" fill="#f08cc0" stroke="#a8437a" stroke-width="3"/>`).join('')}<circle r="11" fill="#ffd84d" stroke="#c98a10" stroke-width="3"/></g>`,
  minge: '<circle r="32" fill="#fff" stroke="#23404a" stroke-width="3"/><path fill="#e2402f" d="M0 -31A31 31 0 0 1 29 -10Q14 -4 0 0Q-4 -16 0 -31Z"/><path fill="#2f7fc1" d="M23 21A31 31 0 0 1 -11 29Q-8 14 0 0Q12 10 23 21Z"/><path fill="#ffc52e" d="M-30 7A31 31 0 0 1 -21 -23Q-10 -12 0 0Q-14 6 -30 7Z"/>',
  ursulet: '<circle cx="-20" cy="-24" r="11" fill="#96603a"/><circle cx="20" cy="-24" r="11" fill="#96603a"/><ellipse cy="24" rx="22" ry="17" fill="#96603a"/><circle cy="-6" r="26" fill="#b0764a"/><ellipse cy="4" rx="13" ry="10" fill="#f0d2ae"/><path fill="#2a1b12" d="M-6 -2H6L0 5Z"/><circle cx="-10" cy="-12" r="3.5" fill="#2a1b12"/><circle cx="10" cy="-12" r="3.5" fill="#2a1b12"/><path fill="#e2402f" d="M0 24L-14 17V31ZM0 24L14 17V31Z"/>',
};

// Ce apare pe drum și trebuie dat la o parte. `.misca` tremură la atingere.
const rata = (x, y, s, culoare) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${culoare}" stroke="#23404a" stroke-width="3" d="M-30 0Q-34 -12 -20 -8Q0 -12 8 -8Q4 -34 22 -32Q38 -28 32 -10Q30 20 2 20Q-22 20 -30 0Z"/><path fill="#ef7d22" d="M35 -22L50 -17L34 -11Z"/><circle cx="25" cy="-21" r="3.5" fill="#2a1b12"/><path fill="none" stroke="#23404a" stroke-width="3" stroke-linecap="round" d="M-14 2Q-2 10 8 2"/></g>`;
export const OBSTACOLE = {
  vaca: VACA,
  rate: `<g class="misca">${rata(22, -6, 0.95, '#fff')}${rata(-30, 12, 0.5, '#ffd84d')}${rata(-62, 16, 0.5, '#ffd84d')}</g>`,
  broasca: '<g class="misca"><ellipse cy="36" rx="46" ry="8" fill="#000" fill-opacity=".14"/><path fill="#4f9e3a" stroke="#23404a" stroke-width="3" d="M-46 34Q-60 6 -34 6Q-30 -20 0 -20Q30 -20 34 6Q60 6 46 34Q24 26 0 34Q-24 26 -46 34Z"/><circle cx="-18" cy="-24" r="13" fill="#6cc04f" stroke="#23404a" stroke-width="3"/><circle cx="18" cy="-24" r="13" fill="#6cc04f" stroke="#23404a" stroke-width="3"/><circle cx="-17" cy="-25" r="5" fill="#2a1b12"/><circle cx="19" cy="-25" r="5" fill="#2a1b12"/><path fill="none" stroke="#23404a" stroke-width="4" stroke-linecap="round" d="M-20 2Q0 16 20 2"/></g>',
  bustean: '<g class="misca"><ellipse cx="4" cy="10" rx="24" ry="60" fill="#000" fill-opacity=".14"/><rect x="-19" y="-58" width="38" height="112" rx="17" fill="#8a5630" stroke="#4f2f16" stroke-width="3"/><path fill="none" stroke="#6b4022" stroke-width="4" stroke-linecap="round" d="M-8 -30V-4M6 -20V22M-9 14V38"/><ellipse cy="-47" rx="19" ry="12" fill="#e3b98d" stroke="#4f2f16" stroke-width="3"/><ellipse cy="-47" rx="9" ry="5" fill="none" stroke="#a06a3c" stroke-width="3"/><path fill="#2f9e58" d="M18 4Q38 -12 42 6Q32 18 18 10Z"/></g>',
  bolovan: '<g class="misca"><ellipse cx="4" cy="34" rx="46" ry="12" fill="#000" fill-opacity=".14"/><path fill="#9aa8ae" stroke="#4b585e" stroke-width="3" stroke-linejoin="round" d="M-44 26L-40 -10L-14 -38L22 -34L44 -4L40 28L8 38Z"/><path fill="#c3cdd0" d="M-32 -8L-12 -30L16 -27L4 -8Z"/><path fill="none" stroke="#6d7a80" stroke-width="4" stroke-linecap="round" d="M14 4L24 14L18 26M-22 10L-12 18"/></g>',
  cutii: '<g class="misca"><rect x="-44" y="0" width="44" height="40" rx="4" fill="#d9a15c" stroke="#7a4f1e" stroke-width="3"/><rect x="4" y="2" width="40" height="38" rx="4" fill="#c98f4e" stroke="#7a4f1e" stroke-width="3"/><rect x="-24" y="-40" width="46" height="40" rx="4" fill="#e6b877" stroke="#7a4f1e" stroke-width="3"/><path stroke="#fff3e0" stroke-width="8" d="M-22 0V40M24 2V40M-1 -40V0"/></g>',
};
