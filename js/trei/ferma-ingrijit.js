// Rundele 9–13 ale fermei: hrana, mulsul, ouăle, piața și o zi întreagă, făcute din părți.
import { S, T, grup, cilindru, corp, topeste, cutie, bila, sir, prinde } from './santier.js';
import { banc, insira, strat, cifre } from './bloc-banc.js';
import { asaza } from './bloc-parc.js';
import { dupa, V } from './ferma-ajutor.js';
import { camion } from './ferma-utilaje.js';
import { gaina as gainaNoua, puisorul, palarie } from './ferma-animale.js';
import { taie, VEDE_CAMPUL, pleaca } from './ferma-camp.js';
import { ursul } from './casa-urs.js';
import { LOC, DRUM_Z, MANCARE, MULSORI, OUA, totalOua, MARFA, COMENZI, maiTrebuie, DOARME } from '../ferma.js';
import { MARFA_MICA } from '../cerinte-ferma.js';
import { arataMana, arataUna } from '../mana.js';
import { amesteca } from '../logica.js';
import { glas } from '../glas.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo', mat = (c, r = 0.7) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const lapteM = mat('#ffffff', 0.35), portocaliu = mat('#f28a2a'), paie = mat('#d9b45e', 1), ouM = mat('#f7ead2', 0.5), cofrajM = mat('#8fa0a8', 0.95), dovleacM = mat('#ee8424', 0.6), grauM = mat('#e9b63c', 0.9);
const glasul = { vaca: sunet.vaca, oaie: sunet.oaie, porc: sunet.porc, gaina: sunet.gaina, iepure: sunet.iepure };
// Fiecare animal sună ca el; pentru cele fără înregistrare rămâne doar mișcarea.
export const suna = (fel) => (glasul[fel] ?? sunet.poc)();

// ---- 9. hrana ----
const morcovul = (x, z, u) => { const g = grup(corp(new T.CylinderGeometry(0.09, 0.012, 0.55, 12), portocaliu, [0, 0.1, 0], [Math.PI / 2, 0, 0]), sir(4, (i) => corp(new T.SphereGeometry(0.05, 8, 6), S.frunze2, [Math.cos(i * 1.57) * 0.05, 0.12, -0.34], [0, 0, 0]))); g.position.set(x, 0, z); g.rotation.y = u; return g; };
const HRANA = {
  fan: () => [cilindru(0.42, 0.62, paie, [0, 0.42, 0], 'x', 0.42, 22), [-0.16, 0.16].map((d) => cilindru(0.428, 0.04, S.scandura2, [d, 0.42, 0], 'x', 0.428, 22))],
  boabe: () => [cilindru(0.34, 0.24, S.albastru, [0, 0.12, 0], 'y', 0.42, 22), corp(new T.SphereGeometry(0.38, 16, 8, 0, 6.283, 0, Math.PI / 2), grauM, [0, 0.2, 0])],
  morcov: () => sir(3, (i) => morcovul(-0.22 + i * 0.22, 0, 0.15 - i * 0.15)),
  mar: () => [[-0.2, 0.17, 0.08], [0.2, 0.17, 0.08], [0, 0.17, -0.2], [0, 0.44, 0]].map(([x, y, z]) => [bila(0.18, S.rosu, [x, y, z], [1, 0.92, 1]), cilindru(0.015, 0.1, S.maro, [x, y + 0.19, z], 'y', 0.015, 6)]),
};
const MASA = { vaca: [-7.4, 2.6, 0.5], porc: [-4.3, 3, 0.1], gaina: [0, -2, 0.2], iepure: [2.9, -2, -0.2] };
// `care`: ce animale mănâncă acum.
export const hraneste = (A, care) => (gata) => {
  const { animale } = A.facut, B = banc(A, { tavan: 4, sus: 0.5, perete: -5, aproape: 130, rezerva: 120 });
  care.forEach((fel) => { const [x, z, u] = MASA[fel]; animale[fel].mergi([[x, z]], 3); gsap.to(animale[fel].rotation, { y: u, duration: 0.3, delay: Math.hypot(animale[fel].position.x - x, animale[fel].position.z - z) / 3 + 0.1 }); });
  if (animale.oaie) animale.oaie.mergi([[-6, 1]], 2);
  const locuri = care.map((fel) => { const [x, z] = MASA[fel], d = fel === 'vaca' ? 1.55 : 0.85; return B.loc(1.2, 0.08, 0.9, x + Math.sin(MASA[fel][2]) * d, 0.05, z + Math.cos(MASA[fel][2]) * d, { fel, a: animale[fel] }); });
  const mese = amesteca(care).map((fel, i) => Object.assign(B.vino(grup(topeste(grup(HRANA[MANCARE[fel]]())), prinde(1.7, 1.3, 1.1, [0, 0.4, 0])), -3 + (i - (care.length - 1) / 2) * 2.3, 0, 6.5, i, 1.15), { fel: MANCARE[fel], cui: fel }));
  const cere = () => A.cere('hrana', 'ferma-hrana');
  B.seteaza(mese, locuri, (p, l) => {
    const t = l ?? B.goale()[0];
    A.sta();
    t.visible = false;
    B.du(p, t.position, () => {
      if (p.cui === t.fel) {
        p.pus = t.plin = true;
        const d = t.a.mananca(4);
        suna(t.fel); A.bine(t.a.position.clone().add(V(0, 1.5, 0.3)));
        gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: d - 0.3, delay: 0.3, onComplete: () => { p.visible = false; } });
        gsap.delayedCall(d, () => { t.a.sare(1); if (B.goale().length) cere(); else gata(); });
        return;
      }
      const d = t.a.nu();
      sunet.boing(); gsap.delayedCall(0.6, sunet.hihi); gsap.delayedCall(0.5, () => A.voce.spune('ferma-nu-mananca', false));
      gsap.delayedCall(d, () => { B.muta.inapoi(p); gsap.to(p.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.3 }); gsap.delayedCall(0.7, () => { t.visible = true; A.cere('hrana', 'ferma-hrana', false); }); });
    });
  });
  gsap.delayedCall(1.1, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => arataMana(A.L.peEcran(B.libere()[0]), A.L.peEcran(B.goale().at(-1))),
    pas() { const p = B.libere()[0]; B.pune(p, B.goale().find((t) => t.fel === p.cui)); },
    proba: () => ({ ...B.proba(), perechi: Object.fromEntries(care.map((f) => [MANCARE[f], f])) }),
  };
};
const VEDE_CURTEA = [[-2.4, 9.2, 22.5], [-2.4, 1, 0.6]];
export function r9(A) {
  A.L.lumineaza(-2);
  A.priveste(...VEDE_CURTEA);
  return insira(A, [hraneste(A, ['vaca', 'porc', 'gaina', 'iepure'])], () => A.bravo(BRAVO, 3));
}

// ---- 10. mulsul ---- Vaca iese din țarc, din profil: se vede unde e ugerul.
const VACA_X = -4.6, VACA_Z = 6.2, UGER = V(VACA_X - 0.28, 0, VACA_Z + 0.12);
const galeata = () => { const l = cilindru(0.27, 0.02, lapteM, [0, 0.05, 0], 'y', 0.27, 22), g = grup(topeste(grup(corp(new T.CylinderGeometry(0.3, 0.23, 0.44, 24, 1, true), S.tabla, [0, 0.22, 0]), cilindru(0.23, 0.02, S.tabla, [0, 0.02, 0], 'y', 0.23, 22), corp(new T.TorusGeometry(0.3, 0.02, 8, 26), S.tabla, [0, 0.44, 0], [Math.PI / 2, 0, 0]), corp(new T.TorusGeometry(0.29, 0.014, 6, 20, Math.PI), S.negru, [0, 0.44, 0], [0.9, 0, 0]))), l); l.visible = false; return Object.assign(g, { plin(k) { l.visible = k > 0; l.position.y = 0.05 + 0.33 * k; l.scale.set(0.8 + 0.2 * k, 1, 0.8 + 0.2 * k); } }); };
const mulge = (A) => {
  const { vaca } = A.facut.animale, g = galeata();
  vaca.position.set(VACA_X, 0, VACA_Z); vaca.rotation.y = Math.PI / 2;
  const punem = (gata) => asaza(A, {
    piesa: g, id: ['ferma-galeata', 'ferma-varsata'], marime: [0.8, 0.06, 0.8], de: [-2.2, 7.3], perete: 5, gata,
    locuri: amesteca([{ id: 'uger', la: UGER, bun: true }, { id: 'bot', la: V(VACA_X + 1.45, 0, VACA_Z + 0.1) }, { id: 'coada', la: V(VACA_X - 1.45, 0, VACA_Z + 0.1) }]),
    urmare(p, l) {
      if (l.id === 'bot') { vaca.mananca(2); gsap.delayedCall(0.5, () => { sunet.boing(); gsap.to(p.rotation, { z: -1.3, duration: 0.25, repeat: 1, repeatDelay: 0.7, yoyo: true }); }); } else { gsap.delayedCall(0.3, () => { sunet.boing(); gsap.to(p.rotation, { x: 1.2, duration: 0.25, repeat: 1, repeatDelay: 0.7, yoyo: true }); }); gsap.delayedCall(0.1, () => vaca.sare(1)); }
      gsap.delayedCall(0.8, sunet.hihi);
      return 1.6;
    },
  });
  const tragem = (gata) => {
    let trase = 0, de = null, liber = true;
    const loc = V(UGER.x, 0.52, UGER.z + 0.15);
    A.priveste([-4.6, 2.7, 13.2], [-4.6, 0.8, 6.2], 0.8);
    A.cere('muls', 'ferma-mulge');
    // Un jet pentru fiecare tragere în jos (sau atingere).
    function jet() {
      if (!liber || A.stare !== 'muls') return;
      liber = false; trase++;
      A.atins(); sunet.fas();
      for (let i = 0; i < 9; i++) gsap.delayedCall(i * 0.025, () => A.bucati.arunca(lapteM, loc, V(UGER.x, 0.12, UGER.z), { arc: 0, risipa: 0.08, durata: 0.2, marime: 0.45 }));
      gsap.fromTo(vaca.sus.scale, { y: 1 }, { y: 0.97, duration: 0.1, repeat: 1, yoyo: true });
      const u = { k: (trase - 1) / MULSORI };
      gsap.to(u, { k: trase / MULSORI, duration: 0.3, delay: 0.15, onUpdate: () => g.plin(u.k) });
      gsap.delayedCall(0.28, () => { liber = true; });
      if (trase === MULSORI) { A.sta(); sunet.vaca(); vaca.mananca(1); A.bine(V(UGER.x, 1.2, UGER.z + 0.6)); gsap.delayedCall(1.4, gata); }
    }
    return {
      cadru() {}, jos(e) { de = { y: e.clientY, tras: false }; }, misca(e) { if (de && e.clientY - de.y > 34) { de = { y: e.clientY, tras: true }; jet(); } else if (de && e.clientY < de.y) de.y = e.clientY; },
      sus(e) { if (de && !de.tras && e.type !== 'pointercancel') jet(); de = null; },
      arata() { const a = A.L.peEcran(loc); arataMana(a, { x: a.x, y: a.y + 90 }); }, pas: jet,
      proba: () => ({ atinge: A.L.peEcran(loc), trase }),
    };
  };
  return [punem, tragem, g];
};
export function r10(A) {
  A.L.lumineaza(-4);
  A.priveste([-4, 4.8, 16], [-4.2, 0.9, 6]);
  return insira(A, mulge(A).slice(0, 2), () => A.bravo(BRAVO, 3));
}

// ---- 11. ouăle ---- Găina atinsă se ridică; într-un cuib e un pui, care rămâne cu mama lui.
const oul = () => { const o = corp(new T.SphereGeometry(0.13, 16, 12), ouM); o.scale.set(0.82, 0.82, 1.1); return o; };
const cuibul = () => topeste(grup(corp(new T.TorusGeometry(0.34, 0.12, 8, 22), paie, [0, 0.1, 0], [Math.PI / 2, 0, 0]), cilindru(0.32, 0.06, S.scandura2, [0, 0.05, 0], 'y', 0.32, 18), sir(9, (i) => cutie(0.36, 0.02, 0.02, paie, [Math.cos(i * 0.7) * 0.4, 0.14, Math.sin(i * 0.7) * 0.4], [0.2, i * 1.3, 0.25]))));
const CUTIA = V(1.2, 0, -0.95);
export const adunaOuale = (A) => (gata) => {
  const { L, scena, facut } = A, C = cifre(A), cate = amesteca(OUA), oua = [];
  facut.gainile.forEach((o) => { o.visible = false; }); facut.animale.iepure.visible = false;
  const cutia = topeste(grup(cutie(1.75, 0.16, 0.5, cofrajM, [0, 0.08, 0]), sir(totalOua, (i) => corp(new T.TorusGeometry(0.16, 0.035, 8, 18), cofrajM, [-0.63 + i * 0.42, 0.17, 0], [Math.PI / 2, 0, 0]))));
  cutia.position.copy(CUTIA);
  scena.add(cutia);
  const cuiburi = cate.map((n, i) => {
    const x = -1.35 + i * 1.7, z = -2.75, c = cuibul(), g = gainaNoua(), a = V(x, 0, z);
    c.position.copy(a); g.position.set(x, -0.04, z); g.rotation.y = 0.2 - i * 0.15; g.scale.setScalar(1.1);
    scena.add(c, g);
    const ale = sir(n, (j) => { const o = oul(); o.position.set(x + (n > 1 ? j * 0.28 - 0.14 : 0), 0.18, z + 0.06); o.rotation.y = j; scena.add(o); return o; });
    return { g, n, ale, x, z, sus: false };
  });
  let puse = 0, cifra = null;
  const cere = () => A.cere('oua', 'ferma-oua');
  const urmatorul = () => oua[0] ?? cuiburi.find((c) => !c.sus && c.n)?.g ?? cuiburi.find((c) => !c.sus)?.g;
  function ridica(c) {
    c.sus = true; A.atins(); sunet.sus(); c.g.sare(1);
    gsap.delayedCall(0.2, () => c.g.mergi([[c.x - 0.1, c.z - 0.85]], 2));
    if (c.n) { oua.push(...c.ale); return; }
    const p = puisorul();
    p.position.set(c.x, 0.1, c.z); scena.add(p); p.scale.setScalar(1.3);
    gsap.delayedCall(0.45, () => { sunet.ciripit(); p.sare(3); A.voce.spune('ferma-pui', false); });
    gsap.delayedCall(1.7, () => { c.g.mergi([[c.x - 0.45, c.z - 0.2]], 1.5); });
  }
  function ia(o) {
    oua.splice(oua.indexOf(o), 1);
    A.atins(); sunet.ia();
    const n = ++puse, x = CUTIA.x - 0.63 + (n - 1) * 0.42, u = { t: 0 }, a = o.position.clone();
    gsap.to(o.rotation, { x: -Math.PI / 2, duration: 0.6 });
    if (puse === totalOua) A.sta();
    gsap.to(u, { t: 1, duration: 0.6, ease: 'sine.inOut', onUpdate() { o.position.set(a.x + (x - a.x) * u.t, a.y + 0.08 * u.t + 1.6 * u.t * (1 - u.t) * 2, a.z + (CUTIA.z - a.z) * u.t); }, onComplete() {
      sunet.prinde();
      if (cifra) { cifra.scrie(n); cifra.sare(); } else cifra = C.pune(n, V(CUTIA.x + 1.35, 0.45, CUTIA.z), { marime: 1.15 });
      A.voce.spune(`nr-${n}`, false);
      if (n === totalOua) { A.bine(CUTIA.clone().add(V(0, 0.8, 0.3))); gsap.delayedCall(1.4, () => { C.sterge(); gata(); }); }
    } });
  }
  const loveste = (o) => { const c = cuiburi.find((q) => q.g === o); if (c) ridica(c); else ia(o); };
  let apasat = null;
  const care = (e) => L.ceAtinge(e, [...oua, ...cuiburi.filter((c) => !c.sus).map((c) => c.g)], 85);
  gsap.delayedCall(0.5, cere);
  return {
    cadru() { C.cadru(); }, jos(e) { apasat = care(e); }, misca() {},
    // Merge și cu degetul tras puțin: contează ce a fost apăsat.
    sus(e) { const o = apasat; apasat = null; if (o && e.type !== 'pointercancel' && (oua.includes(o) || cuiburi.some((c) => c.g === o && !c.sus))) loveste(o); },
    arata() { const o = urmatorul(); if (o) arataMana(L.peEcran(o)); }, pas() { const o = urmatorul(); if (o) loveste(o); },
    proba: () => { const o = urmatorul(); return { atinge: o && L.peEcran(o), puse }; },
  };
};
export function r11(A) {
  A.L.lumineaza(1);
  A.priveste([1.2, 4.6, 8.6], [1.2, 0.75, -2.3]);
  return insira(A, [adunaOuale(A)], () => A.bravo(BRAVO, 3));
}

// ---- 12. piața ---- Camionul primește doar ce e pe listă; lista se bifează singură.
export const dovleacul = () => topeste(grup(sir(7, (i) => { const u = i * 0.8976; return bila(0.24, dovleacM, [Math.cos(u) * 0.17, 0.28, Math.sin(u) * 0.17], [0.75, 1.1, 0.75]); }), cilindru(0.05, 0.2, S.tufa, [0, 0.6, 0], 'y', 0.035, 8)));
const MARFURI = {
  lapte: () => topeste(grup(cilindru(0.26, 0.6, S.tabla, [0, 0.3, 0], 'y', 0.26, 22), cilindru(0.26, 0.16, S.tabla, [0, 0.68, 0], 'y', 0.15, 22), cilindru(0.18, 0.1, S.tabla, [0, 0.8, 0], 'y', 0.18, 20), cilindru(0.265, 0.2, S.toc, [0, 0.32, 0], 'y', 0.265, 22))),
  oua: () => topeste(grup(cutie(0.72, 0.2, 0.5, cofrajM, [0, 0.1, 0]), sir(6, (i) => { const o = corp(new T.SphereGeometry(0.115, 12, 10), ouM, [-0.23 + (i % 3) * 0.23, 0.25, i < 3 ? -0.12 : 0.12]); o.scale.y = 1.2; return o; }))),
  dovleac: dovleacul,
};
const vinde = (A, comanda) => (gata) => {
  const { scena } = A, v = camion(), B = banc(A, { tavan: 4, sus: 0.9, perete: 6.2, aproape: 190, rezerva: 120 }), S1 = strat(A), puse = [], pe = [];
  v.position.set(-15, 0, DRUM_Z); scena.add(v);
  const loc = B.loc(2.5, 0.5, 1.2, 0, 1.05, DRUM_Z, { fel: 'camion' }), LOCURI = [-1.45, -0.6, 0.25], ACASA = [-3, 0, 3];
  loc.visible = false;
  S1.el.insertAdjacentHTML('beforeend', '<g></g>');
  const lista = S1.el.lastElementChild;
  S1.lista.push({ el: lista, unde: () => v.position.clone().add(V(0.1, 3.3, 0)) });
  // Ce s-a pus se bifează; restul rămâne de adus.
  const scrie = () => {
    const l = comanda.length * 92 + 16, ramas = [...puse];
    lista.innerHTML = `<rect x="${-l / 2}" y="-50" width="${l}" height="100" rx="18" fill="#fff" stroke="#23404a" stroke-width="4"/>${comanda.map((m, i) => { const are = ramas.includes(m); if (are) ramas.splice(ramas.indexOf(m), 1); return `<g transform="translate(${(i - (comanda.length - 1) / 2) * 92} 0)"><g transform="scale(.88)" opacity="${are ? 0.35 : 1}">${MARFA_MICA[m]}</g>${are ? '<path d="M-20 2L-6 18L24 -18" fill="none" stroke="#2f9e58" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' : ''}</g>`; }).join('')}`;
  };
  scrie();
  const nou = (m, i) => Object.assign(B.vino(grup(MARFURI[m](), prinde(1.8, 1.4, 1.2, [0, 0.4, 0])), ACASA[i], 0, 10.4, 0, 1.15), { fel: m, i });
  let piese = [];
  const cere = () => { loc.visible = true; A.cere('piata', 'ferma-piata'); };
  function pune(p) {
    A.sta(); loc.visible = false;
    B.du(p, V(LOCURI[Math.min(2, puse.length)], 0.82, DRUM_Z), () => {
      if (!maiTrebuie(comanda, puse).includes(p.fel)) {
        glas('camion').claxon(); gsap.fromTo(v.caroserie.rotation, { x: -0.05 }, { x: 0.05, duration: 0.08, repeat: 7, yoyo: true, onComplete: () => { v.caroserie.rotation.x = 0; } });
        gsap.delayedCall(0.5, () => { sunet.hihi(); A.voce.spune('ferma-nu-cere', false); });
        gsap.fromTo(lista.firstElementChild, { attr: { 'stroke-width': 4 } }, { attr: { 'stroke-width': 12 }, duration: 0.2, repeat: 3, yoyo: true });
        gsap.delayedCall(1.1, () => { B.muta.inapoi(p); gsap.to(p.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 0.3 }); gsap.delayedCall(0.7, cere); });
        return;
      }
      p.pus = true; puse.push(p.fel); pe.push(p);
      sunet.prinde(); scrie(); A.bine(p.position.clone().add(V(0, 0.8, 0.5)));
      if (maiTrebuie(comanda, puse).length) { piese = piese.map((q) => (q === p ? nou(p.fel, p.i) : q)); B.seteaza(piese, [loc], pune); gsap.delayedCall(0.6, cere); return; }
      gsap.delayedCall(0.6, () => { lista.remove(); piese.filter((q) => !q.pus).forEach((q) => gsap.to(q.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3 })); });
      gsap.delayedCall(0.8, () => { pe.forEach((q) => v.attach(q)); pleaca(A, v, 'camion'); });
      gsap.delayedCall(2.4, () => { S1.el.remove(); piese.forEach((q) => { q.visible = false; }); gata(); });
    }, 1);
  }
  const u = { x: -15 };
  gsap.to(u, { x: 0, duration: 1.7, ease: 'power2.out', onStart: () => sunet.camion(1.6), onUpdate() { v.rostogoleste(u.x - v.position.x); v.position.x = u.x; }, onComplete() { sunet.aer(); piese = amesteca(MARFA).map(nou); B.seteaza(piese, [loc], pune); gsap.delayedCall(0.5, cere); } });
  const bune = () => piese.find((p) => !p.pus && maiTrebuie(comanda, puse).includes(p.fel));
  return {
    cadru(s, t) { B.cadru(s, t); S1.cadru(); }, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => arataUna(B.libere().map((p) => A.L.peEcran(p)), A.L.peEcran(loc)), pas: () => B.pune(bune(), null),
    proba: () => ({ ...B.proba(), bun: bune()?.fel, puse: puse.length }),
  };
};
export function r12(A) {
  const urs = fermierul();
  A.L.lumineaza(0);
  A.priveste([0, 7.4, 23], [0, 1.5, 7]);
  urs.position.set(3.6, 0, 6.4); A.scena.add(urs);
  return insira(A, amesteca(COMENZI).slice(0, 2).map((c) => vinde(A, c)), () => { urs.saluta(); A.bravo(BRAVO, 3); });
}
export function fermierul() { const u = ursul({ mic: true, vesta: '#3f74b8' }); u.casca.visible = false; u.children[0].add(palarie()); return u; }

// ---- 13. o zi la fermă ---- dimineața hrana, apoi combina, laptele, iar seara fiecare la casa lui.
const PATURI = { grajd: V(LOC.grajd.x, 0, -1.5), cotet: V(LOC.cotet.x - 0.4, 0, -2.7), tarc: V(LOC.tarc.x + 1, 0, LOC.tarc.z + 0.4) };
const culca = (A) => (gata) => {
  const { animale } = A.facut, B = banc(A, { tavan: 1, sus: 0.3, perete: -5, aproape: 150, rezerva: 120 }), feluri = amesteca(Object.keys(DOARME));
  A.L.cerul.vreme('amurg', 1.2);
  const locuri = Object.entries(PATURI).map(([fel, la]) => B.loc(1.5, 0.08, 1.1, la.x, 0.06, la.z, { fel }));
  const cine = feluri.map((fel, i) => { const a = animale[fel], x = -3.4 + i * 2.6; a.add(prinde(1.5, 1.5, 1.5, [0, 0.6, 0])); a.mergi([[x, 6.5]], 6); return Object.assign(a, { acasa: { x, y: 0, z: 6.5 } }); });
  const cere = () => A.cere('seara', 'ferma-seara');
  B.seteaza(cine, locuri, (a, l) => {
    const t = l ?? B.goale()[0];
    A.sta(); t.visible = false; gsap.killTweensOf(a.position); a.position.y = 0;
    const d = a.mergi([[t.position.x, t.position.z]], 5), bun = DOARME[a.fel] === t.fel;
    gsap.delayedCall(d, () => {
      if (bun) {
        a.pus = t.plin = true; suna(a.fel); A.bine(a.position.clone().add(V(0, 1.4, 0.4)));
        if (t.fel === 'grajd') { const f = A.facut.usa.foaie.rotation; sunet.scartie(); gsap.to(f, { y: -1.9, duration: 0.4 }); gsap.delayedCall(0.4, () => a.mergi([[LOC.grajd.x, -4.2]], 2.4)); gsap.to(f, { y: 0, duration: 0.4, delay: 1.7 }); }
        if (t.fel === 'cotet') gsap.to(a.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 0.5, onStart: () => a.mergi([[t.position.x, t.position.z - 0.9]], 2) });
        gsap.delayedCall(1.3, () => { if (B.goale().length) cere(); else { A.L.cerul.vreme('noapte', 1.5); gsap.delayedCall(1.6, gata); } });
        return;
      }
      a.nu(); sunet.boing(); suna(a.fel); gsap.delayedCall(0.6, () => { sunet.hihi(); A.voce.spune('ferma-nu-casa', false); });
      gsap.delayedCall(1.1, () => gsap.delayedCall(a.mergi([[a.acasa.x, a.acasa.z]], 6) + 0.1, () => { t.visible = true; A.cere('seara', 'ferma-seara', false); }));
    });
  });
  gsap.delayedCall(2.3, cere);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => arataMana(A.L.peEcran(B.libere()[0]), A.L.peEcran(B.goale().at(-1))),
    pas() { const a = B.libere()[0]; B.pune(a, B.goale().find((t) => t.fel === DOARME[a.fel])); },
    proba: () => ({ ...B.proba(), perechi: DOARME }),
  };
};
export function r13(A) {
  const { parti, v, cadru } = taie(A, [2]);
  v.visible = false;
  A.L.lumineaza(0);
  A.priveste(...VEDE_CURTEA);
  const [punem, tragem] = [0, 1].map((k) => (gata) => dupa(k ? 0 : 1.2, () => lapte[k](gata)));
  let lapte = null;
  const rand = insira(A, [
    hraneste(A, amesteca(['vaca', 'porc', 'gaina', 'iepure']).slice(0, 3)),
    (gata) => { v.visible = true; A.priveste(...VEDE_CAMPUL, 1.2); return dupa(1.2, () => parti[0](gata)); }, parti[1],
    (gata) => { pleaca(A, v, 'combina'); A.priveste([-4, 4.8, 16], [-4.2, 0.9, 6], 1.3); lapte = mulge(A); return punem(gata); }, (gata) => tragem(gata),
    (gata) => { lapte[2].visible = false; A.priveste(...VEDE_CURTEA, 1.3); return culca(A)(gata); },
  ], () => { sunet.clopot(); A.bravo(BRAVO, 3.4); });
  return { ...rand, cadru(s, t) { rand.cadru(s, t); cadru(); } };
}
