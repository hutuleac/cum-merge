// Cerințele ca desene, pentru jocul fără voce: ce iei → unde îl pui. Aceleași id-uri ca replicile.
import { desenRoata, MASINA } from './scene/roti.js';
import { roataSus } from './desen-sus.js';
import { bucata, vehicul, TRECERE, GARAJ, CASA, GARA, VACA } from './desen-drum.js';
import { MANA } from './desen.js';

const X = 566, Y = 76, LAT = 480;
const la = (x, y, s, desen, clasa = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${clasa}">${desen}</g></g>`;
const SAGEATA = '<path class="balon-sageata" d="M-26 0H22M6 -16L24 0L6 16"/>';
const DEGET = MANA.replace(' id="mana"', '');
const degetul = (x, y) => la(x, y, 0.42, DEGET, 'balon-deget');

// Trei roți diferite, ca să nu arate care e cea bună.
const ROTI = ['patrata', 'rotunda', 'triunghi'].map((f, i) => la(-198 + i * 56, 0, 0.38, desenRoata(f), 'balon-pleaca')).join('');
const FARA_ROTI = MASINA.replaceAll(' id="', ' data-id="').replace(/<g data-id="mirat">[\s\S]*?<\/g>/, '');
const loc = (x, y, plin) => `<rect class="${plin ? 'balon-plin' : 'balon-gol'}" x="${x - 26}" y="${y - 14}" width="52" height="28" rx="9"/>`;
const LADA = '<rect class="lada" x="-46" y="-40" width="92" height="80" rx="10"/><rect class="balon-gol" x="-28" y="-26" width="56" height="52" rx="10"/>';
// `sus` și `jos`: locurile de pe cele două părți ale vehiculului; true = roata e pusă.
const sasiu = (sus, jos) => `<rect class="balon-sasiu" x="-105" y="-26" width="210" height="52" rx="14"/>${[sus, jos].map((r, i) => r.map((plin, k) => loc((k - 1) * 66, i ? 40 : -40, plin)).join('')).join('')}`;
const numarate = (n) => Array.from({ length: n }, (_, i) => loc(-108 + ((i % 3) - 1) * 62, n > 3 ? (i < 3 ? -20 : 20) : 0, true)).join('');

const roti = `${ROTI}${la(-8, 0, 1, SAGEATA)}${la(132, 20, 0.36, FARA_ROTI)}`;
const drum = (tip, start, final) => `${la(-168, 0, 0.8, start)}${['drept', 'drept'].map((f, i) => la(-60 + i * 92, 6, 0.6, bucata(tip, f), 'balon-pleaca')).join('')}${la(166, 0, 0.8, final)}`;
const unde = (n) => `${numarate(n)}${la(28, 0, 1, SAGEATA)}${la(142, 0, 1.1, LADA)}`;
const numara = `${la(0, -16, 0.8, sasiu([false, false, false], [true, true, false]))}${degetul(53, 20)}`;

export const CERINTE = {
  'roti-cere': roti, 'roti-altele': roti, 'roti-compara': roti,
  // Aici se caută roata care sare: mașina e în aer, peste valuri.
  'roti-cere-salt': `${ROTI}${la(-8, 0, 1, SAGEATA)}<path class="balon-val" d="M62 42q17 -24 35 0t35 0t35 0t35 0"/>${la(132, 6, 0.27, `<g transform="rotate(-12)">${FARA_ROTI}</g>`, 'balon-sare')}`,
  'cate-alege': `${la(-120, 0, 1, roataSus(), 'balon-pleaca')}${la(-30, 0, 1, SAGEATA)}${la(110, 0, 0.9, sasiu([false, false, false], [false, false, false]))}`,
  'cate-numara': numara, 'cate-parte': numara,
  'cate-unde-3': unde(3), 'cate-unde-4': unde(4), 'cate-unde-5': unde(5), 'cate-unde-6': unde(6),
  'cate-cealalta': `${la(-150, -30, 0.9, roataSus(), 'balon-pleaca')}${la(-66, -30, 1, SAGEATA)}${la(90, 0, 0.95, sasiu([false, false, false], [true, true, true]))}`,
  'total-cate': `${la(-110, 0, 0.85, sasiu([true, true, true], [true, true, true]))}${la(28, 0, 1, SAGEATA)}${la(142, 0, 1.1, LADA)}`,
  'drum-cere': drum('strada', `${GARAJ}`, CASA),
  'drum-sina': drum('sina', `<g transform="scale(.9)">${vehicul('sina')[0]}</g>`, GARA),
  'drum-trecere': `${la(-110, 0, 0.8, TRECERE, 'balon-pleaca')}${la(-10, 0, 1, SAGEATA)}${la(110, 0, 0.8, `<g transform="rotate(90)">${bucata('sina', 'drept')}</g><rect class="balon-gol" x="-50" y="-50" width="100" height="100" rx="14"/>`)}`,
  'drum-vaca': `${la(0, -4, 1, VACA)}${degetul(20, 6)}`,
};

// Arată cerința câteva secunde, sus, între butoane. Nu oprește degetul și dispare la prima atingere.
export function arataCerinta(svg, id) {
  ascundeCerinta(svg);
  if (!CERINTE[id]) return;
  svg.insertAdjacentHTML('beforeend', `<g id="balon" transform="translate(${X} ${Y})"><rect class="balon-fond" x="${-LAT / 2}" y="-66" width="${LAT}" height="132" rx="38"/>${CERINTE[id]}</g>`);
  const balon = svg.querySelector('#balon');
  gsap.timeline().from(balon, { opacity: 0, duration: 0.25 }).to(balon, { opacity: 0, duration: 0.4, delay: 4.5, onComplete: () => balon.remove() });
  const misca = (clasa, altele) => { const el = balon.querySelectorAll(clasa); if (el.length) gsap.to(el, altele); };
  misca('.balon-pleaca', { x: 14, duration: 0.45, repeat: 9, yoyo: true, stagger: 0.12, ease: 'sine.inOut' });
  misca('.balon-deget', { y: -16, duration: 0.4, repeat: 11, yoyo: true, ease: 'sine.inOut' });
  misca('.balon-sare', { y: -26, duration: 0.35, repeat: 13, yoyo: true, ease: 'power1.out' });
}
export const ascundeCerinta = (svg) => svg.querySelector('#balon')?.remove();
