// „Construim o casă”: fiecare rundă e o etapă. Șantierul se desenează terminat până la ea.
import { creeazaLumea } from './lume.js';
import { teren, pamant, creeazaBucati } from './santier.js';
import { gataPana } from './casa-straturi.js';
import { groapa, fundatia } from './casa-jos.js';
import { podeaua } from './casa-placa.js';
import { zidurile } from './casa-ziduri.js';
import { stalpii } from './casa-stalpi.js';
import { etajul } from './casa-etaj.js';
import { acoperisul } from './casa-acoperis.js';
import { ferestrele } from './casa-ferestre.js';
import { creeazaIndiciu } from '../indiciu.js';
import { ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const PASI = [groapa, fundatia, podeaua, zidurile, stalpii, etajul, acoperisul, ferestrele];

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 90, umbre: 11, cer: '#bfe3f2', podeaGoala: false }), { scena, ochi, tinta } = L;
  const sol = pamant();
  sol.pune(runda ? [1, 1, 1, 1] : [0, 0, 0, 0]);
  const facut = gataPana(runda);
  scena.add(teren(), sol.o, facut);
  L.lumineaza(0);
  let etapa = null;
  const A = {
    L, scena, sol, facut, voce, gata, stare: 'asteapta', bucati: creeazaBucati(scena),
    // Așteaptă ceva de la copil; `sta` oprește indiciile cât se mișcă lucrurile.
    // `cerinta: false` e o reacție: la repetare se aude tot cerința dinainte.
    cere(nou, id, cerinta = true) { A.stare = nou; voce.spune(id, cerinta); indiciu.asteapta(); },
    sta() { A.stare = 'asteapta'; indiciu.opreste(); },
    atins: () => indiciu.atins(),
    priveste(de, spre, durata = 0) {
      if (!durata) { ochi.position.set(...de); tinta.set(...spre); return; }
      gsap.to(ochi.position, { x: de[0], y: de[1], z: de[2], duration: durata, ease: 'power2.inOut' });
      gsap.to(tinta, { x: spre[0], y: spre[1], z: spre[2], duration: durata, ease: 'power2.inOut' });
    },
    // Locul unde vine o piesă clipește până e ocupat.
    loc(o) { scena.add(o); return o; },
    sterge(o) { gsap.killTweensOf([o.position, o.scale, o.rotation]); o.removeFromParent(); o.traverse((q) => q.geometry?.dispose()); },
    bine() { raspunsBun(); },
    bravo(id, dupa = 3) { rundaGata(svg, gata); voce.spune(id, false); gsap.delayedCall(dupa, gata); },
  };
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => etapa.arata(A.stare) });

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    etapa.cadru?.(s, timp);
    L.deseneaza();
  }
  let deget = null;
  svg.onpointerdown = (e) => { indiciu.atins(); if (deget !== null || !e.isPrimary) return; deget = e.pointerId; svg.setPointerCapture(deget); if (A.stare !== 'asteapta') etapa.jos(e); };
  svg.onpointermove = (e) => { if (e.pointerId === deget) etapa.misca?.(e); };
  svg.onpointerup = svg.onpointercancel = (e) => { if (e.pointerId !== deget) return; deget = null; etapa.sus(e); };

  etapa = PASI[runda](A);
  gsap.ticker.add(cadru);
  return {
    pas() { if (A.stare !== 'asteapta') etapa.pas(A.stare); },
    opreste() {
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    // Pentru probe automate.
    stare: () => ({ stare: A.stare, ...etapa.proba() }),
  };
}
