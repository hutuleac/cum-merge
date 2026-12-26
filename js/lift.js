// „Liftul”, fără DOM: etajele sunt numerele, în sus e adunare, în jos e scădere. Parterul e 0, subsolurile sunt sub zero.
// `fel`: du (copilul apasă pe săgeți), unde (unde se oprește), cate (câte etaje merge), deunde (de unde a pornit).
// `de`: etajul de pornire; `pasi`: câte etaje urcă (+) sau coboară (−); `etaje`: ce se vede din bloc.
export const RUNDE = [
  // până la 10
  { fel: 'du', de: 0, pasi: [3], etaje: [0, 5] },
  { fel: 'du', de: 5, pasi: [-3], etaje: [0, 6] },
  { fel: 'unde', de: 2, pasi: [2], etaje: [0, 6], variante: [3, 4, 6] },
  { fel: 'unde', de: 6, pasi: [-4], etaje: [0, 7], variante: [2, 3, 5] },
  { fel: 'cate', de: 3, pasi: [4], etaje: [0, 10], variante: [3, 4, 5] },
  { fel: 'unde', de: 4, pasi: [5, -3], etaje: [0, 10], variante: [4, 5, 6] },
  // subsolul
  { fel: 'du', de: 2, pasi: [-4], etaje: [-4, 3] },
  { fel: 'unde', de: 1, pasi: [-3], etaje: [-4, 4], variante: [-3, -2, 2] },
  { fel: 'unde', de: -3, pasi: [5], etaje: [-4, 5], variante: [1, 2, 3] },
  { fel: 'cate', de: 3, pasi: [-4], etaje: [-4, 5], variante: [2, 4, 5] },
  { fel: 'unde', de: -2, pasi: [6, -3], etaje: [-4, 5], variante: [-1, 0, 1] },
  // până la 20
  { fel: 'unde', de: 9, pasi: [4], etaje: [6, 16], variante: [12, 13, 14] },
  { fel: 'unde', de: 15, pasi: [-6], etaje: [7, 17], variante: [9, 10, 11] },
  { fel: 'cate', de: 8, pasi: [7], etaje: [6, 17], variante: [6, 7, 8] },
  { fel: 'unde', de: 11, pasi: [7, -4], etaje: [9, 20], variante: [12, 14, 15] },
  { fel: 'deunde', de: 12, pasi: [5], etaje: [9, 20], variante: [11, 12, 14] },
];
const suma = (l) => l.reduce((a, b) => a + b, 0);
export const tinta = (r) => r.de + suma(r.pasi);
export const raspunsul = (r) => ({ unde: tinta(r), cate: Math.abs(r.pasi[0]), deunde: r.de })[r.fel];
// Ce face liftul după alegere: exact ce a cerut copilul, chiar dacă nu ajunge unde trebuie. `prieten`: etajul unde așteaptă cineva.
export function drumul(r, ales) {
  if (r.fel === 'cate') return { de: r.de, pasi: [Math.sign(r.pasi[0]) * ales], prieten: tinta(r) };
  if (r.fel === 'deunde') return { de: ales, pasi: r.pasi, prieten: tinta(r) };
  return { de: r.de, pasi: r.pasi, prieten: ales };
}
// Etajele prin care trece, unul câte unul.
export const opriri = ({ de, pasi }) => pasi.flatMap((n) => Array.from({ length: Math.abs(n) }, () => (de += Math.sign(n))));
export const scris = (n) => (n < 0 ? `−${-n}` : `${n}`);
export const replicaEtajului = (n) => (n > 0 ? `nr-${n}` : n ? `lift-minus-${-n}` : 'lift-zero');
