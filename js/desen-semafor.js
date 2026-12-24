// Desenele de la „Semafor”: mașinile văzute de sus (botul spre dreapta), intersecția și semafoarele.
import { MASINUTE } from './desen-drum.js';
import { CX, CY, DRUM, STOP, LUNGIME } from './intersectie.js';

const MARE = 1.6; // mașinuțele din „Traseul meu”, mărite
const mica = (i) => `<g transform="scale(${MARE})">${MASINUTE[i].desen}</g>`;
const girofar = (x) => `<g transform="translate(${x} 0)"><rect fill="#23404a" x="-9" y="-27" width="18" height="54" rx="7"/>
  <rect class="girofar-a" fill="#3b82f6" x="-6" y="-23" width="12" height="21" rx="4"/><rect class="girofar-b" fill="#3b82f6" x="-6" y="2" width="12" height="21" rx="4"/></g>`;

const POLITIE = `<g transform="scale(${MARE})">${MASINUTE[0].desen.replaceAll('#2f63c1', '#f4f6f7')}</g>
  <path fill="none" stroke="#1d4ed8" stroke-width="9" d="M-52 -27H40M-52 27H40"/>${girofar(-12)}`;
const POMPIERI = `${[-58, 14, 62].map((x) => `<rect fill="#23303a" x="${x - 17}" y="-34" width="34" height="68" rx="9"/>`).join('')}
  <rect fill="#d8342a" stroke="#8d1c15" stroke-width="3" x="-90" y="-29" width="180" height="58" rx="10"/>
  <rect class="parbriz" x="66" y="-22" width="14" height="44" rx="5"/>
  <path fill="none" stroke="#dfe6e8" stroke-width="5" d="M-80 -13H28M-80 13H28${[-72, -54, -36, -18, 0, 18].map((x) => `M${x} -13V13`).join('')}"/>${girofar(46)}`;

const CULORI_AUTO = [0, 1, 3];
export const vehicul = (fel, id) => fel === 'politie' ? POLITIE : fel === 'pompieri' ? POMPIERI : mica(CULORI_AUTO[id % 3]);

// Zona de atins a unei mașini: toată, cu puțin în plus.
export const zona = (fel) => `<rect fill="transparent" x="${-LUNGIME[fel] / 2}" y="-40" width="${LUNGIME[fel]}" height="80"/>`;

const copac = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6aa84f"/><circle cx="${x - r / 4}" cy="${y - r / 4}" r="${r * 0.6}" fill="#82bd63"/>`;
const casa = (x, y, culoare) => `<g transform="translate(${x} ${y})"><rect x="-52" y="-42" width="104" height="84" rx="8" fill="${culoare}"/><path d="M-52 0H52" stroke="#23404a" stroke-width="4" opacity=".35"/></g>`;

export const FOND = `<rect x="-2000" y="-1500" width="5200" height="4000" fill="#cfe9b9"/>
  <rect fill="#8b949a" x="-2000" y="${CY - DRUM}" width="5200" height="${2 * DRUM}"/><rect fill="#8b949a" x="${CX - DRUM}" y="-1500" width="${2 * DRUM}" height="4000"/>
  <path fill="none" stroke="#eef2f3" stroke-width="4" stroke-dasharray="22 20" d="M0 ${CY}H${CX - STOP - 30}M${CX + STOP + 30} ${CY}H1133M${CX} 0V${CY - STOP - 30}M${CX} ${CY + STOP + 30}V744"/>
  ${casa(210, 200, '#e8a06a')}${casa(380, 196, '#d8c07a')}${casa(1040, 620, '#9fbcd0')}
  ${copac(120, 620, 46)}${copac(230, 670, 34)}${copac(420, 610, 40)}${copac(90, 200, 34)}${copac(520, 190, 30)}${copac(940, 640, 36)}${copac(1070, 130, 42)}`;

// Liniile de oprire se colorează odată cu semaforul direcției lor: se vede cine are voie.
const bara = (axa, x, y, w, h) => `<rect class="oprire-${axa}" fill="#e2402f" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
export const OPRIRI = `${bara('h', CX - STOP, CY, 10, DRUM)}${bara('h', CX + STOP - 10, CY - DRUM, 10, DRUM)}${bara('v', CX, CY + STOP - 10, DRUM, 10)}${bara('v', CX - DRUM, CY - STOP, DRUM, 10)}`;

// Trecerile de pietoni: dungi de-a lungul mersului mașinilor, câte una pe fiecare braț.
const dungi = (x, y, culcate) => Array.from({ length: 6 }, (_, i) => `<rect x="${culcate ? x : x + 6 + i * 26}" y="${culcate ? y + 6 + i * 26 : y}" width="${culcate ? 32 : 16}" height="${culcate ? 16 : 32}" rx="3"/>`).join('');
export const ZEBRE = `<g fill="#eef2f3">${dungi(CX - 116, CY - DRUM, true)}${dungi(CX + 84, CY - DRUM, true)}${dungi(CX - DRUM, CY - 116)}${dungi(CX - DRUM, CY + 84)}</g>`;

// De unde pornește și unde ajunge un om, pe fiecare zebră: fiecare din alt colț, ca să nu stea unul peste altul.
export const TRECERI = {
  w: [[CX - 100, CY - 104], [CX - 100, CY + 104]], e: [[CX + 100, CY + 104], [CX + 100, CY - 104]],
  n: [[CX + 104, CY - 100], [CX - 104, CY - 100]], s: [[CX - 104, CY + 100], [CX + 104, CY + 100]],
};
// Văzuți de sus, cu fața spre +x.
const om = (haina, par, m) => `<g transform="scale(${m * 1.6})"><ellipse fill="${haina}" stroke="#23404a" stroke-width="2.5" rx="11" ry="20"/><circle fill="${par}" stroke="#23404a" stroke-width="2.5" r="11"/><circle fill="#f1c7a0" cx="7" r="5"/></g>`;
export const PIETONI = {
  copil: om('#e8463a', '#6b4a33', 0.95),
  bunica: `<path stroke="#6b4a33" stroke-width="6" stroke-linecap="round" d="M12 28L42 40"/>${om('#8a5bb0', '#d9dde0', 1.1)}`,
  // câinele așteaptă în spate, pe trotuar, și o ia înainte când pornesc (`scena` îl mută)
  caine: `<path class="lesa" stroke="#23404a" stroke-width="3" fill="none" d="M0 0H-34"/><g class="caine" transform="translate(-34 0) scale(1.6)"><ellipse fill="#c98b4a" stroke="#23404a" stroke-width="2" rx="12" ry="7"/><circle fill="#c98b4a" stroke="#23404a" stroke-width="2" cx="12" r="6"/></g>${om('#2f8f5b', '#2b2b2b', 1.05)}`,
};

export const LAMPI = { rosu: '#e2402f', galben: '#ffc42e', verde: '#34c759' };
export const SEMAFOARE = { h: { x: CX - 190, y: CY + 190 }, v: { x: CX + 190, y: CY - 180 }, p: { x: CX + 190, y: CY + 190 } };
const SAGEATA = { h: 'M-24 0H24M-14 -10L-25 0L-14 10M14 -10L25 0L14 10', v: 'M0 -24V24M-10 -14L0 -25L10 -14M-10 14L0 25L10 14', p: 'M2 -20a3 3 0 1 0 .1 0M0 -8L-2 6L-11 21M-2 6L8 12L10 22M-1 -6L-12 1M0 -5L12 0' };
export const semafor = (axa) => `<g transform="translate(${SEMAFOARE[axa].x} ${SEMAFOARE[axa].y})"><g class="piesa semafor" data-axa="${axa}" role="button" aria-label="Semaforul">
  <rect fill="transparent" x="-75" y="-112" width="150" height="224"/>
  <rect fill="#23404a" x="-42" y="-108" width="84" height="164" rx="30"/>
  ${Object.keys(LAMPI).map((l, i) => (axa === 'p' && l === 'galben' ? '' : `<circle class="lampa ${l}" cy="${-76 + i * 50}" r="21" fill="${LAMPI[l]}"/>`)).join('')}
  <circle fill="#fff" cy="84" r="33"/><path fill="none" stroke="#23404a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 84)" d="${SAGEATA[axa]}"/></g></g>`;
