// Cursele, fără DOM și fără three.js: cât de repede pleacă fiecare mașină, din putere, greutate și aderență.
// Puterea și greutatea sunt cele publicate: Porsche 911 Turbo 3.0 (fișa Porsche), BMW M3 E36, Tesla Cybertruck cu trei motoare (Car and Driver).
// `folos` (cât din putere ajunge la roți, cu tot cu schimbatul treptelor), `peTractiune` și `aer` sunt potrivite până când ies timpii din teste.
const G = 9.81, AER = 1.2, PAS = 1 / 240, SOFER = 75;

export const PILOTI = [
  { id: 'sport', masa: 1140, putere: 191e3, folos: 0.62, trag: ['spate'], peTractiune: 0.66, aer: 0.7 },
  { id: 'berlina', masa: 1460, putere: 210e3, folos: 0.68, trag: ['spate'], peTractiune: 0.58, aer: 0.67 },
  { id: 'otel', masa: 3130, putere: 622e3, folos: 0.88, trag: ['fata', 'spate'], peTractiune: 1, aer: 1.05, electric: true },
];
const ADERENTA = 1.05;

export const RUNDE = [
  { id: 'start', lungime: 200 },
];

// Drumul întreg, calculat înainte de start. `la(t)` spune unde e mașina, cât de repede merge și dacă îi patinează roțile.
export function simuleaza({ masa, putere, folos, peTractiune, aer }, lungime) {
  const m = masa + SOFER, puncte = [{ x: 0, v: 0, patineaza: true }];
  let x = 0, v = 0;
  while (x < lungime) {
    const motor = (putere * folos) / Math.max(v, 1), prinde = ADERENTA * peTractiune * m * G;
    v += ((Math.min(motor, prinde) - 0.5 * AER * aer * v * v) / m) * PAS;
    x += v * PAS;
    puncte.push({ x, v, patineaza: motor > prinde && peTractiune < 1 });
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
