// „Din plat în 3D”: formele plate, cum devin corpuri și rundele. Fără DOM, fără three.js.
// Trei feluri: `trage` (forma culcată crește în sus), `pliaza` (fețele se ridică pe muchii), `invarte` (forma se rotește în jurul axei).
const cercul = (r, n = 96) => Array.from({ length: n }, (_, i) => [r * Math.cos((i * 2 * Math.PI) / n), r * Math.sin((i * 2 * Math.PI) / n)]);

// Culcate pe masă, în jurul mijlocului de greutate; `inalt`: cât se trag în sus. Metri.
export const DINTI = 12;
const L3 = 1.7, H3 = (L3 * Math.sqrt(3)) / 2;
export const TRASE = {
  patrat: { puncte: [[-0.75, -0.75], [0.75, -0.75], [0.75, 0.75], [-0.75, 0.75]], inalt: 1.5, culoare: '#f0a02c' },
  cerc: { puncte: cercul(0.75), inalt: 1.8, culoare: '#2f7fe0' },
  dreptunghi: { puncte: [[-1.4, -0.6], [1.4, -0.6], [1.4, 0.6], [-1.4, 0.6]], inalt: 1.2, culoare: '#e2572f' },
  triunghi: { puncte: [[-L3 / 2, -H3 / 3], [L3 / 2, -H3 / 3], [0, (2 * H3) / 3]], inalt: 2.1, culoare: '#3fa860' },
  romb: { puncte: [[0, -0.6], [0.95, 0], [0, 0.6], [-0.95, 0]], inalt: 1.5, culoare: '#8a5bb0' },
  hexagon: { puncte: cercul(0.42, 6), inalt: 1.7, culoare: '#f0b429' },
  stea: { puncte: Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.42 : 0.9; return [r * Math.cos(a), r * Math.sin(a)]; }), inalt: 0.7, culoare: '#ffc42e' },
  // Fiecare dinte: patru puncte, mai îngust la vârf. Mijlocul primului e la unghiul 0.
  dintata: { puncte: Array.from({ length: DINTI * 4 }, (_, i) => { const a = ((Math.floor(i / 4) + [-0.27, -0.14, 0.14, 0.27][i % 4]) * 2 * Math.PI) / DINTI, r = [0.74, 0.96, 0.96, 0.74][i % 4]; return [r * Math.cos(a), r * Math.sin(a)]; }), inalt: 0.4, culoare: '#7f97a3' },
  // Bucăți pentru obiectele făcute din mai multe corpuri.
  sasiu: { puncte: [[-1.3, -0.45], [1.3, -0.45], [1.3, 0.45], [-1.3, 0.45]], inalt: 0.3, culoare: '#3d4a52' },
  cazan: { puncte: cercul(0.42), inalt: 1.5, culoare: '#2f9e58' },
  turn: { puncte: cercul(0.45), inalt: 1.7, culoare: '#cdbb98' },
  zid: { puncte: [[-0.9, -0.25], [0.9, -0.25], [0.9, 0.25], [-0.9, 0.25]], inalt: 1, culoare: '#d8c8a6' },
};

// Conturul de lângă axă: puncte [rază, înălțime], de jos în sus.
const RB = 0.95;
export const INVARTITE = {
  triunghi: { profil: [[0, 0], [0.8, 0], [0, 1.9]], culoare: '#f2690d' },
  semicerc: { profil: Array.from({ length: 41 }, (_, i) => { const a = (i * Math.PI) / 40; return [i % 40 ? RB * Math.sin(a) : 0, RB - RB * Math.cos(a)]; }), culoare: '#e2402f' },
  dreptunghi: { profil: [[0, 0], [0.75, 0], [0.75, 1.7], [0, 1.7]], culoare: '#2f7fe0' },
  // Un cerc care nu atinge bățul: iese un colac. Conturul e închis: jos, în afară, sus, înăuntru.
  inel: { profil: Array.from({ length: 41 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 20; return [0.75 + 0.3 * Math.cos(a), 0.3 + 0.3 * Math.sin(a)]; }), culoare: '#3f474c' },
  varf: { profil: [[0, 0], [0.75, 0], [0, 1.1]], culoare: '#e2402f' },
  cornet: { profil: [[0, 0], [0.62, 1.5], [0, 1.5]], culoare: '#dfa04e' },
  cos: { profil: [[0, 0], [0.16, 0], [0.3, 0.6], [0, 0.6]], culoare: '#3d4a52' },
  coif: { profil: [[0, 0], [0.6, 0], [0, 0.95]], culoare: '#c4532f' },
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

// Obiecte din mai multe corpuri. `la`: locul bazei; `k`: mărimea; `rot`: cum stă în obiect.
const CULCAT = [0, 0, -Math.PI / 2];
export const COMBINATII = {
  // Cupa stă în gura cornetului: sfera de 0,646 atinge cercul de 0,62 cu 0,18 sub mijlocul ei.
  inghetata: [{ fel: 'invarte', forma: 'cornet', la: [0, 0.05, 0] }, { fel: 'invarte', forma: 'semicerc', k: 0.68, la: [0, 1.084, 0] }],
  racheta: [{ fel: 'trage', forma: 'cerc', k: 0.8, la: [0, 0.35, 0] }, { fel: 'invarte', forma: 'varf', k: 0.8, la: [0, 1.79, 0] }],
  locomotiva: [{ fel: 'trage', forma: 'sasiu', la: [0, 0.4, 0] }, { fel: 'trage', forma: 'patrat', k: 0.6, la: [-0.8, 0.7, 0] }, { fel: 'trage', forma: 'cazan', la: [-0.35, 1.12, 0], rot: CULCAT }, { fel: 'invarte', forma: 'cos', la: [0.8, 1.5, 0] }],
  castel: [{ fel: 'trage', forma: 'zid', la: [0, 0, 0] }, { fel: 'trage', forma: 'turn', la: [-1.15, 0, 0] }, { fel: 'invarte', forma: 'coif', la: [-1.15, 1.7, 0] }],
};

// `obiect`: ce devine corpul la sfârșit. `alege`: din ce alege copilul; oricare e bun.
export const RUNDE = [
  { fel: 'trage', forma: 'patrat', obiect: 'lada', alege: ['lada', 'zar', 'robot'] },
  { fel: 'trage', forma: 'cerc', obiect: 'butoi', alege: ['butoi', 'toba', 'tort'] },
  { fel: 'trage', forma: 'dreptunghi', obiect: 'container', alege: ['container', 'autobuz', 'geamantan'] },
  { fel: 'trage', forma: 'triunghi', obiect: 'cort', alege: ['cort', 'cascaval', 'pepene'] },
  { fel: 'pliaza', forma: 'cruce', obiect: 'cadou', alege: ['cadou', 'spalat', 'pasari'] },
  { fel: 'pliaza', forma: 'stea', obiect: 'casa', alege: ['casa', 'piramida', 'brad'] },
  { fel: 'invarte', forma: 'triunghi', obiect: 'con', alege: ['con', 'coif', 'vulcan'] },
  { fel: 'invarte', forma: 'semicerc', obiect: 'minge', alege: ['minge', 'pamant', 'saturn'] },
  // Aceeași mișcare la toate variantele unei întrebări; o singură formă dă obiectul.
  { fel: 'ghiceste', intrebari: [
    { fel: 'trage', obiect: 'butoi', variante: ['cerc', 'triunghi', 'romb'], buna: 'cerc' },
    { fel: 'trage', obiect: 'container', variante: ['dreptunghi', 'cerc', 'triunghi'], buna: 'dreptunghi' },
    { fel: 'invarte', obiect: 'con', variante: ['triunghi', 'semicerc', 'dreptunghi'], buna: 'triunghi' },
  ] },
  { fel: 'trage', forma: 'hexagon', obiect: 'creion', alege: ['creion', 'turn', 'lanterna'] },
  { fel: 'trage', forma: 'dintata', obiect: 'dintate', alege: ['dintate', 'soare', 'biscuit'] },
  { fel: 'invarte', forma: 'inel', obiect: 'cauciuc', alege: ['cauciuc', 'gogoasa', 'colac'] },
  { fel: 'combina', obiect: 'inghetata' },
  { fel: 'combina', obiect: 'racheta' },
  { fel: 'combina', obiect: 'castel' },
  { fel: 'combina', obiect: 'locomotiva' },
  // Acum obiectul e făcut din mai multe corpuri: se caută toate formele lui.
  { fel: 'ghiceste', intrebari: [
    { obiect: 'inghetata', variante: ['invarte:cornet', 'invarte:semicerc', 'invarte:dreptunghi'], bune: ['invarte:cornet', 'invarte:semicerc'] },
    { obiect: 'racheta', variante: ['trage:cerc', 'invarte:varf', 'trage:triunghi'], bune: ['trage:cerc', 'invarte:varf'] },
    { obiect: 'locomotiva', variante: ['trage:patrat', 'invarte:cos', 'trage:stea'], bune: ['trage:patrat', 'invarte:cos'] },
  ] },
];

// Cât e gata (0–1) după ce degetul a mers: în sus la `trage`, pe orice drum la `invarte`. Unități SVG.
const DRUM = { trage: 260, invarte: 900 };
export const inainteaza = (fel, t, dx, dy) => Math.max(0, Math.min(1, t + (fel === 'trage' ? -dy : Math.hypot(dx, dy)) / DRUM[fel]));
