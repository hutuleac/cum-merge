// Etapa 4: zidurile. Golurile de ușă și geam, cărămida pusă peste rost, proba cu mingea, apoi zidul crește.
import { T, S, grup, corp, cutie, mutaPiese } from './santier.js';
import { randul, caramida, grinda, grinzile, tipar, stiva, paletul, peFata } from './casa-straturi.js';
import { CASA, CARAMIDA, RANDURI, ZIDURI, rand, grinzi } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const FATA = ZIDURI[0], H = CARAMIDA.h, SUS_PROBA = 4; // rândurile de sub geam, pe care le încercăm
const mijloc = (g) => (g.de + g.pana) / 2;
// Două locuri pentru cărămidă, pe rândul 1: peste rost sau drept peste cealaltă. Partea se schimbă.
const LOCURI = [[{ de: 2.5, tesut: false }, { de: 5.25, tesut: true }], [{ de: 2.25, tesut: true }, { de: 5.5, tesut: false }]];

export function zidurile(A) {
  const { L, scena, voce } = A;
  let piese = [], tinte = [], pePus = null, tipare = [];
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus: (p, t) => pePus(p, t), atinsLoc: (t) => { const p = piese.find((o) => !o.pus); if (A.stare === 'caramida' && p) pePus(p, t); }, sus: 1.1, perete: 3.1, rezerva: 110, aproape: 150 });
  const seteaza = (p, t, f) => { piese = p; tinte = t; pePus = f; };
  const asaza = (o, x, y, z) => { o.acasa = { x, y, z }; o.position.set(x, y, z); scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, ease: 'back.out(1.6)' }); return o; };
  const loc = (l, h, v, plus) => { const o = cutie(l, h, CASA.zid + 0.06, S.loc, [v.x, v.y, v.z]); o.castShadow = false; scena.add(o); return Object.assign(o, plus); };
  const sare = (p, id, stare) => { sunet.scartie(); gsap.to(p.rotation, { z: 0.14, duration: 0.09, repeat: 5, yoyo: true, onComplete: () => { p.rotation.z = 0; sunet.boing(); muta.inapoi(p); A.cere(stare, id, false); } }); };
  // Un rând cade la locul lui, pe toate cele patru ziduri.
  function pune(r, intarziere, fara) {
    const o = randul(r, fara), y = o.position.y;
    o.visible = false;
    scena.add(o);
    gsap.delayedCall(intarziere, () => { o.visible = true; gsap.fromTo(o.position, { y: y + 1.3 }, { y, duration: 0.35, ease: 'power2.in', onComplete: sunet.lemn }); });
    return o;
  }

  // ---- a. unde vin ușa și geamul ----
  A.priveste([2.2, 6.4, 14.6], [0, 0.95, 0.6]);
  {
    const lista = amesteca(FATA.goluri).map((g, i) => {
      const l = g.pana - g.de, h = (g.sus - g.jos) * H, o = tipar(l, h, g.jos * H);
      return Object.assign(asaza(o, i ? 2.2 : -2.2, g.jos * H, 4.6), { g });
    });
    const locuri = FATA.goluri.map((g) => loc(g.pana - g.de, (g.sus - g.jos) * H, peFata(mijloc(g), (g.jos + g.sus) / 2), { g }));
    tipare = lista;
    seteaza(lista, locuri, (p, t) => {
      A.sta();
      const q = t ?? locuri.find((o) => o.g === p.g), v = peFata(mijloc(q.g), q.g.jos), bun = q.g === p.g;
      gsap.to(p.position, { x: v.x, y: bun ? v.y : CASA.podea + p.g.jos * H, z: v.z + (bun ? 0 : 0.5), duration: 0.5, ease: 'power2.inOut' });
      gsap.delayedCall(0.55, () => {
        if (!bun) { sare(p, 'casa-golnu', 'goluri'); return; }
        sunet.prinde();
        p.pus = q.plin = true;
        q.visible = false;
        if (locuri.every((o) => o.plin)) gsap.delayedCall(0.4, primulRand); else A.cere('goluri', 'casa-goluri');
      });
    });
    A.cere('goluri', 'casa-goluri');
  }

  // ---- b. cărămida: peste rost sau în linie ----
  function primulRand() {
    pune(0, 0.1);
    A.priveste([1.4, 3.6, 11.2], [0.7, 0.85, 1.6], 1.5);
    gsap.delayedCall(1.3, alegeLocul);
  }
  function alegeLocul() {
    const locuri = LOCURI[Math.floor(Math.random() * 2)].map((d) => loc(CARAMIDA.l, H, peFata(d.de + CARAMIDA.l / 2, 1.5), { d }));
    const c = grup(caramida());
    c.scale.setScalar(1.5);
    asaza(c, 0.9, 0.36, 4.6);
    const palet = paletul();
    palet.position.set(0.9, 0, 4.6);
    scena.add(palet);
    seteaza([c], locuri, (p, t) => {
      // Atinsă, cărămida arată unde poate merge; locul îl alege copilul.
      if (!t) { sunet.sus(); muta.inapoi(p); locuri.forEach((o, i) => gsap.fromTo(o.scale, { x: 1, y: 1 }, { x: 1.25, y: 1.4, duration: 0.25, delay: i * 0.5, repeat: 1, yoyo: true })); return; }
      A.sta();
      p.pus = true;
      locuri.forEach((o) => { o.visible = false; });
      const v = peFata(t.d.de + CARAMIDA.l / 2, 1.5);
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.4 });
      gsap.to(p.position, { x: v.x, y: v.y, z: v.z, duration: 0.45, ease: 'power2.inOut', onComplete: () => { sunet.lemn(); proba(t.d.tesut, () => { [p, palet, ...locuri].forEach(A.sterge); }); } });
    });
    A.cere('caramida', 'casa-caramida');
  }
  // Rândurile se fac la fel ca prima cărămidă, apoi vine mingea.
  function proba(tesut, curata) {
    const bucati = [];
    for (let r = 1; r < SUS_PROBA; r++) rand(FATA, r, tesut).forEach(([a, b], i) => {
      const o = caramida(b - a, i + r * 3), v = peFata((a + b) / 2, r + 0.5);
      o.position.copy(v);
      o.visible = false;
      scena.add(o);
      bucati.push(Object.assign(o, { v, r, col: Math.floor(a / CARAMIDA.l) }));
      gsap.delayedCall(0.2 + (r - 1) * 0.5 + i * 0.03, () => { o.visible = true; gsap.from(o.position, { y: v.y + 0.9, duration: 0.25, ease: 'power2.in' }); if (i % 5 === 0) sunet.lemn(); });
    });
    const tinta = peFata(4.3, 2.6), minge = grup(corp(new T.SphereGeometry(0.36, 24, 16), S.folie), corp(new T.TorusGeometry(0.345, 0.03, 8, 32), S.piatra2));
    minge.position.set(5.5, 0.4, 8.5);
    scena.add(minge);
    gsap.delayedCall(1.3, curata);
    gsap.delayedCall(2.2, () => {
      sunet.sus();
      gsap.to(minge.rotation, { x: -12, duration: 1.4 });
      gsap.to(minge.position, { x: tinta.x, z: tinta.z + 0.5, duration: 0.55, ease: 'none' });
      gsap.timeline().to(minge.position, { y: 1.9, duration: 0.3, ease: 'power1.out' }).to(minge.position, { y: tinta.y, duration: 0.25, ease: 'power1.in' }).call(() => (tesut ? tine() : cade()));
    });
    const pleacaMingea = () => { gsap.to(minge.position, { x: 3.4, z: 9, duration: 1, ease: 'power1.out' }); gsap.timeline().to(minge.position, { y: 1.8, duration: 0.3, ease: 'power1.out' }).to(minge.position, { y: 0.36, duration: 0.6, ease: 'bounce.out' }).call(() => A.sterge(minge), null, 1.2); };
    function tine() {
      sunet.boing();
      pleacaMingea();
      bucati.forEach((o) => gsap.to(o.position, { z: o.v.z - 0.05 * (o.r / 3), duration: 0.07, repeat: 3, yoyo: true }));
      voce.spune('casa-tine', false);
      A.bine(tinta);
      gsap.delayedCall(2.4, () => { for (let r = 1; r < SUS_PROBA; r++) scena.add(randul(r)); bucati.forEach(A.sterge); creste(); });
    }
    function cade() {
      sunet.poc(); sunet.hihi();
      pleacaMingea();
      // Fiecare coloană cade singură: nimic nu o leagă de vecina ei.
      bucati.forEach((o) => {
        const d = Math.abs(o.v.x - tinta.x), t = 0.05 + d * 0.13, spre = o.col % 2 ? 1 : -1;
        gsap.to(o.position, { z: o.v.z + spre * (0.45 + o.r * 0.34) - 0.15, x: `+=${(Math.random() - 0.5) * 0.3}`, duration: 0.7, delay: t, ease: 'power1.in' });
        gsap.to(o.position, { y: (spre > 0 && o.v.z + spre * (0.45 + o.r * 0.34) > 2.75 ? 0 : CASA.podea) + 0.16, duration: 0.7, delay: t, ease: 'bounce.out' });
        gsap.to(o.rotation, { x: spre * (Math.PI / 2) * o.r, y: (Math.random() - 0.5) * 0.8, duration: 0.7, delay: t });
      });
      gsap.delayedCall(0.5, sunet.lemn); gsap.delayedCall(0.8, sunet.buf);
      gsap.delayedCall(1.1, () => voce.spune('casa-cade', false));
      gsap.delayedCall(3.2, () => { bucati.forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) })); });
      gsap.delayedCall(3.6, alegeLocul);
    }
  }

  // ---- c. zidul crește, cu grinzi peste goluri ----
  const zidul = () => { const o = new T.Group(); o.position.copy(peFata(3.25, 4)); scena.add(o); return o; };
  function paletPeZid(dupa) {
    const p = asaza(stiva(), 0, 0, 5), t = zidul();
    seteaza([p], [t], () => {
      A.sta();
      p.pus = true;
      gsap.to(p.position, { x: t.position.x, y: 3.4, z: 2.6, duration: 0.6, ease: 'power2.inOut', onComplete: () => { gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1, onComplete: () => A.sterge(p) }); dupa(); } });
    });
    A.cere('ridica', 'casa-ridica');
  }
  function creste() {
    A.priveste([3, 6, 14.8], [0, 1.2, 0.5], 1.4);
    paletPeZid(() => { for (let r = SUS_PROBA; r < 8; r++) pune(r, (r - SUS_PROBA) * 0.45); gsap.delayedCall(2.3, puneGrinzi); });
  }
  function puneGrinzi() {
    const locuri = grinzi(FATA).map((g) => loc(g.pana - g.de, H, peFata(mijloc(g), 8.5), { g }));
    const lista = amesteca(locuri).map((q, i) => { const o = grinda(q.g.pana - q.g.de); o.add(cutie(q.g.pana - q.g.de, 0.9, 0.9, S.loc)); o.children[1].visible = false; return Object.assign(asaza(o, i ? 1.9 : -1.9, 0.16, 4.7), { g: q.g }); });
    seteaza(lista, locuri, (p, t) => {
      A.sta();
      const q = t ?? locuri.find((o) => o.g === p.g), v = peFata(mijloc(q.g), 8.5), bun = q.g === p.g;
      gsap.to(p.position, { x: v.x, y: v.y + (bun ? 0 : 0.3), z: v.z, duration: 0.55, ease: 'power2.inOut' });
      gsap.delayedCall(0.6, () => {
        if (!bun) { sare(p, 'casa-golnu', 'grinzi'); return; }
        sunet.buf();
        p.pus = q.plin = true;
        q.visible = false;
        if (!locuri.every((o) => o.plin)) { A.cere('grinzi', 'casa-grinda'); return; }
        for (const id of ['spate', 'dreapta', 'stanga']) scena.add(...grinzile(id));
        gsap.delayedCall(0.4, () => paletPeZid(() => { pune(8, 0); pune(RANDURI - 1, 0.5); gsap.delayedCall(1.3, final); }));
      });
    });
    A.cere('grinzi', 'casa-grinda');
  }
  function final() {
    // Grinzile țin singure: tiparele de lemn ies din goluri.
    sunet.lemn();
    tipare.forEach((o) => gsap.to(o.position, { z: '+=2.2', duration: 0.6, ease: 'power2.in', onComplete: () => A.sterge(o) }));
    // O plimbare scurtă în jurul zidurilor.
    const u = { a: 0.2 };
    gsap.to(u, { a: 0.95, duration: 2.6, ease: 'power1.inOut', onUpdate: () => L.ochi.position.set(15 * Math.sin(u.a), 6.5, 15 * Math.cos(u.a)) });
    gsap.to(L.tinta, { x: 0, y: 1.2, z: 0, duration: 1.5 });
    A.bravo('casa-gata', 4);
  }

  return {
    cadru(_, timp) { S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4); },
    jos: (e) => muta.jos(e), misca: (e) => muta.misca(e), sus: (e) => muta.sus(e),
    arata() { const p = piese.find((o) => !o.pus), t = tinte.filter((o) => !o.plin); if (p && t.length) arataMana(L.peEcran(p), L.peEcran(t[Math.floor(Math.random() * t.length)])); },
    pas(stare) { const p = piese.find((o) => !o.pus); if (p) pePus(p, stare === 'caramida' ? tinte.find((t) => t.d.tesut) : null); },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, fel: p.g?.fel ?? (p.g && p.g.pana - p.g.de), ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, fel: t.g?.fel ?? (t.g && t.g.pana - t.g.de), tesut: t.d?.tesut, ...L.peEcran(t) })) }),
  };
}
