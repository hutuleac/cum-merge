// Etapa 8 a blocului: bucățile de țeavă care lipsesc, de lungimi diferite; apoi lumina, etaj cu etaj.
import { T, S, grup, prinde, cutie, topeste } from './santier.js';
import { coloana, bucataTeava, lampa, TEAVA } from './bloc-straturi.js';
import { banc } from './bloc-banc.js';
import { ETAJE, GOLURI, LUNGIMI, nivel } from '../bloc.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MARE = 1.7;

export function apaSiLumina(A) {
  const { L, scena, bucati } = A, B = banc(A, { tavan: 9.5, sus: 0.6, aproape: 200, rezerva: 130 });
  A.priveste([1.6, 7.4, 29], [0.3, 5.7, 0]);
  const lungimi = amesteca(LUNGIMI), goluri = GOLURI.map((n, i) => [nivel(n) + 0.06, nivel(n) + 0.06 + lungimi[i]]), col = coloana(goluri), apa = { y: TEAVA.jos };
  const lampi = Array.from({ length: ETAJE + 1 }, (_, n) => lampa(n));
  scena.add(col, ...lampi);
  const piese = amesteca(LUNGIMI).map((l, i) => Object.assign(B.vino(grup(bucataTeava(l), prinde(0.7, 1.3, 0.6, [0, 0.6, 0])), -4 + i * 1.9, 0.05, 4.6, i, MARE), { fel: l }));
  let k = 0, loc = null, tasneste = false, tablou = null;
  // Apa urcă până la primul gol și țâșnește acolo.
  function urca(pana, gata) {
    tasneste = false;
    gsap.to(apa, { y: pana, duration: 0.3 + (pana - apa.y) * 0.3, ease: 'none', onUpdate() { col.urca(apa.y); sunet.bucla('apa', 0.5); }, onComplete: gata });
  }
  function golul() {
    const [a, b] = goluri[k];
    urca(a, () => {
      tasneste = true;
      loc = B.loc(0.5, b - a, 0.5, TEAVA.x, (a + b) / 2, TEAVA.z);
      B.seteaza(piese, [loc], pus);
      A.cere('teava', 'bloc-teava');
    });
  }
  function pus(p) {
    A.sta();
    const [a, b] = goluri[k], bun = p.fel === lungimi[k], lunga = p.fel > lungimi[k];
    loc.visible = false;
    // Prea lungă, rămâne afară: nu are loc între capete.
    B.du(p, V(TEAVA.x, a, TEAVA.z + (lunga ? 0.45 : 0)), () => {
      if (!bun) {
        if (lunga) sunet.boing(); else sunet.pompa();
        gsap.to(p.rotation, { z: 0.16, duration: 0.07, repeat: 9, yoyo: true, onComplete() { p.rotation.z = 0; } });
        gsap.delayedCall(0.6, sunet.hihi);
        gsap.delayedCall(1.5, () => { gsap.to(p.scale, { x: MARE, y: MARE, z: MARE, duration: 0.4 }); B.muta.inapoi(p); loc.visible = true; A.cere('teava', 'bloc-scurta', false); });
        return;
      }
      p.pus = true;
      sunet.prinde();
      A.sterge(loc);
      A.bine(V(TEAVA.x, (a + b) / 2, 2.3));
      if (++k < goluri.length) { golul(); return; }
      urca(TEAVA.sus - 0.05, () => { A.voce.spune('bloc-apa', false); gsap.delayedCall(1, curentul); });
    }, 0.3);
  }
  function curentul() {
    B.seteaza([], [], () => {});
    const maneta = grup(cutie(0.16, 0.6, 0.16, S.rosu, [0, 0.25, 0]));
    maneta.position.set(0, 0.95, 0.22);
    maneta.rotation.x = 0.9;
    tablou = Object.assign(B.vino(grup(topeste(grup(cutie(1.1, 1.5, 0.3, S.galben, [0, 0.85, 0]), cutie(0.8, 0.9, 0.06, S.negru, [0, 0.95, 0.15]))), maneta), 4.8, 0, 3), { maneta });
    A.cere('lumina', 'bloc-lumina');
  }
  function aprinde() {
    A.sta();
    sunet.clic();
    gsap.to(tablou.maneta.rotation, { x: -0.5, duration: 0.2 });
    L.cerul.vreme('amurg', 1.8);
    lampi.forEach((l, i) => gsap.delayedCall(0.8 + i * 0.4, () => { sunet.lumina(); const u = { k: 0 }; gsap.to(u, { k: 1, duration: 0.3, onUpdate: () => l.aprinde(u.k) }); }));
    gsap.delayedCall(3.6, () => { A.bine(V(0, nivel(ETAJE), 2.4)); A.bravo('bloc-lumini', 3.6); });
  }
  A.sta();
  gsap.delayedCall(0.6, golul);
  const laTablou = () => A.stare === 'lumina';
  return {
    cadru(s, timp) {
      B.cadru(s, timp);
      if (tasneste && Math.random() < 0.5) { const y = goluri[k][0] + 0.05; bucati.arunca(S.apa, V(TEAVA.x, y, TEAVA.z), V(TEAVA.x, y - 0.4, TEAVA.z + 1.2), { arc: 0.4, risipa: 1.2, durata: 0.6, marime: 0.9 }); }
    },
    jos(e) { if (laTablou()) { if (L.ceAtinge(e, [tablou], 130)) aprinde(); } else B.muta.jos(e); },
    misca(e) { if (!laTablou()) B.muta.misca(e); }, sus(e) { B.muta.sus(e); },
    arata() { if (laTablou()) arataMana(L.peEcran(V(4.8, 0.9, 3.2))); else B.arata(); },
    pas(stare) { if (stare === 'lumina') aprinde(); else B.muta.apasa(piese.find((p) => p.fel === lungimi[k])); },
    proba: () => ({ ...B.proba(), k, lung: lungimi[k], tablou: tablou && L.peEcran(V(4.8, 0.9, 3.2)) }),
  };
}
