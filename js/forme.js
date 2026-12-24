// „Din plat în 3D”: formele plate, cum devin corpuri și rundele. Fără DOM, fără three.js.
// Trei feluri: `trage` (forma culcată crește în sus), `pliaza` (fețele se ridică pe muchii), `invarte` (forma se rotește în jurul axei).
const cercul = (r, n = 96) => Array.from({ length: n }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]);

// Culcate pe masă, în jurul mijlocului de greutate; `inalt`: cât se trag în sus. Metri.
const L3 = 1.7, H3 = (L3 * Math.sqrt(3)) / 2;
export const TRASE = {
  patrat: { puncte: [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]], inalt: 1.5, culoare: '#f0a02c' },
  cerc: { puncte: cercul(0.75), inalt: 1.8, culoare: '#2f7fe0' },
  dreptunghi: { puncte: [[-1.4, -0.6], [1.4, -0.6], [1.4, 0.6], [-1.4, 0.6]], inalt: 1.2, culoare: '#e2572f' },
  triunghi: { puncte: [[-L3 / 2, -H3 / 3], [L3 / 2, -H3 / 3], [0, (2 * H3) / 3]], inalt: 2.1, culoare: '#3fa860' },
  romb: { puncte: [[0, -0.6], [0.95, 0], [0, 0.6], [-0.95, 0]], inalt: 1.5, culoare: '#8a5bb0' },
};

// Conturul de lângă axă: puncte [rază, înălțime], de jos în sus.
const RB = 0.95;
export const INVARTITE = {
  triunghi: { profil: [[0, 0], [0.8, 0], [0, 1.9]], culoare: '#f2690d' },
  semicerc: { profil: Array.from({ length: 41 }, (_, i) => { const a = (i * Math.PI) / 40; return [i % 40 ? RB * Math.sin(a) : 0, RB - RB * Math.cos(a)]; }), culoare: '#e2402f' },
  dreptunghi: { profil: [[0, 0], [0.75, 0], [0.75, 1.7], [0, 1.7]], culoare: '#2f7fe0' },
};

// Desfășuratele: o bază cu latura `latura` și fețe prinse de muchiile ei. `la`: direcția muchiei (sferturi de tură); `peste`: fața de care se prinde capacul.
export const PIRAMIDA = { latura: 1.7, inalt: 1.4 };
export const inclinata = ({ latura, inalt }) => Math.hypot(inalt, latura / 2);
export const PLIATE = {
  cruce: { latura: 1.4, unghi: Math.PI / 2, fete: [{ la: 0 }, { la: 1 }, { la: 2 }, { la: 3 }, { la: 0, peste: 0 }], culoare: '#e2402f' },
  // Fața pleacă din culcat și trece de verticală, până când vârful ajunge deasupra mijlocului.
  stea: { latura: PIRAMIDA.latura, inalta: inclinata(PIRAMIDA), unghi: Math.PI - Math.atan2(PIRAMIDA.inalt, PIRAMIDA.latura / 2), fete: [{ la: 0 }, { la: 1 }, { la: 2 }, { la: 3 }], culoare: '#c4532f' },
};
// Vârful unei fețe prinse la `latura / 2` de mijloc, ridicată cu `unghi`: [depărtarea de mijloc, înălțimea].
export const varful = (latura, inalta, unghi) => [latura / 2 + inalta * Math.cos(unghi), inalta * Math.sin(unghi)];

// `obiect`: ce devine corpul la sfârșit.
export const RUNDE = [
  { fel: 'trage', forma: 'patrat', obiect: 'lada' },
  { fel: 'trage', forma: 'cerc', obiect: 'butoi' },
  { fel: 'trage', forma: 'dreptunghi', obiect: 'container' },
  { fel: 'trage', forma: 'triunghi', obiect: 'cort' },
  { fel: 'pliaza', forma: 'cruce', obiect: 'cadou' },
  { fel: 'pliaza', forma: 'stea', obiect: 'casa' },
  { fel: 'invarte', forma: 'triunghi', obiect: 'con' },
  { fel: 'invarte', forma: 'semicerc', obiect: 'minge' },
  // Aceeași mișcare la toate variantele unei întrebări; o singură formă dă obiectul.
  { fel: 'ghiceste', intrebari: [
    { fel: 'trage', obiect: 'butoi', variante: ['cerc', 'triunghi', 'romb'], buna: 'cerc' },
    { fel: 'trage', obiect: 'container', variante: ['dreptunghi', 'cerc', 'triunghi'], buna: 'dreptunghi' },
    { fel: 'invarte', obiect: 'con', variante: ['triunghi', 'semicerc', 'dreptunghi'], buna: 'triunghi' },
  ] },
];

// Cât e gata (0–1) după ce degetul a mers: în sus la `trage`, pe orice drum la `invarte`. Unități SVG.
const DRUM = { trage: 260, invarte: 900 };
export const inainteaza = (fel, t, dx, dy) => Math.max(0, Math.min(1, t + (fel === 'trage' ? -dy : Math.hypot(dx, dy)) / DRUM[fel]));
