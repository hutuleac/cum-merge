// „Curse”, cine ajută: arde o casă sau gonește o mașină; alegi poliția sau pompierii, iar cine e ales pleacă pe loc.
// Dacă nu e cine trebuie, ajunge și el, dar nu poate ajuta; vine și cealaltă.
import { creeazaLumea } from './lume.js';
import { pista, creeazaFum } from './pista.js';
import { masina, clipeste } from './masini.js';
import { creeazaPanou, MAI } from './panou.js';
import { grup } from './unelte.js';
import { creeazaFocul } from './foc.js';
import { RUNDE, pilotul, simuleaza, turatie, prinde, GOANA } from '../curse.js';
import { amesteca } from '../logica.js';
import { creeazaIndiciu } from '../indiciu.js';
import { arataMana, ascundeMana } from '../mana.js';
import { arc } from '../dinamica.js';
import * as sunet from '../sunet.js';
import { glas } from '../glas.js';
import { raspunsBun, rundaGata } from '../sarbatoare.js';

const CASA = 126, IN_FATA = { politie: 118, pompieri: 110 }, POTRIVIT = { foc: 'pompieri', goana: 'politie' }, CERE = { foc: 'curse-cine-stinge', goana: 'curse-cine-prinde' };
const BANDA = { politie: -3.7, pompieri: 0, g80: 3.7 }; // cea care gonește trece chiar prin fața noastră

export function porneste(svg, panza, { voce, gata, runda }) {
  const L = creeazaLumea(svg, panza, { departe: 700, umbre: 34, cer: '#bfe3f2', podeaGoala: false }), { T, scena, ochi, tinta } = L;
  const probleme = amesteca(RUNDE[runda].probleme), fum = creeazaFum(scena), focul = creeazaFocul(scena);
  scena.add(pista({ lungime: 150, poarta: false }));
  let stare = 'asteapta', acum = 0, a_mea = null, sirena = null, iesit = false, jet = null, merge = null, trece = null, vedere = null, turat = 0, prag = 0;

  function auto(id) {
    const g = masina(id), o = grup(g), roti = [];
    g.traverse((q) => { if (q.userData.roata) roti.push(q); });
    const cutia = new T.Box3().setFromObject(g);
    o.position.z = BANDA[id];
    scena.add(o);
    return Object.assign(o, { car: id, d: pilotul(id), roti, caroserie: g.getObjectByName('caroserie'), arc: arc(9, 0.4), bot: cutia.max.x, sus: cutia.max.y, x: 0, v: 0, trage: 0 });
  }
  const politie = auto('politie'), pompieri = auto('pompieri'), fugara = auto('g80'), masini = [politie, pompieri], toate = [...masini, fugara];
  // `x` e botul mașinii.
  function pune(o, x, v = 0) { o.roti.forEach((w) => { w.rotation.z -= (x - o.x) / w.userData.roata; }); o.trage = v - o.v > 0.02 ? 0.012 : v - o.v < -0.05 ? -0.014 : 0; o.x = x; o.v = v; o.position.x = x - o.bot; }
  const asaza = (o, x) => { o.x = x; o.v = 0; o.trage = 0; o.position.set(x - o.bot, 0, BANDA[o.car]); o.rotation.set(0, 0, 0); };
  const sare = (o, cat = 0.4) => gsap.timeline().to(o.position, { y: cat, duration: 0.16, ease: 'power2.out' }).to(o.position, { y: 0, duration: 0.4, ease: 'bounce.out' });

  const panou = creeazaPanou(svg, { start() {}, incheie });
  function cere(nou, id) { stare = nou; voce.spune(id); indiciu.asteapta(); }
  const priveste = (o, t) => { ochi.position.set(...o); tinta.set(...t); L.lumineaza(t[0]); };
  const laStart = () => [[15, 6.4, 10.5], [0.5, 0.4, -0.6]];
  const laCasa = () => [[CASA - 11.5, 12, 38], [CASA - 9.5, 3.2, 0]];

  // ---- 1. problema și alegerea ----
  function problema() {
    const fel = probleme[acum];
    stare = 'asteapta'; a_mea = null; sirena = null; merge = null; trece = null; vedere = null; turat = 0;
    jet?.kill();
    gsap.killTweensOf([ochi.position, tinta, ...toate.flatMap((o) => [o.position, o.rotation])]);
    fum.sterge(); focul.sterge();
    masini.forEach((o) => { o.visible = true; asaza(o, 0); });
    fugara.visible = fel === 'goana';
    asaza(fugara, -60);
    if (fel === 'goana') {
      // Trece iar și iar, ca să se vadă cât de repede merge, până alege copilul.
      priveste(...laStart());
      trece = { t: -45 / GOANA };
      gsap.delayedCall(3, () => cere('alege', CERE.goana));
      return;
    }
    // Întâi casa, apoi camera vine la mașini.
    focul.arde(CASA);
    priveste(...laCasa());
    const [o, t] = laStart(), [ox, oy, oz] = o, [tx, ty, tz] = t;
    gsap.to(ochi.position, { x: ox, y: oy, z: oz, delay: 2, duration: 1.6, ease: 'power2.inOut' });
    gsap.to(tinta, { x: tx, y: ty, z: tz, delay: 2, duration: 1.6, ease: 'power2.inOut', onUpdate: () => L.lumineaza(tinta.x) });
    gsap.delayedCall(3.7, () => cere('alege', CERE.foc));
  }
  function alege(o) {
    if (stare !== 'alege') return;
    stare = 'asteapta';
    indiciu.opreste();
    voce.taci();
    a_mea = o;
    sunet.prinde();
    sirena = o;
    sare(o);
    gsap.delayedCall(0.7, () => { glas(o.d.id).pleaca(); if (probleme[acum] === 'foc') spreFoc(o); else urmareste(o); });
  }

  // ---- 2. focul ----
  // Merge cât arată calculul, apoi frânează și oprește în fața casei.
  function spreFoc(o) {
    const s = simuleaza(o.d, CASA), a = 8, oprit = IN_FATA[o.car];
    let t1 = 0;
    while (s.la(t1).x + s.la(t1).v ** 2 / (2 * a) < oprit) t1 += 0.01;
    const { x: x0, v: v0 } = s.la(t1);
    merge = { t: 0, pas(t) {
      const u = Math.min(t - t1, v0 / a), p = t < t1 ? s.la(t) : { x: x0 + v0 * u - (a * u * u) / 2, v: v0 - a * u };
      pune(o, p.x, p.v);
      if (t > t1 + v0 / a) { merge = null; laFoc(o); }
    } };
    vedere = () => (o.x > 84 ? laCasa() : [[o.x - 18, 6.8, o.position.z + 5.5], [o.x + 14, 1.2, o.position.z / 2]]);
  }
  function laFoc(o) {
    if (o === pompieri) { stinge(); return; }
    // Poliția a ajuns, dar nu are apă.
    sirena = null;
    nuPoate(o);
    gsap.delayedCall(1.7, () => {
      asaza(pompieri, CASA - 60);
      sirena = pompieri;
      const de = pompieri.x, drum = IN_FATA.pompieri - de;
      merge = { t: 0, pas(t) { const u = Math.min(1, t / 3.4); pune(pompieri, de + drum * (2 * u - u * u), (2 * drum * (1 - u)) / 3.4); if (u === 1) { merge = null; stinge(); } } };
    });
  }
  function stinge() {
    const cu = () => { jet = focul.stropeste({ x: pompieri.position.x + 0.5, y: pompieri.sus + 0.2, z: pompieri.position.z }); jet.then(() => { if (!iesit && probleme[acum] === 'foc') rezolvat(pompieri, 'curse-foc-da'); }); };
    gsap.delayedCall(0.5, () => { sirena = null; cu(); });
  }

  // ---- 3. goana ----
  // Mașina trece pe lângă cine așteaptă; în clipa aceea pornește urmărirea. `t0`: de unde se vede.
  function urmareste(o, t0 = -1.4) {
    const s = simuleaza(o.d, 1000), prins = prinde(o.car);
    trece = null;
    asaza(fugara, GOANA * t0);
    merge = { t: t0, pas(t) {
      pune(fugara, GOANA * t, GOANA);
      const p = s.la(Math.max(0, t));
      pune(o, p.x, p.v);
      if (t > prins + 0.35) trageLaMargine(o);
      else if (prins === Infinity && t > 6) ramane(o, t);
    } };
    vedere = () => [[o.x - 16, 6.4, o.position.z + 4.5], [o.x + 12, 0.8, o.position.z / 2]];
  }
  // Mașina cea mare nu o poate ajunge: se vede cum se depărtează, apoi pornește poliția.
  function ramane(o, t) {
    const x0 = o.x, v0 = o.v;
    merge = { t: 0, pas(u) { const w = Math.min(u, v0 / 5); pune(o, x0 + v0 * w - 2.5 * w * w, v0 - 5 * w); pune(fugara, GOANA * (t + u), GOANA); } };
    sirena = null;
    nuPoate(o);
    gsap.delayedCall(2.4, () => panou.clipeste(() => { pompieri.visible = false; sirena = politie; urmareste(politie, 2.6); const [a, b] = vedere(); priveste(a, b); }));
  }
  // Poliția trece în față și amândouă opresc la marginea drumului.
  function trageLaMargine(o) {
    const f0 = fugara.x, durata = 3.6, fx = f0 + (GOANA * durata) / 2, p0 = o.x, v0 = o.v, drum = fx + 7.5 - p0, T0 = Math.min(durata, (2.9 * drum) / v0);
    sunet.scrasnet();
    merge = { t: 0, pas(t) {
      const u = Math.min(1, t / durata), w = Math.min(1, t / T0);
      pune(fugara, f0 + GOANA * durata * (u - (u * u) / 2), GOANA * (1 - u));
      // de la viteza ei până la zero, lin, exact în locul din față
      pune(o, p0 + v0 * T0 * (w - 2 * w * w + w ** 3) + drum * (3 * w * w - 2 * w ** 3), v0 * (1 - w));
      const z = Math.min(1, Math.max(0, (o.x - o.bot * 2 - fugara.x) / 2.4)), k = z * z * (3 - 2 * z);
      o.position.z = BANDA.politie + (BANDA.g80 - BANDA.politie) * k;
      o.rotation.y = -0.16 * Math.sin(z * Math.PI);
      if (u === 1) { merge = null; o.rotation.y = 0; sirena = null; rezolvat(o, 'curse-prinsa'); }
    } };
    vedere = () => [[fugara.x + 4, 6.4, 21], [fugara.x + 1, 0.4, 0]];
  }

  // ---- 4. urmarea ----
  function nuPoate(o) {
    sunet.tuse();
    sare(o, 0.25);
    voce.spune('curse-vine-ajutor', false);
    [0, 0.2, 0.4].forEach((s) => gsap.delayedCall(s, () => fum.pufai({ x: o.position.x - 2.6, z: o.position.z }, 0.8)));
  }
  // Problema e rezolvată oricum; dacă a ales chiar mașina potrivită, sare și ea de bucurie.
  function rezolvat(o, id) {
    const ultima = acum === probleme.length - 1;
    raspunsBun();
    if (ultima) rundaGata(svg);
    sare(o, 0.5);
    if (a_mea === o) gsap.delayedCall(0.6, () => { sare(o, 0.7); sunet.hihi(); });
    if (fugara.visible) gsap.delayedCall(0.5, () => { sare(fugara, 0.2); sunet.claxon(); });
    voce.spune(id, false);
    gsap.delayedCall(2.4, () => {
      if (!ultima) { panou.clipeste(() => { acum++; problema(); }); return; }
      panou.apare('#iar'); panou.apare('#mai'); sunet.ia(); cere('final', 'curse-iar');
    });
  }
  function incheie(iar) {
    if (stare !== 'final') return;
    stare = 'asteapta';
    indiciu.opreste();
    sunet.prinde();
    if (!iar) { gata(); return; }
    panou.dispare('#iar'); panou.dispare('#mai');
    panou.clipeste(() => { acum = 0; problema(); });
  }

  function cadru(timp, dt) {
    const s = Math.min(0.05, dt / 1000);
    clipeste(timp);
    focul.cadru(s);
    if (trece) {
      const inainte = trece.t;
      trece.t += s;
      if (inainte < -0.5 && trece.t >= -0.5) sunet.treceMasina();
      if (trece.t > 5) trece.t = -45 / GOANA;
      const x = GOANA * trece.t;
      if (x < fugara.x) asaza(fugara, x); else pune(fugara, x, GOANA);
    }
    if (merge) { merge.t += s; merge.pas(merge.t); }
    const cine = merge && [politie, pompieri].find((o) => o.v > 0.5);
    turat = cine ? turatie(cine.v) : Math.max(0, turat - s);
    if (turat > 0.02) sunet.bucla('motor', turat);
    if (sirena) sunet.bucla('sirena', timp % 0.8 < 0.4 ? 0.65 : 1);
    prag += s;
    if (prag > 0.06 && cine && cine.v < 8 && cine.trage > 0) { prag = 0; fum.pufai({ x: cine.position.x - 2.4, z: cine.position.z }, 0.7); }
    toate.forEach((o) => { if (o.caroserie) o.caroserie.rotation.z = o.arc.pas(s, o.trage); });
    if (vedere) {
      const [a, b] = vedere(), k = 1 - Math.exp(-s * 2.6), dx = cine ? cine.v * s : 0;
      ochi.position.x += dx; tinta.x += dx; // merge odată cu mașina, apoi doar își netezește locul față de ea
      ochi.position.lerp(new T.Vector3(...a), k);
      tinta.lerp(new T.Vector3(...b), k);
      L.lumineaza(tinta.x);
    }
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
    if (stare === 'alege') { const o = L.ceAtinge(e, masini, 150); if (o) alege(o); }
  };
  const indiciu = creeazaIndiciu({
    repeta: voce.repeta, ascunde: ascundeMana,
    arata() {
      if (stare === 'alege') arataMana(L.peEcran(masini[Math.floor(Math.random() * 2)]));
      else if (stare === 'final') arataMana(MAI);
    },
  });
  problema();
  gsap.ticker.add(cadru);
  return {
    pas() {
      if (stare === 'alege') alege(masini[Math.floor(Math.random() * 2)]);
      else if (stare === 'final') incheie(false);
    },
    opreste() {
      iesit = true;
      jet?.kill();
      focul.sterge();
      gsap.ticker.remove(cadru);
      indiciu.opreste();
      svg.onpointerdown = svg.onpointerup = svg.onpointercancel = null;
      L.inchide();
    },
    desenate: L.desenate,
    // Pentru probe automate.
    stare: () => ({ stare, etapa: acum, problema: probleme[acum], potrivit: POTRIVIT[probleme[acum]], a_mea: a_mea?.car, masini: masini.map((o) => ({ id: o.car, x: o.x, ...L.peEcran(o) })) }),
  };
}
