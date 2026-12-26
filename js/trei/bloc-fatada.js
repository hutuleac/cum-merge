// Etapa 9 a blocului: fațada, câte un panou pe etaj, după un model care se repetă; apoi macaraua pleacă.
import { T, grup, camp } from './santier.js';
import { fatada, geamLift, verdeata, alese, CULORI } from './bloc-straturi.js';
import { banc } from './bloc-banc.js';
import { BLOC, ETAJE, MODELE, nivel } from '../bloc.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MIC = 0.58;

export function fatadele(A) {
  const { scena, facut } = A, M = facut.macara, B = banc(A, { macara: M, tavan: 10.4, sus: 0.8, aproape: 210, rezerva: 130 });
  A.priveste([2.4, 8.6, 28], [0, 5.3, 0]);
  const { model, gata } = amesteca(MODELE)[0], nume = amesteca(Object.keys(CULORI)), culori = alese.culori = [...model].map((c) => nume['ABC'.indexOf(c)]);
  const puse = [];
  let n = gata;
  // Pe jos, panoul stă cu mijlocul în originea lui, ca degetul să-l prindă de unde îl vede.
  const jos = (culoare, i, rand = i) => Object.assign(B.vino(grup(fatada(1, culoare)), 0, 0, 0, rand, MIC), { fel: culoare, i, sus: BLOC.h * MIC });
  const aseaza = (p) => { p.children[0].position.set(0.7, 0, -2.3); p.position.set(-3.4 + p.i * 3.2, 0.05, 4.8); p.acasa = { x: p.position.x, y: 0.05, z: 4.8 }; return p; };
  const piese = amesteca(Object.keys(CULORI)).map((c, i) => aseaza(jos(c, i)));
  for (let i = 0; i < gata; i++) { const o = fatada(i, culori[i]); puse.push(o); scena.add(o); gsap.from(o.position, { z: 9, duration: 0.6, delay: 0.3 + i * 0.35, ease: 'power2.out', onComplete: sunet.prinde }); }
  // Modelul „cântă” de jos în sus: fiecare panou iese puțin în față.
  const canta = (lista) => lista.forEach((o, i) => gsap.to(o.position, { z: `+=0.5`, duration: 0.14, delay: i * 0.24, repeat: 1, yoyo: true, onStart: () => sunet.ton('A' === model[i] ? 392 : 587) }));
  function urmatorul() {
    const loc = B.loc(5.1, BLOC.h, 0.2, -0.7, nivel(n) + BLOC.h / 2, 2.35);
    B.seteaza(piese, [loc], (p) => {
      A.sta();
      loc.visible = false;
      gsap.to(p, { sus: BLOC.h, duration: 0.8 });
      B.du(p, V(-0.7, nivel(n), 2.3), () => {
        sunet.prinde();
        if (p.fel === culori[n]) {
          A.sterge(loc);
          p.pus = true;
          puse.push(p);
          piese[piese.indexOf(p)] = aseaza(jos(p.fel, p.i, 0));
          A.bine(V(0, nivel(n) + 0.7, 2.6));
          if (++n <= ETAJE) urmatorul(); else gsap.delayedCall(0.6, final);
          return;
        }
        canta([...puse, p]);
        gsap.delayedCall(0.4 + n * 0.24, sunet.hihi);
        gsap.delayedCall(1.2 + n * 0.24, () => { sunet.boing(); gsap.to(p.scale, { x: MIC, y: MIC, z: MIC, duration: 0.6 }); gsap.to(p, { sus: BLOC.h * MIC, duration: 0.6 }); B.muta.inapoi(p); loc.visible = true; A.cere('fatada', 'bloc-altaculoare', false); });
      }, 0.4);
    });
    A.cere('fatada', 'bloc-fatada');
  }
  function final() {
    A.sta();
    B.seteaza([], [], () => {});
    piese.forEach(A.sterge);
    canta(puse);
    const g = geamLift(), v = verdeata();
    scena.add(g, v);
    gsap.from(g.position, { z: 6, duration: 0.9, ease: 'power2.out' });
    gsap.from(v.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.8, delay: 1.2, ease: 'back.out(1.4)' });
    gsap.to(camp.iarba, { value: 1, duration: 2.4, delay: 0.6 });
    gsap.to(facut.recuzita.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5 });
    const t = M.coboara();
    gsap.delayedCall(t, () => A.bravo('bloc-frumos', 2.6));
  }
  gsap.delayedCall(0.5 + gata * 0.35, urmatorul);
  return {
    cadru: (s, timp) => B.cadru(s, timp),
    jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e), arata: () => B.arata(),
    pas: () => B.muta.apasa(piese.find((p) => p.fel === culori[n])),
    proba: () => ({ ...B.proba(), n, bun: culori[n] }),
  };
}
