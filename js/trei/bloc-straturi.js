// Straturile blocului, de jos în sus. Fiecare funcție întoarce stratul terminat, la locul lui.
import { S, T, grup, cutie, cilindru, sir, topeste, prinde } from './santier.js';
import { macara } from './macara.js';
import { GROAPA } from '../santier.js';
import { BLOC, ADANC, ETAJE, PLACA, STALPI, LIFT, TRONSOANE, nivel } from '../bloc.js';

export const FUND = -GROAPA.adanc * ADANC, GROS = 0.55, RL = 7.6, RA = 5.6;
// Betonul crește de la fund: `nivel(k)`, k de la 0 la 1.
const turnat = (o, jos) => { const g = grup(o); g.position.y = jos; g.nivel = (k) => { g.visible = k > 0; g.scale.y = Math.max(0.001, k); }; return g; };
export const radier = (m = S.beton) => turnat(cutie(RL, GROS, RA, m, [0, GROS / 2, 0]), FUND);
export function plasa(y = 0) {
  return Object.assign(topeste(grup(sir(16, (i) => cutie(0.06, 0.06, RA - 0.3, S.fier, [-RL / 2 + 0.2 + (i * (RL - 0.4)) / 15, y, 0])), sir(11, (i) => cutie(RL - 0.3, 0.06, 0.06, S.fier, [0, y + 0.06, -RA / 2 + 0.2 + (i * (RA - 0.4)) / 10])))), { sus: 0.3 });
}
// Mustățile: din ele cresc stâlpii.
export const mustati = () => topeste(grup(STALPI.map(([x, z]) => [-1, 1].flatMap((i) => [-1, 1].map((j) => cilindru(0.03, 0.9, S.fier, [x + i * 0.09, 0.45, z + j * 0.09], 'y', 0.03, 6))))));
// Subsolul: zidurile lui și placa de peste el, pe care stă parterul.
export function subsol() {
  const jos = FUND + GROS, h = -jos;
  return topeste(grup([-1, 1].map((k) => [cutie(BLOC.l, h, 0.2, S.beton, [0, jos + h / 2, k * (BLOC.a / 2 - 0.1)]), cutie(0.2, h, BLOC.a, S.beton, [k * (BLOC.l / 2 - 0.1), jos + h / 2, 0])]), cutie(BLOC.l + 0.3, BLOC.sol, BLOC.a + 0.3, S.beton, [0, BLOC.sol / 2, 0])));
}

// Pământul pus la loc între subsol și marginea gropii.
export function umplutura() {
  const l = GROAPA.l + 0.1, a = GROAPA.a + 0.1, x = (l - BLOC.l - 0.3) / 2, z = (a - BLOC.a - 0.3) / 2;
  return grup([-1, 1].map((k) => [cutie(l, 1, z, S.teren, [0, -0.498, (k * (a - z)) / 2]), cutie(x, 1, a - 2 * z, S.teren, [(k * (l - x)) / 2, -0.498, 0])]));
}

// Un etaj de beton: stâlpii, pereții puțului și placa de deasupra. Originea e pe podeaua lui.
const HS = BLOC.h - BLOC.placa;
export const stalpii = (m = S.beton) => [STALPI.map(([x, z]) => cutie(0.26, HS, 0.26, m, [x, HS / 2, z])),
  cutie(LIFT.x1 - LIFT.x0, HS, 0.12, m, [(LIFT.x0 + LIFT.x1) / 2, HS / 2, LIFT.z0]), cutie(0.12, HS, LIFT.z1 - LIFT.z0, m, [LIFT.x0, HS / 2, (LIFT.z0 + LIFT.z1) / 2])];
export const placa = (m = S.beton) => PLACA.map(([x, z, l, a]) => cutie(l, BLOC.placa, a, m, [x, HS + BLOC.placa / 2, z]));
export const schelet = (n, m = S.beton) => { const g = topeste(grup(stalpii(m), placa(m))); g.position.y = nivel(n); return g; };
// Fierul stâlpilor unui etaj și, peste el, plasa plăcii.
export const fierEtaj = () => Object.assign(topeste(grup(
  STALPI.map(([x, z]) => [[-1, 1].flatMap((i) => [-1, 1].map((j) => cutie(0.035, HS + 0.2, 0.035, S.fier, [x + i * 0.08, HS / 2, z + j * 0.08]))), sir(5, (i) => cutie(0.2, 0.025, 0.2, S.fier, [x, 0.15 + i * 0.28, z]))]),
  sir(10, (i) => cutie(0.035, 0.035, BLOC.a - 0.2, S.fier, [-3 + i * 0.52, HS + 0.08, 0])), sir(7, (i) => cutie(4.9, 0.035, 0.035, S.fier, [-0.65, HS + 0.1, -2 + i * 0.66])),
)), { sus: BLOC.h });
// Cofrajul: cutii de lemn în jurul stâlpilor, masa de scânduri de sub placă și marginea ei.
export const cofrajEtaj = () => Object.assign(topeste(grup(
  STALPI.map(([x, z], i) => [[-1, 1].map((k) => cutie(0.04, HS - 0.06, 0.38, i % 2 ? S.scandura : S.scandura2, [x + k * 0.17, HS / 2, z])), [-1, 1].map((k) => cutie(0.3, HS - 0.06, 0.04, S.scandura, [x, HS / 2, z + k * 0.17]))]),
  PLACA.map(([x, z, l, a], i) => cutie(l, 0.05, a, i ? S.scandura2 : S.scandura, [x, HS - 0.03, z])),
  [-1, 1].map((k) => cutie(k > 0 ? LIFT.x0 + BLOC.l / 2 : BLOC.l + 0.1, 0.26, 0.06, S.scandura2, [k > 0 ? (LIFT.x0 - BLOC.l / 2) / 2 : 0, HS + 0.07, k * (BLOC.a / 2 + 0.03)])),
  cutie(0.06, 0.26, BLOC.a, S.scandura2, [-BLOC.l / 2 - 0.03, HS + 0.07, 0]),
)), { sus: BLOC.h });
// Bena cu beton, dusă de macara.
export const bena = () => Object.assign(topeste(grup(cilindru(0.28, 0.75, S.portocaliu, [0, 0.55, 0], 'y', 0.62, 20), cilindru(0.6, 0.06, S.betonUd, [0, 0.93, 0], 'y', 0.6, 20), cilindru(0.14, 0.22, S.negru, [0, 0.1, 0], 'y', 0.2, 12), [-1, 1].map((k) => cutie(0.05, 0.6, 0.05, S.negru, [k * 0.35, 1.2, 0], [0, 0, k * 0.55])))), { sus: 1.45 });

// Tot ce e gata înainte de etapa `n` (de la 0).
export function blocPana(n) {
  const g = new T.Group();
  g.etaje = [];
  if (n > 1) g.add(radier(), subsol(), umplutura());
  if (n > 2) { g.macara = macara(n > 4 ? TRONSOANE.mare : TRONSOANE.mica); g.add(g.macara.tot); }
  const cate = n > 4 ? ETAJE + 1 : n > 3 ? 1 : 0;
  for (let i = 0; i < cate; i++) g.etaje.push(schelet(i));
  if (cate > 1) { const unul = topeste(grup(g.etaje)); g.etaje = [unul]; g.add(unul); } else if (cate) g.add(...g.etaje);
  return g;
}
export { prinde };
