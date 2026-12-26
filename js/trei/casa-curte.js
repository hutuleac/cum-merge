// Etapele 15, 17 și 18 ale casei: apa de ploaie strânsă în butoi, plantele la soare sau la umbră, gardul cu poartă.
import { S, T, grup, corp, cilindru, sir, topeste, prinde } from './santier.js';
import { banc, insira, strat, insigna } from './bloc-banc.js';
import { asaza, copac } from './bloc-parc.js';
import { amanat } from './bloc-energie.js';
import { butoi, cotBurlan, LOC_BUTOI, bucataGard, PIESA_GARD, Z_GARD, planta } from './casa-gradina.js';
import { locuita } from './casa-stare.js';
import { ursul } from './casa-urs.js';
import { eUmbra } from '../bloc.js';
import { POMISORI, STRATURI_FLORI, PLANTE, GARD_CASA, POARTA_X, locGard } from '../casa-locuita.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import { SOARE_MIC, UMBRA_MICA } from '../cerinte-casa.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);

// ---- 15. butoiul ---- Tot ce cade pe acoperiș curge prin burlan; în mijlocul curții prind doar câteva picături.
const puneButoiul = (A) => (gata) => {
  const { L, bucati } = A, b = butoi();
  let ploua = false, curge = false, ud = 0;
  b.plin(0);
  const plin = (de, la, d) => { const u = { k: de }; gsap.to(u, { k: la, duration: d, ease: 'none', onUpdate: () => b.plin(u.k) }); };
  const vine = () => { L.cerul.vreme('ploaie', 0.6); ploua = true; sunet.jos(); }, trece = () => { ploua = false; curge = false; L.cerul.vreme('zi', 1.2); };
  const parte = asaza(A, {
    piesa: b, id: ['casa-butoi', 'casa-pe-langa'], gata: () => gata(b), marime: [1.4, 0.06, 1.4], de: [0.4, 7.2], perete: 2,
    locuri: amesteca([{ id: 'burlan', la: LOC_BUTOI, bun: true }, { id: 'iarba', la: V(0.8, 0, 5) }, { id: 'stanga', la: V(-4, 0, 4.6) }]),
    bine() {
      const c = cotBurlan();
      A.scena.add(c);
      gsap.from(c.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4 });
      gsap.delayedCall(0.6, vine);
      gsap.delayedCall(1.2, () => { curge = true; sunet.pleosc(); plin(0, 1, 2.4); });
      gsap.delayedCall(3.8, () => { trece(); sunet.ciripit(); });
      return 5;
    },
    urmare() {
      vine();
      gsap.delayedCall(0.4, () => plin(0, 0.1, 1.4));
      gsap.delayedCall(1.9, () => { trece(); sunet.hihi(); });
      gsap.delayedCall(2.4, () => plin(0.1, 0, 0.4));
      return 2.8;
    },
  });
  return { ...parte, cadru(s, t) {
    parte.cadru(s, t);
    if (!ploua || (ud += s) < 0.04) return;
    ud = 0;
    const x = -6 + Math.random() * 13, z = 3.2 + Math.random() * 4;
    bucati.arunca(S.apa, V(x + 0.3, 8, z), V(x, 0, z), { arc: 0, risipa: 0, durata: 0.45, marime: 0.7 });
    if (curge) bucati.arunca(S.apa, V(LOC_BUTOI.x, 1.3, LOC_BUTOI.z - 0.15), V(LOC_BUTOI.x, 0.6, LOC_BUTOI.z), { arc: 0, risipa: 0.05, durata: 0.25, marime: 1.2 });
  } };
};
const stropitoare = () => topeste(grup(cilindru(0.27, 0.42, S.usa2, [0, 0.21, 0], 'y', 0.24, 20), cilindru(0.05, 0.62, S.usa2, [-0.42, 0.34, 0], 'x', 0.05, 10).rotateZ(-0.6), cilindru(0.13, 0.06, S.tabla, [-0.68, 0.55, 0], 'x', 0.13, 14), corp(new T.TorusGeometry(0.2, 0.035, 8, 20), S.usa2, [0.24, 0.32, 0])));
// Stropitoarea ține apă pentru două flori; sunt trei, deci se întoarce la butoi.
export const udatul = (A, care, plante) => (gata) => {
  const { bucati, scena } = A, b = care(), B = banc(A, { tavan: 4, sus: 0.6, perete: 2.5, aproape: 160, rezerva: 120 }), S1 = strat(A), DE_LA = V(3.6, 0, 6.3);
  const flori = plante ?? sir(3, (i) => { const f = planta('floarea'); f.position.set(-0.5 + i * 1.35, 0, 4.7); gsap.from(f.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: i * 0.15 }); scena.add(f); return f; });
  flori.forEach((f) => f.usuca(1, plante ? 0.8 : 0));
  const can = Object.assign(B.vino(grup(stropitoare(), prinde(1.6, 1.3, 1.1, [0, 0.4, 0])), DE_LA.x, 0, DE_LA.z, 2, 1.25), { fel: 'stropitoare' });
  let apa = 0, luate = 0;
  S1.el.insertAdjacentHTML('beforeend', '<g></g>');
  S1.lista.push({ el: S1.el.lastElementChild, unde: () => can.position.clone().add(V(0, 1.15, 0)) });
  // Câtă apă e în stropitoare: două picături, pline sau goale.
  const scrie = () => { S1.el.firstElementChild.innerHTML = [-20, 20].map((x, i) => `<path transform="translate(${x} 0)" d="M0 -22Q16 0 0 14Q-16 0 0 -22Z" fill="${i < apa ? '#3fb2ff' : '#fff'}" stroke="#23404a" stroke-width="4"/>`).join(''); };
  scrie();
  const loc = [B.loc(1.1, 0.06, 1.1, LOC_BUTOI.x, 1.02, LOC_BUTOI.z, { fel: 'butoi' }), ...flori.map((f, i) => B.loc(0.95, 0.06, 0.95, f.position.x, 0.05, f.position.z, { fel: `floare${i}`, f }))];
  const cere = () => A.cere('uda', luate ? 'casa-uda' : 'casa-umple');
  const inapoi = (dupa) => gsap.delayedCall(dupa, () => { B.du(can, DE_LA, cere, 0.6); });
  const folosita = () => loc.find((l) => (apa ? l.f && !l.plin : !l.f));
  B.seteaza([can], loc, (p, l) => {
    const t = l ?? folosita();
    A.sta();
    if (!t.f) {
      B.du(p, V(LOC_BUTOI.x + 0.2, 1.05, LOC_BUTOI.z), () => { sunet.pleosc(); bucati.scantei(V(LOC_BUTOI.x, 1.2, LOC_BUTOI.z)); if (apa < 2) { apa = 2; b.plin(1 - 0.25 * ++luate); } scrie(); inapoi(0.5); }, 0.8);
      return;
    }
    B.du(p, V(t.f.position.x + 0.85, 0.95, t.f.position.z), () => {
      gsap.to(p.rotation, { z: 0.75, duration: 0.3 });
      const da = apa > 0;
      for (let i = 0; i < (da ? 16 : 1); i++) gsap.delayedCall(0.3 + i * 0.05, () => bucati.arunca(S.apa, V(t.f.position.x + 0.1, 1.05, t.f.position.z), V(t.f.position.x, 0.1, t.f.position.z), { arc: 0, risipa: 0.25, durata: 0.35, marime: 0.8 }));
      gsap.to(p.rotation, { z: 0, duration: 0.3, delay: 1.2 });
      if (!da) { gsap.delayedCall(0.7, () => { sunet.hihi(); A.cere('uda', 'casa-goala', false); A.sta(); }); inapoi(1.6); return; }
      apa--; t.plin = true; t.visible = false;
      sunet.fas();
      gsap.delayedCall(0.6, () => { t.f.usuca(0, 0.8); scrie(); });
      gsap.delayedCall(1.3, () => A.bine(t.f.position.clone().add(V(0, 1.1, 0.4))));
      if (loc.slice(1).every((o) => o.plin)) { gsap.delayedCall(2.2, () => { S1.el.remove(); loc.concat(can).forEach(A.sterge); gata(); }); } else inapoi(1.6);
    }, 0.7);
  });
  gsap.delayedCall(1, cere);
  return {
    cadru(s, t) { B.cadru(s, t); S1.cadru(); }, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    arata: () => arataMana(A.L.peEcran(can), A.L.peEcran(V(2, 0.4, 5))),
    pas: () => B.pune(can, folosita()),
    proba: () => ({ ...B.proba(), apa, bun: folosita()?.fel }),
  };
};
const VEDE_GRADINA = [[1, 6.6, 19], [0.6, 2.2, 2.4]];
export function ploaiaStransa(A) {
  locuita(A);
  A.L.lumineaza(1);
  A.priveste([0, 7.6, 22], [-0.2, 3, 1.6]);
  let b = null;
  return insira(A, [(gata) => puneButoiul(A)((o) => { b = o; gata(); }), (gata) => { A.priveste(...VEDE_GRADINA, 1.4); let c = null; gsap.delayedCall(1.2, () => { c = udatul(A, () => b)(gata); }); return amanat(() => c); }],
    () => gsap.delayedCall(0.3, () => A.bravo('casa-udate', 3)));
}

// ---- 17. plantele ---- Semnul de deasupra plantei spune ce îi place; umbra pomilor se vede pe iarbă.
const unaPlantata = (A, { fel, soare }, libere) => (gata) => {
  const p = planta(fel), S1 = strat(A), bune = libere.filter((l) => l.soare === soare), rele = libere.filter((l) => l.soare !== soare);
  // Cel mult trei locuri, dintre care măcar unul din fiecare fel, cât mai sunt.
  const locuri = amesteca([bune[0], ...amesteca([...bune.slice(1), ...rele]).slice(0, 2)].concat(rele.length && libere.length > 3 ? [rele[0]] : [])).filter((l, i, t) => t.indexOf(l) === i).slice(0, 4);
  while (locuri.length > 3) locuri.splice(locuri.findIndex((l) => l !== bune[0] && l !== rele[0]), 1);
  let purtat = null;
  const parte = asaza(A, {
    piesa: p, id: ['casa-planta', 'casa-ofilita'], marime: [1.3, 0.06, 1.3], de: [-2.2, 7.4], perete: 2.5,
    locuri: locuri.map((l) => ({ id: l.id, la: V(l.x, 0, l.z), bun: l.soare === soare })),
    gata: () => { S1.el.remove(); gata(bune.concat(rele).find((l) => Math.hypot(l.x - purtat.position.x, l.z - purtat.position.z) < 0.1)); },
    bine(q) { purtat = q; gsap.to(q.scale, { x: 1.35, y: 1.35, z: 1.35, duration: 0.7, delay: 0.3, ease: 'back.out(1.8)' }); return 1.2; },
    urmare() { sunet.jos(); p.usuca(1, 0.8); gsap.delayedCall(1, sunet.hihi); gsap.delayedCall(1.6, () => p.usuca(0, 0.5)); return 1.7; },
  });
  insigna(S1, soare ? SOARE_MIC : UMBRA_MICA, () => p.getWorldPosition(new T.Vector3()).add(V(0.15, 1.75, 0)), 1);
  return { ...parte, cadru(s, t) { parte.cadru(s, t); S1.cadru(); } };
};
export function plantele(A) {
  locuita(A);
  A.L.lumineaza(-2);
  A.priveste([-2.6, 9.4, 19.5], [-2.7, 1.3, 3]);
  POMISORI.forEach((c) => A.scena.add(copac(c)));
  let libere = STRATURI_FLORI.map((l, i) => ({ ...l, id: `strat${i}`, soare: !eUmbra(l, POMISORI) }));
  return insira(A, amesteca(PLANTE).map((p) => (gata) => unaPlantata(A, p, libere)((l) => { libere = libere.filter((o) => o !== l); gata(); })), () => { sunet.ciripit(); gsap.delayedCall(0.4, () => A.bravo('casa-creste', 3)); });
}

// ---- 18. gardul ---- Ce urmează la rând: un stâlp, apoi un panou între stâlpi; poarta vine în dreptul aleii.
const GATA_PUSE = 3;
export function gardul(A) {
  const { scena } = A, B = banc(A, { tavan: 3, sus: 0.5, perete: 6.6, aproape: 190, rezerva: 120 }), urs = ursul({ mic: true }), ACASA = { S: V(-3.4, 0, 10.2), P: V(-0.9, 0, 10.2), G: V(1.7, 0, 10.2) };
  locuita(A);
  A.L.lumineaza(-1);
  A.priveste([-0.8, 7.2, 21.5], [-0.8, 1.7, 5]);
  urs.position.set(POARTA_X, 0, 5);
  scena.add(urs);
  let n = GATA_PUSE, loc = null;
  const puse = sir(GARD_CASA.length, (i) => (i < n ? bucataGard(i) : null));
  scena.add(...puse.slice(0, n));
  const noua = (fel, i = 0) => Object.assign(B.vino(grup(PIESA_GARD[fel](), prinde(1.7, 1.3, 0.9, [0, 0.5, 0])), ACASA[fel].x, 0, ACASA[fel].z, i, 0.85), { fel });
  const ordine = amesteca(['S', 'P', 'G']);
  ordine.forEach((f, i) => { ACASA[f].x = -3.7 + i * 2.8; });
  const piese = ordine.map(noua);
  const pune = (p) => {
    const bun = p.fel === GARD_CASA[n], la = V(locGard(n), 0, Z_GARD), acum = GARD_CASA[n];
    A.sta();
    loc.visible = false;
    B.du(p, la, () => {
      if (bun) {
        sunet.lemn();
        A.bucati.praf(la, { cat: 6, raza: 0.5, tare: 0.35 });
        puse[n] = p.children[0];
        puse[n].position.copy(la);
        scena.add(puse[n]);
        A.sterge(p);
        A.bucati.scantei(la.clone().add(V(0, 1, 0.3)));
        piese[piese.indexOf(p)] = noua(p.fel);
        A.sterge(loc);
        if (++n < GARD_CASA.length) gsap.delayedCall(0.5, urmatorul); else gsap.delayedCall(0.3, gata);
        return;
      }
      // Fără stâlp, panoul cade; la alee, ursul dă cu nasul de gard; între stâlpi, un stâlp lasă găuri pe amândouă părțile.
      if (acum === 'S') { sunet.scartie(); gsap.to(p.rotation, { x: 1.45, duration: 0.5, ease: 'power2.in', onComplete: sunet.buf }); }
      else if (acum === 'G') { urs.mergi([[POARTA_X, 0, Z_GARD - 0.75]], 3); gsap.delayedCall(0.9, () => { sunet.boing(); gsap.fromTo(p.rotation, { z: -0.06 }, { z: 0.06, duration: 0.08, repeat: 5, yoyo: true, onComplete: () => { p.rotation.z = 0; } }); }); }
      else { sunet.boing(); gsap.fromTo(p.rotation, { z: -0.18 }, { z: 0.18, duration: 0.14, repeat: 5, yoyo: true, onComplete: () => { p.rotation.z = 0; } }); }
      gsap.delayedCall(1.2, sunet.hihi);
      gsap.delayedCall(1.7, () => { gsap.to(p.rotation, { x: 0, duration: 0.3 }); gsap.to(p.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 0.4 }); B.muta.inapoi(p); if (acum === 'G') urs.mergi([[POARTA_X, 0, 5]], 3); gsap.delayedCall(0.9, () => { loc.visible = true; A.cere('gard', 'casa-nu-sta', false); }); });
    }, 0.9);
  };
  function urmatorul() {
    const lat = { S: 0.7, P: 1.9, G: 1.6 }[GARD_CASA[n]];
    loc = B.loc(lat, 1.1, 0.3, locGard(n), 0.55, Z_GARD, { fel: 'loc' });
    B.seteaza(piese, [loc], pune);
    A.cere('gard', 'casa-gard');
  }
  function gata() {
    A.sta();
    B.seteaza([], [], () => {});
    piese.forEach((p) => gsap.to(p.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, onComplete: () => A.sterge(p) }));
    const poarta = puse[GARD_CASA.indexOf('G')];
    sunet.scartie();
    gsap.to(poarta.foaie.rotation, { y: -1.7, duration: 0.7 });
    A.bine(V(POARTA_X, 1.5, Z_GARD));
    gsap.delayedCall(0.7, () => { const t = urs.mergi([[POARTA_X, 0, 9.6]], 2); gsap.delayedCall(t, () => { gsap.to(urs.rotation, { y: 0, duration: 0.2 }); urs.saluta(); }); });
    gsap.delayedCall(2.4, () => A.alege('gard', new T.Vector3(0, 0.7, Z_GARD), () => A.bravo('casa-poarta', 3)));
  }
  gsap.delayedCall(1, urmatorul);
  return {
    cadru: B.cadru, jos: (e) => B.muta.jos(e), misca: (e) => B.muta.misca(e), sus: (e) => B.muta.sus(e),
    // Mâna trece pe la o piesă la întâmplare, ca să nu arate care urmează.
    arata: () => arataMana(A.L.peEcran(piese[Math.floor(Math.random() * 3)]), A.L.peEcran(loc)),
    pas: () => B.pune(piese.find((p) => p.fel === GARD_CASA[n]), loc),
    proba: () => ({ ...B.proba(), n, bun: GARD_CASA[n] }),
  };
}
