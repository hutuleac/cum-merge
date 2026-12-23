// Etapa 3: ce e sub podea. Piatra, folia și plasa, în ordinea lor, apoi betonul.
import { T, S, grup, cilindru, corp, sir, topeste, mutaPiese, prinde } from './santier.js';
import { piatra, folie, FOLIE, plasaFier, placa } from './casa-straturi.js';
import { turnare } from './casa-jos.js';
import { STRATURI, urmare } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), Z = 5.1;
const CERE = ['casa-strat', 'casa-piatra', 'casa-folie'];
const PIESE = {
  piatra: () => topeste(grup(sir(70, (i) => { const h = 1 - i / 70, a = i * 2.4, r = 0.95 * Math.sqrt(1 - h) + 0.05, o = corp(new T.SphereGeometry(0.17, 6, 4), i % 2 ? S.piatra : S.piatra2, [r * Math.cos(a), 0.1 + h * 0.75, r * Math.sin(a) * 0.8], [a, a, 0]); o.scale.y = 0.75; return o; }))),
  folie: () => grup(cilindru(0.34, 2.1, S.folie, [0, 0.34, 0], 'x', 0.34, 24), cilindru(0.1, 2.14, S.scandura, [0, 0.34, 0], 'x', 0.1, 12)),
  plasa: () => { const g = grup(plasaFier(2.2, 1.5, 0)); g.children[0].rotation.x = 0.5; g.children[0].position.y = 0.5; return g; },
};

export function podeaua(A) {
  const { L, scena, bucati } = A, udM = S.betonUd.clone(), beton = placa(udM), baza = new T.Group(), puse = [];
  const strat = { piatra: piatra(), folie: folie(), plasa: plasaFier() };
  for (const o of [...Object.values(strat), beton]) { o.visible = false; scena.add(o); }
  scena.add(baza);
  A.priveste([2.6, 10.6, 14.2], [0, 0.1, 0.9]);
  const piese = amesteca(STRATURI).map((fel, i) => {
    const o = PIESE[fel]();
    o.add(prinde(2.3, 1.2, 1.6, [0, 0.5, 0]));
    o.acasa = { x: (i - 1) * 3.1, y: 0, z: Z };
    o.position.set(o.acasa.x, 0, Z);
    scena.add(o);
    gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: i * 0.12, ease: 'back.out(1.6)' });
    return Object.assign(o, { fel });
  });
  let turn = null;

  function pus(p) {
    A.sta();
    const ce = urmare(p.fel, puse.length), sol = puse.length ? 0.05 : -0.85;
    gsap.to(p.position, { x: 0, y: 1.6, z: 0, duration: 0.45, ease: 'power2.out' });
    if (ce === 'bun') { gsap.delayedCall(0.5, () => intinde(p)); return; }
    gsap.to(p.position, { y: sol, duration: 0.35, delay: 0.5, ease: 'power2.in' });
    gsap.delayedCall(0.85, () => {
      if (ce === 'moale') { sunet.pleosc(); gsap.to(p.position, { y: sol - 0.55, duration: 0.8, ease: 'power2.out' }); gsap.to(p.rotation, { z: 0.3, duration: 0.8 }); }
      // Fără folie, apa din pământ urcă printre pietre.
      for (let i = 0; i < 34; i++) gsap.delayedCall(i * 0.03, () => { const x = (Math.random() - 0.5) * 5.4, z = (Math.random() - 0.5) * 3.6; bucati.arunca(ce === 'apa' ? S.apa : S.pamantUd, V(x, sol, z), V(x, sol, z), { arc: ce === 'apa' ? 1.1 : 0.5, risipa: 0.6, durata: 0.7 }); });
      if (ce === 'apa') sunet.pompa();
    });
    gsap.delayedCall(2, () => { sunet.boing(); gsap.to(p.rotation, { z: 0, duration: 0.4 }); muta.inapoi(p); A.cere('strat', ce === 'moale' ? 'casa-moale' : 'casa-apa'); });
  }
  function intinde(p) {
    const o = strat[p.fel], u = { k: 0 };
    puse.push(p);
    o.visible = true;
    let gata = 1.5;
    if (p.fel === 'piatra') {
      o.nivel(0);
      sunet.camion();
      gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.3 });
      gsap.to(u, { k: 1, duration: 1.4, onUpdate: () => o.nivel(u.k) });
      for (let i = 0; i < 44; i++) gsap.delayedCall(i * 0.028, () => { const x = (Math.random() - 0.5) * 5.8, z = (Math.random() - 0.5) * 3.8; bucati.arunca(i % 2 ? S.piatra : S.piatra2, V(0, 2, 0), V(x, -0.3, z), { arc: 0.7, risipa: 0, durata: 0.5, marime: 1.2 }); if (i % 9 === 0) sunet.lemn(); });
    } else if (p.fel === 'folie') {
      // Sulul se rostogolește de la stânga la dreapta și lasă folia în urmă.
      const f = o.children[0], h = FOLIE.l / 2;
      f.scale.x = 0.001;
      gsap.to(p.rotation, { y: Math.PI / 2, duration: 0.35 });
      gsap.to(p.scale, { x: FOLIE.a / 2.1, duration: 0.35 });
      gsap.to(p.position, { x: -h, y: FOLIE.y, duration: 0.45, ease: 'power2.in' });
      gsap.to(u, { k: 1, duration: 1.5, delay: 0.5, ease: 'power1.inOut', onStart: sunet.fas, onUpdate() { f.scale.x = u.k; f.position.x = -h + h * u.k; p.position.x = -h + 2 * h * u.k; p.scale.y = p.scale.z = 1 - 0.8 * u.k; }, onComplete: () => { p.visible = false; } });
      gata = 2.1;
    } else {
      p.visible = false;
      o.position.y = 1.8;
      gsap.to(o.position, { y: 0, duration: 0.7, ease: 'bounce.out' });
      gsap.from(o.scale, { x: 0.3, z: 0.3, duration: 0.5 });
      gsap.delayedCall(0.3, sunet.prinde);
    }
    gsap.delayedCall(gata, () => { p.visible = false; sunet.lumina(); if (puse.length < 3) { A.cere('strat', CERE[puse.length]); return; } A.voce.spune('casa-plasa', false); A.priveste([3.4, 10.2, 14.4], [-0.2, 0.4, -1.2], 1.6); turn = turnare(A, { nivel: (k) => beton.nivel(k), sus: 0.3, durata: 3.2, gata: arataStraturi }); });
  }
  // Straturile se ridică unul de pe altul, ca să se vadă ce rămâne sub podea.
  function arataStraturi() {
    gsap.to(udM.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1.5 });
    A.priveste([4.5, 5.6, 14.6], [0, 1.6, 0], 1.6);
    A.voce.spune('casa-straturi', false);
    const lista = [strat.piatra, strat.folie, strat.plasa, beton];
    lista.forEach((o, i) => {
      const y = o.position.y;
      gsap.timeline().to(o.position, { y: y + 0.95 + i * 0.92, duration: 0.8, delay: 1 + (3 - i) * 0.3, ease: 'back.out(1.3)', onStart: sunet.sus })
        .to(o.position, { y, duration: 0.55, ease: 'power2.in', onComplete: () => { sunet.buf(); } }, 5 + i * 0.3);
    });
    gsap.delayedCall(6.8, () => { A.priveste([3.2, 7, 12.5], [0, 0.2, 0], 1); A.bravo('casa-podea', 2.6); });
  }
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !puse.includes(p)), tinte: () => [baza], pus, sus: 0.8, rezerva: 110, aproape: 270 });
  A.cere('strat', CERE[0]);
  return {
    cadru: (s) => turn?.cadru(s),
    jos(e) { if (A.stare === 'strat') muta.jos(e); else turn?.jos(e); },
    misca: (e) => muta.misca(e),
    sus(e) { muta.sus(e); turn?.sus(e); },
    arata(stare) { if (stare === 'strat') { const r = piese.filter((p) => !puse.includes(p)); arataMana(L.peEcran(r[Math.floor(Math.random() * r.length)]), L.peEcran(baza)); } else turn.arata(); },
    pas(stare) { if (stare === 'strat') pus(piese.find((p) => p.fel === STRATURI[puse.length])); else turn.pas(); },
    proba: () => ({ puse: puse.map((p) => p.fel), piese: piese.map((p) => ({ fel: p.fel, pus: puse.includes(p), ...L.peEcran(p) })), baza: L.peEcran(baza), ...turn?.proba() }),
  };
}
