// Ce au în comun rundele fermei: o piesă potrivită din câteva, la un singur loc; restul se întorc după ce se vede de ce nu merg.
import { T, grup, prinde } from './santier.js';
import { banc } from './bloc-banc.js';
import { amesteca } from '../logica.js';
import { arataUna } from '../mana.js';
import * as sunet from '../sunet.js';

export const V = (x, y, z) => new T.Vector3(x, y, z);
// `piese`: [{ fel, o, prins }]. `loc(puse)`: unde vine următoarea, { la, marime, y }. `bun(puse)`: felul potrivit acum.
// `pus(p, puse)` întoarce cât durează reacția bună; `gresit(p, puse)` întoarce { dupa, id }: cât se vede urmarea și ce se spune.
export function alegePiesa(A, { piese, x, z, pas = 2.6, k = 0.4, loc, bun, cate, pus, gresit, id, stare = 'piese', gata, perete = -9, sus = 0.5, tavan = 6, amestec = true }) {
  const B = banc(A, { tavan, sus, perete, aproape: 170, rezerva: 130 }), lista = amestec ? amesteca(piese) : piese;
  let puse = 0, l = null;
  const toate = lista.map((q, i) => Object.assign(B.vino(grup(q.o, prinde(...(q.prins ?? [pas * 0.9 / k, 2.6, 2.4, [0, 1.2, 0]]))), x + (i - (lista.length - 1) / 2) * pas, 0.02, z, i, k), { fel: q.fel, q, k }));
  function urmatoarea() {
    if (l) A.sterge(l);
    if (puse === cate) { toate.filter((p) => !p.pus).forEach((p) => gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, onComplete: () => { p.visible = false; } })); l = null; gata(); return; }
    const c = loc(puse);
    l = B.loc(...c.marime, c.la.x, c.la.y + (c.y ?? c.marime[1] / 2), c.la.z, { fel: 'loc', la: c.la });
    B.seteaza(toate, [l], pune);
    A.cere(stare, id);
  }
  function pune(p) {
    A.sta();
    l.visible = false;
    B.du(p, l.la, () => {
      if (p.fel === bun(puse)) {
        p.pus = true;
        sunet.prinde();
        const t = pus(p, puse++) ?? 0.8;
        gsap.delayedCall(t, urmatoarea);
        return;
      }
      const { dupa, id: spune } = gresit(p, puse);
      gsap.delayedCall(dupa * 0.6, () => A.voce.spune(spune, false));
      gsap.delayedCall(dupa, () => {
        gsap.killTweensOf([p.position, p.rotation]);
        gsap.to(p.rotation, { x: 0, y: 0, z: 0, duration: 0.4 });
        gsap.to(p.scale, { x: k, y: k, z: k, duration: 0.5 });
        B.muta.inapoi(p);
        gsap.delayedCall(0.8, () => { l.visible = true; A.cere(stare, id, false); });
      });
    }, 1.2);
  }
  gsap.delayedCall(0.5 + lista.length * 0.1, urmatoarea);
  return {
    piese: () => toate,
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna arată că se ia o piesă și se duce la loc, dar nu mereu pe cea bună.
    arata: () => arataUna(B.libere().map((p) => A.L.peEcran(p)), A.L.peEcran(l)),
    pas: () => B.pune(B.libere().find((p) => p.fel === bun(puse)), null),
    proba: () => ({ ...B.proba(), bun: puse < cate ? bun(puse) : null, puse }),
  };
}
// O parte care începe după `t` secunde (cât se mută camera).
export const dupa = (t, f) => { let c = null; gsap.delayedCall(t, () => { c = f(); }); return { cadru: (s, u) => c?.cadru?.(s, u), jos: (e) => c?.jos(e), misca: (e) => c?.misca(e), sus: (e) => c?.sus(e), arata: () => c?.arata(), pas: () => c?.pas(), proba: () => c?.proba() ?? {} }; };
