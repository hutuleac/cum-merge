// „Curse”, runda cu frâna: vine încet și oprește; vine de două ori mai repede: unde oprește?
import { creeazaLumea } from './lume.js';
import { pista, creeazaFum, steaguriMari, plan, F } from './pista.js';
import { masina } from './masini.js';
import { creeazaPanou, MAI } from './panou.js';
import { cutie, grup } from './unelte.js';
import { RUNDE, oprire, franare, steaguri } from '../curse.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const DE_LA = -46; // de unde intră mașina în cadru

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 700, umbre: 34, cer: '#bfe3f2', podeaGoala: false }), { T, scena, ochi, tinta } = L;
  const R = RUNDE[runda], incet = oprire(R.incet), bun = oprire(R.repede), fum = creeazaFum(scena);
  // Linia roșie: de aici frânează.
  const linie = grup(plan(0.5, 11.4, F.rosu, 0, 0.02, 0), cutie(0.14, 3, 0.14, F.alb, [0, 1.5, -7]), cutie(0.12, 1.1, 1.1, F.rosu, [0, 3, -7], [Math.PI / 4, 0, 0]));
  scena.add(pista({ lungime: 120, poarta: false }), linie);
  const g = masina('berlina'), auto = grup(g), roti = [], caroserie = g.getObjectByName('caroserie'), pe = arc(9, 0.35);
  g.traverse((o) => { if (o.userData.roata) roti.push(o); });
  const bot = new T.Box3().setFromObject(g).max.x;
  scena.add(auto);
  let stare = 'asteapta', viteza = 0, t = 0, x = DE_LA, dupa = null, ales = null, locuri = [], cutii = [], dungi = [], lovit = false, prag = 0, franeaza = false;

  const panou = creeazaPanou(svg, { start, incheie });
  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  // `x` e botul mașinii.
  function pune(nou) { roti.forEach((o) => { o.rotation.z -= (nou - x) / o.userData.roata; }); x = nou; auto.position.x = x - bot; }
  const sterge = (lista) => { lista.forEach((o) => { gsap.killTweensOf([o.position, o.rotation, o.scale]); o.removeFromParent(); o.traverse((q) => q.geometry?.dispose()); }); lista.length = 0; };
  // Fâșia de drum făcută la frânare, desenată din bucăți cât prima oprire.
  function fasie(i, m, z) { const o = plan(incet - 0.25, 1.1, m, (i + 0.5) * incet, 0.03, z); scena.add(o); dungi.push(o); gsap.from(o.scale, { x: 0.01, duration: 0.45, ease: 'power2.out' }); return o; }
  function vine(v, gataAcum) { viteza = v; t = DE_LA / v; dupa = gataAcum; lovit = false; pune(DE_LA); stare = 'merge'; }

  function deLaCapat() {
    sterge(cutii); sterge(dungi); sterge(locuri);
    fum.sterge(); panou.stinge();
    ales = null;
    locuri = steaguriMari(steaguri(bun, Math.floor(Math.random() * 3)), 0.42);
    locuri.forEach((o) => { o.visible = false; scena.add(o); });
    // Încap linia de frânare, cele trei steaguri și mașina oprită; drumul stă sub mijlocul ecranului.
    const w = Math.max(24, locuri[2].metri + 9), mijloc = w / 2 - 4;
    ochi.position.set(mijloc, w * 0.42, w * 1.12);
    tinta.set(mijloc, w * 0.03, 0);
    L.lumineaza(mijloc);
    pune(DE_LA);
    voce.spune('curse-frana-incet');
    gsap.delayedCall(1.6, () => vine(R.incet, () => {
      fasie(0, F.galben, 3.4);
      sunet.lumina();
      gsap.delayedCall(1.5, () => {
        gsap.to({}, { duration: 1.6, onStart: () => sunet.vruum(), onUpdate() { const u = this.progress(); pune(incet + (DE_LA - incet) * u * u); } });
        gsap.delayedCall(1.2, () => locuri.forEach((o, i) => gsap.delayedCall(i * 0.2, () => { o.visible = true; gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, ease: 'back.out(1.6)' }); sunet.ia(); })));
        gsap.delayedCall(2, () => cere('alege', 'curse-frana'));
      });
    }));
  }
  // Cutiile de carton stau unde crede copilul că oprește mașina.
  function alege(o) {
    if (o === ales) return;
    const prima = !ales;
    ales = o;
    sterge(cutii);
    [[0, -1], [0, 0], [0, 1], [1, -0.5], [1, 0.5]].forEach(([rand, k], i) => {
      const c = cutie(0.92, 0.92, 0.92, F.carton, [o.metri + 0.62, 0.47 + rand * 0.93, k * 0.97]);
      scena.add(c);
      cutii.push(c);
      gsap.from(c.position, { y: 7, duration: 0.5, delay: i * 0.07, ease: 'bounce.out' });
    });
    sunet.prinde();
    gsap.delayedCall(0.4, sunet.lemn);
    if (!prima) { indiciu.atins(); return; }
    stare = 'asteapta';
    indiciu.opreste();
    gsap.delayedCall(0.9, () => { panou.apare('#semafor'); cere('semafor', 'curse-semafor'); });
  }
  function start() {
    if (stare !== 'semafor') return;
    stare = 'asteapta';
    indiciu.opreste();
    voce.taci();
    sunet.porneste();
    panou.numara(() => vine(R.repede, laOprire));
  }
  function loveste() {
    lovit = true;
    sunet.poc(); sunet.buf(); sunet.hihi();
    cutii.forEach((c, i) => {
      gsap.to(c.position, { x: `+=${5 + Math.random() * 7}`, z: (i - 2) * 1.9 + (Math.random() - 0.5), duration: 1.1, ease: 'power2.out' });
      gsap.timeline().to(c.position, { y: 2.4 + Math.random() * 2, duration: 0.4, ease: 'power2.out' }).to(c.position, { y: 0.47, duration: 0.6, ease: 'bounce.out' });
      gsap.to(c.rotation, { z: -Math.PI * (1 + (i % 2)), y: Math.PI / 2, duration: 1, ease: 'power1.out' });
    });
  }
  function laOprire() {
    stare = 'asteapta';
    const ghicit = Math.abs(ales.metri - bun) < 0.01;
    gsap.delayedCall(0.4, () => {
      voce.spune(ghicit ? 'curse-frana-da' : 'curse-frana-nu', false);
      if (ghicit) { rundaGata(svg); gsap.to(auto.position, { y: 0.5, duration: 0.18, repeat: 3, yoyo: true, ease: 'power2.out' }); } else { sunet.claxon(); raspunsBun(); }
    });
    // Numărăm: prima oprire a fost o bucată; acum sunt patru.
    for (let i = 0; i < 4; i++) gsap.delayedCall(3 + i * 0.95, () => { fasie(i, i % 2 ? F.portocaliu : F.galben, 4.9); sunet.ia(); voce.spune(`nr-${i + 1}`, false); });
    gsap.delayedCall(7.2, () => voce.spune('curse-frana-patru', false));
    gsap.delayedCall(9.8, () => { panou.apare('#iar'); panou.apare('#mai'); sunet.ia(); cere('final', 'curse-iar'); });
  }
  function incheie(iar) {
    if (stare !== 'final') return;
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    if (!iar) { gata(); return; }
    panou.dispare('#iar'); panou.dispare('#mai');
    panou.clipeste(deLaCapat);
  }

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    if (stare === 'merge') {
      const inainte = t;
      t += s;
      if (inainte < 0 && t >= 0) { sunet.scrasnet(); }
      const p = t < 0 ? { x: viteza * t, v: viteza } : franare(viteza, t);
      pune(p.x);
      franeaza = t >= 0 && p.v > 0;
      sunet.bucla('motor', t < 0 ? 0.25 + viteza / 45 : 0.12);
      prag += s;
      if (t >= 0 && p.v > 1 && viteza > 15 && prag > 0.05) { prag = 0; for (const z of [-0.8, 0.8]) fum.pufai({ x: x - 3.4, z }, 0.8); }
      if (cutii.length && !lovit && p.x > ales.metri + 0.2) loveste();
      if (p.v <= 0) { stare = 'asteapta'; dupa(); }
    }
    // La oprire, caroseria mai dă o dată înapoi pe arcuri.
    caroserie.rotation.z = pe.pas(s, franeaza ? -0.022 : 0);
    fum.cadru(s);
    L.deseneaza();
  }
  let deget = null; // ultimul pus, ca la `cursa.js`
  svg.onpointerdown = (e) => { deget = e.pointerId; indiciu.atins(); };
  svg.onpointercancel = (e) => { if (e.pointerId === deget) deget = null; };
  svg.onpointerup = (e) => {
    if (e.pointerId !== deget) return;
    deget = null;
    if (panou.atinge(e)) return;
    if (stare === 'alege' || stare === 'semafor') { const o = L.ceAtinge(e, locuri, 130); if (o) alege(o); }
  };
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'alege') arataMana(L.peEcran(locuri[Math.floor(Math.random() * 3)]));
      else if (stare === 'semafor') arataMana(panou.semafor());
      else if (stare === 'final') arataMana(MAI);
    },
  });
  deLaCapat();
  gsap.ticker.add(cadru);
  return {
    pas() {
      if (stare === 'alege') alege(locuri[Math.floor(Math.random() * 3)]);
      else if (stare === 'semafor') start();
      else if (stare === 'final') incheie(false);
    },
    opreste() { gsap.ticker.remove(cadru); indiciu.opreste(); svg.onpointerdown = svg.onpointerup = svg.onpointercancel = null; L.inchide(); },
    // Pentru probe automate.
    stare: () => ({ stare, t, x, lovit, locuri: locuri.map((o) => ({ bun: Math.abs(o.metri - bun) < 0.01, metri: o.metri, ...L.peEcran(o) })) }),
  };
}
