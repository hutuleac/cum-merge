// Etapa 6 a blocului: paletul cu cărămizi ajunge la etajul scris pe el.
import { T, grup, prinde } from './santier.js';
import { zidEtaj, palet, acoperisul } from './bloc-straturi.js';
import { banc, cifre } from './bloc-banc.js';
import { BLOC, ETAJE, TINTE, nivel } from '../bloc.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

export function peretii(A) {
  const { scena, facut, bucati } = A, M = facut.macara, B = banc(A, { macara: M, tavan: 10.2, sus: 0.6, aproape: 125, rezerva: 140 }), nr = cifre(A);
  A.priveste([3, 9, 29.5], [0.2, 5.7, 0]);
  const semne = [1, 2, 3, 4, 5].map((n) => nr.pune(n, V(-BLOC.l / 2 - 0.55, nivel(n) + 0.65, 2.2), { fond: '#ffc42e', marime: 0.75 }));
  const locuri = TINTE.map((n) => B.loc(5, 1.3, 4, -0.65, nivel(n) + 0.67, 0, { fel: n })), ordine = amesteca(TINTE);
  const creste = (n, durata) => { const z = zidEtaj(n); scena.add(z); gsap.from(z.scale, { y: 0.01, duration: durata, ease: 'steps(4)' }); sunet.lemn(); bucati.praf(V(0, nivel(n) + 0.2, 2), { cat: 14, raza: 2.4, marime: 1, culoare: '#d8d0be' }); };
  function aduce() {
    const n = ordine.shift(), p = Object.assign(B.vino(grup(palet(), prinde(1.8, 1.5, 1.2, [0, 0.5, 0])), 0.4, 0.05, 4.4, 0, 1.4), { fel: n, sus: 1.3 }), semn = nr.pune(n, () => p.position.clone().add(V(0, 0.6, 0.6)), { marime: 0.85 });
    // Atins când a rămas un singur etaj, paletul merge direct acolo.
    B.seteaza([p], locuri, (_, ales) => {
      const t = ales ?? B.goale()[0];
      A.sta();
      const la = nivel(t.fel);
      gsap.to(p, { sus: 0.95, duration: 0.5 });
      B.du(p, V(-0.6, la + 0.05, 3), () => {
        // Lăsat din cârlig, paletul intră la etaj; numărăm până la el.
        p.pus = true;
        gsap.to(p.position, { z: 1.3, duration: 0.4, ease: 'power1.out' });
        for (let i = 0; i < t.fel; i++) gsap.delayedCall(0.5 + i * 0.3, () => { semne[i].sare(); sunet.cioc(); });
        gsap.delayedCall(0.9 + t.fel * 0.3, () => (t.fel === n ? bun(t) : altul()));
      }, 0.6);
    });
    function bun(t) {
      t.plin = true;
      A.sterge(t); A.sterge(p); semn.sterge();
      creste(n, 0.8);
      A.bine(V(0, nivel(n) + 0.7, 2.4));
      gsap.delayedCall(1.1, ordine.length ? aduce : restul);
    }
    function altul() { semn.sare(); sunet.hihi(); p.pus = false; p.sus = 1.3; gsap.to(p.scale, { x: 1.4, y: 1.4, z: 1.4, duration: 0.5 }); B.muta.inapoi(p); A.cere('zid', 'bloc-altetaj', false); }
    A.cere('zid', 'bloc-zid');
  }
  function restul() {
    B.seteaza([], [], () => {});
    [0, 2, 4].forEach((n, i) => gsap.delayedCall(i * 0.4, () => creste(n, 0.4)));
    gsap.delayedCall(1.5, () => {
      const o = acoperisul();
      scena.add(o);
      gsap.from(o.position, { y: 4, duration: 0.8, ease: 'power2.in', onComplete() { sunet.buf(); A.bine(V(0, nivel(ETAJE + 1), 2)); A.bravo('bloc-ziduri', 3.6); } });
    });
  }
  aduce();
  return {
    cadru(s, timp) { B.cadru(s, timp); nr.cadru(); },
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna arată că paletul urcă, nu și la ce etaj.
    arata() { const p = B.libere()[0]; if (p) { const q = A.L.peEcran(p); arataMana(q, { x: q.x, y: q.y - 90 }); } },
    pas() { const p = B.libere()[0]; B.pune(p, locuri.find((t) => t.fel === p.fel)); },
    proba: () => B.proba(),
  };
}
