// Etapa 20 a casei: o zi întreagă, din părțile învățate până aici. La rejucare vine altă zi.
import { insira } from './bloc-banc.js';
import { amanat } from './bloc-energie.js';
import { udatul } from './casa-curte.js';
import { aparatele, consumul, incarcarea, VEDE_ALEEA, VEDE_PARTERUL } from './casa-energie.js';
import { locuita } from './casa-stare.js';
import { ursul } from './casa-urs.js';
import { INCARCARI, ZILE_CASA } from '../casa-locuita.js';
import { CASA } from '../santier.js';
import { amesteca } from '../logica.js';

export function oZiAcasa(A) {
  const { facut, L, scena } = A, zi = amesteca(ZILE_CASA)[0], casnice = aparatele(A), bat = facut.energie.baterie, urs = ursul({ mic: true });
  const dupa = (t, f) => { let c = null; gsap.delayedCall(t, () => { c = f(); }); return amanat(() => c); };
  locuita(A);
  L.lumineaza(1);
  A.priveste([-1, 7.4, 21.5], [-0.9, 2.2, 2.4]);
  urs.casca.visible = false;
  urs.position.set(2.5, CASA.podea + 0.02, 1.5);
  urs.rotation.y = -0.5;
  scena.add(urs);
  return insira(A, [
    (gata) => udatul(A, () => facut.butoi, facut.plante.filter((p) => p.fel !== 'ciuperci'))(gata),
    (gata) => { A.priveste(...VEDE_ALEEA, 1.4); return dupa(1.2, () => incarcarea(A, [INCARCARI[zi.incarcare]])(gata)); },
    (gata) => {
      L.cerul.vreme('noapte', 2);
      A.priveste([3.4, 5.4, 21], [0.4, 3, 0], 1.6);
      gsap.delayedCall(1.4, () => A.fata(1, 1.3));
      gsap.delayedCall(2.4, () => A.priveste(...VEDE_PARTERUL, 1.3));
      return dupa(3.8, () => consumul(A, { tel: zi.tel, casnice, bat })(gata));
    },
  ], () => { urs.sare(); gsap.delayedCall(0.5, () => A.bravo('casa-zi', 5)); });
}
