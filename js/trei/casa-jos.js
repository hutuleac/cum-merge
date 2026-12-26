// Etapele 1 și 2: groapa și fundația. Și turnatul betonului, folosit de mai multe etape.
import { T, S, excavator, basculanta, betoniera, jgheab, furtun, mutaPiese, grup, suvoi } from './santier.js';
import { cofraj, carcasa, fundatie, umplutura, LOC_FIER, LUNGA, SCURTA } from './casa-straturi.js';
import { ZONE, GROAPA, zonaLibera, sapatura } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// ---- 1. groapa: cupa merge după deget; ridici degetul și sapă sau golește ----
// `cupe`: din câte cupe se umple un camion; la bloc, groapa adâncă umple câte unul la fiecare.
export function groapa(A, { cupe = 4, adanc = 1, cere = ['casa-sapa', 'casa-incarca'], gata = () => A.bravo('casa-plin', 2.6), plecat } = {}) {
  const { L, scena, sol, bucati } = A, ex = excavator(), camion = basculanta(-0.6, -5.7), facut = [0, 0, 0, 0];
  scena.add(ex.tot, camion.tot);
  A.priveste([3, 11.4, 19.4], [-1.8, 1.5, -1.8]);
  const odihna = () => { ex.la(-1.6, 1.5, 0.4); ex.cupa(0.2); };
  ex.sare(-1.6, 1.5, 0.4);
  const inPamant = (q) => Math.abs(q.x) < GROAPA.l / 2 + 0.4 && Math.abs(q.z) < GROAPA.a / 2 + 0.4;

  function sapa(i) {
    A.sta();
    const z = ZONE[i], u = { k: 0 }, [atinge, trage, ridica] = sapatura(z, adanc), fa = (p) => { ex.la(...p.la); ex.cupa(p.cupa); };
    fa(atinge);
    gsap.delayedCall(0.75, () => {
      sunet.buf();
      bucati.praf(V(z.x, 0, z.z), { cat: 14, raza: 0.9, marime: 1.4, culoare: '#8a6446' });
      fa(trage);
      gsap.to(u, { k: 1, duration: 0.8, ease: 'power1.inOut', onUpdate() { facut[i] = u.k; sol.pune(facut); if (Math.random() < 0.5) bucati.arunca(S.pamant, V(z.x, -0.3, z.z), V(z.x, -0.2, z.z), { arc: 0.9, risipa: 3, durata: 0.6 }); } });
    });
    gsap.delayedCall(1.7, () => { ex.incarcat(true); fa(ridica); });
    gsap.delayedCall(2.3, () => A.cere('plina', cere[1]));
  }
  function goleste() {
    A.sta();
    const { x, y, z } = camion.bena, n = facut.filter(Boolean).length;
    ex.la(x, y + 0.6, z);
    gsap.delayedCall(0.95, () => {
      ex.cupa(-0.9);
      ex.incarcat(false);
      sunet.poc();
      for (let i = 0; i < 16; i++) gsap.delayedCall(i * 0.025, () => bucati.arunca(S.pamant, V(x, y + 0.7, z), V(x, y - 0.8, z), { arc: 0.1, risipa: 1.8, durata: 0.35, marime: 1.3 }));
      gsap.delayedCall(0.3, () => { camion.plin(((n - 1) % cupe + 1) / cupe); sunet.buf(); bucati.praf(V(x, y - 0.3, z), { cat: 12, raza: 1, marime: 1.5, culoare: '#8a6446' }); });
    });
    gsap.delayedCall(1.65, () => { odihna(); if (n < 4 && n % cupe) A.cere('goala', cere[0]); else pleaca(n); });
  }
  function pleaca(n) {
    const u = { x: camion.tot.position.x };
    plecat?.(n / cupe);
    sunet.claxonMare();
    gsap.to(u, { x: 17, duration: 2.6, delay: 0.8, ease: 'power2.in', onStart: sunet.camion, onUpdate() { camion.mergi(u.x); bucati.praf(V(u.x - 2, 0.1, -4.7), { cat: 1, raza: 0.4, marime: 1.7, tare: 0.4 }); } });
    if (n < 4) {
      // Vine altul, gol, din stânga.
      gsap.delayedCall(3.5, () => { u.x = -26; camion.pune(u.x, -5.7); camion.plin(0); gsap.to(u, { x: -0.6, duration: 1.9, ease: 'power2.out', onUpdate: () => camion.mergi(u.x), onComplete: () => A.cere('goala', cere[0]) }); });
      return;
    }
    gsap.delayedCall(0.9, () => { gata(); A.priveste([1.2, 11, 13], [-0.3, 0, -0.4], 1.8); });
  }
  let tras = false, de = null;
  A.cere('goala', cere[0]);
  return {
    cadru: (s) => ex.cadru(s),
    jos(e) { tras = false; de = { x: e.clientX, y: e.clientY }; },
    misca(e) {
      if (!de || (A.stare !== 'goala' && A.stare !== 'plina')) return;
      tras ||= Math.hypot(e.clientX - de.x, e.clientY - de.y) > 12;
      if (!tras) return;
      const q = L.peSol(e, 0.6), sus = Math.max(0, Math.min(1, (-q.z - 2.4) / 1.6));
      ex.la(Math.max(-3.4, Math.min(2.6, q.x)), 1 + 2.8 * sus, Math.max(-5.7, Math.min(2.8, q.z)));
    },
    sus(e) {
      if (!de) return;
      de = null;
      if (e.type === 'pointercancel') { if (A.stare !== 'asteapta') odihna(); return; }
      const laCamion = L.ceAtinge(e, [camion.tot], 0) || L.peSol(e, 0.6).z < -GROAPA.a / 2 - 0.7;
      if (A.stare === 'goala') {
        const q = L.peSol(e);
        if (inPamant(q) && !L.ceAtinge(e, [camion.tot], 0)) sapa(zonaLibera(q.x, q.z, facut));
        else { if (laCamion) sunet.claxon(); odihna(); }
      } else if (A.stare === 'plina') { if (laCamion) goleste(); else { sunet.cioc(); odihna(); ex.cupa(1.1); } }
    },
    arata(stare) {
      const z = ZONE[zonaLibera(1, 1, facut)] ?? ZONE[0];
      arataMana(L.peEcran(ex.varf), L.peEcran(stare === 'plina' ? camion.bena : V(z.x, 0, z.z)));
    },
    pas(stare) { if (stare === 'goala') sapa(zonaLibera(1, 1, facut)); else goleste(); },
    proba: () => ({ facut: [...facut], cupa: L.peEcran(ex.varf), camion: L.peEcran(camion.bena), zone: ZONE.map((z) => L.peEcran(V(z.x, 0, z.z))) }),
  };
}

// ---- betonul: betoniera vine, ții degetul apăsat și curge ----
// Cu `pompa`, oprește lângă casă, iar betonul urcă prin furtun până deasupra punctului `pompa`.
export function turnare(A, { nivel, sus, durata = 4, gata, pompa, cere = 'casa-toarna' }) {
  const { scena, bucati, L } = A, b = betoniera(16, pompa ? -1.2 : -6.1), la = pompa ?? V(-2.1, sus + 0.35, -2.35), u = { x: 16 };
  let plin = 0, curge = 0, tine = false, j = null, ceas = 0, timp = 0,  gura = null, invarte = 1;
  const jet = suvoi(S.betonUd), varf = V(la.x, la.y + (pompa ? 0.4 : 0), la.z), prafRoti = () => bucati.praf(V(u.x - 3 + Math.random() * 3, 0.1, b.tot.position.z + 1), { cat: 1, raza: 0.3, marime: 1.5, tare: 0.35, sus: 0.8 });
  scena.add(jet);
  scena.add(b.tot);
  gsap.to(u, {
    x: pompa ? 8.2 : 1.45, duration: 2, ease: 'power2.out', onStart: () => sunet.camion(2), onUpdate() { b.mergi(u.x); if (this.progress() < 0.7) prafRoti(); },
    onComplete() {
      sunet.aer();
      gura = b.gura.clone().setX(u.x - (16 - b.gura.x));
      j = pompa ? furtun(gura, la) : jgheab(gura, la);
      scena.add(j);
      gsap.from(j.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 });
      A.cere('toarna', cere);
    },
  });
  function termina() {
    A.sta();
    tine = false; curge = 0;
    invarte = 0.4;
    j.visible = false;
    gsap.to(u, { x: 17, duration: 2.2, delay: 0.3, ease: 'power2.in', onUpdate() { b.mergi(u.x); prafRoti(); }, onComplete: () => { b.tot.visible = false; } });
    sunet.claxonMare();
    gata();
  }
  return {
    cadru(s) {
      // Într-un sens spirala amestecă, în celălalt împinge betonul afară.
      if (b.tot.visible) b.invarte(s * (0.8 - curge * 3) * invarte);
      timp += s;
      if (A.stare !== 'toarna') { jet.curge(varf, sus, 0, s, timp); return; }
      curge = tine ? 1 : Math.max(0, curge - s);
      if (j.curs) j.curs.visible = curge > 0;
      const jos = sus - 0.45 + plin * 0.42;
      jet.curge(varf, jos, curge, s, timp);
      if (curge <= 0) return;
      plin = Math.min(1, plin + s / durata);
      nivel(plin);
      sunet.bucla('apa', 0.8);
      for (ceas += s; ceas > 0.07; ceas -= 0.07) bucati.arunca(S.betonUd, V(la.x, jos + 0.1, la.z), V(la.x, jos, la.z), { arc: 0.3, risipa: 1.5, durata: 0.35, marime: 0.7 });
      if (plin >= 1) termina();
    },
    jos() { if (A.stare === 'toarna') tine = true; },
    // O simplă atingere toarnă încă o secundă.
    sus() { if (tine) { tine = false; curge = 1; } },
    pas() { gsap.to({}, { duration: durata, onStart: () => { tine = true; } }); },
    arata() { arataMana(L.peEcran(la)); },
    proba: () => ({ plin, gura: L.peEcran(la) }),
  };
}

// ---- 2. fundația: fierul în șanțuri, apoi betonul ----
export function fundatia(A) {
  const { L, scena, bucati } = A, lemn = cofraj(), udM = S.betonUd.clone(), beton = fundatie(udM);
  beton.nivel(0);
  scena.add(lemn, beton);
  A.priveste([1.4, 14.6, 14.2], [0.3, 0, 1.45]);
  const locuri = LOC_FIER.map((d) => { const o = grup(carcasa(d.lung ? LUNGA : SCURTA)); o.traverse((q) => { if (q.isMesh && q.visible) { q.material = S.loc; q.castShadow = false; } }); o.position.set(d.x, d.y + 0.5, d.z); o.rotation.y = d.unghi; scena.add(o); return Object.assign(o, { d }); });
  const lungi = amesteca([true, false, true, false]);
  const piese = [];
  // Pe rândul lor, în fața gropii: cele lungi una după alta, cele scurte una lângă alta.
  lungi.forEach((lung) => {
    const o = grup(carcasa(lung ? LUNGA : SCURTA)), k = piese.filter((p) => p.lung === lung).length;
    o.acasa = lung ? { x: 0, y: 0.42, z: 4.1 + k * 0.85 } : { x: k ? 2.4 : -2.4, y: 0.42, z: 5.85 };
    o.position.set(o.acasa.x, o.acasa.y, o.acasa.z);
    scena.add(o);
    piese.push(Object.assign(o, { lung }));
  });
  let turn = null;
  function pus(p, loc) {
    const tinta = loc ?? locuri.find((l) => !l.plin && l.d.lung === p.lung);
    A.sta();
    const potrivit = tinta.d.lung === p.lung;
    gsap.to(p.position, { x: tinta.d.x, y: potrivit ? tinta.d.y : 0.75, z: tinta.d.z, duration: 0.5, ease: 'power2.in' });
    gsap.to(p.rotation, { y: tinta.d.unghi, duration: 0.4 });
    gsap.delayedCall(0.52, () => {
      if (!potrivit) {
        sunet.scartie();
        gsap.to(p.rotation, { z: 0.12, duration: 0.09, repeat: 5, yoyo: true });
        gsap.delayedCall(0.6, () => { sunet.boing(); p.rotation.z = 0; gsap.to(p.rotation, { y: 0, duration: 0.4 }); muta.inapoi(p); A.cere('fier', 'casa-lung', false); });
        return;
      }
      sunet.prinde();
      tinta.plin = p.pus = true;
      tinta.visible = false;
      if (locuri.every((l) => l.plin)) gsap.delayedCall(0.5, betonul); else A.cere('fier', 'casa-fier');
    });
  }
  function betonul() {
    A.priveste([3.4, 10.5, 14.5], [-0.2, 0.4, -1.3], 1.6);
    turn = turnare(A, { nivel: (k) => beton.nivel(k), sus: 0.1, durata: 4.5, gata: intareste });
  }
  function intareste() {
    gsap.to(udM.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1.8 });
    gsap.delayedCall(1.1, () => { sunet.lemn(); gsap.to(lemn.position, { y: 5, duration: 0.9, ease: 'power2.in', onComplete: () => { lemn.visible = false; } }); });
    const u = umplutura();
    u.position.y = -0.95;
    gsap.delayedCall(2.1, () => {
      scena.add(u);
      gsap.to(u.position, { y: 0, duration: 1 });
      for (let i = 0; i < 40; i++) gsap.delayedCall(i * 0.025, () => { const t = Math.random() * 2 * Math.PI, x = 3.95 * Math.sign(Math.cos(t)), z = 5.6 * (Math.random() - 0.5), c = i % 2 ? V(x, 0, z) : V(7 * (Math.random() - 0.5), 0, 2.95 * Math.sign(Math.sin(t))); bucati.arunca(S.pamant, c.clone().setY(2.2), c, { arc: 0, risipa: 0.2, durata: 0.4 }); });
      sunet.buf();
    });
    gsap.delayedCall(1.4, () => { A.priveste([3.2, 9, 12], [0, 0, -0.2], 1.6); A.bravo('casa-tare', 3); });
  }
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => locuri.filter((l) => !l.plin), pus, sus: 1.1, rezerva: 90, aproape: 170 });
  A.cere('fier', 'casa-fier');
  return {
    cadru(s, timp) { S.loc.opacity = 0.35 + 0.2 * Math.sin(timp * 4); turn?.cadru(s); },
    jos(e) { if (A.stare === 'fier') muta.jos(e); else turn?.jos(e); },
    misca: (e) => muta.misca(e),
    sus(e) { muta.sus(e); turn?.sus(e); },
    arata(stare) { if (stare !== 'fier') { turn.arata(); return; } const p = piese.find((o) => !o.pus); arataMana(L.peEcran(p), L.peEcran(locuri.find((l) => !l.plin))); },
    pas(stare) { if (stare === 'fier') pus(piese.find((o) => !o.pus), null); else turn.pas(); },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, lung: p.lung, ...L.peEcran(p) })), locuri: locuri.map((l) => ({ plin: !!l.plin, lung: l.d.lung, ...L.peEcran(l) })), ...turn?.proba() }),
  };
}
