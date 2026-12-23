// Cursele, fără DOM și fără three.js: cât de repede pleacă fiecare mașină, din putere, greutate și aderență.
// Puterea și greutatea sunt cele publicate: Porsche 911 Turbo 3.0 (fișa Porsche), BMW M3 E36, Tesla Cybertruck cu trei motoare (Car and Driver).
// Vitezele maxime: 250 km/h la cele două pe benzină, 130 mph la camionetă (Tesla).
// `folos` (cât din putere ajunge la roți, cu tot cu schimbatul treptelor), `peTractiune` și `aer` sunt potrivite până când ies timpii din teste.
const G = 9.81, AER = 1.2, PAS = 1 / 240, SOFER = 75;

export const PILOTI = [
  { id: 'sport', masa: 1140, putere: 191e3, folos: 0.62, trag: ['spate'], peTractiune: 0.66, aer: 0.7, maxim: 250 / 3.6 },
  { id: 'berlina', masa: 1460, putere: 210e3, folos: 0.68, trag: ['spate'], peTractiune: 0.58, aer: 0.67, maxim: 250 / 3.6 },
  { id: 'otel', masa: 3130, putere: 622e3, folos: 0.88, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.05, maxim: 58.1, electric: true },
];
// Cât prind roțile. Asfaltul iese din teste; zăpada și noroiul sunt alese de noi, ca urmarea să se vadă bine.
const ADERENTA = { asfalt: 1.05, noroi: 0.32, iarna: 0.3, vara: 0.12, neted: 0.08 };
const TOATE = ['sport', 'berlina', 'otel'], REMORCA = 4500; // kg; camioneta are voie până la circa 5.000

// `alege`: ce hotărăște copilul (mașina, roata, steagul, drumul). `cere` și `deCe` sunt replici; `arata` e explicația de la final.
export const RUNDE = [
  { id: 'start', alege: 'masina', lungime: 200, masini: TOATE, cere: 'curse-alege', deCe: 'curse-otel', arata: 'tractiune' },
  { id: 'maxim', alege: 'masina', lungime: 350, masini: ['sport', 'otel'], dinMers: true, cere: 'curse-maxim', deCe: 'curse-sport', arata: 'viteza' },
  { id: 'frana', alege: 'steag', incet: 8, repede: 16, cere: 'curse-frana' },
  { id: 'zapada', alege: 'roata', lungime: 30, masini: TOATE, a_mea: 'berlina', iarna: true, cere: 'curse-zapada', deCe: 'curse-iarna', arata: 'roti' },
  { id: 'remorca', alege: 'masina', lungime: 120, masini: ['berlina', 'otel'], remorca: 'otel', cere: 'curse-remorca', deCe: 'curse-greu', arata: 'remorca' },
  { id: 'deal', alege: 'masina', lungime: 70, masini: TOATE, relief: { de: 12, pana: 62, sus: 14 }, cere: 'curse-deal', deCe: 'curse-otel', arata: 'tractiune' },
  { id: 'avans', alege: 'steag', lungime: 60, masini: ['otel', 'berlina'], a_mea: 'berlina', cere: 'curse-avans' },
  { id: 'liber', alege: 'drum', cere: 'curse-drum' },
];
// Drumurile din ultima rundă: trei condiții, trei câștigătoare. Copilul le-a întâlnit pe toate.
export const DRUMURI = [
  { ...RUNDE[0], id: 'drept' },
  { ...RUNDE[3], id: 'iarna', alege: 'masina', a_mea: undefined, cere: 'curse-alege' },
  { ...RUNDE[4], id: 'greu', masini: TOATE, cere: 'curse-alege' },
];

// Ce are fiecare mașină într-o rundă. `alegere`: roata aleasă pe zăpadă sau avansul, în metri.
export const pilotiPentru = (r, alegere) => r.masini.map((id) => ({
  id,
  cauciuc: !r.iarna ? 'asfalt' : id === 'berlina' ? alegere ?? 'iarna' : 'vara',
  ...(r.relief && { cauciuc: 'noroi', relief: r.relief }),
  ...(r.remorca === id && { remorca: REMORCA }),
  ...(r.dinMers && { v0: PILOTI.find((p) => p.id === id).maxim }),
  ...(r.id === 'avans' && id === r.a_mea && { avans: alegere }),
}));

// Drumul: plat, apoi un deal cu capete netede, apoi iar plat.
export function inaltime(relief, x) {
  if (!relief) return 0;
  const u = Math.min(1, Math.max(0, (x - relief.de) / (relief.pana - relief.de)));
  return relief.sus * u * u * (3 - 2 * u);
}
const panta = (relief, x) => (relief ? inaltime(relief, x + 0.5) - inaltime(relief, x - 0.5) : 0);

// Frânarea BMW-ului: 36 m de la 100 km/h.
const INCETINIRE = (100 / 3.6) ** 2 / (2 * 36);
export const oprire = (v) => (v * v) / (2 * INCETINIRE);
export const franare = (v, t) => { const s = Math.min(t, v / INCETINIRE); return { x: v * s - (INCETINIRE * s * s) / 2, v: v - INCETINIRE * s }; };

// Cu cât pleacă mai din față cea înceată, ca să ajungă împreună.
export function avansPotrivit(r) {
  const [repede, incet] = r.masini.map((id) => PILOTI.find((p) => p.id === id));
  return r.lungime - simuleaza(incet, r.lungime).la(simuleaza(repede, r.lungime).durata).x;
}
// Trei locuri de ales; cel bun e primul, al doilea sau al treilea, după `k`.
export const steaguri = (bun, k) => [[1, 1.4, 1.8], [0.6, 1, 1.4], [0.4, 0.7, 1]][k].map((f) => (f === 1 ? bun : bun * f));

// Drumul întreg, calculat înainte de start. `la(t)` spune unde e mașina, cât de repede merge și dacă îi patinează roțile.
// Cine nu poate urca dealul alunecă înapoi și mai încearcă: durata ei e infinită.
export function simuleaza({ masa, putere, folos, peTractiune, aer, maxim }, lungime, { cauciuc = 'asfalt', relief, remorca = 0, v0 = 0 } = {}) {
  const m = masa + SOFER, puncte = [{ x: 0, v: v0, patineaza: !v0 }];
  let x = 0, v = v0;
  while (x < lungime && puncte.length < 25 / PAS) {
    const p = panta(relief, x), cos = 1 / Math.hypot(1, p), motor = (putere * folos) / Math.max(Math.abs(v), 1), prinde = ADERENTA[cauciuc] * peTractiune * m * G * cos;
    const a = (Math.min(motor, prinde) - 0.5 * AER * aer * v * Math.abs(v) - (m + remorca) * G * p * cos) / (m + remorca);
    v = v >= maxim ? maxim : Math.min(maxim, v + a * PAS);
    x += v * cos * PAS;
    puncte.push({ x, v, patineaza: motor > prinde && (peTractiune < 1 || cauciuc !== 'asfalt') });
  }
  // Între doi pași mergem în linie dreaptă; ultimul se taie exact la sosire.
  const cand = (ce, cat) => {
    const i = puncte.findIndex((p) => p[ce] >= cat);
    return i < 1 ? (i ? Infinity : 0) : (i - 1 + (cat - puncte[i - 1][ce]) / (puncte[i][ce] - puncte[i - 1][ce])) * PAS;
  };
  return {
    durata: cand('x', lungime), candX: (cat) => cand('x', cat), candV: (cat) => cand('v', cat),
    la(t) {
      const i = Math.min(puncte.length - 2, Math.max(0, Math.floor(t / PAS))), u = Math.min(1, Math.max(0, t / PAS - i)), [a, b] = [puncte[i], puncte[i + 1]];
      return { x: a.x + (b.x - a.x) * u, v: a.v + (b.v - a.v) * u, patineaza: a.patineaza };
    },
  };
}

// Cât de sus urcă motorul, 0…1, pentru sunet: crește în treaptă și cade la schimbare. Viteze în m/s.
const TREPTE = [0, 18, 29, 41, 60];
export function turatie(v) {
  const i = Math.min(TREPTE.length - 2, TREPTE.findLastIndex((t) => v >= t));
  return Math.min(1, (i ? 0.45 : 0.1) + (i ? 0.55 : 0.9) * ((v - TREPTE[i]) / (TREPTE[i + 1] - TREPTE[i])));
}
