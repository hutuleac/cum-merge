// Etapa 5: stâlpii și centura. Scuturi zidurile și se desfac; le legi cu fier și beton; scuturi iar și stau.
import { T, S, grup, bila, cutie, topeste, prinde, mutaPiese } from './santier.js';
import { fierStalp, fierCentura, stalpi, centura, cofrajSus, INALT_FIER } from './casa-straturi.js';
import { turnare } from './casa-jos.js';
import { CASA, SUS_ZID, CENTURA, COLTURI, zguduie, ATINGERE } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
// O panglică de jur împrejur, cu fundă în față.
const funda = () => {
  const l = CASA.l + 0.08, a = CASA.a + 0.08;
  return topeste(grup([-1, 1].map((k) => [cutie(l, 0.2, 0.04, S.funda, [0, 0.12, (k * a) / 2]), cutie(0.04, 0.2, a, S.funda, [(k * l) / 2, 0.12, 0]), bila(0.5, S.funda, [k * 0.55, 0.3, a / 2 + 0.12], [1, 0.62, 0.3], [0, 0, k * 0.35]), cutie(0.24, 1, 0.05, S.funda, [k * 0.28, -0.4, a / 2 + 0.06], [0, 0, k * 0.3])]), bila(0.2, S.funda, [0, 0.16, a / 2 + 0.2])));
};
const INELE = { funda, fier: fierCentura };

export function stalpii(A) {
  const { L, scena, facut, voce } = A, ziduri = facut.ziduri, locul = ziduri.map((z) => z.position.x), bat = V(0, 1.4, 2.6);
  let piese = [], tinte = [], pePus = null, turn = null, legata = false, cat = 0, tremur = 0, ultim = null, ceas = 0;
  const legate = new T.Group(); // ce se clatină odată cu casa legată
  scena.add(legate);
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus: (p, t) => pePus(p, t), sus: 1, tavan: 7, perete: 3.4, rezerva: 100, aproape: 150 });
  const seteaza = (p, t, f) => { piese = p; tinte = t; pePus = f; };
  const vino = (o, x, y, z, i = 0) => { o.acasa = { x, y, z }; o.position.set(x, y, z); scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: i * 0.1, ease: 'back.out(1.6)' }); return o; };
  A.priveste([3.4, 9.4, 17], [0, 1.1, 0.9]);

  // ---- scuturatul ----
  function gataScuturat() {
    A.sta();
    ultim = null;
    if (legata) { gsap.delayedCall(0.7, () => { tremur = 0; sunet.buf(); A.bine(); A.bravo('casa-legata', 4); }); return; }
    voce.spune('casa-deschise', false);
    sunet.scartie(); sunet.hihi();
    tremur = 0;
    // Fără legătură la colțuri, fiecare zid pleacă în partea lui.
    ziduri.forEach((z, i) => {
      const u = { a: 0 };
      gsap.timeline({ onUpdate: () => z.inclina(u.a) }).to(u, { a: 0.42, duration: 0.8, delay: i * 0.08, ease: 'power2.in', onComplete: sunet.lemn }).to(u, { a: 0.36, duration: 0.2, repeat: 3, yoyo: true }).to(u, { a: 0, duration: 0.8, delay: 0.7, ease: 'back.in(1.2)', onComplete: sunet.buf });
    });
    gsap.delayedCall(3.6, colturile);
  }
  function scutura(misca) {
    cat = zguduie(cat, misca);
    tremur = Math.min(1, tremur + Math.abs(misca) / 260);
    if (cat >= 1) gataScuturat();
  }

  // ---- fierul din colțuri ----
  function colturile() {
    const locuri = COLTURI.map((c) => { const o = grup(cutie(0.36, INALT_FIER + 0.2, 0.36, S.loc, [0, -INALT_FIER / 2 + 0.35, 0])); o.children[0].castShadow = false; o.position.set(c.x, SUS_ZID, c.z); scena.add(o); return Object.assign(o, { c }); });
    const lista = COLTURI.map((_, i) => { const o = fierStalp(); o.rotation.z = Math.PI / 2; return vino(o, i % 2 ? 1.75 : -1.75, 0.2, 4.4 + Math.floor(i / 2) * 1.1, i); });
    seteaza(lista, locuri, (p, t) => {
      A.sta();
      const q = t ?? locuri.find((o) => !o.plin), { x, z } = q.c, y = CASA.podea + INALT_FIER / 2;
      gsap.timeline().to(p.position, { x, y: y + 3, z, duration: 0.55, ease: 'power2.inOut' }).to(p.position, { y, duration: 0.35, ease: 'power2.in' });
      gsap.to(p.rotation, { z: 0, duration: 0.45 });
      gsap.delayedCall(0.95, () => {
        sunet.prinde();
        p.pus = q.plin = true;
        q.visible = false;
        legate.add(p);
        if (locuri.every((o) => o.plin)) gsap.delayedCall(0.4, inelul); else A.cere('fier', 'casa-colturi');
      });
    });
    A.cere('fier', 'casa-colturi');
  }

  // ---- ce leagă zidurile sus ----
  function inelul() {
    const sus = V(0, SUS_ZID + 0.1, 0), tinta = grup(cutie(CASA.l, 0.2, CASA.zid, S.loc, [0, 0, CASA.a / 2 - 0.15]), cutie(CASA.l, 0.2, CASA.zid, S.loc, [0, 0, -CASA.a / 2 + 0.15]), [-1, 1].map((k) => cutie(CASA.zid, 0.2, CASA.a - 0.6, S.loc, [k * (CASA.l / 2 - 0.15), 0, 0])));
    tinta.children.forEach((o) => { o.castShadow = false; });
    tinta.position.copy(sus);
    scena.add(tinta);
    const lista = amesteca(Object.keys(INELE)).map((fel, i) => { const o = grup(INELE[fel]()); o.add(prinde(CASA.l, 2, CASA.a, [0, 0.4, 0])); const p = vino(o, i ? 2.1 : -2.1, 0.25, 5.1, i); gsap.killTweensOf(p.scale); gsap.fromTo(p.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 0.36, y: 0.36, z: 0.36, duration: 0.45, ease: 'back.out(1.6)' }); return Object.assign(p, { fel }); });
    seteaza(lista, [tinta], (p) => {
      A.sta();
      tinta.visible = false;
      gsap.to(p.position, { x: 0, y: SUS_ZID + 1.6, z: 0, duration: 0.6, ease: 'power2.inOut' });
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.6 });
      gsap.to(p.position, { y: SUS_ZID, duration: 0.35, delay: 0.65, ease: 'power2.in', onComplete: sunet.prinde });
      if (p.fel === 'fier') { p.pus = true; gsap.delayedCall(1.1, () => { A.bine(); lista.forEach((o) => { if (o !== p) A.sterge(o); }); betonul(p); }); return; }
      // Funda se rupe la prima zguduitură.
      gsap.delayedCall(1.3, () => { tremur = 1; });
      gsap.delayedCall(2.1, () => {
        tremur = 0;
        sunet.pistol(); sunet.hihi();
        gsap.to(p.rotation, { y: 0.9, z: 0.25, duration: 0.5 });
        gsap.to(p.position, { y: SUS_ZID + 1.6, z: 3, duration: 0.5, ease: 'power2.out' });
        ziduri.forEach((z) => { const u = { a: 0 }; gsap.to(u, { a: 0.2, duration: 0.45, repeat: 1, yoyo: true, onUpdate: () => z.inclina(u.a) }); });
      });
      gsap.delayedCall(3.1, () => { tinta.visible = true; gsap.to(p.rotation, { y: 0, z: 0, duration: 0.4 }); gsap.to(p.scale, { x: 0.36, y: 0.36, z: 0.36, duration: 0.5 }); muta.inapoi(p); A.cere('inel', 'casa-funda', false); });
    });
    A.cere('inel', 'casa-inel');
  }

  // ---- betonul, prin pompă ----
  function betonul(inel) {
    const ud = S.betonUd.clone(), st = stalpi(undefined, ud), ce = centura(undefined, ud), lemn = cofrajSus();
    st.nivel(0); ce.nivel(0);
    legate.add(st, ce);
    lemn.position.y = 4;
    scena.add(lemn);
    gsap.to(lemn.position, { y: 0, duration: 0.7, ease: 'bounce.out', onStart: sunet.lemn });
    A.priveste([2.2, 9.6, 17.6], [1, 1.9, 0], 1.4);
    turn = turnare(A, {
      sus: SUS_ZID + CENTURA, durata: 4.5, pompa: V(1.2, SUS_ZID + 0.9, CASA.a / 2 - 0.15),
      nivel(k) { st.nivel(Math.min(1, k / 0.6)); ce.nivel(Math.max(0, (k - 0.6) / 0.4)); },
      gata() {
        gsap.to(ud.color, { r: S.beton.color.r, g: S.beton.color.g, b: S.beton.color.b, duration: 1.6 });
        gsap.delayedCall(1.7, () => { sunet.lemn(); piese.forEach(A.sterge); A.sterge(inel); gsap.to(lemn.position, { y: 7, duration: 0.8, ease: 'power2.in', onComplete: () => A.sterge(lemn) }); A.priveste([3.4, 8.6, 17], [0, 1.4, 0.4], 1.4); });
        gsap.delayedCall(3.2, () => { legata = true; cat = tremur = 0; turn = null; A.cere('scutura', 'casa-iar'); });
      },
    });
  }

  A.cere('scutura', 'casa-scutura');
  return {
    cadru(s, timp) {
      S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4);
      turn?.cadru(s);
      if (tremur <= 0) return;
      tremur = Math.max(0, tremur - s * 0.9);
      ceas += s;
      if (ceas > 0.16) { ceas = 0; sunet.lemn(); }
      // Nelegate, zidurile tremură fiecare altfel; legate, se mișcă toate la fel.
      if (legata) { const d = 0.05 * tremur * Math.sin(timp * 34); legate.position.x = d; ziduri.forEach((z, i) => { z.position.x = locul[i] + d; }); } else ziduri.forEach((z, i) => z.inclina(tremur * 0.05 * (1 + Math.sin(timp * (23 + i * 5) + i * 2))));
    },
    jos(e) { if (A.stare === 'scutura') ultim = { x: e.clientX, y: e.clientY, tot: 0 }; else if (A.stare === 'toarna') turn?.jos(e); else muta.jos(e); },
    misca(e) {
      if (A.stare === 'scutura' && ultim) { const d = e.clientX - ultim.x; ultim.x = e.clientX; ultim.tot += Math.abs(d); scutura(d); return; }
      muta.misca(e);
    },
    sus(e) {
      if (A.stare === 'scutura' && ultim) { const { tot } = ultim; ultim = null; if (tot < 12 && e.type !== 'pointercancel') scutura(ATINGERE); return; }
      muta.sus(e); turn?.sus(e);
    },
    arata(stare) {
      if (stare === 'toarna') { turn.arata(); return; }
      if (stare === 'scutura') { const c = L.peEcran(bat); arataMana({ x: c.x - 170, y: c.y }, { x: c.x + 170, y: c.y }); return; }
      const r = piese.filter((p) => !p.pus), t = tinte.filter((o) => !o.plin);
      arataMana(L.peEcran(r[Math.floor(Math.random() * r.length)]), L.peEcran(t[Math.floor(Math.random() * t.length)]));
    },
    pas(stare) {
      if (stare === 'scutura') { tremur = 1; cat = 1; gataScuturat(); } else if (stare === 'toarna') turn.pas(); else pePus(piese.find((p) => !p.pus && (!p.fel || p.fel === 'fier')), null);
    },
    proba: () => ({ piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, ...L.peEcran(t) })), bat: L.peEcran(bat), ...turn?.proba() }),
  };
}
