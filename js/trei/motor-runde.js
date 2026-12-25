// Rundele 4–8 din „Cum merge motorul?”: aerul, benzina, turbina, încetinitorul și „nu pornește”.
// Fiecare primește `J` de la motor.js (motorul, bordul, camera, cerințele) și își conduce doar pașii ei.
import * as T from '../../lib/three.min.js';
import { LOCURI, GURA, TURBO } from './motor-piese.js';
import { creeazaTava, bidonul, copia, CIOC } from './motor-tava.js';
import { creeazaCurgerea } from './motor-curge.js';
import { suvoi } from './particule.js';
import { LIMITA, M4, RALANTI, peEcran } from '../turatie.js';
import { inaltimePiston, unghiPiston } from '../cilindru.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';
import { scanteile, racirea, uleiul, treiDefecte } from './motor-ingrijire.js';
import { cutia } from './motor-cutie.js';

const V = (x, y, z) => new T.Vector3(x, y, z), departe = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Cât aer și câte gaze curg, după turație.
const curgeri = ({ M }) => { const v = M.stare === 'pornit' ? 0.12 + 0.88 * (M.n / LIMITA) : 0; return { aer: v, gaze: v, apa: v, benzina: v && Math.max(0.15, M.gaze * 1.6) }; };

// ---- bidonul: turnatul benzinei, la runda 5 și la reparat ----
const TOARNA = { rot: [0, 0, -1.25], marime: 0.72 };
const CIOC_TURNAT = CIOC.clone().multiplyScalar(TOARNA.marime).applyEuler(new T.Euler(...TOARNA.rot));
const piesaBidon = () => ({ id: 'bidon', nume: 'Bidonul cu benzină', o: bidonul(), marime: 0.22, rot: [0, -0.35, 0], loc: V(GURA.x, GURA.y + 0.3, GURA.z).sub(CIOC_TURNAT), rotLoc: TOARNA.rot, marimeLoc: TOARNA.marime });
function jetul(J) {
  const jet = suvoi(new T.MeshStandardMaterial({ color: '#e09a1c', roughness: 0.1, metalness: 0, transparent: true, opacity: 0.9 }), 0.035);
  J.L.scena.add(jet);
  return (o, curge, s) => jet.curge(V(CIOC.x, CIOC.y, CIOC.z).applyMatrix4(o.matrixWorld), GURA.y, curge ? 1 : 0, s, J.timpul);
}

// ---- 4. Aerul: filtrul și furtunul lipsesc ----
function aerul(J) {
  const { m, M } = J, curg = creeazaCurgerea(J.L.scena, ['aer', 'apa']), NUME = { filtru: 'Filtrul de aer', furtun: 'Furtunul' };
  // Locul gol se vede ca o umbră luminoasă a piesei.
  const umbra = new T.MeshBasicMaterial({ color: '#9fe0ff', transparent: true, opacity: 0.25, depthWrite: false });
  const lista = amesteca(Object.keys(NUME)).map((id) => {
    const o = m.piese[id], fantoma = o.clone();
    o.visible = false;
    fantoma.traverse((q) => { if (q.isMesh) { q.material = umbra; q.castShadow = q.receiveShadow = false; } });
    J.L.scena.add(fantoma);
    return { id, nume: NUME[id], o: copia(o, LOCURI[id]), marime: id === 'filtru' ? 0.36 : 0.3, rot: id === 'filtru' ? [0.2, -0.7, 0] : [0.1, 0.5, 0], loc: LOCURI[id], fantoma };
  });
  const locul = (p) => J.L.peEcran(p.loc), ramase = () => lista.filter((p) => !p.pusa);
  function pune(p) {
    p.pusa = true; p.tras = false;
    tava.laLoc(p, () => {
      sunet.pistol();
      m.piese[p.id].visible = true;
      p.fantoma.visible = false;
      tava.dispare(p); p.o.visible = false;
      if (ramase().length) { J.indiciu.asteapta(); return; }
      raspunsBun();
      M.lipsa = null;
      J.dupa(0.9, () => { if (M.stare === 'oprit') J.cere('start', 'motor-start'); });
    });
  }
  const tava = creeazaTava(J, lista, {
    activ: (p) => J.stare === 'pune' && !p.pusa,
    lasata(p, q) {
      const alta = ramase().find((r) => r !== p);
      if (q && q.y > 540) return;
      if (q && alta && departe(q, locul(alta)) < 110 && departe(q, locul(p)) > 140) { sunet.boing(); return; }
      pune(p);
    },
  });
  M.lipsa = 'aer';
  let tare = 0;
  return {
    cadru0: 'tot', final: 'motor-filtrat', gaz: false,
    porneste() { J.cere('pune', 'motor-aer'); },
    aPornit() { tava.piese.forEach((p) => { p.fund.visible = false; }); J.bord.gaz = 1; J.dupa(1.4, () => J.cere('pedala', 'motor-pedala')); },
    // Fără furtun, motorul trage aer pe alături și praf cu el: strănută.
    ratat() { sunet.stranut(); J.fum.pune(V(2.85, TURBO.y, 0.1), { cat: 14, raza: 0.12, marime: 0.7, culoare: '#a88b62', tare: 0.6, sus: 0.4, iute: 0.5, durata: 1.1, spre: V(1.4, 0, 0.4) }); },
    cadru(s) {
      umbra.opacity = 0.2 + 0.16 * Math.sin(J.timpul * 4);
      tava.cadru(s);
      curg.cadru(s, curgeri(J));
      J.cadrul = M.n > 2600 ? 'turat' : 'tot';
      if (J.stare === 'pedala' && M.n > 2400) { tare += s; if (tare > 1.8) J.reuseste(); }
    },
    arata() { if (J.stare !== 'pune') return false; const p = ramase()[0]; if (p) arataMana(J.L.peEcran(p.o), locul(p)); return true; },
    pas() { if (J.stare !== 'pune') return false; const p = ramase()[0]; if (p) pune(p); return true; },
  };
}

// ---- 5. Benzina: umpli rezervorul și ea urcă până la cilindri ----
function benzina(J) {
  const { m, M } = J, curg = creeazaCurgerea(J.L.scena, ['benzina']), jet = jetul(J), bidon = piesaBidon(), INCHIS = V(0, 0, 0), DESCHIS = V(0.42, -0.24, 0.32);
  let plin = 0.03, toarna = false, singur = false, gata = false;
  const gura = () => J.L.peEcran(GURA), { buson } = m.piese;
  const aproape = (q) => departe(q, gura()) < 190;
  const varsa = () => { tava.laLoc(bidon, () => { toarna = true; }); };
  const tava = creeazaTava(J, [bidon], {
    activ: () => J.stare === 'toarna' && !gata && !singur,
    // Cât ții bidonul lângă gură, curge; dus de acolo, se oprește.
    tine(p, q) { if (!gata && aproape(q)) varsa(); else toarna = false; },
    lasata(p, q) { if (gata) return; if (q && !aproape(q)) { toarna = false; return; } singur = true; varsa(); },
  });
  M.lipsa = 'benzina';
  m.nivel(plin);
  buson.position.copy(DESCHIS);
  return {
    cadru0: 'rezervor', final: 'motor-urca', gaz: false,
    porneste() { J.cadrul = 'rezervor'; J.cere('toarna', 'motor-rezervor'); },
    aPornit() { J.cadrul = 'tot'; J.bord.gaz = 1; J.dupa(4.5, J.reuseste); },
    ratat() { sunet.nuPorneste(); },
    cadru(s) {
      tava.cadru(s);
      const curge = toarna && !gata && bidon.mod === 'loc';
      jet(bidon.o, curge, s);
      if (curge) {
        plin = Math.min(1, plin + s / 3);
        m.nivel(plin);
        sunet.bucla('apa', 0.5);
        if (plin === 1) {
          gata = true;
          sunet.pleosc();
          raspunsBun();
          J.dupa(0.4, () => { tava.dispare(bidon); gsap.to(buson.position, { ...INCHIS, duration: 0.6, ease: 'power2.inOut', onComplete: sunet.prinde }); });
          M.lipsa = null;
          J.dupa(1.5, () => { J.cadrul = 'tot'; if (M.stare === 'oprit') J.cere('start', 'motor-start'); });
        }
      }
      curg.cadru(s, curgeri(J));
      // Se vede scăzând: câtă benzină arde, atâta pleacă.
      if (M.stare === 'pornit') { plin = Math.max(0.25, plin - s * 0.09 * M.gaze); m.nivel(plin); }
    },
    arata() { if (J.stare !== 'toarna') return false; arataMana(J.L.peEcran(bidon.o), gura()); return true; },
    pas() { if (J.stare !== 'toarna') return false; if (!gata && !singur) { singur = true; bidon.tras = false; varsa(); } return true; },
  };
}

// ---- 6. Turbina: întâi o învârți cu degetul, apoi o învârt gazele ----
function turbina(J) {
  const { M } = J, curg = creeazaCurgerea(J.L.scena, ['aer', 'gaze']), DE_INVARTIT = 26; // radiani
  let iute = 0, rotit = 0, y0 = null, tare = 0;
  const mijloc = V(TURBO.x, TURBO.y, 0.1), impinge = () => { iute = Math.min(26, iute + 15); sunet.pufait(); J.atins(); };
  const zona = J.zona('Turbina', () => mijloc, 430, 290, {
    activ: () => J.stare === 'invarte',
    incepe(q) { y0 = q; J.atins(); },
    misca(q) { const d = Math.abs(q.y - y0.y) > Math.abs(q.x - y0.x) ? q.y - y0.y : q.x - y0.x; y0 = q; iute = Math.max(-26, Math.min(26, iute + d * 0.12)); },
    atinge: impinge,
  });
  return {
    cadru0: 'turbo', final: 'motor-turbo', gaz: false, tap: 1.6,
    porneste() { J.cere('invarte', 'motor-turbina'); },
    aPornit() { J.bord.gaz = 1; J.dupa(1.2, () => J.cere('pedala', 'motor-gaze')); },
    ratat() {},
    cadru(s) {
      J.cadrul = 'turbo';
      iute *= Math.exp(-0.9 * s);
      J.palete += iute * s;
      const v = Math.abs(iute) / 26, c = curgeri(J);
      if (v > 0.05) sunet.bucla('aspira', v * 0.8);
      curg.cadru(s, { aer: M.stare === 'pornit' ? 0.1 + 0.9 * M.turbo : v > 0.04 ? v * 0.5 : 0, gaze: c.gaze });
      if (J.stare === 'invarte') { rotit += Math.abs(iute) * s; if (rotit > DE_INVARTIT) { zona.activa(false); raspunsBun(); J.asteapta(); J.dupa(1.1, () => { if (M.stare === 'oprit') J.cere('start', 'motor-start'); }); } }
      if (J.stare === 'pedala' && M.turbo > 0.3) { tare += s; if (tare > 2) J.reuseste(); }
    },
    arata() { if (J.stare !== 'invarte') return false; const p = J.L.peEcran(mijloc); arataMana({ x: p.x, y: p.y - 70 }, { x: p.x, y: p.y + 70 }); return true; },
    pas() { if (J.stare !== 'invarte') return false; impinge(); return true; },
  };
}

// ---- 7. Încetinitorul: cei patru timpi, făcuți cu degetul, apoi merge singur ----
const TIMPI = [['trage', 'motor-trage'], ['strange', 'motor-strange'], ['arde', 'motor-arde'], ['scoate', 'motor-scoate']];
function incetinitorul(J) {
  const { M, L } = J, X0 = -1.5 * M4.pas, curg = creeazaCurgerea(L.scena, ['aer', 'gaze']), H = (u) => inaltimePiston(u, M4.r, M4.l);
  const mana = { u: 0, arde: 0, doar: 0 }, bujia = V(X0, 1.16, 0.02), pist = V(X0, 0.78, 0.2);
  let t = 0, ocupat = true, de = 0, y0 = 0, inainte = 0, iute = 0, singur = false, curge = 0;
  // Bujia lucește cât așteaptă scânteia.
  const aura = new T.Mesh(new T.SphereGeometry(0.1, 24, 16), new T.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  aura.position.copy(V(X0, 1.02, 0.02));
  aura.renderOrder = 5;
  L.scena.add(aura);
  const cere = () => { ocupat = false; J.cere(...TIMPI[t]); };
  function gata() {
    ocupat = true;
    J.asteapta();
    mana.u = 180 * (t + 1);
    if (t === 0) sunet.pufait(); else if (t === 1) sunet.pompa(); else if (t === 3) sunet.fas();
    t++;
    if (t < 4) J.dupa(0.7, cere); else { raspunsBun(); J.dupa(1, pornesteSingur); }
  }
  const du = (durata, ease = 'power1.inOut') => { ocupat = true; J.atins(); gsap.to(mana, { u: 180 * (t + 1), duration: durata, ease, onComplete: gata }); };
  function scanteie() {
    if (J.stare !== 'arde' || ocupat) return;
    sunet.zap(); sunet.poc();
    mana.arde = 1;
    J.smucitura = 1;
    du(0.9, 'power2.out');
  }
  function pornesteSingur() {
    J.spune('motor-patru');
    mana.doar = -1;
    singur = true;
    iute = 90;
    J.cadrul = 'aproape';
  }
  const miscabil = () => J.stare !== 'arde' && !ocupat;
  const zPiston = J.zona('Pistonul', () => pist, 220, 330, {
    activ: miscabil,
    incepe(q) { y0 = q.y; de = H(mana.u); J.atins(); sunet.ia(); },
    misca(q) {
      const pe = L.peEcran(V(X0, 0, 0)).y - L.peEcran(V(X0, 1, 0)).y;
      mana.u = unghiPiston(de - (q.y - y0) / pe, t, M4.r, M4.l);
      if (mana.u - 180 * t > 171) gata();
    },
    atinge() { du(0.9); },
  });
  const zBujie = J.zona('Bujia', () => bujia, 190, 150, { activ: () => J.stare === 'arde' && !ocupat, atinge: scanteie, lasa: scanteie });
  return {
    cadru0: 'cilindru', final: null, start: false, gaz: false, cuMana: () => (mana.gata ? null : mana),
    porneste() { cere(); },
    aPornit() {}, ratat() {},
    cadru(s) {
      if (!mana.gata) J.cadrul = singur ? 'aproape' : 'cilindru'; else J.cadrul = 'tot';
      const v = Math.abs(mana.u - inainte) / Math.max(s, 1e-3) / 400;
      curge += (Math.min(1, v) - curge) * Math.min(1, s * 8);
      if (!singur) {
        if (t === 0 && curge > 0.08) sunet.bucla('aspira', curge);
        curg.cadru(s, { aer: t === 0 && curge > 0.04 ? curge : 0, gaze: t === 3 && curge > 0.04 ? curge : 0 });
        if (t === 3 && curge > 0.1 && Math.random() < s * 40) J.fum.pune(J.m.teava, { cat: 1, raza: 0.05, marime: 0.7, culoare: '#8a8d90', tare: 0.5, sus: 0.4, iute: 0.1, durata: 1.3, spre: V(0.8, 0.1, 0.2) });
      } else if (!mana.gata) {
        // Tot mai repede, până la ralanti.
        iute += s * (60 + iute * 0.32);
        if (Math.floor(mana.u / 180) !== Math.floor((mana.u + iute * s) / 180) && iute < 420) sunet.poc();
        mana.u += iute * s;
        sunet.bucla('motor', Math.max(0, (iute - 420) / 6000));
        curg.cadru(s, { aer: 0.1, gaze: 0.1 });
        if (iute > peEcran(RALANTI)) { mana.gata = true; J.preia(mana.u); M.laRalanti(); sunet.vruum(); J.bord.start = J.bord.gaz = 1; J.dupa(1.5, J.reuseste); }
      } else curg.cadru(s, curgeri(J));
      inainte = mana.u;
      const lucesc = J.stare === 'arde' && !ocupat;
      // Zonele se suprapun: fiecare e vie doar la rândul ei.
      zBujie.activa(lucesc); zPiston.activa(!lucesc && !singur);
      aura.material.opacity = lucesc ? 0.5 + 0.35 * Math.sin(J.timpul * 7) : 0;
    },
    arata() {
      if (J.stare === 'arde') arataMana(L.peEcran(bujia));
      else { const a = L.peEcran(V(X0, H(180 * t) + 0.05, 0.2)), b = L.peEcran(V(X0, H(180 * (t + 1)) + 0.05, 0.2)); arataMana(a, b); }
      return true;
    },
    pas() { if (J.stare === 'arde') scanteie(); else if (!ocupat) du(0.9); return true; },
  };
}

// ---- 8. Nu pornește: aer, benzină sau scânteie? ----
function nuPorneste(J) {
  const { m, M } = J, curg = creeazaCurgerea(J.L.scena, ['aer', 'benzina', 'apa']), jet = jetul(J), defecte = amesteca(['filtru', 'bidon', 'fisa']).slice(0, 2);
  const LIPSA = { filtru: 'aer', bidon: 'benzina', fisa: 'scanteie' }, varf = V(LOCURI.fisa.x + 0.33, 1.14, 0.44);
  const LOCUL = { filtru: LOCURI.filtru, fisa: LOCURI.fisa };
  const bidon = piesaBidon(), lista = amesteca([
    { id: 'filtru', nume: 'Filtrul de aer', o: copia(m.piese.filtru, LOCURI.filtru), marime: 0.36, rot: [0.2, -0.7, 0], loc: LOCUL.filtru },
    { id: 'fisa', nume: 'Fișa bujiei', o: copia(m.piese.fisa, LOCURI.fisa), marime: 0.46, rot: [0, 0.4, 0.35], loc: LOCUL.fisa },
    bidon,
  ]);
  let k = 0, plin = 1, varsa = 0, ocupat = false;
  function strica(id) {
    M.lipsa = LIPSA[id];
    m.piese.murdar.visible = id === 'filtru'; m.piese.filtru.visible = id !== 'filtru';
    m.piese.cazuta.visible = id === 'fisa'; m.piese.fisa.visible = id !== 'fisa';
    plin = id === 'bidon' ? 0.03 : 1;
    m.nivel(plin);
  }
  function repara(p) {
    raspunsBun();
    M.lipsa = null;
    if (p.id === 'filtru') { m.piese.murdar.visible = false; m.piese.filtru.visible = true; J.fum.pune(LOCURI.filtru, { cat: 16, raza: 0.2, marime: 0.7, culoare: '#7a5a38', tare: 0.6, sus: 0.5, iute: 0.7 }); }
    if (p.id === 'fisa') { m.piese.cazuta.visible = false; m.piese.fisa.visible = true; }
    sunet.prinde();
    // Piesa pusă e acum pe motor; pe tavă o așteaptă alta la fel.
    if (p.id !== 'bidon') { p.o.scale.setScalar(0.001); }
    tava.acasa(p);
    J.dupa(0.8, () => { ocupat = false; tava.ascunde(true); J.cere('start', 'motor-start'); });
  }
  // Nu era asta: rezervorul plin dă pe afară, filtrul bun respinge filtrul, bujia bună pișcă.
  function degeaba(p) {
    if (p.id === 'bidon') { sunet.pleosc(); J.fum.pune(GURA, { cat: 26, raza: 0.12, marime: 0.3, culoare: '#e09a1c', tare: 1, sus: 1.6, iute: 0.9, durata: 0.7 }); } else if (p.id === 'fisa') { sunet.zap(); scantei(V(LOCURI.fisa.x, 1.34, 0.1), 26); } else sunet.boing();
    J.dupa(p.id === 'bidon' ? 0.7 : 0.15, () => tava.acasa(p));
    J.dupa(1.5, () => { ocupat = false; J.cere('alege', 'motor-lipseste'); });
  }
  const scantei = (de, cat) => J.fum.pune(de, { cat, raza: 0.03, marime: 0.2, culoare: '#ffe27a', tare: 1, sus: 0.8, iute: 1.3, durata: 0.35 });
  function alege(p) {
    ocupat = true; p.tras = false;
    J.asteapta();
    const bun = p.id === defecte[k];
    tava.laLoc(p, () => { if (p.id === 'bidon' && bun) varsa = 1; else if (bun) repara(p); else degeaba(p); });
  }
  const tava = creeazaTava(J, lista, { activ: () => J.stare === 'alege' && !ocupat, lasata(p, q) { if (ocupat || (q && q.y > 540)) return; alege(p); } });
  tava.ascunde(true);
  m.piese.buson.visible = false;
  strica(defecte[0]);
  return {
    cadru0: 'tot', final: 'motor-reparat', gaz: false,
    porneste() { J.cere('start', 'motor-start'); },
    aPornit() {
      k++;
      if (k < defecte.length) J.dupa(3, () => { J.asteapta(); strica(defecte[k]); }); else { J.bord.gaz = 1; J.dupa(2.2, J.reuseste); }
    },
    ratat() {
      sunet.nuPorneste();
      if (J.stare === 'alege' || ocupat) return;
      J.asteapta();
      J.dupa(0.7, () => { tava.ascunde(false); J.cere('alege', 'motor-lipseste'); });
    },
    cadru(s) {
      J.cadrul = 'tot';
      tava.cadru(s);
      jet(bidon.o, varsa > 0, s);
      if (varsa > 0) { plin = Math.min(1, plin + s / 1.8); m.nivel(plin); sunet.bucla('apa', 0.5); if (plin === 1) { varsa = 0; repara(bidon); } }
      // Fișa căzută scapără în gol cât se învârte motorul, și din când în când singură.
      if (m.piese.cazuta.visible && Math.random() < s * (M.n > 0 ? 14 : 3)) scantei(varf, 7);
      curg.cadru(s, curgeri(J));
    },
    arata() { if (J.stare !== 'alege') return false; arataMana(J.L.peEcran(lista[0].o), J.L.peEcran(lista[2].o)); return true; },
    pas() { if (J.stare !== 'alege') return false; if (!ocupat) alege(lista.find((p) => p.id === defecte[k])); return true; },
    stare: () => ({ defect: defecte[k], piese: lista.map((p) => ({ id: p.id, ...J.L.peEcran(p.o) })) }),
  };
}

// Ce piese cere fiecare rundă separate de motor, și pașii ei. Cheia e numărul rundei, de la 0.
export const RUNDE = {
  3: { piese: ['filtru', 'furtun'], pasi: aerul },
  4: { piese: ['rezervor'], pasi: benzina },
  5: { piese: [], pasi: turbina },
  6: { piese: [], pasi: incetinitorul },
  7: { piese: ['filtru', 'murdar', 'fisa', 'cazuta', 'rezervor'], pasi: nuPorneste },
  // A noua (8) e dealul desenat: js/motor-deal.js.
  9: { piese: [], pasi: scanteile },
  10: { piese: ['racire'], bord: 'termometru', pasi: racirea },
  11: { piese: ['ulei', 'capacUlei'], pasi: uleiul },
  12: { piese: [], bord: 'cutie', lat: 12.6, pasi: cutia },
  13: { piese: ['racire', 'capacApa', 'ulei', 'capacUlei', 'filtru', 'murdar', 'fisa', 'cazuta'], pasi: treiDefecte },
};
