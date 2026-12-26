// Rundele 1–4 ale fermei: grajdul cu ușa lui, silozul, gardul țarcului, sera.
import { grup } from './santier.js';
import { insira } from './bloc-banc.js';
import { alegePiesa, V } from './ferma-ajutor.js';
import { PIESA_GRAJD, H_GRAJD, LA_USA, golUsa, usa, piesaSiloz, Y_SILOZ, tarcul, troaca, scanduri, Z_TARC, scheletSera, husa, straturiSera, planteSera, animalul, ACASA } from './ferma-straturi.js';
import { LOC, GRAJD, SILOZ, USI, GOLURI, potrivire, HUSE, cresc } from '../ferma.js';
import { amesteca } from '../logica.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo';
const praful = (A, o, cat = 14, raza = 1.8) => A.bucati.praf(o, { cat, raza, tare: 0.5 });

// ---- 1. grajdul ---- Fără schelet, pereții se culcă și acoperișul cade.
const grajdul = (A) => (gata) => {
  const { x, z } = LOC.grajd;
  return alegePiesa(A, {
    id: 'ferma-grajd', x: -5.4, z: 3.2, pas: 3, k: 0.42, cate: 3, gata, bun: (n) => GRAJD[n],
    piese: GRAJD.map((fel) => { const o = PIESA_GRAJD[fel](); if (fel === 'acoperis') o.position.y = -H_GRAJD; return { fel, o, prins: [6, fel === 'acoperis' ? 2.2 : 4, 4, [0, fel === 'acoperis' ? 0.9 : 1.8, 0]] }; }),
    // Locul arată cât e grajdul, nu ce piesă urmează.
    loc: () => ({ la: V(x, 0, z), marime: [LOC.grajd.l, 2.6, LOC.grajd.a] }),
    pus(p, n) {
      if (p.fel === 'acoperis') { p.position.y = 0; gsap.fromTo(p.position, { y: 1.2 }, { y: H_GRAJD, duration: 0.5, ease: 'power2.out' }); }
      sunet.lemn(); praful(A, V(x, 0.1, z + 2)); A.bine(V(x, 2.4, z + 2.4));
      if (n === 2) A.scena.add(golUsa());
      return 1.1;
    },
    gresit(p) {
      if (p.fel === 'acoperis') {
        gsap.fromTo(p.position, { y: H_GRAJD }, { y: 0, duration: 0.5, delay: 0.25, ease: 'bounce.out' });
        gsap.delayedCall(0.45, () => { sunet.buf(); praful(A, V(x, 0.1, z + 1.5), 22, 2.6); });
      } else {
        gsap.timeline().to(p.rotation, { x: 0.06, duration: 0.18, repeat: 3, yoyo: true }).to(p.rotation, { x: -1.45, duration: 0.6, ease: 'power2.in', onComplete() { sunet.buf(); praful(A, V(x, 0.1, z), 22, 2.8); } });
      }
      gsap.delayedCall(1.4, sunet.hihi);
      return { dupa: 2.1, id: 'ferma-cade' };
    },
  });
};
const usaVacii = (A) => (gata) => {
  const { x } = LOC.grajd, vaca = animalul('vaca'), LANGA = [-8.8, 0.6], { z } = LA_USA;
  vaca.position.set(-12, 0, 1.4);
  A.scena.add(vaca);
  gsap.delayedCall(0.2, () => { vaca.mergi([LANGA], 2.4); sunet.vaca(); });
  const vine = (la) => vaca.mergi([[x, 0.2], [x, la]], 2.2), pleaca = () => vaca.mergi([[x, 0.4], LANGA], 3);
  const deschide = (p, k = 1) => { sunet.scartie(); gsap.to(p.children[0].foaie.rotation, { y: -1.9 * k, duration: 0.5 }); };
  return alegePiesa(A, {
    id: 'ferma-usa', x: -4.6, z: 3.4, pas: 2.5, k: 0.8, cate: 1, gata, stare: 'usa', bun: () => 'buna',
    piese: USI.map((u) => ({ fel: u.fel, o: usa(u), prins: [2.2, 2.4, 0.8, [0, 1.1, 0]] })),
    loc: () => ({ la: LA_USA, marime: [1.7, 2.1, 0.12] }),
    pus(p) {
      deschide(p);
      gsap.delayedCall(0.4, () => {
        const t = vine(-4.4);
        gsap.delayedCall(t, () => { sunet.vaca(); A.bine(V(x, 1.6, z + 0.6)); gsap.delayedCall(0.5, () => { vaca.rotation.y = 0; vaca.mergi([[x, -0.9], [-8.6, -1.2]], 2.2); }); });
      });
      return 3.8;
    },
    gresit(p) {
      deschide(p);
      gsap.delayedCall(0.4, () => {
        const t = vine(p.fel === 'joasa' ? z + 1.35 : z + 1.2);
        gsap.delayedCall(t, () => { sunet.boing(); vaca.nu(); gsap.fromTo(p.rotation, { z: -0.03 }, { z: 0.03, duration: 0.07, repeat: 7, yoyo: true }); A.bucati.scantei(V(x, 1.5, z + 0.3), { cat: 8 }); });
        gsap.delayedCall(t + 1.1, () => { sunet.vaca(); pleaca(); deschide(p, 0); });
      });
      return { dupa: 4, id: 'ferma-nu-incape' };
    },
  });
};
export function r1(A) {
  A.L.lumineaza(-4);
  A.priveste([-5, 6.4, 17.5], [-5.4, 1.9, -2]);
  return insira(A, [grajdul(A), usaVacii(A)], () => A.bravo(BRAVO, 3));
}

// ---- 2. silozul ---- Cel mai lat stă jos; altfel turnul se clatină și alunecă.
export function r2(A) {
  const { x, z } = LOC.siloz;
  A.L.lumineaza(-2);
  A.priveste([-1.4, 6.6, 18], [-1.8, 2.3, -2]);
  return alegePiesa(A, {
    id: 'ferma-siloz', x: -1.4, z: 3.2, pas: 2.3, k: 0.78, cate: 4, bun: (n) => SILOZ[n],
    piese: SILOZ.map((fel) => ({ fel, o: piesaSiloz(fel), prins: [2.6, 1.5, 2.2, [0, 0.6, 0]] })),
    loc: (n) => ({ la: V(x, Y_SILOZ[SILOZ[n]], z), marime: [2.5 - n * 0.28, n === 3 ? 0.9 : 1.2, 1.8] }),
    pus(p, n) { sunet.clopot(); praful(A, p.position, 8, 1.2); A.bine(p.position.clone().add(V(0, 0.8, 1.3))); return n === 3 ? 0.4 : 0.8; },
    gresit(p) {
      // Cade în față, pe iarbă, nu peste grajd.
      gsap.timeline().to(p.rotation, { z: 0.09, duration: 0.16, repeat: 5, yoyo: true, ease: 'sine.inOut' }).to(p.rotation, { x: 1.2, duration: 0.55, ease: 'power1.in' });
      gsap.to(p.position, { y: 0.75, z: z + 3, duration: 0.6, delay: 0.95, ease: 'power2.in', onComplete() { sunet.buf(); praful(A, p.position); } });
      gsap.delayedCall(0.2, sunet.scartie); gsap.delayedCall(1.8, sunet.hihi);
      return { dupa: 2.3, id: 'ferma-aluneca' };
    },
    gata() { sunet.pufait(); A.bravo(BRAVO, 3); },
  });
}

// ---- 3. gardul ---- Scândura scurtă lasă loc oii; cea lungă nu intră între stâlpi.
export function r3(A) {
  const { facut } = A, gard = grup(tarcul(), troaca()), { vaca } = facut.animale, oaie = animalul('oaie'), porc = animalul('porc'), [ox, oz, ou] = ACASA.oaie;
  const ordine = amesteca(GOLURI.map((g, i) => i)), PREA_LUNGA = 2.9;
  A.L.lumineaza(-3);
  A.priveste([-5, 7.8, 19.6], [-5.1, 1.1, 2.6]);
  vaca.position.set(ACASA.vaca[0], 0, ACASA.vaca[1]); vaca.rotation.y = ACASA.vaca[2];
  A.scena.add(gard, oaie, porc);
  gsap.from(gard.position, { y: -1.2, duration: 0.7, ease: 'power2.out' });
  return alegePiesa(A, {
    id: 'ferma-gard', x: -4.7, z: 6.9, pas: 2.3, k: 0.72, cate: 3, stare: 'gard', bun: (n) => `s${GOLURI[ordine[n]].l}`, perete: 4, sus: 0.3,
    piese: [...GOLURI.map((g) => g.l), PREA_LUNGA].map((l) => { const o = scanduri(l); o.position.x = -l / 2; return { fel: `s${l}`, o, prins: [Math.max(2, l), 1.5, 1.2, [0, 0.5, 0]] }; }),
    loc: (n) => { const g = GOLURI[ordine[n]]; return { la: V(g.x + g.l / 2, 0, Z_TARC), marime: [g.l, 0.95, 0.14] }; },
    pus(p) { sunet.lemn(); gsap.delayedCall(0.15, sunet.cioc); praful(A, p.position, 8, 0.8); A.bine(p.position.clone().add(V(0, 0.9, 0.3))); oaie.sare(1); return 0.9; },
    gresit(p, n) {
      const g = GOLURI[ordine[n]], l = +p.fel.slice(1);
      if (potrivire(g.l, l) > 0) {
        sunet.boing();
        p.position.z = Z_TARC + 0.25;
        gsap.fromTo(p.rotation, { y: -0.12 }, { y: 0.12, duration: 0.12, repeat: 5, yoyo: true });
        return { dupa: 1.2, id: 'ferma-lunga' };
      }
      // Se prinde de stâlpul din stânga; pe lângă ea rămâne un gol.
      gsap.to(p.position, { x: g.x + l / 2, duration: 0.2 });
      const iese = g.x + (l + g.l) / 2;
      const t = 0.3 + oaie.mergi([[iese, Z_TARC - 0.9], [iese, Z_TARC + 1.1], [iese + 1.4, Z_TARC + 1.3]], 4);
      gsap.delayedCall(0.3, sunet.oaie); gsap.delayedCall(t, () => { sunet.hihi(); oaie.sare(2); });
      gsap.delayedCall(t + 0.7, () => { oaie.mergi([[iese, Z_TARC + 1.1], [iese, Z_TARC - 0.9], [ox, oz]], 5); });
      gsap.delayedCall(t + 2.3, () => gsap.to(oaie.rotation, { y: ou, duration: 0.3 }));
      return { dupa: t + 1.9, id: 'ferma-fuge' };
    },
    gata() { vaca.mananca(3); sunet.vaca(); A.bravo(BRAVO, 3); },
  });
}

// ---- 4. sera ---- Sub tablă e întuneric, prin plasă intră frigul.
export function r4(A) {
  const { x, z } = LOC.sera, schelet = scheletSera(), straturi = straturiSera(), rosii = planteSera(), g = grup(schelet, straturi, rosii);
  A.L.lumineaza(4);
  A.priveste([5.4, 5.8, 14.5], [5.9, 1.2, -2.6]);
  g.position.set(x, 0, z);
  A.scena.add(g);
  gsap.from(schelet.scale, { y: 0.01, duration: 0.7, ease: 'back.out(1.4)' });
  rosii.forEach((p) => p.scale.setScalar(0.36));
  const ofilite = (k, t) => rosii.forEach((p) => p.usuca(k, t));
  return alegePiesa(A, {
    id: 'ferma-husa', x: 6, z: 2.8, pas: 2.75, k: 0.44, cate: 1, stare: 'husa', bun: () => Object.keys(HUSE).find(cresc),
    piese: Object.keys(HUSE).map((fel) => ({ fel, o: husa(fel), prins: [5.4, 2.6, 3.4, [0, 1.1, 0]] })),
    loc: () => ({ la: V(x, 0, z), marime: [LOC.sera.l, 2, LOC.sera.a] }),
    pus() {
      sunet.clopot();
      rosii.forEach((p, i) => gsap.to(p.scale, { x: 0.8, y: 0.8, z: 0.8, duration: 1.1, delay: 0.5 + i * 0.08, ease: 'back.out(1.6)' }));
      gsap.delayedCall(1.3, () => { sunet.ciripit(); A.bine(V(x, 1.8, z + 1.8)); });
      return 1.9;
    },
    gresit(p) {
      if (HUSE[p.fel].cald) {
        // Sub tablă nu se vede nimic: după ce trece ziua, o ridicăm și plantele sunt culcate.
        sunet.buf();
        gsap.delayedCall(0.8, () => { ofilite(1, 0.1); gsap.to(p.position, { y: 2.6, duration: 0.5, ease: 'power2.out' }); sunet.scartie(); });
        gsap.delayedCall(1.6, sunet.hihi);
        gsap.delayedCall(2.6, () => ofilite(0, 0.6));
        return { dupa: 2.6, id: 'ferma-intuneric' };
      }
      A.L.cerul.vreme('frig', 0.5);
      gsap.fromTo(g.position, { x: x - 0.02 }, { x: x + 0.02, duration: 0.05, repeat: 27, yoyo: true, onComplete: () => { g.position.x = x; } });
      gsap.delayedCall(0.6, () => { sunet.stranut(); ofilite(1, 0.7); });
      gsap.delayedCall(2.3, () => { A.L.cerul.vreme('zi', 0.6); ofilite(0, 0.6); });
      return { dupa: 2.3, id: 'ferma-inghet' };
    },
    gata: () => A.bravo(BRAVO, 3),
  });
}
