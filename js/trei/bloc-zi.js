// Etapa 20 a blocului: o zi întreagă, din părțile învățate până aici. La rejucare vine altă zi.
import { insira } from './bloc-banc.js';
import { locuit } from './bloc-scari.js';
import { ziua, aprindeLa, amanat, VEDE_ACOPERISUL } from './bloc-energie.js';
import { peRand } from './bloc-chemari.js';
import { puneBanca, copac, VEDE_PARCUL } from './bloc-parc.js';
import { vecin } from './bloc-curte.js';
import { COPACI, ZILE, nivel } from '../bloc.js';
import { amesteca } from '../logica.js';

export function oZi(A) {
  const { scena, facut } = A, { ore, lift, acasa } = amesteca(ZILE)[0], bat = facut.solar.baterie, copil = vecin(3), pom = copac(COPACI[1]);
  locuit(A);
  A.priveste(...VEDE_ACOPERISUL);
  facut.lift.pune(nivel(0));
  copil.scale.setScalar(0.6);
  copil.position.set(4.4, 0.05, 5);
  scena.add(copil, pom);
  let zi = null;
  return insira(A, [
    (gata) => (zi = ziua(A, { ore })(gata)),
    // Ziua, panourile duc liftul.
    (gata) => { A.L.lumineaza(3); A.priveste([3, 7.6, 28], [2.2, 5.5, 0], 1.6); let c = null; gsap.delayedCall(1.2, () => { c = peRand(A, [lift], gata); }); return amanat(() => c); },
    (gata) => { A.L.lumineaza(7); A.priveste(...VEDE_PARCUL, 1.8); let c = null; gsap.delayedCall(1.2, () => { c = puneBanca(A, copil)(gata); }); return amanat(() => c); },
    (gata) => { A.priveste([1.4, 7.4, 29], [0, 5.7, 0], 2); zi.apune(); let c = null; gsap.delayedCall(4.4, () => { c = aprindeLa(A, { acasa, bat, gata }); }); return amanat(() => c); },
  ], () => gsap.delayedCall(0.4, () => A.bravo('bloc-zi', 5)));
}
