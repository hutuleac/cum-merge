// Etapa 9: apa. Bucățile de țeavă care lipsesc, robinetul, dușul, apoi țeava pe care pleacă apa.
import { T, S, grup, bila, cutie, sir, topeste, prinde, mutaPiese, vino, zboara, suvoi } from './santier.js';
import { BUCATI, DRUM_APA, FUND, apaPrin, tevile, robinet, scurgerea, obiecteBaie, faraUmbra } from './casa-interior.js';
import { ursul } from './casa-urs.js';
import { TEVI, SCURGERI, CASA, ETAJ, curgeLaVale } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

export function apa(A) {
  const { L, scena, bucati, voce } = A, montate = tevile(false), rob = robinet(), urs = ursul(), stropi = [];
  let piese = [], tinte = [], pePus = null, aleasa = null, dus = 0, plin = 0;
  const jetDus = suvoi(S.apaVie, 0.09), jetBuc = suvoi(S.apaVie, 0.045);
  jetDus.castShadow = jetBuc.castShadow = false;
  scena.add(...faraUmbra(montate, obiecteBaie(), rob), jetDus, jetBuc);
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus: (p, t) => pePus(p, t), aleasa: () => aleasa, atinsLoc: (t) => { const p = aleasa ?? piese.find((o) => !o.pus); if (p) pePus(p, t); }, sus: 0.6, tavan: 6, perete: 3.4, rezerva: 100, aproape: 130 });
  const loc = (l, h, x, y, plus) => { const c = cutie(l, h, 0.3, S.loc), o = grup(c); c.castShadow = false; o.position.set(x, y, FUND + 0.05); scena.add(o); return Object.assign(o, plus); };
  // Atinsă, piesa sare și locurile clipesc; locul îl alege copilul.
  const arataLocuri = (p) => { aleasa = p; sunet.sus(); muta.inapoi(p); tinte.filter((o) => !o.plin).forEach((o, i) => gsap.fromTo(o.scale, { x: 1, y: 1 }, { x: 1.35, y: 1.35, duration: 0.25, delay: i * 0.3, repeat: 1, yoyo: true })); };
  const tasneste = (x, y, cat = 34) => { sunet.pompa(); for (let i = 0; i < cat; i++) gsap.delayedCall(i * 0.03, () => bucati.arunca(S.apa, V(x, y, FUND + 0.1), V(x, y - 1.4, 0.4 + Math.random() * 1.6), { arc: 0.7, risipa: 2.4, durata: 0.65, marime: 1.2 })); };

  A.priveste([1.6, 5.2, 21], [-0.4, 3.2, 0]);
  A.fata(1);
  gsap.delayedCall(0.5, () => A.priveste([-1, 3.9, 16], [-1.15, 2.85, 0], 1.6));
  gsap.delayedCall(1.7, bucatile);

  // ---- a. bucățile lipsă ----
  function bucatile() {
    const locuri = TEVI.lipsuri.map((q) => loc(0.62, 0.62, TEVI.x + (q.fel === 'drept' ? 0 : 0.08), q.y, { q }));
    const lista = amesteca(TEVI.lipsuri).map((q, i) => { const o = grup(BUCATI[q.fel]()); o.add(prinde(0.9, 0.9, 0.6)); return Object.assign(vino(scena, o, -3.1 + i * 2.2, 0.75, 4.4, i, 2.1), { fel: q.fel }); });
    piese = lista; tinte = locuri;
    pePus = (p, t) => {
      if (!t) { arataLocuri(p); return; }
      A.sta();
      aleasa = null;
      const { q } = t, bun = q.fel === p.fel;
      t.visible = false;
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
      zboara(p, V(TEVI.x, q.y, FUND), 0.6, 0.5);
      gsap.delayedCall(0.65, () => {
        if (!bun) {
          sunet.scartie();
          gsap.to(p.rotation, { z: 0.2, duration: 0.07, repeat: 9, yoyo: true, onComplete: () => { p.rotation.z = 0; } });
          tasneste(TEVI.x, q.y);
          gsap.delayedCall(0.5, sunet.hihi);
          gsap.delayedCall(1.5, () => { sunet.boing(); gsap.to(p.scale, { x: 2.1, y: 2.1, z: 2.1, duration: 0.4 }); muta.inapoi(p); t.visible = true; A.cere('tevi', 'casa-stropi', false); });
          return;
        }
        sunet.prinde();
        bucati.scantei(V(TEVI.x, q.y, FUND + 0.3));
        p.pus = t.plin = true;
        if (locuri.every((o) => o.plin)) { A.bine(V(TEVI.x, 3, 0)); gsap.delayedCall(0.6, () => { piese = tinte = []; A.cere('robinet', 'casa-robinet'); }); } else A.cere('tevi', 'casa-tevi');
      });
    };
    A.cere('tevi', 'casa-tevi');
  }

  // ---- b. robinetul: apa urcă și se vede prin țeavă ----
  const prinTeava = Object.values(DRUM_APA).map((p) => { const o = apaPrin(p); o.curge(0); scena.add(o); return o; });
  function deschide() {
    A.sta();
    sunet.scrasnet();
    gsap.to(rob.roata.rotation, { z: -7, duration: 1.1, ease: 'power1.inOut' });
    const u = { k: 0 }, b = { k: 0 };
    gsap.to(u, { k: 1, duration: 2.2, delay: 0.5, ease: 'none', onStart: sunet.fas, onUpdate: () => { prinTeava[0].curge(u.k); sunet.bucla('apa', 0.35); } });
    gsap.to(b, { k: 1, duration: 0.8, delay: 1.25, ease: 'none', onUpdate: () => prinTeava[1].curge(b.k) });
    urs.position.set(TEVI.baie.x + 0.1, ETAJ + 0.22, -1.25);
    scena.add(urs);
    urs.casca.visible = false;
    gsap.from(urs.position, { y: ETAJ + 1.3, duration: 0.6, delay: 1.2, ease: 'bounce.out' });
    gsap.delayedCall(2.7, () => {
      dus = 1;
      sunet.pleosc();
      voce.spune('casa-dus', false);
      A.bine(V(TEVI.baie.x, 4.6, 0));
      gsap.delayedCall(0.3, () => urs.saluta());
      spuma();
      gsap.delayedCall(2.2, scurgere);
    });
  }
  // Spuma crește în cadă, în jurul ursului.
  function spuma() {
    for (let i = 0; i < 6; i++) {
      const o = topeste(grup(sir(5, () => bila(0.1 + Math.random() * 0.12, S.toc, [(Math.random() - 0.5) * 0.45, Math.random() * 0.1, Math.random() * 0.5]))));
      faraUmbra(o);
      o.position.set(TEVI.baie.x - 0.65 + i * 0.27, ETAJ + 0.62, -1.55);
      stropi.push(o);
      scena.add(o);
      gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: i * 0.25, ease: 'back.out(2)' });
    }
  }

  // ---- c. scurgerea: la vale sau la deal ----
  function scurgere() {
    dus = 0.0;
    const [[x0, y0], [x1]] = SCURGERI.vale, t = loc(1.6, 0.75, (x0 + x1) / 2, y0, { plin: false });
    const lista = amesteca(Object.keys(SCURGERI)).map((fel, i) => {
      const o = grup(scurgerea(fel)), [[a, b], [c, d]] = SCURGERI[fel], h = (b + d) / 2;
      o.children[0].position.set(-(a + c) / 2, -h, 0);
      o.add(prinde(1.9, 1, 0.6));
      return Object.assign(vino(scena, o, i ? 0.9 : -2.7, 0.7, 4.4, i, 1.25), { fel, h, m: (a + c) / 2 });
    });
    piese = lista; tinte = [t];
    pePus = (p) => {
      A.sta();
      t.visible = false;
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
      zboara(p, V(p.m, p.h, FUND), 0.6, 0.4);
      const bun = curgeLaVale(SCURGERI[p.fel]);
      gsap.delayedCall(0.7, () => {
        sunet.prinde();
        // Apa pornește din cadă pe țeavă.
        const [[a, b], [c, d]] = SCURGERI[p.fel], cat = bun ? 60 : 26;
        gsap.to({}, { duration: bun ? 2 : 1, onUpdate: () => sunet.bucla('apa', 0.5) });
        for (let i = 0; i < cat; i++) gsap.delayedCall(i * 0.035, () => {
          const z = FUND + 0.22;
          if (bun) { bucati.arunca(S.apa, V(a, b, z), V(c, d, z), { arc: 0, risipa: 0.05, durata: 0.45, marime: 1.5 }); gsap.delayedCall(0.45, () => bucati.arunca(S.apa, V(c, d, z), V(c, 0.2, z), { arc: 0, risipa: 0.05, durata: 0.5, marime: 1.5 })); } else { const k = 0.5, e = V(a + (c - a) * k, b + (d - b) * k, z); bucati.arunca(S.apa, V(a, b, z), e, { arc: 0, risipa: 0.05, durata: 0.4, marime: 1.5 }); gsap.delayedCall(0.4, () => bucati.arunca(S.apa, e, V(a, b, z), { arc: 0, risipa: 0.05, durata: 0.4, marime: 1.5 })); }
        });
        if (!bun) {
          // Nu are pe unde pleca: cada dă pe afară.
          gsap.delayedCall(0.9, () => { sunet.pleosc(); sunet.hihi(); gsap.to(urs.position, { y: '+=0.25', duration: 0.18, repeat: 5, yoyo: true }); for (let i = 0; i < 50; i++) gsap.delayedCall(i * 0.025, () => { const x = -3 + Math.random() * 1.8; bucati.arunca(S.apa, V(x, ETAJ + 0.7, -0.85), V(x, ETAJ + 0.05, 0.6 + Math.random()), { arc: 0.4, risipa: 0.5, durata: 0.6, marime: 1.5 }); }); });
          gsap.delayedCall(2.6, () => { sunet.boing(); gsap.to(p.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 0.4 }); muta.inapoi(p); t.visible = true; A.cere('scurgere', 'casa-inapoi', false); });
          return;
        }
        p.pus = t.plin = true;
        stropi.forEach((o, i) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.6, delay: 0.5 + i * 0.15, onComplete: () => A.sterge(o) }));
        lista.forEach((o) => { if (o !== p) gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }); });
        gsap.delayedCall(2.2, () => { A.bine(V(-1.7, 2.6, 0)); urs.sare(); A.priveste([1.4, 5, 21], [-0.3, 3.2, 0], 2); A.bravo('casa-curge', 4); });
      });
    };
    A.cere('scurgere', 'casa-scurgere');
  }

  return {
    cadru(s, timp) {
      S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4);
      jetDus.curge(V(TEVI.baie.x, TEVI.baie.y - 0.1, FUND + 0.66), ETAJ + 0.75, dus, s, timp);
      jetBuc.curge(V(TEVI.bucatarie.x, 1.3, FUND + 0.42), CASA.podea + 0.75, dus, s, timp);
      if (dus) { sunet.bucla('apa', 0.45); plin += s; if (plin > 0.05) { plin = 0; bucati.arunca(S.apa, V(TEVI.baie.x, ETAJ + 1.4, -1.45), V(TEVI.baie.x, ETAJ + 0.7, -1.4), { arc: 0.15, risipa: 1.1, durata: 0.35, marime: 0.8 }); } }
      if (A.stare === 'robinet') rob.scale.setScalar(1 + 0.14 * Math.sin(timp * 6)); else rob.scale.setScalar(1);
    },
    jos(e) { if (A.stare === 'robinet') { if (L.ceAtinge(e, [rob], 150)) deschide(); } else muta.jos(e); },
    misca: (e) => muta.misca(e), sus: (e) => muta.sus(e),
    arata(stare) {
      if (stare === 'robinet') { arataMana(L.peEcran(rob)); return; }
      const p = piese.filter((o) => !o.pus), t = tinte.filter((o) => !o.plin);
      arataMana(L.peEcran(p[Math.floor(Math.random() * p.length)]), L.peEcran(t[Math.floor(Math.random() * t.length)]));
    },
    pas(stare) {
      if (stare === 'robinet') { deschide(); return; }
      const p = piese.find((o) => !o.pus && (stare === 'tevi' || o.fel === 'vale'));
      pePus(p, tinte.find((t) => !t.plin && (stare !== 'tevi' || t.q.fel === p.fel)));
    },
    proba: () => ({ ...(A.stare === 'robinet' && { gest: L.peEcran(rob) }), piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, fel: t.q?.fel, ...L.peEcran(t) })) }),
  };
}
