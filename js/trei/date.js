// Mașinile din „Desfă motorul” și ce le lipsește. Fără three.js, ca să se poată testa.
// `normala`: încotro privește locul gol; `start`: cum stă motorul la început, cu locul gol ascuns.
export const MASINI = [
  { id: 'sport', loc: [0, 0.72, -1.42], normala: [0, 0, -1], start: 0.5, buna: 'ventilator', altele: ['filtru', 'bujie'], raza: 0.62 },
  { id: 'berlina', loc: [0.95, -0.22, -0.42], normala: [0, 0, -1], start: -0.45, buna: 'filtru', altele: ['ventilator', 'cablu'], raza: 0.3 },
  { id: 'otel', loc: [-0.25, 0.86, -0.56], normala: [0, 0, -1], start: 0.4, buna: 'cablu', altele: ['bujie', 'filtru'], raza: 0.3, electric: true },
];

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
