// Desenele alegerilor: pălăriile ursului, abțibildurile, ce se agață la convoi, cutia de vopsea. Fără id-uri.
const L = 'stroke="#23404a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';

// Pe capul ursului din lateral (`URS`), cu mijlocul în (-18, -190).
const PALARII = {
  sapca: '<path class="sapca" d="M-58 -188 Q-56 -224 -18 -224 Q20 -224 22 -190Z"/><path class="cozoroc" d="M8 -196 H50 Q54 -186 44 -186 H8Z"/>',
  coroana: `<path fill="#ffc42e" ${L} d="M-54 -186L-62 -232L-38 -212L-18 -244L2 -212L26 -232L18 -186Z"/><circle cx="-18" cy="-200" r="6" fill="#e2402f"/><circle cx="-42" cy="-198" r="4.5" fill="#2f7fe0"/><circle cx="6" cy="-198" r="4.5" fill="#2f7fe0"/>`,
  casca: `<path fill="#ffd021" ${L} d="M-60 -190Q-60 -234 -18 -234Q24 -234 24 -190Z"/><path fill="#ffe27a" ${L} d="M-28 -234H-8V-190H-28Z"/><path fill="#ffd021" ${L} d="M-68 -194H46Q50 -184 40 -184H-62Q-70 -184 -68 -194Z"/>`,
  caciula: `<path fill="#2f7fe0" ${L} d="M-56 -194Q-54 -238 -18 -238Q18 -238 20 -194Z"/><path fill="none" stroke="#fff" stroke-width="6" d="M-50 -214Q-18 -226 14 -214"/><rect fill="#fff" ${L} x="-64" y="-202" width="92" height="20" rx="10"/><circle fill="#fff" ${L} cx="-18" cy="-244" r="13"/>`,
  joben: `<path fill="#3a3f55" ${L} d="M-44 -192L-50 -250H14L8 -192Z"/><path fill="#e2402f" d="M-46 -204L-47 -218H11L9.500 -204Z"/><path fill="#3a3f55" ${L} d="M-70 -196H34Q38 -184 28 -184H-64Q-74 -184 -70 -196Z"/>`,
  floare: `${[0, 72, 144, 216, 288].map((u) => `<circle fill="#f08cc0" ${L} cx="${(-18 + 20 * Math.sin((u * Math.PI) / 180)).toFixed(1)}" cy="${(-214 - 20 * Math.cos((u * Math.PI) / 180)).toFixed(1)}" r="14"/>`).join('')}<circle fill="#ffc42e" ${L} cx="-18" cy="-214" r="12"/>`,
};
// Pe ușa mașinii din lateral, în jurul lui (0, 0), de cel mult 34 în fiecare parte.
const LIPITE = {
  stea: `<path fill="#ffd84d" ${L} d="M0 -32L9 -11L32 -10L14 5L20 28L0 15L-20 28L-14 5L-32 -10L-9 -11Z"/>`,
  inima: `<path fill="#ff5d73" ${L} d="M0 28Q-40 0 -28 -20Q-14 -36 0 -14Q14 -36 28 -20Q40 0 0 28Z"/>`,
  fulger: `<path fill="#ffd84d" ${L} d="M8 -34L-22 6H-4L-10 34L22 -8H4Z"/>`,
  floare: `${[0, 60, 120, 180, 240, 300].map((u) => `<circle fill="#fff" ${L} cx="${(18 * Math.sin((u * Math.PI) / 180)).toFixed(1)}" cy="${(-18 * Math.cos((u * Math.PI) / 180)).toFixed(1)}" r="11"/>`).join('')}<circle fill="#ffc42e" ${L} r="11"/>`,
  curcubeu: [['#e2402f', 32], ['#ffc42e', 24], ['#3fa860', 16], ['#2f7fe0', 8]].map(([c, r]) => `<path fill="none" stroke="${c}" stroke-width="8" d="M${-r} 18A${r} ${r} 0 0 1 ${r} 18"/>`).join(''),
  flacara: `<path fill="#ff6a13" ${L} d="M-30 26Q-40 -8 -14 -24Q-14 -8 -4 -14Q-6 -32 10 -38Q8 -20 22 -12Q38 4 28 26Z"/><path fill="#ffd84d" d="M-14 24Q-20 2 -4 -4Q0 6 6 -2Q18 10 14 24Z"/>`,
};
// Se agață în spatele ultimului vehicul din șir: prins în (0, 0), flutură spre dreapta.
const COZI = {
  steag: `<path ${L} fill="none" d="M0 0V-66"/><path fill="#e2402f" ${L} d="M0 -66Q18 -76 34 -66T64 -66V-34Q48 -24 34 -34T0 -34Z"/>`,
  zmeu: `<path ${L} fill="none" d="M0 0Q20 -10 30 -44"/><path fill="#ffc42e" ${L} d="M44 -92L66 -62L38 -30L20 -66Z"/><path stroke="#e2402f" stroke-width="4" d="M44 -92L38 -30M20 -66L66 -62"/>`,
  panglici: ['#e2402f', '#ffc42e', '#2f7fe0'].map((c, i) => `<path fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" d="M0 ${-6 - i * 10}q12 -14 24 0t24 0t20 0"/>`).join(''),
  clopot: `<path ${L} fill="none" d="M0 -22H24"/><path fill="#ffc42e" ${L} d="M24 -22Q40 -22 42 2L50 14H-2L6 2Q8 -22 24 -22Z"/><circle fill="#a87808" cx="24" cy="18" r="6"/>`,
  felinar: `<path ${L} fill="none" d="M0 -30H24V-18"/><path fill="#ffe98a" ${L} d="M10 -18H38V18H10Z"/><path fill="#e2402f" ${L} d="M6 -18L24 -32L42 -18ZM8 18H40V26H8Z"/>`,
  fanion: `<path ${L} fill="none" d="M0 -36Q34 -26 70 -40"/>${['#e2402f', '#ffc42e', '#3fa860'].map((c, i) => `<path fill="${c}" ${L} d="M${8 + i * 20} ${-32 + (i % 2) * 2}h17l-8 24Z"/>`).join('')}`,
};

const toate = (clasa, desene) => Object.entries(desene).map(([id, d]) => `<g class="${clasa} ${clasa}-${id}">${d}</g>`).join('');
export const PE_CAP = toate('pe-cap', PALARII); // toate sunt în desen; CSS o arată pe cea aleasă
export const PE_USA = `<g transform="translate(12 -50)">${toate('pe-usa', LIPITE)}</g>`;
export const coada = (id) => COZI[id];

export const cutie = (c) => `<path fill="none" ${L} d="M-38 -26Q0 -78 38 -26"/><path fill="#dfe6e9" ${L} d="M-40 -26L-34 48H34L40 -26Z"/><path fill="${c}" ${L} d="M-40 -26Q0 -44 40 -26Q42 -12 28 -12V8Q22 18 16 8V-10H-4V24Q-10 34 -16 24V-10Q-42 -10 -40 -26Z"/>`;
// O variantă, cât un cartonaș de 140.
export const varianta = (fel, v) => (v.culoare ? cutie(v.culoare)
  : fel === 'palarie' ? `<g transform="translate(18 222)">${PALARII[v.id]}</g>`
    : fel === 'abtibild' ? `<g transform="scale(1.5)">${LIPITE[v.id]}</g>` : `<g transform="translate(${v.id === 'zmeu' ? -56 : -34} ${{ steag: 44, zmeu: 58, panglici: 24, clopot: 2, felinar: 6, fanion: 34 }[v.id]}) scale(1.25)">${COZI[v.id]}</g>`);
