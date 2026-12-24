// Mașinile din „Desfă motorul” și piesele lor. Fără three.js, ca să se poată testa.
// `locuri`: unde stau piesele care se pot scoate; primul e cel din runda 1. `normala`: încotro privește locul; `gat`: cât iese din motor.
// `start`: cum stă motorul în runda 1, cu locul ascuns; `startMulte`: la fel, când pot lipsi piese din toate părțile.
// `altele`: ce mai e pe tavă în runda 1; `straine`: piese care nu se potrivesc nicăieri la motorul acesta.
// `capac`: capacul cu șuruburi și ce se schimbă sub el; `vede` e direcția din care trebuie privit, `normala` cum stă așezat.
// `stiva`: ce se desface pe rând, ca în realitate; fără `loc`, stiva e sub capacul de mai sus.
export const MASINI = [
  { id: 'sport', start: 0.5, startMulte: Math.PI / 2, altele: ['filtru', 'bujie'], straine: ['cablu', 'siguranta'], 
    capac: { fel: 'garnitura', loc: [-1.56, 0, 0], normala: [-1, 0, 0], vede: [-1, 0, 0], lat: 2.3, inalt: 0.62, adanc: 0.2, raza: 0.6 },
    stiva: { loc: 0, piese: ['ventilator', 'curea', 'fulie', 'piulita'] },
    locuri: [{ fel: 'ventilator', loc: [0, 0.72, -1.42], normala: [0, 0, -1], raza: 0.62 }, { fel: 'bujie', loc: [1.58, 0, 0.32], normala: [1, 0, 0], raza: 0.2 }, { fel: 'filtru', loc: [-0.5, 0.66, 1.42], normala: [0, 0, 1], raza: 0.3, gat: 0.5 }] },
  { id: 'berlina', start: -0.45, startMulte: -Math.PI / 2, altele: ['ventilator', 'cablu'], straine: ['cablu', 'siguranta'], 
    capac: { fel: 'garnitura', loc: [0, 0.66, 0], normala: [0, 1, 0], vede: [0, 0.7, 0.71], lat: 2.7, inalt: 0.78, adanc: 0.2, raza: 0.6 },
    stiva: { loc: 0, mufa: 'carcasa', piese: ['cartus', 'inel', 'capac-filtru'] },
    locuri: [{ fel: 'filtru', loc: [0.95, -0.22, -0.42], normala: [0, 0, -1], raza: 0.3 }, { fel: 'ventilator', loc: [-1.64, 0.1, 0.08], normala: [-1, 0, 0], raza: 0.62, gat: 0.12 }, { fel: 'buson', loc: [0.42, 1.04, 0.38], normala: [0, 0.6, 0.8], raza: 0.2, gat: 0.42 }] },
  { id: 'otel', start: 0.4, startMulte: -Math.PI / 2, altele: ['bujie', 'filtru'], straine: ['bujie', 'buson'], electric: true, 
    capac: { fel: 'siguranta', loc: [-0.1, 1.05, 0], normala: [0, 1, 0], vede: [0, 0.7, 0.71], lat: 1.6, inalt: 1.12, adanc: 0.14, raza: 0.6 },
    stiva: { piese: ['siguranta', 'garnitura', 'capac'] },
    locuri: [{ fel: 'cablu', loc: [-0.25, 0.86, -0.56], normala: [0, 0, -1], raza: 0.3 }, { fel: 'siguranta', loc: [-0.88, 0.84, -0.2], normala: [-1, 0, 0], raza: 0.24 }, { fel: 'filtru', loc: [0.6, -0.14, 0.74], normala: [0, 0, 1], raza: 0.3, gat: 0.1 }] },
];

// Rundele: câte piese lipsesc; apoi capacul prins în șuruburi; apoi piesele una peste alta, de scos și de pus la loc.
export const SURUBURI = 4;
// Rundele cu `etapa` au pașii lor: motorul transparent, defectul dinăuntru (`interior.js`), motorul pus în mașină (`montaj.js`).
export const RUNDE = [{ lipsesc: 1 }, { lipsesc: 2 }, { lipsesc: 3 }, { capac: true }, { stiva: true }, { etapa: 'transparent' }, { etapa: 'defect' }, { etapa: 'montaj' }];

// Ce e pe tavă când lipsesc piesele `goale`: ele și două care nu se potrivesc.
export const peTava = (d, runda) => (runda.lipsesc === 1 ? [d.locuri[0].fel, ...d.altele] : runda.lipsesc ? [...d.locuri.slice(0, runda.lipsesc).map((l) => l.fel), ...d.straine] : [d.capac.fel, ...d.straine]);
// De la fund spre afară: așa se pun; se scot invers.
export const stiva = (d) => d.stiva.piese;

export const INCLINARE = 0.45; // cât se poate apleca motorul, în sus sau în jos

// Cât de mult privește spre noi locul gol: 1 = drept spre noi, sub 0 = ascuns în spate.
export function vedem([x, y, z], rotire, inclinare = 0) {
  const z1 = z * Math.cos(rotire) - x * Math.sin(rotire);
  return y * Math.sin(inclinare) + z1 * Math.cos(inclinare);
}

// Rotirea cea mai apropiată de cea de acum, la care locul gol e chiar în față.
export function spreNoi([x, , z], acum) {
  const tinta = Math.atan2(-x, z), tur = 2 * Math.PI;
  return tinta + Math.round((acum - tinta) / tur) * tur;
}

// Ce e în motor, la măsurile din `motoare.js`. Arborele stă de-a lungul lui z, iar cilindrii privesc spre +x (parte 1) sau −x (parte −1).
// `ordine`: cum aprind cilindrii, ca la motoarele adevărate. `r`, `l`: manivela și biela; `gura`: cilindrul, de la carter la chiulasă.
export const INTERIOR = {
  sport: { ordine: [1, 6, 2, 4, 3, 5], r: 0.16, l: 0.76, raza: 0.235, gura: [0.5, 1.16], z: [-0.75, 0.75],
    cilindri: [-0.75, 0, 0.75].map((z) => ({ parte: 1, z: z + 0.06 })).concat([-0.75, 0, 0.75].map((z) => ({ parte: -1, z: z - 0.06 }))), altele: ['bujie', 'filtru'] },
  berlina: { ordine: [1, 5, 3, 6, 2, 4], r: 0.13, l: 0.42, raza: 0.18, gura: [0.18, 0.8], z: [-1.12, 1.08],
    cilindri: Array.from({ length: 6 }, (_, i) => ({ parte: 1, z: -1.12 + i * 0.44 })), altele: ['bujie', 'buson'] },
  otel: { bobine: 6, altele: ['siguranta', 'cablu'] },
};
// Cât e în urmă fiecare cilindru față de primul: la șase cilindri vine o scânteie la fiecare 120°.
export const decalaje = ({ ordine }) => ordine.map((_, i) => -120 * ordine.indexOf(i + 1));

// Pe unde poate coborî motorul în mașină, de-a lungul ei. La cea electrică, și în față, și în spate: are motoare la ambele osii.
export const LOCURI_MASINA = [-1.45, 0, 1.4];
export const POTRIVITE = { sport: [0], berlina: [2], otel: [0, 2] };
