// „Curse”, frâna pe zăpadă: pe uscat vezi cât alunecă mașina; apoi ninge și alegi de unde frânează, ca să oprească lângă omul de zăpadă.
import { creeazaLumea } from './lume.js';
import { pista, creeazaFum, ninsoare, steaguriMari, plan, F } from './pista.js';
import { masina } from './masini.js';
import { creeazaPanou, MAI } from './panou.js';
import { cutie, cilindru, bila, inel, grup, M } from './unelte.js';
import { RUNDE, oprire, franare, steaguri } from '../curse.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const DE_LA = -46; // de unde intră mașina în cadru; locul unde trebuie să oprească e la 0
const OM = 1.5; // mijlocul omului de zăpadă

// Trei bulgări, fiecare cu ce e prins de el, ca să se poată împrăștia. Nasul e spre mașină și puțin spre noi.
function omDeZapada() {
  const alb = F.zapada.clone(), carbune = F.negru;
  alb.color.set('#eef4f8');
  const jos = grup(bila(0.85, alb, [0, 0.72, 0]));
  const mijloc = grup(bila(0.6, alb), [-0.12, 0.12].map((y) => bila(0.06, carbune, [-0.42, y, 0.43])),
    [-1, 1].map((k) => cilindru(0.045, 1.1, F.trunchi, [0, 0.28, k * 0.95], 'z', 0.03, 8).rotateX(k * 0.45)));
  const sus = grup(bila(0.43, alb), cilindru(0.075, 0.5, F.portocaliu, [-0.52, 0, 0.26], 'x', 0.01, 12).rotateX(0.45), [[-0.38, 0.13, 0.04], [-0.2, 0.13, 0.35]].map((p) => bila(0.055, carbune, p)),
    inel(0.36, 0.1, F.rosu, [0, -0.36, 0], [Math.PI / 2, 0, 0]), cilindru(0.5, 0.06, M.negru, [0, 0.34, 0], 'y', 0.5, 24), cilindru(0.32, 0.46, M.negru, [0, 0.58, 0], 'y', 0.3, 24));
  mijloc.position.y = 1.72;
  sus.position.y = 2.55;
  return Object.assign(grup(jos, mijloc, sus), { bulgari: [jos, mijloc, sus] });
}

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 700, umbre: 34, cer: '#bfe3f2', podeaGoala: false }), { T, scena, ochi, tinta } = L;
  const V = RUNDE[runda].viteza, uscat = oprire(V), bun = oprire(V, 'iarna'), fum = creeazaFum(scena), fulgi = ninsoare(scena, 52);
  const drumuri = { asfalt: pista({ lungime: 120, poarta: false }), iarna: pista({ lungime: 120, poarta: false, iarna: true }) };
  // Linia roșie: de aici frânează pe uscat. Cutiile spun unde trebuie să oprească.
  const linie = grup(plan(0.5, 11.4, F.rosu, 0, 0.02, 0), cutie(0.14, 3, 0.14, F.alb, [0, 1.5, -7]), cutie(0.12, 1.1, 1.1, F.rosu, [0, 3, -7], [Math.PI / 4, 0, 0]));
  linie.position.x = -uscat;
  const cutii = grup([[0, -1], [0, 0], [0, 1], [1, -0.5], [1, 0.5]].map(([rand, k]) => cutie(0.92, 0.92, 0.92, F.carton, [0.9, 0.47 + rand * 0.93, k * 0.97])));
  const g = masina('berlina'), auto = grup(g), roti = [], caroserie = g.getObjectByName('caroserie'), pe = arc(9, 0.35);
  g.traverse((o) => { if (o.userData.roata) roti.push(o); });
  const bot = new T.Box3().setFromObject(g).max.x;
  scena.add(drumuri.asfalt, drumuri.iarna, linie, cutii, auto);
  let stare = 'asteapta', loc = 'asfalt', t = 0, x = DE_LA, frana = uscat, dupa = null, ales = null, locuri = [], dungi = [], om = null, lovit = false, prag = 0, franeaza = false;

  const panou = creeazaPanou(svg, { start, incheie });
  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  // `x` e botul mașinii. Cu roțile blocate pe jumătate, alunecă: se învârt mai încet decât merge.
  function pune(nou) { roti.forEach((o) => { o.rotation.z -= ((nou - x) * (franeaza && loc === 'iarna' ? 0.25 : 1)) / o.userData.roata; }); x = nou; auto.position.x = x - bot; }
  const arunca = (o) => { gsap.killTweensOf([o.position, o.rotation, o.scale]); o.removeFromParent(); o.traverse((q) => q.geometry?.dispose()); };
  const sterge = (lista) => { lista.forEach(arunca); lista.length = 0; };
  // Cât a alunecat, ca o fâșie pe drum, până la locul de oprire.
  function fasie(l, m, z) { const o = plan(l, 1.1, m, -l / 2, 0.03, z); scena.add(o); dungi.push(o); gsap.from(o.scale, { x: 0.01, duration: 0.5, ease: 'power2.out' }); }
  function vine(deUnde, gataAcum) { frana = deUnde; t = (DE_LA + frana) / V; dupa = gataAcum; lovit = false; franeaza = false; pune(DE_LA); stare = 'merge'; }
  function peDrum(care) {
    loc = care;
    const nins = loc === 'iarna';
    drumuri.asfalt.visible = linie.visible = cutii.visible = !nins;
    drumuri.iarna.visible = nins;
    fulgi.vizibil(nins);
    scena.background.set(nins ? '#c3d3de' : '#bfe3f2');
    fum.culoare(nins ? '#ffffff' : '#f4f3ef');
  }
  function omNou() {
    if (om) { om.bulgari.forEach((q) => gsap.killTweensOf([q.position, q.rotation])); arunca(om); }
    om = omDeZapada();
    om.position.x = OM;
    scena.add(om);
  }

  function deLaCapat() {
    sterge(dungi); sterge(locuri);
    fum.sterge(); panou.stinge();
    ales = null;
    if (om) om.visible = false;
    peDrum('asfalt');
    locuri = steaguriMari(steaguri(bun, Math.floor(Math.random() * 3)).map((d) => -d), 0.42);
    // Stâlpii albi nu s-ar vedea pe zăpadă.
    locuri.forEach((o) => { o.visible = false; o.traverse((q) => { if (q.material === F.alb) q.material = F.trunchi; }); scena.add(o); });
    // Încap cele trei steaguri și omul de zăpadă; drumul stă sub mijlocul ecranului.
    gsap.killTweensOf([ochi.position, tinta]);
    const w = Math.max(26, 9 - locuri[2].metri), mijloc = 5 - w / 2;
    ochi.position.set(mijloc, w * 0.42, w * 1.12);
    tinta.set(mijloc, w * 0.03, 0);
    L.lumineaza(mijloc);
    pune(DE_LA);
    voce.spune('curse-nea-uscat');
    gsap.delayedCall(1.4, () => vine(uscat, () => {
      fasie(uscat, F.galben, 3.4);
      sunet.lumina();
      gsap.delayedCall(1.6, () => panou.clipeste(ninge));
    }));
  }
  // Aceeași mașină, aceeași viteză, același loc de oprire; doar că a nins.
  function ninge() {
    peDrum('iarna');
    omNou();
    pune(DE_LA);
    gsap.delayedCall(0.8, () => locuri.forEach((o, i) => gsap.delayedCall(i * 0.2, () => { o.visible = true; gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, ease: 'back.out(1.6)' }); sunet.ia(); })));
    gsap.delayedCall(1.7, () => cere('alege', 'curse-nea'));
  }
  // Steagul ales sare și lasă pe drum linia de frânare.
  function alege(o) {
    if (o === ales) return;
    const prima = !ales;
    ales = o;
    locuri.forEach((q) => { gsap.killTweensOf(q.scale); gsap.to(q.scale, { x: q === o ? 1.25 : 0.85, y: q === o ? 1.25 : 0.85, z: 1, duration: 0.35, ease: 'back.out(2)' }); });
    sunet.prinde();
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
    panou.numara(() => vine(-ales.metri, laOprire));
  }
  // Bulgării sar care încotro, dar rămân întregi: din ei se poate face altul.
  function loveste() {
    lovit = true;
    sunet.poc(); sunet.buf(); sunet.hihi();
    for (let i = 0; i < 14; i++) fum.pufai({ x: OM + Math.random(), z: (Math.random() - 0.5) * 2, jos: Math.random() * 2 }, 1.3);
    // Camera se duce puțin după ei, apoi arată tot drumul.
    gsap.to([ochi.position, tinta], { x: '+=9', duration: 1.1, ease: 'power2.out' });
    om.bulgari.forEach((q, i) => {
      const raza = [0.72, 0.55, 0.42][i];
      gsap.to(q.position, { x: `+=${6 + i * 2}`, z: [-3.4, 3.2, -1.6][i], duration: 1.3, ease: 'power2.out' });
      gsap.timeline().to(q.position, { y: i ? 2.6 + i * 0.7 : 0.8, duration: 0.4, ease: 'power2.out' }).to(q.position, { y: i ? raza : 0, duration: 0.7, ease: 'bounce.out' });
      if (i) gsap.to(q.rotation, { z: -Math.PI * 2 - 0.5 * i, duration: 1.3, ease: 'power2.out' });
    });
  }
  function laOprire() {
    stare = 'asteapta';
    const ghicit = Math.abs(ales.metri + bun) < 0.01;
    gsap.delayedCall(0.4, () => {
      voce.spune(ghicit ? 'curse-nea-da' : 'curse-nea-nu', false);
      if (ghicit) { rundaGata(svg); [auto, om].forEach((o) => gsap.to(o.position, { y: 0.5, duration: 0.18, repeat: 3, yoyo: true, ease: 'power2.out' })); } else { sunet.claxon(); raspunsBun(); }
    });
    // Una lângă alta: cât a alunecat pe uscat și cât alunecă pe zăpadă, până în același loc.
    if (lovit) {
      // Încap fâșia întreagă și mașina, oricât de departe a ajuns.
      const st = -bun - 2, dr = auto.position.x + 4, w = Math.max(26, (dr - st) * 1.3), x = (st + dr) / 2, cum = { x, delay: 1.8, duration: 0.9, ease: 'power2.inOut' };
      gsap.to(ochi.position, { ...cum, y: w * 0.42, z: w * 1.12 });
      gsap.to(tinta, { ...cum, y: w * 0.03 });
    }
    gsap.delayedCall(2.8, () => { fasie(bun, F.albastru, 4.9); sunet.sus(); });
    gsap.delayedCall(5.4, () => { panou.apare('#iar'); panou.apare('#mai'); sunet.ia(); cere('final', 'curse-iar'); });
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
      if (inainte < 0 && t >= 0) { if (loc === 'iarna') sunet.fas(); else sunet.scrasnet(); }
      const p = t < 0 ? { x: V * t, v: V } : franare(V, t, loc);
      franeaza = t >= 0 && p.v > 0;
      pune(p.x - frana);
      // Pe zăpadă, coada se leagănă puțin cât alunecă.
      auto.rotation.y = loc === 'iarna' && franeaza ? Math.sin(t * 5) * 0.05 * Math.min(1, p.v / 4) : 0;
      sunet.bucla('motor', t < 0 ? 0.25 + V / 45 : 0.12);
      prag += s;
      if (franeaza && p.v > 1 && prag > 0.06) { prag = 0; for (const z of [-0.8, 0.8]) fum.pufai({ x: x - 3.4, z }, loc === 'iarna' ? 0.7 : 0.4); }
      if (loc === 'iarna' && !lovit && x > OM - 0.75) loveste();
      if (p.v <= 0) { stare = 'asteapta'; franeaza = false; dupa(); }
    }
    caroserie.rotation.z = pe.pas(s, franeaza ? (loc === 'iarna' ? -0.01 : -0.022) : 0);
    fum.cadru(s);
    if (loc === 'iarna') fulgi.cadru(s, tinta);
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
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare, t, x, lovit, locuri: locuri.map((o) => ({ bun: Math.abs(o.metri + bun) < 0.01, metri: o.metri, ...L.peEcran(o) })) }),
  };
}
