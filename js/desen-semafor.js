// Desenele de la „Semafor”: mașinile văzute de sus (botul spre dreapta), intersecția și semafoarele.
import { VOPSEA } from './desen-sus.js';
import { MASINUTE } from './desen-drum.js';
import { K, CX, CY, DRUM, STOP, LARGA, LUNGIME } from './intersectie.js';

const MARE = 1.6; // mașinuțele din „Traseul meu”, mărite
const mica = (i) => `<g transform="scale(${MARE})">${MASINUTE[i].desen}</g>`;
const girofar = (x) => `<g transform="translate(${x} 0)"><rect fill="#23404a" x="-9" y="-27" width="18" height="54" rx="7"/>
  <rect class="girofar-a" fill="#3b82f6" x="-6" y="-23" width="12" height="21" rx="4"/><rect class="girofar-b" fill="#3b82f6" x="-6" y="2" width="12" height="21" rx="4"/></g>`;

const POLITIE = `<g transform="scale(${MARE})">${MASINUTE[0].desen.replaceAll(VOPSEA, '#f4f6f7')}</g>
  <path fill="none" stroke="#1d4ed8" stroke-width="9" d="M-52 -27H40M-52 27H40"/>${girofar(-12)}`;
const POMPIERI = `${[-58, 14, 62].map((x) => `<rect fill="#23303a" x="${x - 17}" y="-34" width="34" height="68" rx="9"/>`).join('')}
  <rect fill="#d8342a" stroke="#8d1c15" stroke-width="3" x="-90" y="-29" width="180" height="58" rx="10"/>
  <rect class="parbriz" x="66" y="-22" width="14" height="44" rx="5"/>
  <path fill="none" stroke="#dfe6e8" stroke-width="5" d="M-80 -13H28M-80 13H28${[-72, -54, -36, -18, 0, 18].map((x) => `M${x} -13V13`).join('')}"/>${girofar(46)}`;

const CULORI_AUTO = [0, 1, 3];
export const vehicul = (fel, id) => fel === 'politie' ? POLITIE : fel === 'pompieri' ? POMPIERI : mica(CULORI_AUTO[id % 3]);

// Zona de atins a unei mașini: cel puțin 128 × 128 px pe ecran. Zonele vecine se suprapun; scena alege mașina cea mai apropiată de deget.
export const LAT_ZONA = Math.ceil(128 / K);
export const zona = (fel) => { const l = Math.max(LAT_ZONA, LUNGIME[fel]); return `<rect class="zona" fill="transparent" x="${-l / 2}" y="${-LAT_ZONA / 2}" width="${l}" height="${LAT_ZONA}"/>`; };

const copac = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#6aa84f"/><circle cx="${x - r / 4}" cy="${y - r / 4}" r="${r * 0.6}" fill="#82bd63"/>`;
const casa = (x, y, culoare) => `<g transform="translate(${x} ${y})"><rect x="-52" y="-42" width="104" height="84" rx="8" fill="${culoare}"/><path d="M-52 0H52" stroke="#23404a" stroke-width="4" opacity=".35"/></g>`;

// Colțul dintre două drumuri, rotunjit: `sx`, `sy` spun încotro e iarba.
const colt = (x, y, sx, sy, r = 26) => `<path fill="#8b949a" d="M${x} ${y}H${x + sx * r}Q${x} ${y} ${x} ${y + sy * r}Z"/>`;
const SPRE_DREAPTA = 'M0 34V4Q0 -14 18 -14H24M12 -28L27 -14L12 0';
export const fond = (st) => {
  const { e, w, n, s } = st.benzi, est = st.dreapta ? LARGA : 0, xd = CX + DRUM + LARGA / 2;
  return `<rect x="-2000" y="-1500" width="5600" height="4400" fill="#cfe9b9"/>
  <rect fill="#8b949a" x="-2000" y="${CY - DRUM}" width="5600" height="${2 * DRUM}"/><rect fill="#8b949a" x="${CX - DRUM}" y="-1500" width="${2 * DRUM}" height="4400"/>
  ${est ? `<rect fill="#8b949a" x="${CX + DRUM - 1}" y="${CY}" width="${est + 1}" height="3000"/><path fill="none" stroke="#eef2f3" stroke-width="5" d="M${CX + DRUM} ${n.y}V3000"/>
  ${[60, 210].map((d) => `<path fill="none" stroke="#eef2f3" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" transform="translate(${xd - 8} ${n.y + d})" d="${SPRE_DREAPTA}"/>`).join('')}` : ''}
  ${colt(CX - DRUM, CY - DRUM, -1, -1)}${colt(CX + DRUM, CY - DRUM, 1, -1)}${colt(CX - DRUM, CY + DRUM, -1, 1)}${colt(CX + DRUM + est, CY + DRUM, 1, 1)}
  <path fill="none" stroke="#eef2f3" stroke-width="5" stroke-dasharray="26 24" d="M${e.x - 24} ${CY}H-2000M${w.x + 24} ${CY}H3600M${CX} ${s.y - 24}V-1500M${CX} ${n.y + 24}V2900"/>
  ${casa(140, 214, '#e8a06a')}${casa(318, 226, '#d8c07a')}${st.pietoni.length ? '' : casa(1190, 720, '#9fbcd0')}
  ${copac(446, 250, 38)}${copac(1084, 116, 40)}${copac(1230, 150, 48)}${copac(1130, 240, 30)}${copac(1110, 620, 36)}${copac(1060, 780, 44)}`;
};

// Liniile de oprire se colorează odată cu semaforul direcției lor: se vede cine are voie.
const bara = (axa, x, y, w, h) => `<rect class="oprire-${axa}" fill="#e2402f" x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>`;
export const opriri = ({ benzi: { e, w, n, s } }) => `${bara('h', e.x, CY + 3, 12, DRUM - 6)}${bara('h', w.x - 12, CY - DRUM + 3, 12, DRUM - 6)}${bara('v', CX + 3, n.y - 12, DRUM - 6, 12)}${bara('v', CX - DRUM + 3, s.y, DRUM - 6, 12)}`;

// Trecerile de pietoni: dungi de-a lungul mersului mașinilor, câte una pe fiecare braț. Brațul din dreapta începe mai încolo când e bandă de dreapta.
const LA_ZEBRA = STOP + 4, est = (st) => LA_ZEBRA + (st.dreapta ? LARGA : 0);
const dungi = (x, y, culcate) => Array.from({ length: 9 }, (_, i) => `<rect x="${culcate ? x - 16 : x + 5 + i * 26.6}" y="${culcate ? y + 5 + i * 26.6 : y - 16}" width="${culcate ? 32 : 17}" height="${culcate ? 17 : 32}" rx="3"/>`).join('');
export const zebre = (st) => `<g fill="#eef2f3">${dungi(CX - LA_ZEBRA, CY - DRUM, true)}${dungi(CX + est(st), CY - DRUM, true)}${dungi(CX - DRUM, CY - LA_ZEBRA)}${st.dreapta ? '' : dungi(CX - DRUM, CY + LA_ZEBRA)}</g>`;

// De unde pornește și unde ajunge un om, pe fiecare zebră: fiecare din alt colț, ca să nu stea unul peste altul.
const T = DRUM + 24;
export const treceri = (st) => ({
  w: [[CX - LA_ZEBRA, CY - T], [CX - LA_ZEBRA, CY + T]], e: [[CX + est(st), CY + T], [CX + est(st), CY - T]],
  n: [[CX + T, CY - LA_ZEBRA], [CX - T, CY - LA_ZEBRA]], s: [[CX - T, CY + LA_ZEBRA], [CX + T, CY + LA_ZEBRA]],
});
// Văzuți de sus, cu fața spre +x.
const om = (haina, par, m) => `<g transform="scale(${m * 1.6})"><ellipse fill="${haina}" stroke="#23404a" stroke-width="2.5" rx="11" ry="20"/><circle fill="${par}" stroke="#23404a" stroke-width="2.5" r="11"/><circle fill="#f1c7a0" cx="7" r="5"/></g>`;
export const PIETONI = {
  copil: om('#e8463a', '#6b4a33', 0.95),
  bunica: `<path stroke="#6b4a33" stroke-width="6" stroke-linecap="round" d="M12 28L42 40"/>${om('#8a5bb0', '#d9dde0', 1.1)}`,
  // câinele așteaptă în spate, pe trotuar, și o ia înainte când pornesc (`scena` îl mută)
  caine: `<path class="lesa" stroke="#23404a" stroke-width="3" fill="none" d="M0 0H-34"/><g class="caine" transform="translate(-34 0) scale(1.6)"><ellipse fill="#c98b4a" stroke="#23404a" stroke-width="2" rx="12" ry="7"/><circle fill="#c98b4a" stroke="#23404a" stroke-width="2" cx="12" r="6"/></g>${om('#2f8f5b', '#2b2b2b', 1.05)}`,
};

export const LAMPI = { rosu: '#e2402f', galben: '#ffc42e', verde: '#34c759' };
// Semafoarele copilului: plăci mari, jos: mașinile lângă butonul din stânga, oamenii în dreapta drumului. Desenul de pe ele spune cine pornește.
const PLACI = { h: 192, v: 348, p: 1229 }, PLACA_Y = 708;
export const SEMAFOARE = Object.fromEntries(Object.entries(PLACI).map(([axa, x]) => [axa, { x: x * K, y: (PLACA_Y - 20) * K }])); // pe ecran, pentru mână
const cine = {
  h: `<rect fill="#8b949a" x="-64" y="-26" width="128" height="52"/><path stroke="#eef2f3" stroke-width="3" stroke-dasharray="10 8" d="M-64 26H64M-64 -26H64"/><g transform="scale(.78)">${mica(0)}</g>`,
  v: `<rect fill="#8b949a" x="-28" y="-46" width="56" height="92"/><path stroke="#eef2f3" stroke-width="3" stroke-dasharray="10 8" d="M-28 -46V46M28 -46V46"/><g transform="rotate(-90) scale(.66)">${mica(1)}</g>`,
  p: `<rect fill="#8b949a" x="-64" y="-46" width="128" height="92"/><g fill="#eef2f3">${[-58, -34, -10, 14, 38].map((x) => `<rect x="${x}" y="-34" width="14" height="68" rx="3"/>`).join('')}</g><g transform="scale(1.25)">${PIETONI.copil}</g>`,
};
const lampi = (axa, r, pas) => Object.keys(LAMPI).map((l, i) => (axa === 'p' && l === 'galben' ? '' : `<circle fill="#3b5963" cy="${(i - 1) * pas}" r="${r}"/><circle class="lampa ${l}" cy="${(i - 1) * pas}" r="${r}" style="fill:${LAMPI[l]}"/>`)).join('');
export const semafor = (axa) => `<g transform="translate(${PLACI[axa]} ${PLACA_Y})"><g class="piesa semafor" data-axa="${axa}" role="button" aria-label="Semaforul">
  <rect fill="#23404a" x="-74" y="-142" width="148" height="284" rx="26"/><g transform="translate(0 -46)">${lampi(axa, 27, 60)}</g>
  <clipPath id="placa-${axa}"><rect x="-64" y="-46" width="128" height="92" rx="14"/></clipPath><g transform="translate(0 86)" clip-path="url(#placa-${axa})"><rect fill="#cfe9b9" x="-64" y="-46" width="128" height="92"/>${cine[axa]}</g></g></g>`;
// Semafoarele adevărate, mici, lângă fiecare linie de oprire; arată la fel și se pot atinge.
const stalp = (axa, x, y, langa = '') => `<g transform="translate(${x} ${y})"><g class="piesa semafor" data-axa="${axa}"><circle fill="transparent" r="58"/><rect fill="#23404a" x="-15" y="-41" width="30" height="82" rx="10"/>${lampi(axa, 10, 25)}${langa}</g></g>`;
export const stalpi = ({ benzi: { e, w, n, s }, dreapta, retras }) => `${stalp('h', e.x - 10 - retras, CY + DRUM + 46)}${stalp('h', w.x + 10 + retras, CY - DRUM - 46)}${stalp('v', CX - DRUM - 28, s.y - 44)}
  ${stalp('v', CX + DRUM + (dreapta ? LARGA : 0) + 28, n.y + 44, dreapta ? '<rect fill="#23404a" x="17" y="-2" width="46" height="43" rx="9"/><path class="sageata-verde" fill="none" stroke="#34e06a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M27 20H52M42 10L53 20L42 30"/>' : '')}`;
