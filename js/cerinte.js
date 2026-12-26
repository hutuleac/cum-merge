// Cerințele ca desene, pentru jocul fără voce: ce iei → unde îl pui. Aceleași id-uri ca replicile.
// Un desen spune ce e de făcut, nu care e răspunsul.
import { SEMNE_BLOC } from './desen-blocul.js';
import { INTERSECTIE, cladire as dinOras } from './desen-oras.js';
import { PIETONI, vehicul as masinaSemafor } from './desen-semafor.js';
import { desenRoata } from './scene/roti.js';
import { roataSus, roataMoaleSus, perecheSus } from './desen-sus.js';
import { bucata, nod, vehicul, peste, TRECERE, GARAJ, CASA, GARA, PORT, FAR, VACA, POD, PISICA, LUCRURI, OBSTACOLE, MUNTE, COPACI, casuta } from './desen-drum.js';
import { MAI_DEPARTE } from './desen.js';
import { ROBOT, cartonas } from './desen-robot.js';

const FLACARA = '<path d="M-18 14Q-34 -12 -8 -24Q-10 -8 2 -14Q0 -36 14 -46Q36 -20 22 14Z" fill="#ff6a13"/><path d="M-8 14Q-16 -2 0 -10Q2 0 8 -4Q18 6 10 14Z" fill="#ffc42e"/>';
import { convoiul } from './desen-convoi.js';
import { FELURI } from './alegeri.js';
import { varianta } from './desen-alegeri.js';
import { autobuzMic, om, COVRIG, GHIOZDAN, geamAburit } from './desen-statie.js';
import { BEC, BIDON, POMPA } from './reparatii.js';
import { BAGAJE, BAGAJ_X, BAGAJ_Y, trambulinaMica } from './desen-rampa.js';
import { STERGATOR, CHEIE, CUREA, TOBA, ARZATOR } from './reparatii-noi.js';
import { LUPA_MICA } from './lupa.js';
import { GREA } from './desen-ridica.js';
import * as b from './cerinte-bucati.js';
import { blocMic, sageataEtaj, placa } from './desen-lift.js';
import { MASINUTA, MANETA_MICA, SEMNE, OAIE } from './desen-masina.js';
import * as bl from './cerinte-bloc.js';
import * as ca from './cerinte-casa.js';
import { DESENE_FERMA } from './cerinte-ferma.js';
// Bidonul albastru e de apă, cel roșu de benzină.
const BENZINA = BIDON.replace('class="bidon"', 'fill="#c4261c"').replace('class="picatura"', 'fill="#ffc42e"');

const { la, sageata, deget, loc, golul, trei, LADA } = b;
const Y = 44, LAT = 480, MARIME = 0.55;

const ROTI = trei(['patrata', 'rotunda', 'triunghi'].map(desenRoata), -198, 56, 0.38);
// `sus` și `jos`: locurile de pe cele două părți ale vehiculului; true = roata e pusă.
const DA = [true, true, true], NU = [false, false, false];
const sasiu = (sus, jos) => `<rect class="balon-sasiu" x="-105" y="-26" width="210" height="52" rx="14"/>${[sus, jos].map((r, i) => r.map((pus, k) => loc((k - 1) * 66, i ? 40 : -40, pus)).join('')).join('')}`;
// Un vehicul oarecare, cu k osii și toate roțile.
const cuOsii = (k) => `<rect class="balon-sasiu" x="${-k * 32}" y="-26" width="${k * 64}" height="52" rx="14"/>${[-40, 40].map((y) => Array.from({ length: k }, (_, i) => loc((i - (k - 1) / 2) * 60, y, true)).join('')).join('')}`;
const numarate = (n) => Array.from({ length: n }, (_, i) => loc(-108 + ((i % 3) - 1) * 62, n > 3 ? (i < 3 ? -20 : 20) : 0, true)).join('');

const roti = `${ROTI}${sageata(-8)}${la(132, 20, 0.36, b.FARA_ROTI)}`;
const drum = (tip, start, final) => `${la(-168, 0, 0.8, start)}${['drept', 'drept'].map((f, i) => la(-60 + i * 92, 6, 0.6, bucata(tip, f), 'balon-pleaca')).join('')}${la(166, 0, 0.8, final)}`;
// Cartonașe la rând → robotul → acasă; ordinea de aici nu e un răspuns.
const robotel = (comenzi, final) => `${comenzi.map((c, i) => la(-184 + i * 62, 0, 0.54, cartonas(c))).join('')}${sageata(-6)}${la(76, 0, 0.62, ROBOT, 'balon-pleaca')}${la(176, 0, 0.66, final)}`;
const unde = (n) => `${numarate(n)}${sageata(28)}${la(142, 0, 1.1, LADA)}`;
const numara = `${la(0, -16, 0.8, sasiu(NU, [true, true, false]))}${deget(53, 20)}`;
const laRemorca = `${la(-150, 0, 0.9, roataSus(), 'balon-pleaca')}${sageata(-62)}${la(100, 0, 1, b.TIR)}`;
const vrem = (n) => `${la(-142, 0, 0.8, b.TIR)}${la(-4, 0, 0.78, LADA, 'balon-pleaca')}${sageata(76)}${la(158, 0, 1, b.bulina(n))}`;
const tinta = (n) => `${la(-172, 0, 0.8, b.vagon(0, 1), 'balon-pleaca')}${sageata(-112)}${la(2, 0, 0.8, b.trenul(null, 1))}${sageata(112)}${la(182, 0, 0.85, b.bulina(n))}`;
const osiiDuble = (n) => `${la(-140, 0, 0.5, `<rect class="osie" x="-8" y="-90" width="16" height="180"/>${la(0, -62, 1, perecheSus())}${la(0, 62, 1, perecheSus())}`)}${la(-18, 0, 0.78, LADA, 'balon-pleaca')}${sageata(76)}${la(162, 0, 1, b.bulina(n))}`;
// Două rânduri de roți, față în față; cea fără pereche e încercuită.
const inPlus = `${[[-24, 4], [24, 3]].map(([y, n]) => Array.from({ length: n }, (_, i) => `<rect class="balon-plin" x="${-56 + i * 38}" y="${y - 11}" width="32" height="22" rx="7"/>`).join('')).join('')}<circle cx="74" cy="-24" r="27" fill="none" stroke="#e2402f" stroke-width="6"/>`;
const rampe = (culoare) => `${trei([26, 40, 54].map(b.pana), -176, 78, 0.95)}${sageata(66)}${la(158, 6, 1, b.garaj(culoare))}`;
// Pârâul văzut din tăietură, cu săritura peste el.
const PARAU_MIC = `<path fill="#b98d62" d="M-90 16H-40V48H40V16H90V54H-90Z"/><path fill="#3da5dc" d="M-40 24q10 -6 20 0t20 0t20 0t20 0V48H-40Z"/><path fill="none" stroke="#2f8f5b" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 14" d="M-62 4Q0 -84 58 0"/>`;
const PARAU = la(142, 0, 0.85, PARAU_MIC);
const defect = `${trei([POMPA, BEC, BIDON], -180, 76, 0.5)}${sageata(36)}${la(150, 24, 0.3, b.CU_ROTI)}${la(104, -12, 0.7, b.FUM)}`;
const roataDintata = (final) => `${trei([12, 20, 30].map(b.dintata), -186, 66, 1)}${sageata(18)}${final}`;
const masini = (lista, final = b.FINIS) => `${lista}${sageata(96)}${la(156, 0, 1, final)}`;
const douaMasini = (sus, jos, x = -100) => `${la(x, -24, 0.9, b.masina(sus), 'balon-pleaca')}${la(x, 26, 0.9, b.masina(jos), 'balon-pleaca')}`;
const CINE_AJUTA = `${la(50, 2, 0.6, masinaSemafor('politie', 0), 'balon-pleaca')}${la(166, 2, 0.45, masinaSemafor('pompieri', 0), 'balon-pleaca')}`;
const treiMasini = trei([b.ALBASTRA, b.GALBENA, b.GRI].map((c) => b.masina(c)), -178, 98, 0.9, 6);
const piuliteLipsa = trei([b.cauciuc('M0 -20V20'), '<circle r="30" fill="#aab4b8" stroke="#23404a" stroke-width="5"/><circle r="10" fill="#23404a"/>', b.dintata(26)], -176, 72, 0.9);
const STEAGURI = ['#d8352a', '#f0b429', '#2f7fe0'].map(b.stegulet);
const strat = (puse, apa) => `${trei([b.FOLIE, b.PLASA, b.PIETRE], -186, 82, 0.85)}${sageata(50)}${la(158, 0, 0.8, b.straturi(puse, apa))}`;
const PIATRA = '#c9c6bb', FOLIA = '#2f7fe0';
const RAMA = `${trei([b.PATRAT, b.TRIUNGHI], -178, 92, 0.9)}${sageata(-14)}${la(118, 0, 1, `${b.ETAJ}${golul(0, -26, 104, 40)}`)}`;
const TIGLE = `${la(-140, 0, 1, b.TIGLA, 'balon-pleaca')}${sageata(-56)}${la(92, 0, 1, b.PANTA)}`;
const FERESTRE = `${la(-184, 0, 0.8, b.USA_PLINA, 'balon-pleaca')}${la(-122, 0, 0.8, b.GEAM, 'balon-pleaca')}${la(-66, 0, 0.8, b.GEAM_MIC, 'balon-pleaca')}${sageata(-16)}<path fill="#c4643c" d="M30 -50H206V48H30Z"/>${golul(78, 18, 36, 58)}${golul(156, 10, 58, 40)}${golul(78, -32, 28, 26)}`;
const SPRIJIN = `${trei([50, 78, 104].map(b.sprijin), -186, 44, 0.8)}${sageata(-34)}${la(112, 0, 1, b.PLACA)}${golul(112, 14, 22, 58)}`;
const SCARA = `${la(-128, 0, 0.9, b.SCARA, 'balon-pleaca')}${sageata(-42)}${la(104, 0, 1, b.PARTER)}${golul(64, 22, 52, 34)}${golul(144, 22, 52, 34)}`;
const TEVI = `${trei([b.TEAVA.cot, b.TEAVA.teu, b.TEAVA.drept], -186, 64, 0.8)}${sageata(14)}${la(140, 0, 1, b.TEVI)}${golul(80, 0, 44, 40)}`;
const SCURGERE = `${la(-140, 0, 0.9, b.CADA)}${sageata(-62)}${la(44, 0, 1, b.PE_JOS(16))}${la(152, 0, 1, b.PE_JOS(-16))}${deget(100, 10)}`;
const PRIN_FIR = (fire) => `${trei(fire, fire.length > 1 ? -186 : -120, 82, 0.95)}${sageata(56)}${golul(120, 0, 64, 34)}${la(196, 0, 0.8, b.LAMPA)}`;
const haina = (n) => `${trei([b.HAINE[2], b.HAINE[0], b.HAINE[1]], -180, 82, 0.9)}${sageata(54)}${la(142, 0, 0.9, b.casuta(['#a04a28', '#ecd27a', '#dfe6e6'][n]))}${n ? '' : la(140, 0, 0.75, b.CALDURA)}`;
const MOBILA = `${trei(b.MOBILE, -184, 84, 0.9)}${sageata(46)}${la(150, 2, 0.95, b.CAMERE)}${golul(150, -26, 80, 24)}${golul(122, 20, 44, 32)}${golul(180, 20, 44, 32)}`;

const SEMAFOR = `<rect fill="#23404a" x="-24" y="-52" width="48" height="104" rx="18"/><circle cy="-30" r="12" fill="#e2402f" opacity=".3"/><circle r="12" fill="#ffc42e" opacity=".3"/><circle cy="30" r="12" fill="#34c759"/>`;
// Ceilalți pe roșu, ca sirena să treacă; respectiv mașina din față, atinsă, se dă la o parte.
const PE_ROSU = SEMAFOR.replace('fill="#e2402f" opacity=".3"', 'fill="#e2402f"').replace('fill="#34c759"', 'fill="#34c759" opacity=".3"');
const sirenaTrece = (fel) => `${la(-150, 0, 0.8, PE_ROSU)}${deget(-142, -14)}${sageata(-76)}${la(26, 0, 0.8, masinaSemafor(fel, 0), 'balon-pleaca')}${sageata(146)}`;
const faLoc = (fel) => `${la(-100, -14, 0.8, masinaSemafor(fel, 0))}${la(60, 22, 0.8, masinaSemafor('auto', 1), 'balon-sare')}${deget(68, 28)}<path fill="none" stroke="#23404a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" d="M-8 -28H150M134 -42L150 -28L134 -14"/>`;

// Un inel rupt: piesa stricată de sub capac.
const STRICATA = '<path fill="none" stroke="#23404a" stroke-width="15" d="M9 -25A26 26 0 1 1 -12 -23"/><path fill="none" stroke="#e2402f" stroke-width="6" stroke-linecap="round" d="M-4 -36L2 -26L-6 -20L0 -10"/>';

// Liftul: câte săgeți, atâtea etaje. Numerele din rundă nu apar.
const BLOCUL_MIC = blocMic(['', '', '', '', '']), sagetile = (x, ...l) => l.map((sus, i) => la(x + i * 40, 0, 1.3, sageataEtaj(sus))).join(''), INTREBARE = la(166, 0, 0.9, placa('?'));
const SPRE_PRIETEN = `${la(-150, -20, 0.6, om(4), 'balon-pleaca')}${la(-30, 0, 0.62, BLOCUL_MIC)}`;
// Un om coboară din autobuz sau urcă în el; câte un covrig de fiecare; geamul aburit, șters cu degetul.
const COBOARA = `${la(-90, 0, 1, autobuzMic(3))}${sageata(18)}${la(130, -20, 0.6, om(4), 'balon-pleaca')}`;
const URCA = `${la(-140, -20, 0.6, om(4), 'balon-pleaca')}${sageata(-80)}${la(90, 0, 1, autobuzMic(2))}`;

// Șirul din desen e altul decât cele din runde, ca să nu spună răspunsul.
const mic = (v, i) => la(-178 + i * 89, 34, 0.8, convoiul(v)), [T1, T2] = ['masina:#8a5bb0', 'tractor:#ef8a2c'], lipsa = (i) => golul(-178 + i * 89, 4, 76, 70);

// Formele plate și ce se face cu ele. Ghicitul arată alt corp (cubul) decât cele din runde.
const PLATA = '<path fill="#f0a02c" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-46 10L10 -6L52 10L-4 28Z"/>', CUB = '<path fill="#f0a02c" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-46 -18L6 -36L48 -20V28L-4 46L-46 28Z"/><path fill="none" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-46 -18L-4 -2L48 -20M-4 -2V46"/>';
const FETE = '<path fill="#e2402f" stroke="#23404a" stroke-width="4" d="M-18 -18H18V18H-18Z"/>';
const plat = (d) => `<path fill="#8a5bb0" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="${d}"/>`;

// Pentru „Desfă motorul”: roata cu cinci piulițe, frâna, cricul, bateria și masa ei.
const IN_STEA = Array.from({ length: 5 }, (_, i) => [Math.sin(i * 1.2566) * 17, -Math.cos(i * 1.2566) * 17]);
const PIULITA = '<path d="M-6 0L-3 -5H3L6 0L3 5H-3Z" fill="#ffc42e" stroke="#23404a" stroke-width="2"/>';
const roataCuPiulite = (p, moale) => `<path d="${moale ? 'M-34 22A40 40 0 1 1 34 22Q30 32 0 32Q-30 32 -34 22Z' : 'M-40 0A40 40 0 1 1 40 0A40 40 0 1 1 -40 0Z'}" fill="#2c3236" stroke="#23404a" stroke-width="4"/><circle r="27" fill="#c9d2d6"/><circle r="6" fill="#6d787d"/>${IN_STEA.map(([x, y]) => (p ? la(x, y, 1, p) : `<circle cx="${x}" cy="${y}" r="4" fill="#23404a"/>`)).join('')}`;
const STEA_CHEIE = `<path d="M${[0, 2, 4, 1, 3].map((i) => IN_STEA[i].join(' ')).join('L')}Z" fill="none" stroke="#ffc42e" stroke-width="4" stroke-linejoin="round"/>`;
const DISC_FRANA = '<circle r="38" fill="#b9c2c6" stroke="#23404a" stroke-width="4"/><circle r="13" fill="#6d787d" stroke="#23404a" stroke-width="3"/>';
const ETRIER = '<rect x="-44" y="-22" width="28" height="44" rx="8" fill="#d8271c" stroke="#23404a" stroke-width="4"/>';
const placutaMica = (g) => `<rect x="${-30 - g / 2 - 4}" y="-24" width="7" height="48" rx="2" fill="#23404a"/><rect x="${-27 - g / 2}" y="-20" width="${g}" height="40" fill="#a06a44"/>`;
const CRIC_MIC = '<path d="M-34 22L30 -10" stroke="#d8271c" stroke-width="9" stroke-linecap="round"/><rect x="-44" y="18" width="88" height="12" rx="5" fill="#d8271c" stroke="#23404a" stroke-width="3"/><path d="M-38 18L-50 -34" stroke="#23404a" stroke-width="7" stroke-linecap="round"/><rect x="20" y="-20" width="22" height="9" rx="3" fill="#23404a"/>';
const baterieMica = (n) => `<rect x="-50" y="-20" width="100" height="40" rx="8" fill="#6d787d" stroke="#23404a" stroke-width="4"/>${[0, 1, 2, 3].map((i) => `<rect x="${-41 + i * 21}" y="-11" width="18" height="22" rx="3" fill="${i < n ? (n > 1 ? '#3ddc5a' : '#ff3b2f') : '#2a3236'}"/>`).join('')}`;
const MASA_MICA = '<path d="M-34 24L34 -14M34 24L-34 -14" stroke="#23404a" stroke-width="7"/><rect x="-46" y="-24" width="92" height="12" rx="4" fill="#ffc42e" stroke="#23404a" stroke-width="3"/><rect x="-46" y="20" width="92" height="12" rx="4" fill="#ffc42e" stroke="#23404a" stroke-width="3"/>';
const LAMPA_UMBRA = '<path d="M-30 -14L6 -26V26L-30 14Z" fill="#ffc42e" stroke="#23404a" stroke-width="4"/><path d="M14 -24L60 -34V34L14 24Z" fill="#fff3c4"/>';
const umbraDe = (forma) => `<rect x="-38" y="-42" width="76" height="84" rx="6" fill="#fff" stroke="#23404a" stroke-width="4"/><g style="filter:brightness(0) opacity(.6)">${forma}</g>`;

// La alegere, trei cuburi: fiecare a devenit altceva.
const CUBUL = (fond, ce) => `<rect x="-30" y="-30" width="60" height="60" rx="8" fill="${fond}" stroke="#23404a" stroke-width="5"/>${ce}`;
const ALES_ROBOT = CUBUL('#8fb0bd', '<path stroke="#23404a" stroke-width="5" stroke-linecap="round" d="M0 -30V-42M-14 16H14"/><circle cx="-12" cy="-6" r="7" fill="#45d6ff"/><circle cx="12" cy="-6" r="7" fill="#45d6ff"/>');
const ALES_CADOU = CUBUL('#e2402f', '<path stroke="#ffc42e" stroke-width="10" d="M0 -28V28M-28 0H28"/>');
const ALES_ZAR = CUBUL('#fff', '<g fill="#23404a"><circle cx="-14" cy="-14" r="6"/><circle r="6"/><circle cx="14" cy="14" r="6"/></g>');

// Alegerile de plăcere: trei variante → lucrul care se schimbă.
const alegi = (fel, ce) => { const v = FELURI[fel]; return `${[0, 1, 2].map((i) => la(-190 + i * 82, 0, 0.62, varianta(fel, v[i]))).join('')}${deget(-104, 14)}${sageata(46)}${la(156, 6, 0.85, ce, 'balon-sare')}`; };
const CASUTA = (sus, zid) => `<g stroke="#23404a" stroke-width="4" stroke-linejoin="round"><path fill="${zid}" d="M-42 -4H42V46H-42Z"/><path fill="${sus}" d="M-58 -2L0 -46L58 -2Z"/><path fill="#fff" d="M-12 46V14H12V46Z"/></g>`;
const CAP_URS = '<circle class="blana" cx="-34" cy="-6" r="15"/><circle class="blana" cx="34" cy="-6" r="15"/><ellipse class="blana" cy="22" rx="46" ry="38"/><ellipse class="bot" cy="34" rx="22" ry="16"/><circle class="ochi" cx="-16" cy="14" r="5"/><circle class="ochi" cx="16" cy="14" r="5"/><ellipse class="ochi" cy="27" rx="8" ry="6"/>';
export const CERINTE = {
  'ales-masina': alegi('masina', MASINUTA),
  'ales-camion': alegi('camion', convoiul('camion:#8d989d').replace(/^/, '<g transform="translate(0 34)">') + '</g>'),
  'ales-autobuz': alegi('autobuz', autobuzMic()),
  'ales-tren': alegi('tren', vehicul('sina')[0]),
  'ales-lift': alegi('lift', `<g transform="scale(.62)">${blocMic()}</g>`),
  'ales-garaj': alegi('garaj', GARAJ),
  'ales-acoperis': alegi('acoperis', CASUTA('#b0482b', '#8d989d')),
  'ales-usa': alegi('usa', b.USA_PLINA),
  'ales-flori': alegi('flori', [-34, 0, 34].map((x, i) => `<path stroke="#3f7a34" stroke-width="6" d="M${x} 44V${i === 1 ? 0 : 12}"/><g transform="translate(${x} ${i === 1 ? -8 : 6}) scale(.55)">${varianta('abtibild', { id: 'floare' })}</g>`).join('')),
  'ales-gard': alegi('gard', `<g fill="#f7f3e8" stroke="#23404a" stroke-width="4" stroke-linejoin="round"><path d="M-60 -4H60V8H-60ZM-60 22H60V34H-60Z"/>${[-44, -15, 15, 44].map((x) => `<path d="M${x - 9} 44V-18L${x} -30L${x + 9} -18V44Z"/>`).join('')}</g>`),
  'ales-joaca': alegi('joaca', '<g fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M-56 44L-40 -36L-24 44M24 44L40 -36L56 44M-40 -36H40"/><path stroke-width="4" d="M-14 -36V18M14 -36V18"/><path stroke="#e2402f" stroke-width="9" d="M-20 20H20"/></g>'),
  'ales-palarie': alegi('palarie', CAP_URS),
  'ales-abtibild': alegi('abtibild', MASINUTA),
  'ales-coada': alegi('coada', `<g transform="translate(0 34)">${convoiul('masina:#ffc42e')}</g>`),
  'forme-trage': `${la(-90, 14, 1.1, PLATA)}${deget(-84, 10)}${b.susJos(10, true)}${la(110, 0, 1, CUB)}`,
  'forme-pliaza': `${[[0, 0], [-36, 0], [36, 0], [0, -36], [0, 36]].map(([x, y]) => la(-90 + x, y, 1, FETE)).join('')}${deget(-46, 6)}${sageata(10)}${la(120, 0, 1, CUB.replace('#f0a02c', '#e2402f'))}`,
  'forme-invarte': `<path stroke="#5d666a" stroke-width="7" stroke-linecap="round" d="M0 -54V54"/><path fill="#2f7fe0" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M0 -36H34V36H0Z"/>${b.invarte(58)}${deget(50, 10)}`,
  'forme-alege': `${la(-140, 0, 1, CUB)}${sageata(-54)}${trei([ALES_ROBOT, ALES_CADOU, ALES_ZAR], 20, 74, 0.8)}${deget(100, 16)}`,
  'forme-ghiceste': `${trei([plat('M-34 -34H34V34H-34Z'), plat('M0 -38L38 30H-38Z'), plat('M36 0A36 36 0 1 1 -36 0A36 36 0 1 1 36 0Z')], -186, 74, 0.8)}${sageata(34)}${la(140, -2, 1, CUB)}`,
  'convoi-cere': `${mic(T1, 0)}${mic(T2, 1)}${mic(T1, 2)}${mic(T2, 3)}${lipsa(4)}`,
  'convoi-mijloc': `${mic(T1, 0)}${mic(T2, 1)}${lipsa(2)}${mic(T2, 3)}${mic(T1, 4)}`,
  'convoi-multe': `${mic(T1, 0)}${mic(T2, 1)}${mic(T1, 2)}${lipsa(3)}${lipsa(4)}`,
  'lift-du': `${SPRE_PRIETEN}${sagetile(56, true, false)}${deget(76, 16)}${la(166, -20, 0.6, om(5))}`,
  'lift-unde': `${la(-150, 0, 0.62, BLOCUL_MIC)}${sagetile(-66, true, true)}${sageata(56)}${INTREBARE}`,
  'lift-doi': `${la(-170, 0, 0.62, BLOCUL_MIC)}${sagetile(-90, true, true, false)}${sageata(72)}${INTREBARE}`,
  'lift-urca': `${SPRE_PRIETEN}${sagetile(56, true)}${INTREBARE}`,
  'lift-coboara': `${SPRE_PRIETEN}${sagetile(56, false)}${INTREBARE}`,
  'lift-deunde': `${la(-166, 0, 0.9, placa('?'))}${sagetile(-90, true, true)}${sageata(26)}${la(130, -20, 0.6, om(5))}`,
  'statia-coboara-unul': COBOARA, 'statia-coboara': COBOARA, 'statia-urca-unul': URCA, 'statia-urca': URCA,
  'statia-cate': `${la(-170, -14, 0.62, om(4))}${la(-112, 6, 1, COVRIG)}${la(-50, -14, 0.62, om(5))}${la(8, 6, 1, COVRIG)}${sageata(56)}${la(152, 0, 1.1, LADA)}`,
  // Știi câți erau și câți sunt; în ladă vine câți au urcat, respectiv câte ghiozdane au uitat cei coborâți.
  'statia-urcat': `${la(-196, 0, 0.75, b.bulina(5))}${la(-134, -20, 0.6, om(4))}${sageata(-76)}${la(-2, 0, 0.75, b.bulina(8))}${sageata(66)}${la(166, 0, 0.95, LADA)}`,
  'statia-coborat': `${la(-196, 0, 0.75, b.bulina(9))}${sageata(-134)}${la(-60, 0, 0.75, b.bulina(5))}${la(4, -20, 0.6, om(4))}${sageata(66)}${la(166, 0, 0.95, LADA)}${la(166, 0, 0.75, GHIOZDAN)}`,
  'statia-sterge': `${la(0, -8, 0.8, geamAburit({ x: 0, y: 0 }))}${deget(6, 10)}`,
  'semafor-cere': `${la(-130, 0, 0.9, SEMAFOR)}${sageata(-48)}${la(80, 0, 1, masinaSemafor('auto', 0), 'balon-pleaca')}`,
  'semafor-dreapta': `${la(-120, 0, 1, '<rect fill="#23404a" x="-46" y="-34" width="92" height="68" rx="16"/><path class="balon-sare" fill="none" stroke="#34e06a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" d="M-24 0H22M4 -19L24 0L4 19"/>')}${sageata(-34)}${la(100, 0, 1, masinaSemafor('auto', 0), 'balon-pleaca')}`,
  'semafor-pietoni': `${la(-130, 0, 0.9, SEMAFOR)}${sageata(-48)}${la(80, 0, 1.7, PIETONI.copil, 'balon-pleaca')}`,
  'semafor-pompieri': sirenaTrece('pompieri'), 'semafor-politie': sirenaTrece('politie'), 'semafor-loc-pompieri': faLoc('pompieri'), 'semafor-loc-politie': faLoc('politie'),
  'roti-cere': roti, 'roti-altele': roti, 'roti-compara': roti,
  // Aici se caută roata care sare: mașina e în aer, peste valuri.
  'roti-cere-salt': `${ROTI}${sageata(-8)}<path class="balon-val" d="M62 42q17 -24 35 0t35 0t35 0t35 0"/>${la(132, 6, 0.27, `<g transform="rotate(-12)">${b.FARA_ROTI}</g>`, 'balon-sare')}`,

  'cate-numara': numara, 'cate-parte': numara,
  'cate-unde-3': unde(3), 'cate-unde-4': unde(4), 'cate-unde-5': unde(5), 'cate-unde-6': unde(6),
  'cate-cealalta': `${la(-150, -30, 0.9, roataSus(), 'balon-pleaca')}${sageata(-66, -30)}${la(90, 0, 0.95, sasiu(NU, DA))}`,
  // Roțile din grămadă merg în cărucior, câte spune cifra.
  ...Object.fromEntries([6, 8].map((n) => [`cate-ia-${n}`, `${la(-172, 4, 0.75, `<g transform="translate(-22 22) rotate(18)">${roataSus()}</g><g transform="translate(24 24) rotate(-30)">${roataSus()}</g><g transform="translate(2 -18) rotate(8)">${roataSus()}</g>`, 'balon-pleaca')}${sageata(-88)}${la(6, 0, 1, '<rect class="punte" x="-60" y="-34" width="120" height="68" rx="9"/>')}${la(6, 0, 1, b.bulina(n))}${la(108, 0, 1, '<path class="sasiu" d="M-42 -4H-16V4H-42Z"/><rect x="-20" y="-24" width="56" height="48" rx="11" fill="#f5b81f" stroke="#c98a10" stroke-width="4"/>')}`])),
  ...Object.fromEntries([4, 6, 8, 10, 12].map((n) => [`cate-cine-${n}`, `${[2, 3, 4].map((k, i) => la([-200, -122, -18][i], 0, 0.4, cuOsii(k), 'balon-pleaca')).join('')}${sageata(66)}${la(146, 0, 1.1, b.bulina(n))}`])),
  ...Object.fromEntries([6, 8].map((n) => [`cate-doua-${n}`, `${la(-176, 0, 0.9, LADA, 'balon-pleaca')}${la(-78, 0, 0.9, LADA, 'balon-pleaca')}${sageata(4)}${la(106, 0, 1.1, b.bulina(n))}`])),
  'cate-inca': `${la(-120, 0, 1, LADA, 'balon-pleaca')}${sageata(-34)}${la(108, 0, 0.9, sasiu([true, true, false], [true, true, false]))}`,
  'cate-fiecare': `${la(-86, -8, 0.68, sasiu(NU, NU))}${la(86, -8, 0.68, sasiu(NU, NU))}${deget(-86, 26)}`,
  'cate-amandoua': `${la(-174, 0, 0.5, sasiu(NU, NU))}${la(-46, 0, 0.5, sasiu(NU, NU))}${sageata(52)}${la(146, 0, 1.1, LADA)}`,
  'total-cate': `${la(-110, 0, 0.85, sasiu(DA, DA))}${sageata(28)}${la(142, 0, 1.1, LADA)}`,
  'remorca-cere': laRemorca, 'remorca-cere-6': laRemorca,
  'remorca-doua': `${la(-168, 0, 0.9, roataSus(), 'balon-pleaca')}${sageata(-88)}${la(80, 0, 1.15, b.trenul(0, 0))}`,
  'remorca-tinta-8': tinta(8), 'remorca-tinta-10': tinta(10), 'remorca-tinta-12': tinta(12),
  'remorca-care': `${la(-24, -32, 0.72, b.trenul(1, 1))}${la(-24, 32, 0.72, b.trenul(1, 1))}${deget(66, -34)}${deget(66, 30)}`,
  'remorca-cu-cate': `${la(-150, 0, 1, inPlus)}${sageata(28)}${la(142, 0, 1.1, LADA)}`,
  'remorca-vrem-6': vrem(6), 'remorca-vrem-8': vrem(8), 'remorca-vrem-10': vrem(10), 'remorca-vrem-12': vrem(12),
  'perechi-grup': `${la(-150, -26, 0.8, roataSus(), 'balon-pleaca')}${la(-150, 28, 0.8, roataSus(), 'balon-pleaca')}${sageata(-46)}${la(90, 0, 1, perecheSus())}`,
  'perechi-cate': `${la(-160, 0, 0.8, perecheSus())}${la(-66, 0, 0.8, perecheSus())}${sageata(24)}${la(142, 0, 1.1, LADA)}`,
  'perechi-numara': `${[2, 4, 6].map((n, i) => `${la(-140 + i * 116, 0, 1, perecheSus())}${n < 6 ? la(-140 + i * 116, 0, 0.8, b.bulina(n)) : ''}`).join('')}${deget(100, 12)}`,
  'perechi-urmeaza': `${la(-178, 0, 0.9, b.bulina(2))}${la(-92, 0, 0.9, b.bulina(4))}${la(-6, 0, 0.9, b.bulina(6))}${sageata(66)}${la(158, 0, 1.05, LADA)}`,
  'perechi-duble-8': osiiDuble(8), 'perechi-duble-10': osiiDuble(10), 'perechi-duble-12': osiiDuble(12), 'perechi-duble-14': osiiDuble(14),
  'perechi-imparte': `${la(-180, 0, 1.2, b.osiaMica, 'balon-pleaca')}${sageata(-108)}${la(-14, 0, 0.95, b.camionul(3))}<path stroke="#23404a" stroke-width="9" stroke-linecap="round" d="M62 -10H92M62 10H92"/>${la(168, 0, 0.95, b.camionul(3))}`,
  'perechi-muta': `${la(-160, 0, 0.95, b.camionul(3))}${la(-46, 0, 1.1, b.osiaMica, 'balon-pleaca')}${sageata(30)}${la(140, 0, 0.95, b.camionul(1))}`,
  'perechi-cere': `${la(-140, 0, 0.9, perecheSus(), 'balon-pleaca')}${sageata(-48)}${la(112, 0, 0.62, `<rect class="balon-sasiu" x="-140" y="-34" width="280" height="68" rx="14"/>${[-78, -46, 46, 78].map((y) => golul(-70, y, 80, 28)).join('')}`)}`,

  ...Object.fromEntries(['scade-scoate-una', 'scade-scoate'].map((id) => [id, `${la(-120, 0, 1, roataMoaleSus(), 'balon-pleaca')}${sageata(-14)}${la(110, 0, 1.2, '<rect class="lada" x="-62" y="-38" width="124" height="76" rx="10"/><rect x="-50" y="-26" width="100" height="52" rx="6" fill="#8a5f2c"/>')}`])),
  'scade-cate': `${la(-110, 0, 0.85, sasiu(DA, [true, false, true]))}${sageata(28)}${la(142, 0, 1.1, LADA)}`,
  'scade-acum': `${la(-110, 0, 0.85, sasiu(DA, [true, false, true]))}${sageata(28)}${la(142, 0, 1.1, LADA)}`,
  'scade-ascunse': `${la(-104, 0, 0.85, `${sasiu(DA, DA)}<path fill="#2f7fc1" stroke="#1f5f96" stroke-width="5" stroke-linejoin="round" d="M-122 -62H-34V-24C-34 0 32 0 32 24V62H-122Z"/>`)}${sageata(34)}${la(146, 0, 1.1, LADA)}`,
  'scade-inceput': `${la(-126, -14, 0.72, sasiu(DA, [true, false, true]))}${la(-150, 48, 0.42, roataSus())}${la(-104, 48, 0.42, roataSus())}${sageata(12)}${la(130, 0, 1.1, LADA)}`,
  // Erau șase, au rămas patru: în ladă vin cele lipsă.
  'scade-scos': `${la(-182, 0, 0.9, b.bulina(6))}${sageata(-112)}${la(0, 0, 0.7, sasiu([true, false, true], [true, true, false]))}${sageata(98)}${la(178, 0, 1, LADA)}`,
  ...Object.fromEntries(['scade-pune-una', 'scade-pune'].map((id) => [id, `${la(-150, 0, 0.9, roataSus(), 'balon-pleaca')}${sageata(-66)}${la(90, 0, 0.95, sasiu(DA, [true, false, true]))}`])),

  'ridica-cere': `${la(-60, 0, 1, b.camion(false))}${la(-70, -16, 0.9, b.CUTIE)}${sageata(70)}${la(146, 0, 1.1, b.CUTIE, 'balon-pleaca')}`,
  'ridica-incarca': `${la(-150, 0, 1.1, b.CUTIE, 'balon-pleaca')}${sageata(-70)}${la(80, 0, 1, b.camion(true))}`,
  'ridica-unde': `${la(-90, -6, 1, b.camion(true))}${[-152, -26].map((x) => `<circle class="disc" cx="${x}" cy="51" r="8"/>`).join('')}${sageata(48)}${la(146, 0, 1, LADA)}`,
  'ridica-iar': `${la(-150, 0, 0.62, GREA.bolovan, 'balon-pleaca')}${sageata(-70)}${la(80, 0, 1, b.camion(true))}`,
  'ridica-ascunse': `${la(-140, 0, 1, b.POARTA)}${la(-30, 14, 0.36, desenRoata('rotunda'), 'balon-sare')}${b.susJos(12, true)}${sageata(74)}${la(168, 0, 1, LADA)}`,
  'ridica-pod': `${la(-120, -2, 1, b.camion(true))}${la(-142, -26, 0.6, b.susJos(0, false))}${sageata(16)}${la(136, 0, 1, b.PODET)}`,

  'rampa-cere': rampe(), 'rampa-gheata': rampe('#9fd8f2'), 'rampa-nisip': rampe('#e3bd6a'),
  'rampa-drum': `${trei(['normal', 'gheata', 'nisip'].map(b.petic), -180, 82, 0.42)}${sageata(66)}${la(158, 6, 1, b.garaj())}`,
  'rampa-amandoua': `${trei([[54, 'nisip'], [26, 'gheata'], [40, 'normal']].map(([h, d]) => `<g transform="translate(0 -14)">${b.pana(h)}</g><g transform="translate(0 32) scale(.44 .36)">${b.petic(d)}</g>`), -180, 82, 0.9)}${sageata(66)}${la(158, 6, 1, b.garaj())}`,
  'rampa-ridica': `${la(-140, 0, 1.5, b.pana(40))}${b.susJos(-60, true)}${deget(-56, 0)}${sageata(30)}${la(120, 4, 1, b.FINIS)}`,
  'rampa-incarca': `${la(-140, 30, 0.75, BAGAJE[0], 'balon-pleaca')}${sageata(-50)}${la(98, 26, 0.34, b.CU_ROTI)}`,
  'rampa-plina': `${la(-130, 30, 0.34, `${b.CU_ROTI}${BAGAJE.map((d, i) => la(BAGAJ_X, BAGAJ_Y[i], 1, d)).join('')}`)}${sageata(8)}${[70, 130, 190].map((x) => `<path class="balon-gol" d="M${x - 22} 36V-6L${x} -26L${x + 22} -6V36Z"/>`).join('')}`,
  'rampa-deal': `${trei([26, 40, 54].map(b.pana), -186, 74, 0.9)}${sageata(34)}<path fill="#8cc474" stroke="#23404a" stroke-width="4" stroke-linejoin="round" d="M66 44Q100 40 120 0T144 -40T168 0T222 44Z"/>`,
  'rampa-sari': `${trei(['plata', 'buna', 'abrupta'].map((f) => trambulinaMica(f, 0.4)), -196, 66, 1, 28)}${sageata(34)}${PARAU}`,
  'rampa-sari-steag': `${la(-160, 0, 1.4, b.pana(36))}${b.susJos(-84, true)}${la(20, 0, 0.8, PARAU_MIC)}${la(150, 0, 1, b.FINIS)}`,

  'defect-cere': defect, 'defect-inca': defect, 'defect-altceva': defect,
  'defect-umfla': `${la(-70, 0, 0.7, POMPA, 'balon-pleaca')}${sageata(10)}${la(100, 0, 0.75, desenRoata('rotunda'))}`,
  'defect-toarna': `${la(-60, -6, 0.75, `<g transform="rotate(50)">${BIDON}</g>`, 'balon-pleaca')}${la(6, 18, 1, b.PIC)}${la(80, 14, 0.8, b.MOTOR)}`,
  'defect-insurubeaza': `${la(0, 4, 0.72, BEC)}${la(0, -4, 1, b.invarte(56))}${deget(58, 6)}`,
  'defect-leaga': `${la(0, 10, 0.9, b.BATERIE)}${b.FIRE}`,
  'defect-sterge': `${la(0, 0, 0.8, STERGATOR)}${la(0, 0, 1, b.stangaDreapta)}`,
  'defect-strange': `${la(-36, 2, 1.05, CHEIE)}${deget(58, -20)}`,
  'defect-intinde': `${la(-88, 0, 0.95, CUREA, 'balon-pleaca')}${sageata(24)}${la(104, 0, 1.4, '<circle class="fulie" r="26"/><circle class="butuc-fulie" r="8"/>')}`,
  'defect-sudeaza': `${la(60, 0, 1.15, TOBA)}${la(-100, -30, 0.85, ARZATOR, 'balon-pleaca')}`,
  'defect-cauta': `${la(40, 24, 0.34, b.CU_ROTI)}${la(-90, -4, 0.42, LUPA_MICA, 'balon-pleaca')}`,
  'defect-revizie': `${la(40, 24, 0.34, b.CU_ROTI)}${la(-90, -4, 0.42, LUPA_MICA, 'balon-pleaca')}`,

  'motor-start': `${la(-110, 0, 1, b.START)}${deget(-106, 12)}${sageata(-10)}${la(110, 4, 1, b.MOTOR, 'balon-sare')}`,
  'motor-pedala': `${la(-120, 0, 1, b.PEDALA)}${deget(-112, 6)}${sageata(-24)}${la(100, 0, 1, b.TURATIE)}`,
  'motor-roata': `${la(-120, 0, 1, b.PEDALA)}${deget(-112, 6)}${sageata(-24)}${la(100, 4, 0.8, desenRoata('rotunda'))}${la(100, 4, 1, b.invarte(56))}`,
  'motor-frana': `${la(-120, -4, 1, b.FRANA)}${deget(-112, 2)}${sageata(-24)}${la(100, 0, 1, b.DISC)}`,
  'motor-aer': `${la(-168, 0, 0.8, b.FILTRU, 'balon-pleaca')}${la(-86, 0, 0.8, b.FURTUN, 'balon-pleaca')}${sageata(-14)}${la(104, 8, 1.05, b.MOTOR)}`,
  'motor-rezervor': `${la(-120, -6, 0.75, `<g transform="rotate(50)">${BENZINA}</g>`, 'balon-pleaca')}${sageata(-34)}${la(94, 6, 1, b.REZERVOR)}`,
  'motor-turbina': `${la(-6, 0, 0.8, b.TURBINA)}${la(-6, 0, 1, b.invarte(56))}${deget(20, 10)}`,
  'motor-gaze': `${la(-120, 0, 1, b.PEDALA)}${deget(-112, 6)}${sageata(-24)}${la(100, 0, 0.8, b.TURBINA)}${la(100, 0, 1, b.invarte(56))}`,
  'motor-trage': `${la(-30, 4, 0.9, b.cilindru(true))}${b.susJos(50, false)}${deget(-24, 8)}`,
  'motor-strange': `${la(-30, 4, 0.9, b.cilindru(false))}${b.susJos(50, true)}${deget(-24, 30)}`,
  'motor-arde': `${la(0, 6, 0.85, b.cilindru(true))}${la(-62, -20, 1, b.SCANTEIE)}${deget(10, -24)}`,
  'motor-scoate': `${la(-30, 4, 0.9, b.cilindru(false))}${b.susJos(50, true)}${la(96, 10, 1, b.FUM)}${deget(-24, 30)}`,
  'motor-lipseste': `${la(-186, 0, 0.72, b.FILTRU, 'balon-pleaca')}${la(-106, 0, 0.5, BENZINA, 'balon-pleaca')}${la(-34, 0, 0.8, b.FISA, 'balon-pleaca')}${sageata(36)}${la(142, 8, 1, b.MOTOR)}`,
  'motor-scanteie': `${la(-104, 6, 0.85, b.cilindru(true) + b.AMESTEC)}${la(-166, -18, 1, b.SCANTEIE, 'balon-pleaca')}${sageata(-20)}${la(74, 6, 0.85, b.cilindru(false))}${b.susJos(136, false)}`,
  'motor-fierbe': `${la(-168, 0, 0.95, b.termometru('#e2402f', -34))}${la(-70, 0, 1, b.ROATA_ROBINET)}${la(-70, 0, 1, b.invarte(52))}${deget(-56, 22)}${sageata(34)}${la(136, 0, 0.95, b.termometru('#2b8fd0', 6))}`,
  'motor-ventilator': `${la(-120, 0, 0.9, b.VENTILATOR)}${la(-120, 0, 1, b.invarte(52))}${deget(-104, 14)}${sageata(-24)}${la(66, 0, 0.8, b.RADIATOR)}${la(162, 0, 0.95, b.termometru('#2b8fd0', 6))}`,
  'motor-uscat': `${la(-184, 0, 0.62, b.CANISTRA, 'balon-pleaca')}${la(-112, 0, 0.6, b.STROPITOARE, 'balon-pleaca')}${la(-34, 0, 0.5, BENZINA, 'balon-pleaca')}${sageata(34)}${la(138, 8, 1, b.MOTOR)}${la(92, 38, 0.6, b.SCANTEIE)}${la(182, 38, 0.6, b.SCANTEIE)}`,
  'motor-urcus': `${b.TREI_TREPTE}${sageata(28)}${la(142, 0, 0.85, b.deal(6))}${la(126, 0, 0.42, desenRoata('rotunda'), 'balon-pleaca')}`,
  'motor-iepure': `${b.TREI_TREPTE}${sageata(28)}${la(96, 8, 0.42, desenRoata('rotunda'))}${la(168, 4, 0.75, b.IEPURE, 'balon-pleaca')}`,
  'motor-bolnav': `${la(-150, 8, 1, b.MOTOR)}${la(-168, -36, 0.8, b.FUM)}${la(-108, 30, 0.7, b.SCANTEIE)}${sageata(-56)}${[14, 86, 158].map((x) => golul(x, 0, 52, 60)).join('')}${deget(92, 14)}`,
  'motor-deal': roataDintata(`${la(136, 0, 0.85, b.deal(6))}${la(96, 8, 0.12, `<g transform="rotate(-20)">${b.CU_ROTI}</g>`, 'balon-pleaca')}${la(182, -14, 0.5, b.FINIS)}`),
  'motor-intrece': roataDintata(`${la(120, 24, 0.19, b.CU_ROTI, 'balon-pleaca')}${la(82, -28, 0.42, VACA)}${la(186, 0, 0.8, b.FINIS)}`),

  'desfa-alege': `${trei([b.ALBASTRA, b.GRI, b.GALBENA].map((c) => b.masina(c)), -120, 120, 1)}${deget(4, 8)}`,
  'desfa-cauta': `${la(0, 6, 0.75, b.MOTOR)}${golul(20, 10, 26, 26)}${b.invarte(58)}`,
  'desfa-inca': `${la(0, 6, 0.75, b.MOTOR)}${golul(20, 10, 26, 26)}${b.invarte(58)}`,
  'desfa-capac': `${la(0, 6, 0.75, b.MOTOR)}${la(18, 10, 0.4, b.CAPAC)}${b.invarte(58)}`,
  'desfa-demontat': `${la(0, 6, 0.75, b.MOTOR)}${golul(20, 10, 34, 34)}${b.invarte(58)}`,
  'desfa-veche': `${la(-90, 4, 0.8, b.MOTOR)}${deget(-84, 10)}${sageata(-2)}${la(100, 0, 1.2, STRICATA, 'balon-pleaca')}`,
  'desfa-suruburi': `${la(-70, 0, 0.95, `${b.CAPAC}${b.COLTURI.map(([x, y]) => la(x, y, 1, b.SURUB)).join('')}`)}${sageata(22)}${la(112, 0, 1.5, b.SURUB, 'balon-pleaca')}`,
  'desfa-ridica': `${la(-90, 4, 0.8, b.MOTOR)}${sageata(-2)}${la(100, 0, 0.9, b.CAPAC, 'balon-pleaca')}`,
  'desfa-inchide': `${la(-110, 0, 0.9, b.CAPAC, 'balon-pleaca')}${sageata(-14)}${la(100, 4, 0.9, `${b.MOTOR}${golul(0, 3, 44, 44)}`)}`,
  'desfa-strange': `${la(-120, 0, 1.5, b.SURUB, 'balon-pleaca')}${sageata(-44)}${la(70, 0, 0.95, `${b.CAPAC}${b.COLTURI.map(([x, y]) => golul(x, y, 20, 20)).join('')}`)}`,
  'desfa-scoate': `${la(-130, 4, 0.8, b.MOTOR)}${sageata(-46)}${trei([b.FILTRU, b.dintata(24), b.GARNITURA], 28, 74, 0.72)}`,
  // Grămadă, nu șir: un șir s-ar citi ca ordinea în care se pun.
  'desfa-aduna': `${la(-128, -20, 0.62, b.FILTRU, 'balon-pleaca')}${la(-166, 24, 0.62, b.GARNITURA, 'balon-pleaca')}${la(-90, 26, 0.62, b.dintata(24), 'balon-pleaca')}${sageata(0)}${la(110, 4, 0.8, `${b.MOTOR}${golul(0, 3, 44, 44)}`)}`,
  'desfa-piesa': `${piuliteLipsa}${sageata(46)}${la(142, 6, 0.95, `${b.MOTOR}${golul(0, 3, 44, 44)}`)}`,
  'desfa-invarte': `${la(-70, 0, 0.8, b.MANIVELA, 'balon-pleaca')}${sageata(0)}${la(90, 6, 0.9, b.MOTOR, 'balon-sare')}`,
  'desfa-scanteie': `${la(-90, 0, 1.2, b.SCANTEIE)}${deget(-84, 6)}${sageata(-14)}${la(70, 6, 0.8, b.cilindru(false))}${b.susJos(136, false)}`,
  'desfa-curent': `${la(-90, 0, 0.9, b.BOBINA)}${la(-52, -14, 0.8, b.SCANTEIE)}${deget(-84, 6)}${sageata(6)}${b.invarte(30).replace('<path', '<path transform="translate(100 0)"')}`,
  'desfa-care-piston': `${[-100, 0, 100].map((x) => la(x, 6, 0.72, b.cilindru(true), x ? 'balon-sare' : '')).join('')}${deget(4, 0)}`,
  'desfa-care-bobina': `${trei([b.BOBINA, b.BOBINA, b.BOBINA], -110, 76, 0.85)}${la(108, -4, 1, b.SCANTEIE)}${deget(48, 0)}`,
  'desfa-unde-motor': `${la(-124, 6, 0.7, b.MOTOR, 'balon-pleaca')}${sageata(-46)}${la(86, 2, 1.7, b.masina('#cfd8dc'))}${[36, 86, 136].map((x) => golul(x, 0, 32, 32)).join('')}`,
  'desfa-umbra': `${la(-140, 0, 0.8, `${LAMPA_UMBRA}`)}${la(-30, 0, 0.8, umbraDe(b.dintata(26)))}${trei([b.FILTRU, b.dintata(24), b.GARNITURA], 72, 56, 0.6)}`,
  'desfa-piulite': `${la(-84, 0, 1, roataCuPiulite(PIULITA))}${sageata(-2)}${la(100, 0, 1.8, PIULITA, 'balon-pleaca')}`,
  'desfa-cric': `${la(-86, 6, 1, CRIC_MIC)}${b.susJos(4, true)}${la(110, 4, 1.3, b.masina('#cfd8dc'), 'balon-sare')}`,
  'desfa-roata-jos': `${la(-104, 2, 1.4, b.masina('#cfd8dc'))}${sageata(0)}${la(112, 0, 0.9, roataCuPiulite(''), 'balon-pleaca')}`,
  'desfa-roata-noua': `${la(-128, 0, 0.9, roataCuPiulite(''))}${la(-52, 0, 0.55, roataCuPiulite(''))}${la(20, 0, 0.9, roataCuPiulite('', true))}${sageata(70)}${golul(150, 0, 70, 70)}`,
  // Steaua arată drumul cheii: de la o piuliță la cea de peste ea.
  'desfa-cruce': `${la(-86, 0, 1, roataCuPiulite(''))}${la(-86, 0, 1, STEA_CHEIE)}${sageata(0)}${la(104, 0, 1, roataCuPiulite(PIULITA))}`,
  'desfa-etrier-suruburi': `${la(-84, 0, 0.95, `${DISC_FRANA}${ETRIER}${la(-26, -24, 0.7, b.SURUB)}${la(-26, 24, 0.7, b.SURUB)}`)}${sageata(0)}${la(104, 0, 1.5, b.SURUB, 'balon-pleaca')}`,
  'desfa-etrier': `${la(-84, 0, 0.95, `${DISC_FRANA}${ETRIER}`)}${sageata(0)}${la(130, 0, 1.1, ETRIER, 'balon-pleaca')}`,
  'desfa-placute': `${la(-84, 0, 0.95, `${DISC_FRANA}${placutaMica(3)}`)}${sageata(0)}${la(130, 0, 1.1, placutaMica(3), 'balon-pleaca')}`,
  'desfa-placuta': `${[14, 3, 8].map((g, i) => la(-140 + i * 58, 0, 1.1, `<g transform="translate(26 0)">${placutaMica(g)}</g>`)).join('')}${sageata(38)}${la(130, 0, 0.95, DISC_FRANA)}`,
  'desfa-etrier-pune': `${la(-80, 0, 1.1, ETRIER, 'balon-pleaca')}${sageata(-34)}${la(110, 0, 0.95, `${DISC_FRANA}${golul(-28, 0, 34, 50)}`)}`,
  'desfa-etrier-strange': `${la(-110, 0, 1.5, b.SURUB, 'balon-pleaca')}${sageata(-34)}${la(104, 0, 0.95, `${DISC_FRANA}${ETRIER}${golul(-26, -24, 18, 18)}${golul(-26, 24, 18, 18)}`)}`,
  'desfa-pedala': `${la(-110, 0, 0.85, b.PEDALA)}${deget(-100, 8)}${sageata(-22)}${la(104, 0, 0.95, `${DISC_FRANA}${ETRIER}`)}${la(104, 0, 1, b.invarte(46))}`,
  'desfa-sus': `${la(-60, 6, 1.4, b.masina('#cfd8dc'), 'balon-sare')}${b.susJos(64, true)}${deget(120, 6)}`,
  'desfa-masa': `${la(-84, 0, 1, MASA_MICA)}${sageata(-8)}${la(96, 0, 1.25, `${b.masina('#cfd8dc')}${golul(0, 16, 46, 12)}`)}`,
  'desfa-baterie-suruburi': `${la(-84, 0, 1, baterieMica(1))}${[-126, -42].map((x) => la(x, 30, 0.8, b.SURUB)).join('')}${sageata(0)}${la(104, 0, 1.5, b.SURUB, 'balon-pleaca')}`,
  'desfa-plina': `${[2, 4, 1].map((n, i) => la(-136 + i * 88, 0, 0.8, baterieMica(n))).join('')}${sageata(86)}${la(158, 0, 0.8, b.SCANTEIE)}`,
  'desfa-baterie-strange': `${la(-110, 0, 1.5, b.SURUB, 'balon-pleaca')}${sageata(-34)}${la(100, 0, 1, `${baterieMica(4)}${golul(-42, 30, 20, 16)}${golul(42, 30, 20, 16)}`)}`,
  'desfa-care-bujie': `${[-110, -30, 50].map((x) => la(x, 6, 0.72, b.cilindru(true))).join('')}${la(118, 0, 1.1, b.SCANTEIE)}${deget(-22, 10)}`,
  'desfa-care-dinti': `${trei([b.dintata(24), b.dintata(24), b.dintata(24)], -80, 80, 1.1)}${deget(8, 10)}`,
  'desfa-tot': `${la(-124, 4, 0.8, b.MOTOR)}${sageata(-40)}${trei([b.FILTRU, b.dintata(24), b.SURUB], 44, 62, 0.7)}`,
  'desfa-intreg': `${trei([b.FILTRU, b.dintata(24), b.GARNITURA], -146, 62, 0.72)}${sageata(46)}${la(136, 4, 0.8, `${b.MOTOR}${golul(0, 3, 44, 44)}`)}`,

  'curse-alege': masini(treiMasini),
  'curse-maxim': masini(`${la(-130, 0, 0.9, `${la(-46, 0, 1, b.VITEZA)}${b.masina(b.ALBASTRA, 8)}`, 'balon-pleaca')}${la(8, 0, 0.9, `${la(-46, 0, 1, b.VITEZA)}${b.masina(b.GRI)}`, 'balon-pleaca')}`),
  'curse-remorca': masini(`${la(-176, 0, 1, b.masina(b.GALBENA), 'balon-pleaca')}${la(0, 0, 1, `<path fill="#c98f4e" stroke="#23404a" stroke-width="4" d="M-108 -14H-58V12H-108Z"/><circle cx="-82" cy="16" r="10" fill="#2f3437"/><path stroke="#23404a" stroke-width="5" d="M-58 8H-44"/>${b.masina(b.GRI)}`, 'balon-pleaca')}`),
  'curse-deal': `${treiMasini}${la(150, 0, 0.8, b.deal(6))}${la(190, -24, 0.5, b.FINIS)}`,
  'curse-semafor': `${b.SEMAFOR}${deget(62, 10)}`,
  'curse-foc': `${la(-120, 12, 0.75, CASA)}${la(-120, -18, 0.6, FLACARA, 'balon-sare')}${la(80, 0, 1, b.SEMAFOR)}${deget(142, 10)}`,
  'curse-frana-incet': `${la(-110, 0, 1.1, b.masina(b.GALBENA), 'balon-pleaca')}${sageata(0)}${la(110, 0, 1.1, golul(0, 0, 100, 50))}`,
  'curse-frana': `${la(-130, 0, 1, `${la(-46, 0, 1, b.VITEZA)}${b.masina(b.GALBENA, 8)}`, 'balon-pleaca')}${sageata(-42)}${STEAGURI.map((d, i) => la(34 + i * 62, 0, 1, d)).join('')}${deget(98, 10)}`,
  'curse-zapada': `${trei([b.cauciuc('M-14 -18L0 -26L14 -18M-14 0L0 -8L14 0M-14 18L0 10L14 18'), b.cauciuc('M-8 -26V26M8 -26V26'), b.cauciuc('')], -176, 66, 1)}${sageata(26)}${la(134, 4, 1.2, b.masina(b.GALBENA))}<path stroke="#9fd8f2" stroke-width="10" stroke-linecap="round" d="M70 42H200"/>`,
  'curse-avans': `${STEAGURI.map((d, i) => la(-196 + i * 58, 0, 0.9, d)).join('')}${deget(-124, 10)}${sageata(-8)}${la(74, -20, 0.75, b.masina(b.GRI))}${la(74, 26, 0.75, b.masina(b.GALBENA))}${la(150, 0, 1, b.FINIS)}`,
  'curse-noroi': `${trei([b.MOV, '#1b2a4a', '#6f8f45'].map((c) => b.masina(c)), -178, 98, 0.9, 6)}${sageata(96)}${la(156, 4, 0.75, `${b.petic('normal')}<ellipse cx="0" cy="8" rx="66" ry="34" fill="#5b3d28"/>`)}`,
  'curse-nea-uscat': `${la(-110, 0, 1.1, b.masina(b.GALBENA), 'balon-pleaca')}${sageata(0)}${la(110, 0, 1.1, golul(0, 0, 100, 50))}`,
  'curse-nea': `${la(-160, 0, 0.9, `${b.masina(b.GALBENA)}<path stroke="#9fd8f2" stroke-width="10" stroke-linecap="round" d="M-60 32H60"/>`)}${STEAGURI.map((d, i) => la(-56 + i * 62, 0, 1, d)).join('')}${deget(8, 10)}${sageata(116)}${la(184, 0, 0.9, b.OM_DE_ZAPADA)}`,
  'curse-remorci': `${[b.GALBENA, b.MOV, '#c9302a'].map((c, i) => la(-160 + i * 104, 0, 0.62, `<path fill="#c98f4e" stroke="#23404a" stroke-width="4" d="M-108 -14H-58V12H-108Z"/><circle cx="-82" cy="16" r="10" fill="#2f3437"/><path stroke="#23404a" stroke-width="5" d="M-58 8H-44"/>${b.masina(c)}`, 'balon-pleaca')).join('')}${la(150, 0, 0.8, b.deal(6))}${la(190, -24, 0.5, b.FINIS)}`,
  'curse-scurt': `${douaMasini(b.ALBASTRA, '#1b2a4a')}<path stroke="#4d5459" stroke-width="16" stroke-linecap="round" d="M-24 0H60"/>${la(94, 0, 1, b.FINIS)}`,
  'curse-lung': `${douaMasini(b.ALBASTRA, '#1b2a4a', -210)}<path stroke="#4d5459" stroke-width="16" stroke-linecap="round" d="M-84 0H170"/>${la(196, 0, 0.8, b.FINIS)}`,
  'curse-avans-doi': `${STEAGURI.map((d, i) => la(-196 + i * 58, 0, 0.9, d)).join('')}${deget(-124, 10)}${sageata(-8)}${[b.GRI, '#6f8f45', '#ff7a00'].map((c, i) => la(74, -32 + i * 32, 0.6, b.masina(c))).join('')}${la(150, 0, 1, b.FINIS)}`,
  'curse-cine-stinge': `${la(-140, 12, 0.75, CASA)}${la(-140, -18, 0.6, FLACARA, 'balon-sare')}${sageata(-56)}${CINE_AJUTA}`,
  'curse-cine-prinde': `${la(-140, 0, 1, `${la(-46, 0, 1, b.VITEZA)}${b.masina(b.MOV, 8)}`, 'balon-pleaca')}${sageata(-56)}${CINE_AJUTA}`,
  'curse-deal-nins': `${trei([b.MOV, b.GALBENA, b.GRI].map((c) => b.masina(c)), -178, 98, 0.9, 6)}${la(150, 0, 0.8, `${b.deal(6)}<path fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" d="M-84 40Q-40 38 0 4T74 -10"/>${[-50, 0, 44].map((x) => `<circle cx="${x}" cy="-34" r="6" fill="#9fd8f2"/>`).join('')}`)}`,
  'curse-ce-roti': `${trei([b.cauciuc('M-14 -18L0 -26L14 -18M-14 0L0 -8L14 0M-14 18L0 10L14 18'), b.cauciuc('M-8 -26V26M8 -26V26'), b.cauciuc('')], -186, 66, 1)}${sageata(16)}${la(130, 0, 0.8, `${b.deal(6)}<path fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" d="M-84 40Q-40 38 0 4T74 -10"/>`)}${la(96, 8, 0.6, b.masina(b.GRI))}`,
  'curse-turneu': `${douaMasini(b.GALBENA, b.MOV)}${sageata(0)}${golul(80, 0, 90, 56)}${la(180, 0, 0.9, b.CUPA)}`,
  'curse-finala': `${douaMasini(b.MOV, '#2f9fb5')}${sageata(0)}${la(84, 0, 0.7, b.deal(6))}${la(180, 0, 0.9, b.CUPA)}`,
  'curse-garaj': `${treiMasini}${deget(-70, 10)}${sageata(66)}${[116, 186].map((x) => golul(x, 0, 58, 34)).join('')}`,
  'curse-drum-foc': `${trei([b.petic('normal'), `${b.petic('normal')}<ellipse cx="0" cy="8" rx="66" ry="34" fill="#5b3d28"/>`, `${la(0, 8, 0.9, CASA)}${la(0, -30, 1, FLACARA)}`], -180, 82, 0.42)}${sageata(56)}${la(142, 0, 1.1, b.masina(b.ALBASTRA))}`,
  'curse-drum': `${trei([b.petic('normal'), `${b.petic('normal')}<ellipse cx="0" cy="8" rx="66" ry="34" fill="#5b3d28"/>`, la(0, 0, 1.2, b.deal(-10))], -180, 82, 0.42)}${sageata(56)}${la(142, 0, 1.1, b.masina(b.ALBASTRA))}`,

  'casa-sapa': `${la(-60, 0, 1, b.cupa(false), 'balon-pleaca')}${sageata(4)}${la(130, 0, 0.9, b.GROAPA)}`,
  'casa-incarca': `${la(-100, 4, 1, b.cupa(true), 'balon-pleaca')}${sageata(-22)}${la(100, 4, 1.1, b.BASCULANTA)}`,
  'casa-fier': `${la(-110, 0, 1, b.FIER, 'balon-pleaca')}${sageata(-16)}<path fill="none" stroke="${b.PAMANT}" stroke-width="22" d="M52 -36H180V36H52Z"/><path class="balon-gol" d="M58 -36H174"/>`,
  'casa-toarna': `<path fill="#aab4b8" stroke="#23404a" stroke-width="4" d="M-96 -44L-20 -28V-12L-96 -24Z"/><path fill="none" stroke="#c9ced0" stroke-width="13" stroke-linecap="round" d="M-14 -16Q4 -8 6 14"/><path fill="#c9ced0" d="M-50 18H66V44H-50Z"/><path fill="none" stroke="#c98f4e" stroke-width="9" d="M-56 6V48H72V6"/><circle class="balon-gol" cx="140" cy="-18" r="24"/>${deget(140, -18)}`,
  'casa-strat': strat([]), 'casa-moale': strat([]), 'casa-piatra': strat([PIATRA]), 'casa-apa': strat([PIATRA], true), 'casa-folie': strat([PIATRA, FOLIA]),
  'casa-goluri': `${la(-160, 0, 1, b.USA, 'balon-pleaca')}${la(-96, 0, 1, b.GEAM, 'balon-pleaca')}${sageata(-24)}<path fill="#cfc8b8" d="M24 32H206V46H24Z"/>${golul(72, 0, 40, 62)}${golul(154, -8, 60, 46)}`,
  // Rândul de sus e gol tot, ca să nu arate unde vine cărămida.
  'casa-caramida': `${la(-126, 0, 1, b.CARAMIDA, 'balon-pleaca')}${sageata(-42)}${la(110, 0, 1, `${b.caramizi(1)}${golul(1, 12, 156, 22)}`)}`,
  'casa-scutura': `${b.stangaDreapta}${la(0, -6, 1, b.caramizi(3, -78), 'balon-pleaca')}${deget(60, 20)}`,
  'casa-colturi': `${la(-128, 0, 1, `<g transform="rotate(90) scale(.8)">${b.FIER}</g>`, 'balon-pleaca')}${sageata(-56)}${la(84, 0, 1, b.PLAN)}`,
  'casa-inel': `${trei([b.FUNDA, b.INEL_FIER], -160, 104, 0.85)}${sageata(24)}${la(140, 8, 0.8, `${b.caramizi(3)}${golul(0, -38, 170, 18)}`)}`,
  'casa-funda': `${trei([b.FUNDA, b.INEL_FIER], -160, 104, 0.85)}${sageata(24)}${la(140, 8, 0.8, `${b.caramizi(3)}${golul(0, -38, 170, 18)}`)}`,
  'casa-iar': `${b.stangaDreapta}${la(0, 0, 1, `${b.caramizi(3)}<path fill="none" stroke="#9aa19c" stroke-width="16" d="M-88 48V-30H92V48"/>`, 'balon-pleaca')}${deget(60, 20)}`,
  'casa-sprijin': SPRIJIN, 'casa-scurt': SPRIJIN, 'casa-prealung': SPRIJIN, 'casa-scara': SCARA, 'casa-cap': SCARA,
  'casa-rama': RAMA, 'casa-patrat': RAMA, 'casa-tigle': TIGLE, 'casa-ploua': TIGLE,
  'casa-invelis': `${la(-128, 0, 1, b.FOLIE, 'balon-pleaca')}${sageata(-50)}${la(94, 0, 1, b.FERME)}`,
  'casa-potriveste': FERESTRE, 'casa-preamare': FERESTRE, 'casa-preamic': FERESTRE,
  'casa-bate': `${la(-60, 0, 1.2, b.USA_PLINA)}${la(-46, 6, 1, deget(0, 0), 'balon-sare')}${[40, 90, 140].map((x) => `<circle cx="${x}" r="17" fill="#ffc42e" stroke="#23404a" stroke-width="4"/>`).join('')}`,
  'casa-ridica': `${la(-126, 0, 1, b.CARAMIDA, 'balon-pleaca')}${sageata(-48)}${la(80, 0, 1, b.caramizi(4))}${b.susJos(190, true)}`,
  'casa-grinda': `${la(-140, 0, 1, '<rect x="-48" y="-9" width="96" height="18" rx="3" fill="#c98f4e" stroke="#8a5f2c" stroke-width="4"/>', 'balon-pleaca')}${sageata(-46)}${la(56, 14, 0.9, b.USA)}${la(150, 4, 0.9, b.GEAM)}${golul(56, -32, 70, 16)}${golul(150, -32, 80, 16)}`,

  'casa-tevi': TEVI, 'casa-stropi': TEVI,
  'casa-robinet': `${la(0, 0, 1.1, b.ROBINET)}${deget(14, -4)}`,
  'casa-scurgere': SCURGERE, 'casa-inapoi': SCURGERE,
  'casa-opreste': `${la(-20, 0, 1.05, b.TABLOU)}${deget(-16, 0)}${b.susJos(60, false)}`,
  'casa-fir': PRIN_FIR([b.FIR.sfoara, b.FIR.cupru, b.FIR.furtun]), 'casa-nufir': PRIN_FIR([b.FIR.sfoara, b.FIR.cupru, b.FIR.furtun]), 'casa-intors': PRIN_FIR([b.FIR.albastru]),
  'casa-porneste': `${la(-80, 0, 1.05, b.TABLOU)}${deget(-76, 0)}${sageata(8)}${la(104, 0, 1.2, b.LAMPA)}`,
  'casa-frig': haina(0), 'casa-iese': haina(0), 'casa-aluneca': haina(0), 'casa-vata': haina(1), 'casa-tencuiala': haina(2),
  'casa-culoare': `${trei(['#f0bf4c', '#7fb98f', '#e58a6c'].map(b.galeata), -170, 84, 1)}${deget(-82, 10)}${sageata(58)}${la(144, 0, 0.9, b.casuta('#f4f0e6'))}`,
  'casa-vopseste': `${b.stangaDreapta}${la(0, 0, 1, b.ROLA, 'balon-pleaca')}${deget(4, 24)}`,
  'casa-panou': ca.PUNE_PANOU, 'casa-umbrit': ca.PUNE_PANOU, 'casa-trei': ca.TREI_LUCRURI, 'casa-prea-mult': ca.TREI_LUCRURI, 'casa-cuptor': ca.CU_CUPTOR,
  'casa-butoi': ca.UNDE_BUTOI, 'casa-pe-langa': ca.UNDE_BUTOI, 'casa-umple': ca.UMPLE, 'casa-uda': ca.UDA, 'casa-goala': ca.UDA, 'casa-caldura': ca.PRIN_CAMERE, 'casa-rece': ca.PRIN_CAMERE,
  'casa-planta': ca.UNDE_PLANTA, 'casa-ofilita': ca.UNDE_PLANTA, 'casa-gard': ca.CE_URMEAZA, 'casa-nu-sta': ca.CE_URMEAZA, 'casa-masina': ca.INCARCA_MASINA, 'casa-fara-curent': ca.INCARCA_MASINA,
  'casa-mobila': MOBILA, 'casa-altacamera': MOBILA,
  'casa-seara': `${la(-90, 0, 1.1, `<g opacity=".45">${b.LAMPA}</g>`)}${deget(-86, 0)}${sageata(0)}${la(96, 0, 1.2, b.LAMPA)}`,
  'casa-desfa': `${la(-100, 0, 0.95, b.casuta('#f0bf4c'))}${deget(-96, 14)}${sageata(-10)}${la(110, 14, 0.75, '<path fill="#f0bf4c" stroke="#23404a" stroke-width="5" d="M-46 6H46V52H-46Z"/><path fill="#ecd27a" stroke="#23404a" stroke-width="5" d="M-46 -20H46V-4H-46Z"/><path fill="#b0482b" stroke="#23404a" stroke-width="5" d="M-58 -34L0 -72L58 -34Z"/>')}`,

  'bloc-sapa': `${la(-60, 0, 1, b.cupa(false), 'balon-pleaca')}${sageata(4)}${la(130, 0, 0.9, b.GROAPA)}`,
  'bloc-incarca': `${la(-100, 4, 1, b.cupa(true), 'balon-pleaca')}${sageata(-22)}${la(100, 4, 1.1, b.BASCULANTA)}`,
  'bloc-fier': `${la(-110, 0, 1, bl.PLASA, 'balon-pleaca')}${sageata(-16)}${la(120, 4, 0.9, b.GROAPA)}`,
  'bloc-toarna': `<path fill="#aab4b8" stroke="#23404a" stroke-width="4" d="M-96 -44L-20 -28V-12L-96 -24Z"/><path fill="none" stroke="#c9ced0" stroke-width="13" stroke-linecap="round" d="M-14 -16Q4 -8 6 14"/><path fill="#c9ced0" d="M-50 18H66V44H-50Z"/><path fill="none" stroke="#8a6446" stroke-width="9" d="M-56 6V48H72V6"/><circle class="balon-gol" cx="140" cy="-18" r="24"/>${deget(140, -18)}`,
  'bloc-tronson': `${la(-120, 4, 1, bl.TRONSON, 'balon-pleaca')}${sageata(-56)}${la(80, 14, 0.8, `${bl.TRONSON}${golul(0, -62, 34, 56)}`)}`,
  'bloc-maisus': `${la(-120, 4, 1, bl.TRONSON, 'balon-pleaca')}${sageata(-56)}${la(80, 0, 0.8, bl.MACARA)}${b.susJos(170, true)}`,
  'bloc-greutate': `${la(-140, 0, 1, bl.GREUTATE, 'balon-pleaca')}${sageata(-72)}${la(90, 0, 0.9, `<g transform="rotate(9)">${bl.MACARA}${golul(-38, -26, 26, 26)}</g>`)}`,
  'bloc-etaj': bl.ETAJ, 'bloc-curge': bl.ETAJ, 'bloc-nuincape': bl.ETAJ,
  'bloc-cofraj': `${la(-90, 0, 1, `${bl.SCHELET}<path fill="#c98f4e" stroke="#8a5f2c" stroke-width="4" d="M-46 -14H46V-4H-46ZM-40 -4H-26V40H-40ZM26 -4H40V40H26Z"/>`)}${sageata(0)}${la(110, 6, 0.9, '<path fill="#c98f4e" stroke="#8a5f2c" stroke-width="4" d="M-46 -14H46V-4H-46ZM-40 -4H-26V40H-40ZM26 -4H40V40H26Z"/>', 'balon-pleaca')}`,
  'bloc-zid': bl.ZID, 'bloc-altetaj': bl.ZID, 'bloc-contra': bl.CONTRA, 'bloc-cade': bl.CONTRA, 'bloc-zboara': bl.CONTRA, 'bloc-teava': bl.TEAVA, 'bloc-scurta': bl.TEAVA,
  'bloc-lift': `${la(-20, 8, 0.72, bl.CABINA, 'balon-sare')}${b.susJos(70, true)}${deget(-20, 6)}`,
  'bloc-lumina': `${la(-90, 0, 1, bl.TABLOU)}${deget(-84, 14)}${sageata(10)}${la(120, 6, 0.8, BEC)}`,
  'bloc-fatada': bl.FATADA, 'bloc-altaculoare': bl.FATADA, 'bloc-vecin': bl.VECIN, 'bloc-nuacasa': bl.VECIN,
  'bloc-treapta': bl.TREAPTA, 'bloc-altatreapta': bl.TREAPTA, 'bloc-scara': bl.INCOTRO, 'bloc-altascara': bl.INCOTRO, 'bloc-balustrada': bl.BALUSTRADA, 'bloc-stramb': bl.BALUSTRADA,
  'bloc-panou': bl.URCA_PANOU, 'bloc-soare': bl.SPRE_SOARE, 'bloc-umbra': bl.SPRE_SOARE, 'bloc-joaca': bl.URME, 'bloc-picioare': bl.URME, 'bloc-pom': bl.RAND, 'bloc-altpom': bl.RAND,
  'bloc-acasa-lumina': bl.LUMINI, 'bloc-gol': bl.LUMINI, 'bloc-pe-drum': bl.PE_DRUM, 'bloc-alt-sens': bl.PE_DRUM, 'bloc-incape': bl.INCARCA, 'bloc-prea-greu': bl.INCARCA, 'bloc-nisip': bl.UMBRA_NISIP, 'bloc-banca': bl.UMBRA_BANCA, 'bloc-frige': bl.UMBRA_NISIP,
  'bloc-loc': bl.LOC_LEAGAN, 'bloc-loveste': bl.LOC_LEAGAN, 'bloc-gard': bl.PUNE_GARD, 'bloc-minge': bl.PUNE_GARD, 'bloc-alee': bl.TRAGE_ALEEA, 'bloc-pana': bl.PANA_CURENT, 'bloc-mai-intai': bl.PANA_CURENT,
  'bloc-etajul': bl.LA_ETAJ, 'bloc-altetajul': bl.LA_ETAJ, 'bloc-vizita': bl.LA_ETAJ, 'bloc-numara': bl.LA_ETAJ,
  'bloc-creste': `${la(-120, 10, 0.8, bl.SCHELET, 'balon-pleaca')}${sageata(-52)}${la(70, 24, 0.62, `${la(0, 14, 1, bl.SCHELET)}${golul(0, -52, 100, 58)}`)}${b.susJos(160, true)}`,

  'drum-cere': drum('strada', GARAJ, CASA),
  'drum-sina': drum('sina', `<g transform="scale(.9)">${vehicul('sina')[0]}</g>`, GARA),
  'drum-apa': drum('apa', PORT, FAR),
  'drum-sosea': `${la(-110, 0, 0.8, peste('apa', 'sosea'), 'balon-pleaca')}${sageata(-10)}${la(110, 0, 0.8, `<g transform="rotate(90)">${bucata('strada', 'drept')}</g>${golul(0, 0, 100, 90)}`)}`,
  'drum-trecere': `${la(-110, 0, 0.8, TRECERE, 'balon-pleaca')}${sageata(-10)}${la(110, 0, 0.8, `<g transform="rotate(90)">${bucata('sina', 'drept')}</g>${golul(0, 0, 100, 100)}`)}`,
  'drum-pod': `${la(-110, 0, 0.8, POD, 'balon-pleaca')}${sageata(-10)}${la(110, 0, 0.8, `<path stroke="#6cc3ea" stroke-width="80" d="M0 -66V66"/>${golul(0, 0, 100, 90)}`)}`,
  'drum-tunel': `${la(-110, 0, 0.8, peste('strada', 'munte'), 'balon-pleaca')}${sageata(-10)}${la(110, 0, 0.8, `${MUNTE}${golul(0, 0, 100, 100)}`)}`,
  'drum-livrare': `${la(-160, 0, 0.8, GARAJ)}${sageata(-84)}${la(0, 4, 0.95, LUCRURI.minge, 'balon-sare')}${sageata(76)}${la(174, 4, 0.72, casuta('minge'))}`,
  'masina-cere': `${la(-120, 0, 1, b.START)}${deget(-116, 12)}${sageata(-22)}${la(108, 4, 1, MASINUTA, 'balon-sare')}`,
  'masina-mergi': `${la(-160, 0, 0.9, MANETA_MICA)}${la(-66, 0, 0.9, b.PEDALA)}${deget(-58, 6)}${sageata(18)}${la(136, 4, 0.9, MASINUTA, 'balon-pleaca')}`,
  'masina-benzina': `${la(-120, 0, 1.5, SEMNE.buson)}${sageata(-34)}${la(104, 4, 1, MASINUTA, 'balon-sare')}`,
  'masina-vaca': `${la(-130, 0, 1.4, SEMNE.claxon)}${deget(-118, 10)}${sageata(-30)}${la(100, -4, 0.9, VACA, 'balon-pleaca')}`,
  'masina-animal': `${la(-130, 0, 1.4, SEMNE.claxon)}${deget(-118, 10)}${sageata(-30)}${la(100, 0, 0.9, OAIE, 'balon-pleaca')}`,
  'masina-ocol': `${la(-140, 0, 1.4, SEMNE.semnal)}${deget(-128, 10)}${sageata(-50)}${la(116, 14, 0.9, '<path d="M-26 30H26V22H15L4 -28H-4L-15 22H-26Z" fill="#f08a1c" stroke="#23404a" stroke-width="5" stroke-linejoin="round"/><path d="M-9 -4H9L12 10H-12Z" fill="#fff"/>')}<path fill="none" stroke="#35a853" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 15" d="M36 30Q50 -44 116 -44T196 30"/>`,
  'masina-ploaie': `${la(-120, 0, 1.4, SEMNE.sterge)}${deget(-110, 12)}${sageata(-26)}${la(108, 10, 0.9, MASINUTA)}<path stroke="#2f7fe0" stroke-width="7" stroke-linecap="round" d="M56 -52L48 -34M92 -58L84 -40M128 -58L120 -40M164 -52L156 -34"/>`,
  'masina-noapte': `${la(-120, 0, 1.4, SEMNE.far)}${deget(-110, 12)}${sageata(-26)}${la(104, 10, 0.85, MASINUTA)}<path d="M176 -54A20 20 0 1 0 190 -22A24 24 0 0 1 176 -54Z" fill="#ffd54a" stroke="#23404a" stroke-width="4" stroke-linejoin="round"/>`,
  'oras-cere': `${la(-130, 0, 0.95, dinOras('casa'))}${deget(-118, 14)}${sageata(-40)}${la(80, 0, 0.62, INTERSECTIE)}${la(48, -32, 0.42, dinOras('bloc'), 'balon-sare')}${la(112, 32, 0.42, dinOras('casa'), 'balon-sare')}`,
  'blocul-cere': `${la(-130, 0, 0.95, SEMNE_BLOC.albastru)}${deget(-118, 14)}${sageata(-40)}${la(80, 22, 0.8, SEMNE_BLOC.crem, 'balon-sare')}${la(80, -20, 0.8, SEMNE_BLOC.caramiziu, 'balon-sare')}`,
  'construiesc-cere': `${la(-130, 10, 0.9, PLATA)}${sageata(-46)}${la(56, 26, 0.8, CUB)}${la(56, -34, 0.8, '<path fill="#e2402f" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M-40 8L4 -58L44 6L-4 24Z"/><path fill="none" stroke="#23404a" stroke-width="5" d="M4 -58L-4 24"/>')}${deget(84, -30)}`,
  ...DESENE_FERMA,
  'robot-cere': robotel(['stanga', 'inainte', 'dreapta'], CASA),
  'robot-ia': `${la(-170, 0, 0.62, ROBOT)}${sageata(-112)}${la(-40, 4, 0.8, LUCRURI.cadou, 'balon-sare')}${la(44, 0, 0.62, cartonas('ia'))}${sageata(104)}${la(174, 0, 0.66, CASA)}`,
  'robot-claxon': `${la(-150, 0, 0.62, ROBOT)}${la(-60, 0, 0.62, cartonas('claxon'), 'balon-sare')}${sageata(0)}${la(110, 0, 0.8, VACA, 'balon-pleaca')}`,
  'robot-iar': robotel(['inainte', 'dreapta', 'iar'], CASA),
  'harta-cere': `${la(-160, 0, 0.75, COPACI)}${deget(-150, 14)}${sageata(-84)}${la(0, 0, 0.8, `<rect class="patrat" style="fill:#a9d58b;fill-opacity:1" x="-64" y="-54" width="128" height="108" rx="18"/>`)}${la(0, 0, 0.6, CASA, 'balon-sare')}${sageata(84)}${la(166, 0, 0.55, MAI_DEPARTE)}`,
  'liber-cere': `${la(-130, 0, 0.7, nod('strada', [0]))}${la(-32, 0, 0.7, nod('strada', [0, 2]))}${la(66, 0, 0.7, nod('strada', [2]))}${deget(74, 8)}${la(166, 0, 0.9, vehicul('strada')[0], 'balon-pleaca')}`,
  'drum-ia': `${la(-160, 0, 0.8, GARAJ)}${sageata(-84)}${la(0, 4, 0.95, PISICA, 'balon-sare')}${sageata(82)}${la(162, 0, 0.8, CASA)}`,
  'drum-peste': `${la(-110, 0, 0.8, peste('strada', 'drum'), 'balon-pleaca')}${la(110, 0, 0.8, nod('strada', [0, 1, 3]), 'balon-pleaca')}`,
  'drum-culege': `${la(-184, 0, 0.6, GARAJ)}${sageata(-126)}${['capsuna', 'cadou', 'minge'].map((f, i) => la(-64 + i * 62, 0, 0.7, LUCRURI[f], 'balon-sare')).join('')}${sageata(112)}${la(182, 0, 0.6, CASA)}`,
  'drum-obstacol': `${la(-90, 0, 0.9, OBSTACOLE.bolovan, 'balon-pleaca')}${deget(-84, 6)}${sageata(-6)}${la(110, 0, 0.8, bucata('strada', 'drept'))}`,
};

// Arată cerința câteva secunde, sus la mijloc, mic: nu acoperă jocul. Nu oprește degetul și dispare la prima atingere.
export function arataCerinta(svg, id) {
  ascundeCerinta(svg);
  if (!CERINTE[id]) return;
  svg.insertAdjacentHTML('beforeend', `<g id="balon" transform="translate(566 ${Y}) scale(${MARIME})"><rect class="balon-fond" x="${-LAT / 2}" y="-66" width="${LAT}" height="132" rx="38"/>${CERINTE[id]}</g>`);
  const balon = svg.querySelector('#balon');
  gsap.timeline().from(balon, { opacity: 0, duration: 0.25 }).to(balon, { opacity: 0, duration: 0.4, delay: 3, onComplete: () => balon.remove() });
  const misca = (clasa, altele) => { const el = balon.querySelectorAll(clasa); if (el.length) gsap.to(el, altele); };
  misca('.balon-pleaca', { x: 14, duration: 0.45, repeat: 9, yoyo: true, stagger: 0.12, ease: 'sine.inOut' });
  misca('.balon-deget', { y: -16, duration: 0.4, repeat: 11, yoyo: true, ease: 'sine.inOut' });
  misca('.balon-pic', { y: -14, duration: 0.6, repeat: 7, yoyo: true, stagger: 0.15, ease: 'sine.inOut' });
  misca('.balon-sare', { y: -26, duration: 0.35, repeat: 13, yoyo: true, ease: 'power1.out' });
}
export const ascundeCerinta = (svg) => svg.querySelector('#balon')?.remove();
