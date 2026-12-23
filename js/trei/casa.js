// „Construim o casă”: fiecare rundă e o etapă. Șantierul se desenează terminat până la ea.
import { creeazaLumea } from './lume.js';
import { teren, pamant, creeazaBucati, recuzita, smocuri, ceas, camp } from './santier.js';
import { gataPana } from './casa-straturi.js';
import { groapa, fundatia } from './casa-jos.js';
import { podeaua } from './casa-placa.js';
import { zidurile } from './casa-ziduri.js';
import { stalpii } from './casa-stalpi.js';
import { etajul } from './casa-etaj.js';
import { acoperisul } from './casa-acoperis.js';
import { ferestrele } from './casa-ferestre.js';
import { apa } from './casa-apa.js';
import { curentul } from './casa-curentul.js';
import { hainaCasei } from './casa-haina.js';
import { mutarea } from './casa-mutarea.js';
import { creeazaIndiciu } from '../indiciu.js';
import { ascundeMana } from '../mana.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const PASI = [groapa, fundatia, podeaua, zidurile, stalpii, etajul, acoperisul, ferestrele, apa, curentul, hainaCasei, mutarea];

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 260, umbre: 11, afara: true, podeaGoala: false }), { scena, ochi, tinta } = L;
  const sol = pamant();
  sol.pune(runda ? [1, 1, 1, 1] : [0, 0, 0, 0]);
  const facut = gataPana(runda);
  scena.add(teren(), smocuri(), sol.o, facut);
  if (runda > 1) scena.add(facut.recuzita = recuzita());
  L.lumineaza(0);
  camp.iarba.value = 0;
  camp.casa.value = runda > 3 ? 1 : 0;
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
      gsap.to(ochi.position, { x: de[0], y: de[1], z: de[2], duration: durata, ease: 'sine.inOut' });
      gsap.to(tinta, { x: spre[0], y: spre[1], z: spre[2], duration: durata, ease: 'sine.inOut' });
    },
    // Locul unde vine o piesă clipește până e ocupat.
    loc(o) { scena.add(o); return o; },
    sterge(o) { gsap.killTweensOf([o.position, o.scale, o.rotation]); o.removeFromParent(); o.traverse((q) => q.geometry?.dispose()); },
    bine(unde = tinta) { raspunsBun(); A.bucati.scantei(unde); },
    // Fața casei se deschide sau se închide, ca la o casă de păpuși.
    fata(k, durata = 1.4) { const u = { k: facut.stat ?? 0 }; facut.stat = k; sunet.scartie(); gsap.to(u, { k, duration: durata, ease: 'power2.inOut', onUpdate: () => facut.deschide(u.k) }); },
    bravo(id, dupa = 3) { rundaGata(svg, gata); voce.spune(id, false); gsap.delayedCall(dupa, gata); },
  };
  const indiciu = creeazaIndiciu({ repeta: voce.repeta, ascunde: ascundeMana, arata: () => etapa.arata(A.stare) });

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    etapa.cadru?.(s, timp);
    ceas.value = timp;
    L.cerul.cadru(timp);
    A.bucati.cadru?.(s);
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
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare: A.stare, ...etapa.proba() }),
  };
}
