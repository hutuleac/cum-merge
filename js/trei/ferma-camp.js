// Rundele 5–8 ale fermei: arat, semănat, udat, recoltat. Vehiculul se duce după deget; o atingere îl trimite singur până la capăt.
import { S, T, grup, cilindru, corp, topeste, cutie, bila } from './santier.js';
import { insira, strat, insigna } from './bloc-banc.js';
import { asaza } from './bloc-parc.js';
import { alegePiesa, dupa, V } from './ferma-ajutor.js';
import { tractor, combina, UNELTE, remorca } from './ferma-utilaje.js';
import { oPlanta } from './ferma-straturi.js';
import { LOC, PLANTE, fasieZ, CAPAT, FASIE, inainteaza, ASPERSOR, RAZA, udate } from '../ferma.js';
import { PLANTA, SAMANTA, verde } from '../cerinte-ferma.js';
import { punctSvg } from '../atinge.js';
import { arataMana, arataUna } from '../mana.js';
import { amesteca } from '../logica.js';
import { glas } from '../glas.js';
import * as sunet from '../sunet.js';

const BRAVO = 'ferma-bravo', X0 = LOC.camp.x - CAPAT, X1 = LOC.camp.x + CAPAT, ORDINE = [2, 1, 0];
export const VEDE_CAMPUL = [[4.2, 8.6, 18.8], [4.2, 0.7, 1.9]];
const praful = (A, o) => A.bucati.praf(o, { cat: 3, raza: 0.6, tare: 0.35, marime: 0.7 });

// Un vehicul care lucrează fâșii. `varf`: cât e de la originea lui până unde lucrează (în spate, minus).
export function lucru(A, v, varf, dir = 1) {
  let auto = 0;
  const o = { v, get dir() { return dir; }, x: (k, d = dir) => (d > 0 ? X0 + k * LOC.camp.l : X1 - k * LOC.camp.l) - d * varf };
  const roti = (x, z) => { const d = Math.hypot(x - v.position.x, z - v.position.z); v.rostogoleste(d); v.children.forEach((c) => c.unealta?.rostogoleste(d)); if (d > 0.001) sunet.bucla('motor', 0.25 + Math.min(0.5, d * 4), 0.8); v.position.x = x; v.position.z = z; };
  // Se duce la începutul fâșiei `i`, în arc, cu fața în sensul în care va lucra.
  o.spre = (i, d, apoi) => {
    const a = v.position.clone(), x = o.x(0, d), z = fasieZ(i), u0 = v.rotation.y, u1 = d > 0 ? 0 : Math.PI, s = { k: 0 }, inafara = dir > 0 ? Math.max(a.x, x) + 0.6 : Math.min(a.x, x) - 0.6, t = Math.max(0.7, Math.hypot(a.x - x, a.z - z) / 5);
    const cot = d === dir ? 0 : (inafara - (a.x + x) / 2) * 1.6;
    gsap.to(s, { k: 1, duration: t, ease: 'sine.inOut', onUpdate() { roti(a.x + (x - a.x) * s.k + cot * s.k * (1 - s.k), a.z + (z - a.z) * s.k); v.rotation.y = u0 + (u1 - u0) * s.k; }, onComplete() { dir = d; v.rotation.y = u1; apoi(); } });
  };
  // Fâșia `i`: `facut(k, dela)` arată lucrul până la `k`.
  // `singur`: fără cerință și fără deget, la ferma liberă.
  o.lucreaza = ({ i, id, facut, bulgari, gata, singur }) => {
    let k = 0, tine = null, misc = null, gataF = false;
    auto = singur ? 1 : 0;
    const vreau = (e) => { const p = A.L.peSol(e, 0.3); return dir > 0 ? (p.x + varf - X0) / LOC.camp.l : (X1 - p.x + varf) / LOC.camp.l; };
    if (!singur) A.cere('condu', id);
    return {
      cadru(s) {
        if (gataF || (!auto && tine === null)) return;
        const nou = inainteaza(k, auto ? 2 : tine, s, auto ? 3.6 : 5);
        if (nou === k) return;
        k = nou; if (!singur) A.atins();
        roti(o.x(k), fasieZ(i)); facut(k, -dir);
        if (Math.random() < 0.35) { const p = V(o.x(k) + dir * varf, 0.15, fasieZ(i)); praful(A, p); bulgari?.(p, dir); }
        if (k >= 1) { gataF = true; tine = null; if (!singur) A.sta(); A.bine(V(LOC.camp.x, 0.9, fasieZ(i) + 0.4)); gsap.delayedCall(0.5, gata); }
      },
      jos(e) { misc = { x: e.clientX, y: e.clientY, da: false }; },
      misca(e) { if (!misc) return; misc.da ||= Math.hypot(e.clientX - misc.x, e.clientY - misc.y) > 12; if (misc.da && !gataF) { auto = 0; tine = vreau(e); } },
      sus(e) { if (misc && !misc.da && e.type !== 'pointercancel' && !gataF) auto = 1; misc = null; tine = null; },
      arata: () => arataMana(A.L.peEcran(v), A.L.peEcran(V(dir > 0 ? X1 : X0, 0.4, fasieZ(i)))),
      pas() { auto = 1; },
      proba: () => ({ k, dir, vehicul: A.L.peEcran(v), capat: A.L.peEcran(V(dir > 0 ? X1 + 1 : X0 - 1, 0.3, fasieZ(i))), bun: 'condu' }),
    };
  };
  return o;
}
export const cuUnealta = (v, fel) => { const u = UNELTE[fel](), g = grup(u); g.position.x = -1.3; g.unealta = u; v.add(g); return u; };
const PARC = V(1.1, 0, 5.3);
const puneTractorul = (A) => { const v = tractor(); v.position.copy(PARC); A.scena.add(v); return v; };
const fasie = (l, i, alta) => (gata) => { let c = null; l.spre(i, i % 2 ? -1 : 1, () => { c = l.lucreaza({ i, gata, ...alta(i) }); }); return { cadru: (s, t) => c?.cadru(s, t), jos: (e) => c?.jos(e), misca: (e) => c?.misca(e), sus: (e) => c?.sus(e), arata: () => c?.arata(), pas: () => c?.pas(), proba: () => c?.proba() ?? {} }; };
export const pleaca = (A, v, vehicul) => { glas(vehicul).pleaca(); const u = { k: 0 }, x = v.position.x, d = Math.cos(v.rotation.y) > 0 ? 1 : -1; gsap.to(u, { k: 1, duration: 2.6, ease: 'power1.in', onUpdate() { const n = x + d * 16 * u.k; v.rostogoleste(Math.abs(n - v.position.x)); v.children.forEach((c) => c.unealta?.rostogoleste(Math.abs(n - v.position.x))); v.position.x = n; } }); };

// ---- 5. aratul ---- Semănătoarea varsă semințe pe iarbă, remorca doar se plimbă.
export const ara = (A) => {
  const v = puneTractorul(A), l = lucru(A, v, -2), { camp } = A.facut;
  const alege = (gata) => alegePiesa(A, {
    id: 'ferma-unealta', x: 5, z: 7.6, pas: 2.6, k: 0.9, cate: 1, stare: 'unealta', bun: () => 'plug', perete: 3,
    piese: Object.keys(UNELTE).map((fel) => { const o = UNELTE[fel](); o.position.x = fel === 'remorca' ? 1.2 : 0.75; return { fel, o, prins: [2.4, 1.6, 1.8, [0, 0.6, 0]] }; }),
    loc: () => ({ la: V(PARC.x - 2.2, 0, PARC.z), marime: [1.7, 0.9, 1.6] }),
    pus(p) { sunet.clic(); A.bine(p.position.clone().add(V(0, 1.2, 0.4))); gsap.delayedCall(0.5, () => { p.visible = false; cuUnealta(v, 'plug'); }); return 0.9; },
    gresit(p) {
      const x = v.position.x, px = p.position.x, u = { k: 0 };
      sunet.camion(1.4);
      gsap.to(u, { k: 1, duration: 1.4, ease: 'sine.inOut', onUpdate() { const d = 4 * u.k, dx = x + d - v.position.x; v.rostogoleste(dx); p.children[0].rostogoleste(dx); v.position.x = x + d; p.position.x = px + d; if (p.fel === 'semanatoare' && Math.random() < 0.6) A.bucati.arunca(S.galben, V(p.position.x, 0.6, p.position.z), V(p.position.x, 0.05, p.position.z), { arc: 0, risipa: 1.3, durata: 0.3, marime: 0.4 }); } });
      gsap.delayedCall(1.6, sunet.hihi);
      gsap.to(u, { k: 0, duration: 0.9, delay: 2.1, ease: 'sine.inOut', onUpdate() { const n = x + 4 * u.k; v.rostogoleste(n - v.position.x); v.position.x = n; } });
      return { dupa: 2.1, id: 'ferma-nu-ara' };
    },
    gata,
  });
  return { parti: [alege, ...ORDINE.map((i) => fasie(l, i, () => ({ id: 'ferma-condu', facut: (k, d) => camp.fasii[i].arat(k, d), bulgari: (p) => A.bucati.arunca(S.pamant, p, p.clone().add(V(0, 0, 0.4)), { arc: 0.4, risipa: 0.6, durata: 0.4, marime: 0.7 }) })))], v };
};
export function r5(A) {
  A.L.lumineaza(4);
  A.priveste(...VEDE_CAMPUL);
  const { parti, v } = ara(A);
  return insira(A, parti, () => { pleaca(A, v, 'tractor'); A.bravo(BRAVO, 3); });
}

// ---- 6. semănatul ---- Semnul fâșiei spune ce să crească; pe sac se vede sămânța.
const sac = () => topeste(grup(corp(new T.RoundedBoxGeometry(0.85, 1, 0.55, 4, 0.2), S.sac, [0, 0.5, 0]), cilindru(0.2, 0.22, S.sac, [0, 1.06, 0], 'y', 0.3, 14), cilindru(0.215, 0.07, S.scandura2, [0, 1, 0], 'y', 0.215, 14)));
export function r6(A) {
  const { camp } = A.facut, v = puneTractorul(A), l = lucru(A, v, -2.05), S1 = strat(A);
  A.L.lumineaza(4);
  A.priveste(...VEDE_CAMPUL);
  cuUnealta(v, 'semanatoare');
  const alege = (i) => (gata) => {
    const semn = insigna(S1, PLANTA[PLANTE[i]], () => V(LOC.camp.x, 0.9, fasieZ(i)), 1.15), semne = [];
    const parte = alegePiesa(A, {
      id: 'ferma-samanta', x: 4.6, z: 7.3, pas: 2.2, k: 1, cate: 1, stare: 'saci', bun: () => PLANTE[i], perete: 0, sus: 0.4,
      piese: PLANTE.map((fel) => ({ fel, o: sac(), prins: [1.7, 1.7, 1, [0, 0.6, 0]] })),
      loc: () => ({ la: V(v.position.x - 2 * l.dir, 1.05, v.position.z), marime: [0.9, 0.5, 1.5] }),
      pus(p) { sunet.fas(); semne.forEach((s) => s.sterge()); gsap.to(p.rotation, { x: 2.4, duration: 0.4 }); gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, delay: 0.5 }); A.bine(p.position.clone().add(V(0, 0.5, 0.5))); return 0.9; },
      gresit(p) {
        // Răsare imediat ce nu trebuia.
        const g = [-1.6, 0, 1.6].map((d, j) => { const o = oPlanta(p.fel); o.position.set(LOC.camp.x + d, 0.08, fasieZ(i)); A.scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 0.5 + j * 0.12, ease: 'back.out(2)' }); return o; });
        sunet.fas(); gsap.to(p.rotation, { x: 1.9, duration: 0.3 });
        gsap.delayedCall(0.5, sunet.boing); gsap.delayedCall(1.2, () => { sunet.hihi(); semn.clatina(); });
        gsap.delayedCall(2.1, () => g.forEach((o) => gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) })));
        return { dupa: 2.1, id: 'ferma-alta' };
      },
      gata() { semn.sterge(); gata(); },
    });
    // Desenul seminței stă pe sac și merge cu el.
    gsap.delayedCall(0.6, () => { const { piese } = parte; piese().forEach((p) => semne.push(insigna(S1, SAMANTA[p.fel], () => p.position.clone().add(V(0, 0.5 * p.scale.y, 0.3)), 0.78))); });
    return parte;
  };
  let c = null;
  const parti = ORDINE.flatMap((i) => [(gata) => { c = null; l.spre(i, i % 2 ? -1 : 1, () => { c = alege(i)(gata); }); return { cadru: (s, t) => c?.cadru(s, t), jos: (e) => c?.jos(e), misca: (e) => c?.misca(e), sus: (e) => c?.sus(e), arata: () => c?.arata(), pas: () => c?.pas(), proba: () => c?.proba() ?? {} }; },
    (gata) => l.lucreaza({ i, id: 'ferma-condu', gata, facut: (k, d) => camp.fasii[i].seminte(k, d), bulgari: (p) => A.bucati.arunca(S.galben, p.clone().add(V(0, 0.5, 0)), p, { arc: 0, risipa: 1.2, durata: 0.25, marime: 0.4 }) })]);
  const rand = insira(A, parti, () => { pleaca(A, v, 'tractor'); A.bravo(BRAVO, 3); });
  return { ...rand, cadru(s, t) { rand.cadru(s, t); S1.cadru(); } };
}

// ---- 7. udatul ---- Apa ajunge doar într-un cerc: din mijloc, la toate fâșiile.
const LUNG = 1.55; // stropește mai departe de-a lungul fâșiilor decât peste ele
export const aspersorul = () => { const g = grup(topeste(grup(cilindru(0.05, 0.9, S.tabla, [0, 0.45, 0], 'y', 0.05, 10), cilindru(0.32, 0.08, S.usa2, [0, 0.04, 0], 'y', 0.28, 18), bila(0.12, S.usa2, [0, 0.92, 0]), cutie(0.75, 0.06, 0.08, S.usa2, [0, 0.98, 0])))); return g; };
export const uda = (A) => (gata) => {
  const { camp } = A.facut, o = aspersorul(), cerc = corp(new T.CylinderGeometry(RAZA, RAZA, 0.02, 48), new T.MeshStandardMaterial({ color: '#3fb2ff', transparent: true, opacity: 0, roughness: 0.3, depthWrite: false }));
  cerc.castShadow = false; cerc.scale.x = LUNG;
  A.scena.add(cerc);
  let ud = null, rest = 0;
  const stropeste = (p, t) => { ud = p; cerc.position.set(p.x, 0.24, p.z); gsap.to(cerc.material, { opacity: 0.4, duration: 0.5 }); gsap.to(o.rotation, { y: '+=14', duration: t, ease: 'none' }); sunet.fas(); gsap.delayedCall(t, () => { ud = null; gsap.to(cerc.material, { opacity: 0, duration: 0.5 }); }); };
  const cresc = (lista, h, t, dupa_ = 0) => lista.forEach((i) => { const f = camp.fasii[i], u = { h: f.creste }; gsap.to(u, { h, duration: t, delay: dupa_, ease: 'sine.inOut', onUpdate: () => f.plantele(u.h) }); });
  const parte = asaza(A, {
    piesa: o, id: ['ferma-apa', 'ferma-uscat'], marime: [1.7, 0.4, 1.4], de: [-1.6, 6.4], perete: -4,
    locuri: amesteca(ASPERSOR.map((p, i) => ({ id: i, la: V(p.x, 0.1, p.z), bun: udate(p).length === PLANTE.length }))),
    gata,
    bine(p) {
      stropeste(p.position, 3);
      cresc([0, 1, 2], 1, 3, 0.9);
      gsap.delayedCall(1.6, () => A.L.cerul.vreme('zi', 0.5)); gsap.delayedCall(3.2, () => { sunet.ciripit(); camp.fasii.forEach((f) => f.seminte(0)); A.bine(V(LOC.camp.x, 1.6, fasieZ(2))); gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 }); });
      return 4.3;
    },
    urmare(p, loc) {
      const l = udate(ASPERSOR[loc.id]);
      stropeste(p.position, 1.8); cresc(l, 0.4, 0.9, 0.7);
      gsap.delayedCall(2, sunet.hihi); cresc(l, 0, 0.6, 2.7);
      return 2.9;
    },
  });
  return { ...parte, cadru(s, t) {
    parte.cadru(s, t);
    if (!ud || (rest += s) < 0.03) return;
    rest = 0;
    sunet.bucla('apa', 0.5);
    for (let i = 0; i < 2; i++) { const u = Math.random() * 6.28, r = Math.sqrt(Math.random()) * RAZA; A.bucati.arunca(S.apa, V(ud.x, 1.1, ud.z), V(ud.x + Math.cos(u) * r * LUNG, 0.1, ud.z + Math.sin(u) * r), { arc: 0.5, risipa: 0.1, durata: 0.55, marime: 0.7 }); }
  } };
};
export function r7(A) {
  A.L.lumineaza(4);
  A.priveste([3.6, 9.2, 19.6], [3.6, 0.6, 1.9]);
  return insira(A, [uda(A)], () => A.bravo(BRAVO, 2.6));
}

// ---- 8. recolta ---- O singură fâșie e coaptă; după ce o taie, soarele o coace pe următoarea.
export const taie = (A, ordine) => {
  const { camp } = A.facut, v = combina(), l = lucru(A, v, 1.75);
  v.position.set(X0 + 1.4, 0, 6.3);
  A.scena.add(v);
  const S1 = strat(A), LA = [2.2, 4.4, 6.6], VERDE = 0.72, semnul = (k) => V(LA[k], 1.5, fasieZ(k));
  ordine.slice(1).forEach((i) => { camp.fasii[i].necopt(1); camp.fasii[i].plantele(VERDE); });
  const alege = (i) => (gata) => {
    let apasat = null;
    const ramase = ordine.slice(ordine.indexOf(i)), semne = ramase.length > 1 ? ramase.map((k) => insigna(S1, k === i ? PLANTA[PLANTE[k]] : verde(PLANTE[k]), () => semnul(k), 0.95)) : [];
    // Întâi semnul atins, apoi fâșia de sub deget.
    const care = (e) => { const q = punctSvg(A.svg, e.clientX, e.clientY), s = ramase.find((n) => { const c = A.L.peEcran(semnul(n)); return Math.hypot(c.x - q.x, c.y - q.y) < 50; }); if (s !== undefined) return s; const p = A.L.peSol(e, 0.5); const k = Math.round((p.z - fasieZ(0)) / FASIE); return p.x > X0 - 0.8 && p.x < X1 + 0.8 && ramase.includes(k) ? k : null; };
    const centru = (k) => A.L.peEcran(semnul(k));
    function ales(k) {
      if (k === i) { A.sta(); semne.forEach((s) => s.sterge()); glas('combina').claxon(); A.bine(V(LOC.camp.x, 1.2, fasieZ(k))); gsap.delayedCall(0.4, gata); return; }
      A.sta();
      semne[ramase.indexOf(k)]?.clatina();
      const f = camp.fasii[k].g;
      gsap.fromTo(f.position, { x: -0.07 }, { x: 0.07, duration: 0.08, repeat: 9, yoyo: true, onComplete: () => { f.position.x = 0; } });
      sunet.boing(); gsap.delayedCall(0.6, sunet.hihi);
      gsap.delayedCall(0.4, () => A.voce.spune('ferma-verde', false));
      gsap.delayedCall(1.4, () => A.cere('fasii', 'ferma-copt', false));
    }
    if (ramase.length === 1) gsap.delayedCall(0.1, gata); else A.cere('fasii', 'ferma-copt');
    return { cadru() {}, jos(e) { apasat = care(e); }, misca() {}, sus(e) { const k = apasat; apasat = null; if (k !== null && e.type !== 'pointercancel' && care(e) === k) ales(k); },
      arata: () => arataUna(ramase.map(centru)), pas: () => ales(i), proba: () => ({ fasii: ramase.map((k) => ({ id: k, ...centru(k) })), bun: i }) };
  };
  const parti = ordine.flatMap((i, n) => [alege(i), (gata) => {
    let c = null;
    const d = v.position.x < LOC.camp.x ? 1 : -1;
    l.spre(i, d, () => { c = l.lucreaza({ i, id: 'ferma-combina', facut(k, dela) { const f = camp.fasii[i]; f.plantele(1, k, dela); f.paie(k, dela); v.plin((n + k) / ordine.length); }, bulgari: (p) => A.bucati.arunca(S.galben, V(p.x - 2.3 * l.dir, 2.4, p.z), V(p.x - 2.3 * l.dir, 1.9, p.z), { arc: 0.3, risipa: 0.5, durata: 0.35, marime: 0.5 }), gata() {
      const u = ordine[n + 1];
      if (u !== undefined) { const q = { k: 1 }; gsap.to(q, { k: 0, duration: 0.9, onUpdate: () => { camp.fasii[u].necopt(q.k); camp.fasii[u].plantele(1 - (1 - VERDE) * q.k); } }); }
      gsap.delayedCall(0.9, gata);
    } }); });
    return { cadru: (s, t) => c?.cadru(s, t), jos: (e) => c?.jos(e), misca: (e) => c?.misca(e), sus: (e) => c?.sus(e), arata: () => c?.arata(), pas: () => c?.pas(), proba: () => c?.proba() ?? {} };
  }]);
  return { parti, v, cadru: S1.cadru };
};
// Boabele stau la uscat, în siloz. La cotet vin găinile peste ele, iar lângă seră se varsă.
const LA_SILOZ = V(-0.5, 0, -2.9);
export const boabele = (A, v) => (gata) => {
  A.priveste([1.4, 8.4, 21], [1.4, 1.6, -1.4], 1.3);
  const r = remorca(), g = grup(r), boabe = r.boabe, { gaina } = A.facut.animale;
  r.position.x = 1.3; boabe.visible = true;
  pleaca(A, v, 'combina');
  const varsa = (la, n = 26) => { for (let i = 0; i < n; i++) gsap.delayedCall(i * 0.045, () => A.bucati.arunca(S.galben, g.localToWorld(V(0, 1.1, 0)), la, { arc: 0.9, risipa: 0.5, durata: 0.6, marime: 0.5 })); gsap.to(boabe.scale, { y: 0.02, duration: 1.2 }); };
  const umple = () => gsap.to(boabe.scale, { y: 0.4, duration: 0.3 });
  return dupa(1.2, () => asaza(A, {
    piesa: g, id: ['ferma-boabe', 'ferma-ude'], marime: [2.2, 0.06, 1.6], de: [1.4, 5.9], perete: -6, gata,
    locuri: amesteca([{ id: 'siloz', la: LA_SILOZ, bun: true }, { id: 'cotet', la: V(2.5, 0, -2.6) }, { id: 'sera', la: V(6.6, 0, -2.2) }]),
    bine() { gsap.delayedCall(0.3, () => { sunet.fas(); varsa(V(LOC.siloz.x, 4.7, LOC.siloz.z)); }); gsap.delayedCall(1.8, () => A.bine(V(LOC.siloz.x, 4.4, LOC.siloz.z + 1.3))); return 2.4; },
    urmare(p, l) {
      varsa(p.position.clone().add(V(0, 0.05, 1.1)), 16);
      if (l.id === 'cotet') { gaina.mergi([[1.6, -1.6]], 3); gsap.delayedCall(0.8, () => gaina.mananca(4)); }
      else { gsap.delayedCall(0.6, () => A.L.cerul.vreme('ploaie', 0.4)); gsap.delayedCall(2.2, () => A.L.cerul.vreme('zi', 0.5)); }
      gsap.delayedCall(1.6, sunet.hihi); gsap.delayedCall(2.2, umple);
      return 2.6;
    },
  }));
};
export function r8(A) {
  A.L.lumineaza(4);
  A.priveste([3.6, 8.8, 19.6], [3.6, 0.8, 1.9]);
  const { parti, v, cadru } = taie(A, amesteca([0, 1, 2])), rand = insira(A, [...parti, boabele(A, v)], () => A.bravo(BRAVO, 3));
  return { ...rand, cadru(s, t) { rand.cadru(s, t); cadru(); } };
}
