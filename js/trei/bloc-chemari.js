// Etapele 16 și 17 ale blocului: cine se ia în drum cu liftul și cât încape în el.
import { S, T, grup, cutie, sir, topeste, mobila, prinde } from './santier.js';
import { manaLift } from './bloc-lift.js';
import { banc, cifre, insira, strat, insigna } from './bloc-banc.js';
import { locuit } from './bloc-scari.js';
import { vecin } from './bloc-curte.js';
import { CHEAMA, ETAJE, INCAPE, GREU, MUTARI, nivel, peDrum, greutatea, pasLift } from '../bloc.js';
import { amesteca } from '../logica.js';
import { punctSvg } from '../atinge.js';
import { arataMana } from '../mana.js';
import { URS } from '../cerinte-bloc.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), MIC = 0.62;
const sageata = (s, x = 0, k = 1) => `<g transform="translate(${x} 0) scale(${k} ${s * k})"><path fill="#ffc42e" stroke="#23404a" stroke-width="5" stroke-linejoin="round" d="M0 -30L26 0H11V28H-11V0H-26Z"/></g>`;
const cheama = (s) => `<g transform="translate(-20 0) scale(.72)">${URS}</g>${sageata(s, 32, 0.78)}`;

// ---- cine e în drum ---- În cabină e deja cineva, cu săgeata lui; alți doi cheamă liftul. Îl luăm pe cel din drum, care merge în aceeași parte.
export function peRand(A, cereri, gata) {
  const { L, facut } = A, F = facut.lift, nr = cifre(A), S1 = strat(A), opriri = [], ursi = [0, 1, 2].map(vecin);
  let k = -1, semne = [], alMeu = null;
  ursi.forEach((u) => { u.scale.setScalar(MIC); u.visible = false; F.cabina.add(u); });
  const cerere = () => cereri[k], cere = () => A.cere('chemare', 'bloc-pe-drum');
  // Din casă în cabină și înapoi, prin dreptul ușii.
  const intra = (u, x) => { u.visible = true; u.position.set(-1.1, 0.07, 0.15); u.rotation.y = Math.PI / 2; gsap.to(u.position, { x, duration: 0.6 }); gsap.to(u.rotation, { y: 0, duration: 0.25, delay: 0.6 }); };
  const iese = (u) => { gsap.to(u.rotation, { y: -Math.PI / 2, duration: 0.2 }); gsap.to(u.position, { x: -1.1, duration: 0.6, delay: 0.2, onComplete() { u.visible = false; } }); };
  const mana = manaLift(A, F, nr, opriri, (n) => {
    const i = cerere().cheama.findIndex((c) => c.n === n), c = cerere().cheama[i];
    sunet.sonerie();
    if (!peDrum(cerere(), c)) {
      // Acela merge în partea cealaltă sau a rămas în urmă: așteaptă drumul lui.
      semne[i].clatina();
      gsap.delayedCall(0.4, sunet.hihi);
      gsap.delayedCall(1.2, () => mana.du(cerere().de, () => A.cere('chemare', 'bloc-alt-sens', false)));
      return;
    }
    semne[i].sterge();
    gsap.to(ursi[0].position, { x: -0.21, duration: 0.3 });
    intra(ursi[1], 0.21);
    A.bine(V(2.5, nivel(n) + 0.8, 2.6));
    gsap.delayedCall(1.2, () => mana.du(cerere().la, () => {
      sunet.sonerie();
      alMeu.sterge();
      iese(ursi[0]); iese(ursi[1]);
      gsap.delayedCall(1, () => celalalt(1 - i));
    }));
  });
  // Și celălalt ajunge unde vrea: nimeni nu rămâne pe hol.
  function celalalt(i) {
    const c = cerere().cheama[i], la = c.spre > 0 ? ETAJE : 0;
    mana.du(c.n, () => {
      sunet.sonerie();
      semne[i].sterge();
      intra(ursi[2], 0);
      gsap.delayedCall(1, () => mana.du(la, () => { sunet.sonerie(); iese(ursi[2]); gsap.delayedCall(0.9, urmatoarea); }));
    });
  }
  function urmatoarea() {
    if (++k === cereri.length) { A.sta(); nr.sterge(); gata(); return; }
    const { de, la, cheama: cine } = cerere();
    opriri.splice(0, opriri.length, ...cine.map((c) => c.n));
    mana.du(de, () => {
      sunet.sonerie();
      intra(ursi[0], 0);
      alMeu = insigna(S1, sageata(Math.sign(la - de)), () => V(1.2, F.y + 0.6, 2.4), 0.8);
      semne = cine.map((c) => insigna(S1, cheama(c.spre), () => V(5.15, nivel(c.n) + 0.6, 2.1), 1.12));
      gsap.delayedCall(1.1, cere);
    });
  }
  gsap.delayedCall(0.6, urmatoarea);
  const buna = () => cerere().cheama.find((c) => peDrum(cerere(), c)).n;
  return {
    cadru(s) { mana.cadru(s); nr.cadru(); S1.cadru(); },
    jos: (e) => mana.jos(e), misca: (e) => mana.misca(e), sus: (e) => mana.sus(e),
    // Mâna arată liftul, apoi trece pe la amândoi.
    arata() { const [a, b] = cerere().cheama.map((c) => L.peEcran(V(5.15, nivel(c.n) + 0.6, 2.1))); arataMana(a, b); },
    pas: () => mana.du(buna()),
    proba: () => ({ k, y: F.y, bun: cereri[k] && buna(), chemari: cereri[k]?.cheama.map((c) => ({ id: c.n, ...L.peEcran(V(5.15, nivel(c.n) + 0.6, 2.1)) })) }),
  };
}
export function chemarile(A) {
  locuit(A);
  A.L.lumineaza(2);
  A.priveste([3, 7.6, 28], [2.2, 5.5, 0]);
  return insira(A, [(gata) => peRand(A, CHEAMA.map((c) => amesteca(c)[0]), gata)], () => A.bravo('bloc-dusi', 3));
}

// ---- 17. ce încape ----
const FACE = {
  urs: () => vecin(0),
  cutii: () => topeste(grup(cutie(0.7, 0.5, 0.55, S.scandura, [0, 0.25, 0]), cutie(0.72, 0.03, 0.12, S.toc, [0, 0.505, 0]), cutie(0.45, 0.34, 0.42, S.scandura2, [0.06, 0.68, 0]), cutie(0.47, 0.03, 0.1, S.toc, [0.06, 0.855, 0]))),
  fotoliu: () => { const o = mobila('loungeSofa'); o.scale.setScalar(0.95); return grup(o); },
  dulap: () => { const o = mobila('bookcaseOpen'); o.scale.setScalar(0.75); return grup(o); },
  pian: () => topeste(grup(cutie(1.15, 0.95, 0.35, S.negru, [0, 0.475, -0.12]), cutie(1.15, 0.1, 0.42, S.negru, [0, 0.52, 0.2]), [-1, 1].map((k) => cutie(0.09, 0.5, 0.09, S.negru, [k * 0.5, 0.25, 0.34])), cutie(1, 0.03, 0.26, S.toc, [0, 0.58, 0.24]), sir(9, (i) => cutie(0.05, 0.04, 0.15, S.negru, [-0.42 + i * 0.105, 0.6, 0.19])))),
};
const LOCURI = [[-0.19, -0.2], [0.19, -0.2], [-0.19, 0.22], [0.19, 0.22], [0, 0.4]], SUS = 3, BUTON = { x: 1010, y: 330, r: 66 }, APROAPE = [[-0.4, 3.9, 17], [-0.4, 1.6, 0]];
const bulinele = (n, plin, r = 9) => Array.from({ length: n }, (_, i) => `<circle cx="${(i - (n - 1) / 2) * r * 2.7}" r="${r}" fill="${i < plin ? '#ffc42e' : '#fff'}" stroke="#23404a" stroke-width="3.5"/>`).join('');
export function drumurile(A) {
  const { L, svg, scena, facut } = A, F = facut.lift, nr = cifre(A), S1 = strat(A), B = banc(A, { tavan: 3, sus: 0.5, perete: 2.2, aproape: 190, rezerva: 120 }), fel = amesteca(MUTARI)[0];
  locuit(A);
  A.priveste(...APROAPE);
  F.pune(nivel(0));
  let inauntru = [], tinut = null, peButon = false, liber = false;
  const loc = B.loc(1.1, 1.3, 1, 2.45, 0.75, 1.9), piese = fel.map((f, i) => {
    const p = B.vino(grup(FACE[f](), prinde(1.1, 1.1, 0.7, [0, 0.5, 0])), -4.3 + i * (fel.length > 4 ? 1.35 : 1.7), 0.03, 4.4, i, 1);
    if (f === 'urs') p.children[0].scale.setScalar(0.85);
    S1.el.insertAdjacentHTML('beforeend', `<g>${bulinele(GREU[f], GREU[f])}</g>`);
    const semn = { el: S1.el.lastElementChild, unde: () => p.position.clone().add(V(0, -0.12, 0.55)) };
    S1.lista.push(semn);
    return Object.assign(p, { fel: f, semn });
  });
  // Cât duce liftul: patru locuri goale, deasupra ușii. Când sunt prea multe, se înroșesc.
  S1.el.insertAdjacentHTML('beforeend', '<g></g>');
  const cantar = { el: S1.el.lastElementChild, unde: () => V(2.45, F.y + 1.75, 2.3) };
  S1.lista.push(cantar);
  const scrie = () => { const g = greutatea(inauntru.map((p) => p.fel)); cantar.el.innerHTML = `<rect x="${-14 - 16 * Math.max(INCAPE, g)}" y="-24" width="${28 + 32 * Math.max(INCAPE, g)}" height="48" rx="24" fill="${g > INCAPE ? '#f3a19a' : '#fff'}" stroke="#23404a" stroke-width="4"/>${bulinele(Math.max(INCAPE, g), g, 12)}`; };
  scrie();
  S1.el.insertAdjacentHTML('beforeend', `<g transform="translate(${BUTON.x} ${BUTON.y})"><g><circle r="${BUTON.r}" fill="#fff" stroke="#23404a" stroke-width="5"/>${sageata(1, 0, 1.25)}</g></g>`);
  const buton = S1.el.lastElementChild.firstElementChild;
  const prea = () => greutatea(inauntru.map((p) => p.fel)) > INCAPE, cere = () => { liber = true; A.cere('incarca', 'bloc-incape'); };
  function aseaza() { inauntru.forEach((p, i) => gsap.to(p.position, { x: 2.36 + LOCURI[i][0], z: 1.5 + LOCURI[i][1], y: F.y + 0.08, duration: 0.25 })); }
  function pune(p) {
    A.sta();
    liber = false;
    const i = inauntru.length;
    p.pus = true;
    p.semn.el.setAttribute('visibility', 'hidden'); // în lift le numără cântarul
    inauntru.push(p);
    B.du(p, V(2.36 + LOCURI[i][0], F.y + 0.08, 1.5 + LOCURI[i][1]), () => {
      scrie();
      if (!prea()) { sunet.prinde(); cere(); return; }
      // Prea greu: cabina se lasă și sună, dar nu pleacă.
      sunet.sonerie();
      const u = { y: F.y };
      gsap.to(u, { y: nivel(0) - 0.09, duration: 0.12, repeat: 3, yoyo: true, onUpdate: () => F.pune(u.y), onComplete() { F.pune(nivel(0)); } });
      gsap.delayedCall(0.8, () => { liber = true; A.cere('incarca', 'bloc-prea-greu', false); });
    }, 0.6);
    gsap.to(p.scale, { x: 0.44, y: 0.44, z: 0.44, duration: 0.7, overwrite: true });
  }
  function scoate(p) {
    if (!p) return;
    inauntru = inauntru.filter((o) => o !== p);
    p.pus = false;
    p.semn.el.setAttribute('visibility', 'visible');
    gsap.killTweensOf(p.position);
    gsap.killTweensOf(p.scale);
    sunet.ia();
    B.muta.inapoi(p);
    gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
    scrie();
    aseaza();
    A.atins();
  }
  function pleaca() {
    gsap.fromTo(buton, { scale: 1 }, { scale: 0.86, svgOrigin: '0 0', duration: 0.1, repeat: 1, yoyo: true });
    if (!inauntru.length) { sunet.boing(); return; }
    if (prea()) { sunet.sonerie(); A.cere('incarca', 'bloc-prea-greu', false); return; }
    A.sta();
    liber = false;
    const duse = inauntru, u = { y: F.y };
    inauntru = [];
    duse.forEach((p) => { gsap.killTweensOf(p.position); F.cabina.attach(p); });
    A.priveste([1.4, 5.2, 21], [1, 3.6, 0], 1.2);
    const merge = (y, gata) => gsap.to(u, { y, duration: 1.5, ease: 'power1.inOut', onUpdate: () => { F.pune(u.y); sunet.bucla('motor', 0.25); }, onComplete: gata });
    merge(nivel(SUS), () => {
      sunet.sonerie();
      A.bine(V(2.5, nivel(SUS) + 0.8, 2.6));
      duse.forEach((p, i) => gsap.to(p.position, { x: -1.4, duration: 0.6, delay: i * 0.18, onComplete() { p.removeFromParent(); } }));
      gsap.delayedCall(0.8 + duse.length * 0.18, () => {
        scrie();
        if (piese.some((p) => !p.pus)) { A.priveste(...APROAPE, 1.4); merge(nivel(0), cere); return; }
        S1.el.setAttribute('visibility', 'hidden');
        const a = { k: 0 };
        sunet.lumina();
        gsap.to(a, { k: 0.9, duration: 0.5, onUpdate: () => facut.panouri[SUS].aprinde(a.k) });
        gsap.delayedCall(0.8, () => A.bravo('bloc-carat', 3));
      });
    });
  }
  // Piesa pornită spre lift; dacă e deja prea greu, întâi se scoate ceva.
  B.seteaza(piese, [loc], (p) => { if (prea()) { B.muta.inapoi(p); sunet.sonerie(); A.cere('incarca', 'bloc-prea-greu', false); } else pune(p); });
  gsap.delayedCall(1, cere);
  const laButon = (e) => { const p = punctSvg(svg, e.clientX, e.clientY); return Math.hypot(p.x - BUTON.x, p.y - BUTON.y) < BUTON.r + 8; };
  const dinLift = (e) => { const p = L.ceAtinge(e, inauntru, 0); if (p) return p; const q = punctSvg(svg, e.clientX, e.clientY), c = L.peEcran(loc); return inauntru.length && Math.hypot(q.x - c.x, q.y - c.y) < 80 ? inauntru.at(-1) : null; };
  return {
    cadru(s, timp) { B.cadru(s, timp); loc.visible = liber && !prea(); nr.cadru(); S1.cadru(); },
    jos(e) { peButon = laButon(e); tinut = peButon ? null : dinLift(e); if (!peButon && !tinut) B.muta.jos(e); },
    misca(e) { if (!peButon && !tinut) B.muta.misca(e); },
    sus(e) {
      const p = tinut, b = peButon, rupt = e.type === 'pointercancel';
      tinut = null; peButon = false;
      if (b) { if (!rupt && laButon(e)) pleaca(); return; }
      if (p) { if (!rupt) { scoate(p); A.cere('incarca', 'bloc-incape', false); } return; }
      B.muta.sus(e);
    },
    arata() { if (prea()) arataMana(L.peEcran(inauntru.at(-1))); else if (inauntru.length && !B.libere().length) arataMana(BUTON); else B.arata(); },
    pas() {
      const ce = pasLift(inauntru.map((p) => p.fel), B.libere().map((p) => p.fel));
      if (ce.scoate) scoate(inauntru.at(-1)); else if (ce.pune) pune(B.libere().find((p) => p.fel === ce.pune)); else pleaca();
    },
    proba: () => ({ ...B.proba(), buton: BUTON, inauntru: inauntru.map((p) => p.fel), cantar: L.peEcran(loc) }),
  };
}
