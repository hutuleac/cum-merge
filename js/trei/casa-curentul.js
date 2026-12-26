// Etapa 10: curentul. Întâi se oprește, apoi se leagă firul bun, dus și întors; la pornire curge în cerc și becul se aprinde.
import { T, S, grup, cutie, prinde, bila, mutaPiese, vino, zboara } from './santier.js';
import { FUND, DRUM_CURENT, firele, firNou, tabloul, becul, lampi, faraUmbra } from './casa-interior.js';
import { ursul } from './casa-urs.js';
import { CURENT, FIRE, ETAJ, seAprinde } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), { goluri: G, bec: BC, tablou: TB } = CURENT;
const lung = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
// Punctul de la partea `k` (0…1) din drum.
function peDrum(p, k) { let r = k * lung(p); for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (r <= d) return [p[i - 1][0] + ((p[i][0] - p[i - 1][0]) * r) / d, p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * r) / d]; r -= d; } return p.at(-1); }

export function curentul(A) {
  const { L, scena, bucati, facut, voce } = A, tb = tabloul(), bec = becul(BC.x, BC.y, FUND + 0.1), urs = ursul(), puse = {}, camere = facut.lampi ?? lampi();
  let piese = [], tinte = [], pePus = null, curge = 0;
  tb.pune(true, 0);
  scena.add(...faraUmbra(firele(false), tb, bec), urs);
  if (!facut.lampi) scena.add(camere);
  urs.position.set(-0.3, ETAJ, 0.9);
  // Curentul: scântei mici care merg pe fire, de la tablou la bec și înapoi.
  const drum = [...DRUM_CURENT.dus, ...DRUM_CURENT.intors], aur = new T.MeshBasicMaterial({ color: '#ffe26a' }), electroni = Array.from({ length: 14 }, (_, i) => { const o = bila(0.07, aur); o.castShadow = false; o.visible = false; scena.add(o); return Object.assign(o, { k: i / 14 }); });
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte.filter((t) => !t.plin), pus: (p) => pePus(p), sus: ETAJ + 0.5, tavan: 6, perete: 1.6, rezerva: 100, aproape: 150 });
  A.priveste([1.6, 5.2, 21], [-0.2, 3.2, 0]);
  A.fata(1);
  gsap.delayedCall(0.6, () => A.priveste([1.5, 4.95, 9.6], [1.45, 4.85, 0], 1.7));
  gsap.delayedCall(2.2, () => A.cere('opreste', 'casa-opreste'));

  function apasa() {
    A.sta();
    sunet.clic();
    if (!Object.keys(puse).length) { tb.pune(false); gsap.delayedCall(0.8, primul); return; }
    porneste();
  }
  const loc = ({ de, pana, y }) => { const c = cutie(pana - de, 0.3, 0.3, S.loc), o = grup(c); c.castShadow = false; o.position.set((de + pana) / 2, y, FUND + 0.06); scena.add(o); return o; };
  const adu = (fel, x, i) => { const o = grup(firNou(fel)); o.add(prinde(0.95, 0.75, 0.6)); return Object.assign(vino(scena, o, x, ETAJ + 0.22, 1.9, i, 1.25), { fel }); };

  // ---- a. ce duce curentul ----
  function primul() {
    const t = loc(G[0]);
    tinte = [t];
    piese = amesteca(Object.keys(FIRE)).map((fel, i) => adu(fel, 0.75 + i * 1, i));
    pePus = (p) => {
      A.sta();
      t.visible = false;
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
      zboara(p, V(t.position.x, t.position.y, FUND + 0.06), 0.6, 0.3);
      gsap.delayedCall(0.7, () => {
        sunet.prinde();
        if (FIRE[p.fel]) { p.pus = t.plin = true; puse.dus = p.fel; bucati.scantei(t.position.clone().setZ(FUND + 0.4)); piese.forEach((o) => { if (o !== p) gsap.to(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => A.sterge(o) }); }); gsap.delayedCall(0.8, inapoi); return; }
        // Curentul vine până aici și se oprește.
        proba(0.31, () => { sunet.boing(); gsap.to(urs.casca.rotation, { z: 0.35, duration: 0.2, repeat: 3, yoyo: true }); gsap.to(p.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 0.4 }); muta.inapoi(p); t.visible = true; A.cere('fir', 'casa-nufir', false); });
      });
    };
    A.cere('fir', 'casa-fir');
  }
  // Pornește tabloul o clipă: scânteile ajung până la `cat` din drum, apoi se sting.
  function proba(cat, dupa) {
    tb.pune(true);
    sunet.clic();
    const u = { k: 0 };
    electroni.slice(0, 5).forEach((o) => { o.visible = true; });
    gsap.to(u, { k: cat, duration: 0.9, ease: 'none', onUpdate: () => electroni.slice(0, 5).forEach((o, i) => { const [x, y] = peDrum(DRUM_CURENT.dus, Math.max(0, u.k * 1 - i * 0.04)); o.position.set(x, y, FUND + 0.14); }), onComplete() { sunet.pufait(); bucati.praf(electroni[0].position.clone(), { cat: 10, raza: 0.1, marime: 0.5, culoare: '#8b8f92', tare: 0.7 }); electroni.forEach((o) => { o.visible = false; }); } });
    gsap.delayedCall(1.7, () => { tb.pune(false); dupa(); });
  }

  // ---- b. curentul se și întoarce ----
  function inapoi() {
    const t = loc(G[1]);
    tinte = [t];
    piese = [adu('albastru', 1.75, 0)];
    pePus = (p) => {
      A.sta();
      t.visible = false;
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.5 });
      zboara(p, V(t.position.x, t.position.y, FUND + 0.06), 0.6, 0.3);
      gsap.delayedCall(0.7, () => { sunet.prinde(); p.pus = t.plin = true; puse.intors = 'cupru'; bucati.scantei(t.position.clone().setZ(FUND + 0.4)); gsap.delayedCall(0.6, () => A.cere('porneste', 'casa-porneste')); });
    };
    A.cere('intoarce', 'casa-intors');
  }

  // ---- c. se aprinde ----
  function porneste() {
    tb.pune(true);
    if (!seAprinde(puse, true)) return;
    curge = 1;
    electroni.forEach((o) => { o.visible = true; });
    L.cerul.vreme('amurg', 2.4);
    gsap.delayedCall(1, () => {
      sunet.lumina();
      const u = { k: 0 };
      gsap.to(u, { k: 1, duration: 0.5, ease: 'back.out(3)', onUpdate: () => bec.aprinde(u.k) });
      A.bine(V(BC.x, BC.y, 0));
      voce.spune('casa-becuri', false);
      urs.sare();
      camere.lampi[0].lumineaza(0.8);
    });
    gsap.delayedCall(3.6, () => {
      A.priveste([1.4, 5, 21], [-0.3, 3.2, 0], 2.2);
      L.cerul.vreme('noapte', 2.5);
      camere.lampi.slice(1).forEach((l, i) => gsap.delayedCall(1.2 + i * 0.5, () => { sunet.lumina(); const u = { k: 0 }; gsap.to(u, { k: 0.9, duration: 0.4, onUpdate: () => l.lumineaza(u.k) }); }));
      gsap.delayedCall(2.8, () => A.bravo('casa-becuri', 2.6));
    });
  }

  const laTablou = (s) => s === 'opreste' || s === 'porneste';
  return {
    cadru(s, timp) {
      S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4);
      tb.scale.setScalar(laTablou(A.stare) ? 1 + 0.07 * Math.sin(timp * 6) : 1);
      if (curge) electroni.forEach((o) => { o.k = (o.k + s * 0.16) % 1; const [x, y] = peDrum(drum, o.k); o.position.set(x, y, FUND + 0.14); });
    },
    jos(e) { if (laTablou(A.stare)) { if (L.ceAtinge(e, [tb], 170)) apasa(); } else muta.jos(e); },
    misca: (e) => muta.misca(e), sus: (e) => muta.sus(e),
    arata(stare) { if (laTablou(stare)) { arataMana(L.peEcran(tb)); return; } const p = piese.filter((o) => !o.pus); arataMana(L.peEcran(p[Math.floor(Math.random() * p.length)]), L.peEcran(tinte[0])); },
    pas(stare) { if (laTablou(stare)) apasa(); else pePus(piese.find((p) => !p.pus && (stare === 'intoarce' || FIRE[p.fel]))); },
    proba: () => ({ ...(laTablou(A.stare) && { gest: L.peEcran(tb) }), piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: tinte.map((t) => ({ plin: !!t.plin, ...L.peEcran(t) })) }),
  };
}
