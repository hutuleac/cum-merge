// Ecranul de acasă: câte un desen pentru fiecare joc. Sus, cum merg lucrurile; jos, numerele.
import { vehicul as masinaSemafor } from './desen-semafor.js';
import { VEHICULE, REMORCI, DUBLE } from './vehicule.js';
import { desenVehicul, roataSus, roataMoaleSus } from './desen-sus.js';
import { bucata, nod, vehicul, CASA, COPACI, PISICA } from './desen-drum.js';
import { ROBOT, cartonas } from './desen-robot.js';
import { GRAJD_MIC, VACUTA, TRACTOR } from './cerinte-ferma.js';
import { MASINA_MICA, desenRoata } from './scene/roti.js';
import { autobuzMic, om } from './desen-statie.js';
import { convoiul } from './desen-convoi.js';
import { MASINUTA, MANETA_MICA } from './desen-masina.js';
import { SEMNE_BLOC } from './desen-blocul.js';
import { INTERSECTIE, cladire, vehicul as dinOras } from './desen-oras.js';
import { blocMic, sageataEtaj } from './desen-lift.js';
import * as sunet from './sunet.js';

export const REPLICI = ['acasa-cere'];
const LAT = 176, INALT = 188, PE_RAND = 6, SUS = 240, RAND = 163, PAS = 178, MARIME = 0.8; // cardul e desenat la 176 × 188 și micșorat
// Jocurile libere stau toate sus, într-un rând al lor: carduri late, galbene, pe un fond comun. Dedesubt, cele cu runde.
const LIBERE = ['liber', 'harta', 'masina', 'oras'], LARG = { l: 230, h: 134, y: 78, pas: 268 };
// Jocurile de același fel stau în dosare: două carduri late, jos, care se deschid. Lățimea vine din câte jocuri are fiecare.
export const DOSARE = {
  construim: { nume: 'Construim', fond: '#ffd2c4', jocuri: ['casa', 'bloc', 'ferma', 'construiesc', 'blocul'] },
  numere: { nume: 'Numere', fond: '#cfe6f7', jocuri: ['lift', 'statia', 'cate', 'scade', 'remorca', 'perechi', 'ridica'] },
};
export const dosarulLui = (id) => Object.keys(DOSARE).find((d) => DOSARE[d].jocuri.includes(id));
const JOS = { l: 1074, h: 150, y: 570, gol: 16, margine: 42 }, IN_DOSAR = { pas: 244, sus: 210, rand: 252, marime: 1.22 };
// Ultimul rând stă pe mijloc, oricâte carduri are.
const loc = (i, n) => ({ x: 566 + ((i % PE_RAND) - (Math.min(PE_RAND, n - Math.floor(i / PE_RAND) * PE_RAND) - 1) / 2) * PAS, y: SUS + Math.floor(i / PE_RAND) * RAND });

const deSus = (v, scara) => `<g transform="scale(${scara})">${v.osii.flatMap((o) => (o.dubla ? [-130, -100, 100, 130] : [-100, 100]).map((y) => `<g transform="translate(${o.x} ${y})">${roataSus()}</g>`)).join('')}${desenVehicul(v, [])}</g>`;
const cifra = (n, x, y) => `<g transform="translate(${x} ${y})"><circle class="disc" r="27"/><text class="cifra mica" dy=".35em">${n}</text></g>`;

const CARDURI = [
  { id: 'lift', nume: 'Liftul', fond: '#cfe6f7', desen: `<g transform="translate(-22 -8) scale(.96)">${blocMic()}</g><g transform="translate(72 -44) scale(1.7)">${sageataEtaj(true)}</g><g transform="translate(72 28) scale(1.7)">${sageataEtaj(false)}</g>` },
  { id: 'roti', nume: 'Ce roți punem?', fond: '#ffe2b8', desen: `<g transform="translate(-58 12) scale(.72)">${desenRoata('rotunda')}</g><g transform="translate(52 -34) scale(.62)">${desenRoata('patrata')}</g><g transform="translate(46 60) scale(.62)">${desenRoata('triunghi')}</g>` },
  { id: 'rampa', nume: 'Proba pe rampă', fond: '#ffe2b8', desen: `<path class="rampa-lemn" d="M-100 78V-22H-46L88 78Z"/><g transform="translate(-14 -26) rotate(36.7) scale(.24)">${MASINA_MICA}</g>` },
  { id: 'defect', nume: 'Ce s-a stricat?', fond: '#ffe2b8', desen: `<g transform="translate(0 40) scale(.4)">${MASINA_MICA}</g><circle class="abur" cx="-72" cy="-14" r="13"/><circle class="abur" cx="-86" cy="-44" r="18"/><circle class="abur" cx="-70" cy="-78" r="23"/><path class="cheie" d="M88 -40L44 -84"/><circle class="cheie-cap" cx="38" cy="-90" r="17"/>` },
  { id: 'masina', nume: 'Mașina mea', fond: '#ffe2b8', desen: `<g transform="translate(-30 22) scale(1.05)">${MASINUTA}</g><path fill="#ffe07a" fill-opacity=".85" d="M46 18L108 -4V52Z"/><g transform="translate(66 -56) scale(.95)">${MANETA_MICA}</g>` },
  { id: 'motor', nume: 'Cum merge motorul?', fond: '#ffe2b8', desen: `<path class="cilindru" d="M-46 -98H46V30H-46Z"/><path class="tija" d="M0 -30L30 52"/><rect class="piston" x="-38" y="-58" width="76" height="46" rx="6"/><circle class="volant" cy="62" r="40"/><circle class="maneta-bila" cx="28" cy="50" r="13"/><path class="scanteie" d="M4 -92L-14 -70H0L-8 -52L16 -78H2Z"/>` },
  { id: 'desfa', nume: 'Desfă motorul', fond: '#ffe2b8', desen: `<path fill="none" stroke="#2f8f5b" stroke-width="11" stroke-linecap="round" d="M-92 6A96 60 0 0 0 78 44"/><path fill="#2f8f5b" d="M66 18L104 26L78 60Z"/>${[-1, 1].map((k) => `<g transform="scale(${k} 1)"><rect x="30" y="-46" width="46" height="62" rx="6" fill="#aab4b8" stroke="#23404a" stroke-width="5"/><path d="M42 -46V16M53 -46V16M64 -46V16" stroke="#23404a" stroke-width="4"/><rect x="76" y="-38" width="16" height="46" rx="5" fill="#23404a"/></g>`).join('')}<rect x="-36" y="-60" width="72" height="92" rx="12" fill="#6d787d" stroke="#23404a" stroke-width="5"/><circle cy="-14" r="28" fill="#23404a"/><circle cy="-14" r="28" fill="none" stroke="#ffd23c" stroke-width="7"/>` },
  { id: 'drum', nume: 'Construiește drumul', fond: '#cfe9b9', desen: `<g transform="translate(-52 50) scale(.72)">${bucata('strada', 'stanga')}</g><g transform="translate(-52 -50) rotate(-90) scale(.72)">${bucata('sina', 'dreapta')}</g><g transform="translate(56 -50) scale(.72)">${bucata('sina', 'drept')}</g><g transform="translate(-60 -18) rotate(-90) scale(.8)">${vehicul('strada')[0]}</g><g transform="translate(60 -50) scale(.8)">${vehicul('sina')[0]}</g><g transform="translate(58 56) scale(.72)">${CASA}</g>` },
  { id: 'robot', nume: 'Robotul șofer', fond: '#cfe9b9', desen: `<g transform="translate(0 44) scale(1.05)">${ROBOT}</g>${['inainte', 'dreapta', 'inainte'].map((c, i) => `<g transform="translate(${(i - 1) * 68} -60) scale(.6)">${cartonas(c)}</g>`).join('')}` },
  { id: 'liber', nume: 'Traseul meu', fond: '#cfe9b9', desen: `<g transform="translate(-50 -50) scale(.72)">${nod('strada', [0, 1])}</g><g transform="translate(50 -50) scale(.72)">${nod('strada', [1, 2])}</g><g transform="translate(-50 50) scale(.72)">${nod('strada', [0, 3])}</g><g transform="translate(50 50) scale(.72)">${nod('strada', [2, 3])}</g><g transform="translate(0 -50) scale(.8)">${vehicul('strada')[0]}</g><path fill="#f7c948" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M20 98L30 64L82 12L106 36L54 88Z"/><path fill="#23404a" d="M20 98L25 81L37 93Z"/>` },
  { id: 'harta', nume: 'Runda pentru tata', fond: '#cfe9b9', desen: `<rect x="-104" y="-96" width="208" height="192" rx="22" fill="#a9d58b" stroke="#23404a" stroke-width="6"/><path stroke="#6cc3ea" stroke-width="40" d="M4 -93V93"/><g transform="translate(-54 -46) scale(.72)">${COPACI}</g><g transform="translate(62 -44) scale(.72)">${CASA}</g><g transform="translate(-54 46) scale(.8)">${PISICA}</g><path fill="none" stroke="#23404a" stroke-width="8" stroke-dasharray="16 12" stroke-linecap="round" d="M36 26H88V74H36Z"/>` },
  { id: 'semafor', nume: 'Semafor', fond: '#cfe9b9', desen: `<g transform="translate(34 -8) scale(.72)"><rect fill="#23404a" x="-42" y="-108" width="84" height="164" rx="30"/>${['#e2402f', '#ffc42e', '#34c759'].map((c, i) => `<circle cy="${-76 + i * 50}" r="21" fill="${c}"/>`).join('')}</g><g transform="translate(-30 52) scale(.62)">${masinaSemafor('pompieri', 0)}</g>` },
  { id: 'cate', nume: 'Câte roți?', fond: '#cfe6f5', desen: `<g transform="translate(0 24)">${deSus(VEHICULE[0], 0.4)}</g>${cifra(4, 0, -66)}` },
  { id: 'scade', nume: 'Câte rămân?', fond: '#cfe6f5', desen: `<g transform="translate(0 -26) scale(.4)">${[[-150, -100], [150, -100], [-150, 100]].map(([x, y]) => `<g transform="translate(${x} ${y})">${roataSus()}</g>`).join('')}${desenVehicul(VEHICULE[0], [{ x: 150, y: 105 }])}</g><g transform="translate(62 72) rotate(-12) scale(.8)">${roataMoaleSus()}</g>` },
  { id: 'remorca', nume: 'Remorca', fond: '#cfe6f5', desen: `<g transform="translate(0 24)">${deSus(REMORCI[1].vehicule[0], 0.2)}</g>${cifra(4, 48, -46)}${cifra(4, -48, -46)}` },
  { id: 'perechi', nume: 'Roți duble', fond: '#cfe6f5', desen: `<g transform="translate(0 26)">${deSus(DUBLE[0].vehicule[0], 0.32)}</g>${cifra(2, -58, -62)}` },
  { id: 'ridica', nume: 'Osia care se ridică', fond: '#cfe6f5', desen: `<rect class="sasiu" x="-100" y="-30" width="200" height="16" rx="6"/><rect x="-92" y="-88" width="84" height="56" rx="8" fill="#2f7fc1"/><g transform="translate(-62 32) scale(.5)">${desenRoata('rotunda')}</g><g transform="translate(4 12) scale(.5)">${desenRoata('rotunda')}</g><g transform="translate(68 32) scale(.5)">${desenRoata('rotunda')}</g><rect class="drum" x="-104" y="64" width="208" height="14" rx="7"/>` },
  { id: 'statia', nume: 'Stația de autobuz', fond: '#cfe6f5', desen: `<g transform="translate(0 -44) scale(1.15)">${autobuzMic(3)}</g><g transform="translate(34 38) scale(.46)">${om(4)}</g><g transform="translate(-34 38) scale(.46)">${om(5)}</g>` },
  { id: 'convoi', nume: 'Continuă șirul', fond: '#cfe6f5', desen: `${['tractor:#2f9e58', 'camion:#e2402f', 'tractor:#2f9e58'].map((v, i) => `<g transform="translate(${-46 + (i % 2) * 96} ${i < 2 ? -14 : 78}) scale(.86)">${convoiul(v)}</g>`).join('')}<rect fill="none" stroke="#23404a" stroke-width="6" stroke-dasharray="13 10" stroke-linecap="round" x="8" y="8" width="84" height="74" rx="14"/>` },
  { id: 'curse', nume: 'Curse', fond: '#ffd2c4', desen: `<g transform="translate(-8 44) scale(.4)">${MASINA_MICA}</g><path d="M-96 74H100" stroke="#4d5459" stroke-width="12" stroke-linecap="round"/><path d="M58 70V-92" stroke="#23404a" stroke-width="8" stroke-linecap="round"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${-14 + (i % 4) * 18}" y="${-92 + Math.floor(i / 4) * 18}" width="18" height="18" fill="${(i + Math.floor(i / 4)) % 2 ? '#fff' : '#23404a'}"/>`).join('')}` },
  { id: 'casa', nume: 'Construim o casă', fond: '#ffd2c4', desen: `<path d="M-104 -8L0 -92L104 -8Z" fill="#b8432c" stroke="#23404a" stroke-width="6" stroke-linejoin="round"/><rect x="-84" y="-8" width="168" height="88" fill="#cfc8b8"/><g fill="#c4643c">${Array.from({ length: 4 }, (_, r) => Array.from({ length: r % 2 ? 5 : 4 }, (_, i) => { const a = Math.max(-82, -82 + i * 42 - (r % 2 ? 21 : 0)), b = Math.min(82, -82 + i * 42 - (r % 2 ? 21 : 0) + 38); return `<rect x="${a}" y="${-5 + r * 21.5}" width="${b - a}" height="18" rx="2"/>`; }).join('')).join('')}</g><rect x="-60" y="16" width="42" height="64" fill="#2f7fc1" stroke="#23404a" stroke-width="5"/><rect x="14" y="16" width="46" height="34" fill="#cfe6f5" stroke="#23404a" stroke-width="5"/><path d="M-104 82H104" stroke="#80593a" stroke-width="10" stroke-linecap="round"/>` },
  { id: 'bloc', nume: 'Construim un bloc', fond: '#ffd2c4', desen: '<path fill="#c3c8c6" stroke="#23404a" stroke-width="5" d="M-20 -52H70V92H-20Z"/><path stroke="#23404a" stroke-width="5" d="M-20 -16H70M-20 20H70M-20 56H70"/><path fill="#8ed0ef" d="M-8 -42H16V-24H-8ZM34 -42H58V-24H34ZM-8 -6H16V12H-8ZM34 -6H58V12H34ZM-8 30H16V48H-8ZM34 30H58V48H34Z"/><path fill="#24609f" d="M12 64H38V92H12Z"/><path fill="none" stroke="#e0a011" stroke-width="8" stroke-linejoin="round" d="M-60 92V-92L70 -76H-92L-60 -92"/><path stroke="#23404a" stroke-width="4" d="M44 -74V-58"/><path fill="none" stroke="#5d666a" stroke-width="6" d="M-96 92H88"/>' },
  { id: 'ferma', nume: 'Ferma noastră', fond: '#ffd2c4', desen: `<path fill="#8fbf63" d="M-108 20Q0 0 108 20V96H-108Z"/><g transform="translate(-28 -34) scale(1.35)">${GRAJD_MIC}</g><g transform="translate(56 26) scale(.85)">${TRACTOR}</g><g transform="translate(-42 56) scale(.85)">${VACUTA}</g>` },
  { id: 'forme', nume: 'Din plat în 3D', fond: '#ffd2c4', desen: '<g stroke="#23404a" stroke-width="6" stroke-linejoin="round"><path fill="#f0a02c" d="M-92 26L-34 8L4 26L-54 48Z"/><path fill="#f0a02c" d="M4 -40L52 -58L96 -40V48L48 68L4 48Z"/><path fill="#ffc35e" d="M4 -40L52 -58L96 -40L48 -20Z"/><path fill="none" d="M48 -20V68"/></g><path fill="none" stroke="#2f8f5b" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="M-66 -20Q-56 -70 -18 -62M-34 -80L-16 -62L-36 -46"/>' },
  { id: 'blocul', nume: 'Blocul meu', fond: '#ffd2c4', desen: `<g transform="scale(1.15)">${['crem', 'albastru', 'caramiziu'].map((c, i) => `<g transform="translate(-14 ${44 - i * 52})">${SEMNE_BLOC[c]}</g>`).join('')}<g transform="translate(66 24) scale(.95)">${SEMNE_BLOC.copac}</g></g>` },
  { id: 'oras', nume: 'Orașul meu', fond: '#d3e8b8', desen: `<g transform="scale(1.15)">${INTERSECTIE}<g transform="translate(-50 -48) scale(.62)">${cladire('casa')}</g><g transform="translate(52 -50) scale(.62)">${cladire('bloc')}</g><g transform="translate(-46 11) scale(.62)">${dinOras('pompieri')}</g><g transform="translate(52 50) scale(.55)">${cladire('parc')}</g><g transform="translate(11 48) rotate(-90) scale(.62)">${dinOras('auto', 1)}</g></g>` },
  { id: 'construiesc', nume: 'Atelierul meu', fond: '#ffd2c4', desen: '<g stroke="#23404a" stroke-width="6" stroke-linejoin="round"><path fill="#2f7fe0" d="M-88 10V74A24 10 0 0 0 -40 74V10ZM40 10V74A24 10 0 0 0 88 74V10Z"/><path fill="#e2572f" d="M-98 -22H98V14H-98Z"/><path fill="#c4532f" d="M-92 -22L-62 -76L-32 -22Z"/><circle cx="62" cy="-54" r="31" fill="#ffc42e"/><path fill="#f0a02c" d="M-24 -72H24V-22H-24Z"/><path fill="#f2690d" d="M-22 -72L0 -114L22 -72Z"/></g><path stroke="#5d666a" stroke-width="8" stroke-linecap="round" d="M-104 86H104"/>' },
];

export const DESENE = Object.fromEntries(CARDURI.map((c) => [c.id, c]));

// Cât s-a jucat: un inel cu câte o bucată de rundă (verde = jucată, galben = aici a rămas, gri = nejucată) și numărul celor jucate.
// Jocul terminat primește o stea.
const STEA = Array.from({ length: 10 }, (_, i) => { const u = (i * Math.PI) / 5 - Math.PI / 2, r = i % 2 ? 20 : 33; return `${(r * Math.cos(u)).toFixed(1)},${(r * Math.sin(u)).toFixed(1)}`; }).join(' ');
export function inel(total, { facute, acum, gata }) {
  if (gata) return `<polygon class="stea" points="${STEA}"/><text class="cat" dy=".35em">${total}</text>`;
  const cerc = 2 * Math.PI * 24, plin = cerc / total - (total > 14 ? 2 : 3.5);
  const bucati = Array.from({ length: total }, (_, i) => `<circle class="felie${facute.includes(i) ? ' facuta' : i === acum ? ' aici-acum' : ''}" r="24" stroke-dasharray="${plin.toFixed(2)} ${cerc.toFixed(2)}" transform="rotate(${(i * 360) / total - 90})"/>`).join('');
  return `<circle fill="#fff" r="31"/>${bucati}${facute.length ? `<text class="cat" dy=".35em">${facute.length}</text>` : ''}`;
}

const card = (c, x, y, marime, restul) => `<g transform="translate(${x} ${y}) scale(${marime})"><g class="piesa card" role="button" aria-label="${c.nume}" data-joc="${c.id}">${restul}</g></g>`;
const fondul = (lat, inalt, culoare) => `<rect class="card-umbra" x="${-lat / 2}" y="${-inalt / 2 + 7}" width="${lat}" height="${inalt}" rx="32"/><rect fill="${culoare}" x="${-lat / 2}" y="${-inalt / 2}" width="${lat}" height="${inalt}" rx="32"/>`;
const cardCuRunde = (c, { x, y }, marime, stadii) => card(c, x, y, marime, `${fondul(LAT, INALT, c.fond)}<g transform="translate(0 -13) scale(.66)">${c.desen}</g><text class="card-nume" y="${INALT / 2 - 11}">${c.nume}</text>${stadii[c.id] ? `<g transform="translate(62 -70)">${inel(stadii[c.id].total, stadii[c.id])}</g>` : ''}`);

// `stadii[id]` = { total, facute, acum, gata }; jocul fără runde nu are. `alege(<dosar>)` îl deschide.
export function arataAcasa(svg, alege, stadii) {
  const libere = LIBERE.map((id) => CARDURI.find((c) => c.id === id)), cuRunde = CARDURI.filter((c) => !LIBERE.includes(c.id) && !dosarulLui(c.id)), { l, h, y, pas } = LARG;
  svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/><rect id="libere" x="-2000" y="-1500" width="5200" height="1652"/>
    ${libere.map((c, i) => card(c, 566 + (i - (libere.length - 1) / 2) * pas, y, 1, `${fondul(l, h, '#ffd75e')}<g transform="translate(0 -13) scale(.45)">${c.desen}</g><text class="card-nume" y="${h / 2 - 10}">${c.nume}</text>`)).join('')}
    ${cuRunde.map((c, i) => cardCuRunde(c, loc(i, cuRunde.length), MARIME, stadii)).join('')}
    ${dosarele(stadii)}`;
  asculta(svg, alege);
}

function dosarele(stadii) {
  const toate = Object.entries(DOSARE), { l, h, y, gol, margine } = JOS, pas = (l - gol * (toate.length - 1) - margine * toate.length) / toate.reduce((n, [, d]) => n + d.jocuri.length, 0);
  let x = 566 - l / 2;
  return toate.map(([id, { nume, fond, jocuri }]) => {
    const lat = jocuri.length * pas + margine, mijloc = x + lat / 2, cuRunde = jocuri.filter((j) => stadii[j]);
    x += lat + gol;
    return card({ id, nume }, mijloc, y, 1, `${fondul(lat, h, fond)}${jocuri.map((j, i) => `<g transform="translate(${(i - (jocuri.length - 1) / 2) * pas} -8) scale(${pas / 232})">${DESENE[j].desen}</g>`).join('')}<text class="card-nume" y="${h / 2 - 11}">${nume}</text><g transform="translate(${lat / 2 - 30} ${-h / 2 + 24})">${inel(cuRunde.length, stadiulDosarului(cuRunde, stadii))}</g>`);
  }).join('');
}
// În dosar, un joc cu runde = o bucată de inel; e verde când toate rundele lui sunt jucate.
function stadiulDosarului(jocuri, stadii) {
  const facute = jocuri.flatMap((id, i) => (stadii[id].gata ? [i] : []));
  return { facute, acum: jocuri.findIndex((id) => !stadii[id].gata && stadii[id].facute.length), gata: facute.length === jocuri.length };
}
// Cele libere rămân galbene și în dosar.
export function arataDosar(svg, alege, stadii, dosar) {
  const { jocuri } = DOSARE[dosar], { pas, sus, rand, marime } = IN_DOSAR, n = jocuri.length, peRand = n > 6 ? 4 : 3;
  const unde = (i) => ({ x: 566 + ((i % peRand) - (Math.min(peRand, n - Math.floor(i / peRand) * peRand) - 1) / 2) * pas, y: sus + Math.floor(i / peRand) * rand });
  svg.innerHTML = `<rect class="perete" x="-2000" y="-1500" width="5200" height="4000"/>${jocuri.map((id, i) => cardCuRunde(stadii[id] ? DESENE[id] : { ...DESENE[id], fond: '#ffd75e' }, unde(i), marime, stadii)).join('')}`;
  asculta(svg, alege);
}

function asculta(svg, alege) {
  svg.onpointerdown = null;
  let ales = false;
  for (const el of svg.querySelectorAll('.card')) {
    el.addEventListener('pointerdown', () => gsap.to(el, { scale: 0.95, duration: 0.1, transformOrigin: '50% 50%' }));
    for (const tip of ['pointerleave', 'pointercancel']) el.addEventListener(tip, () => gsap.to(el, { scale: 1, duration: 0.15 }));
    el.addEventListener('pointerup', () => {
      if (ales) return;
      ales = true;
      sunet.prinde();
      alege(el.dataset.joc);
    });
  }
}
