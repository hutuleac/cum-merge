// Rundele 10, 11, 12 și 14 din „Cum merge motorul?”: ordinea scânteilor, răcirea, uleiul și trei defecte la rând.
// Ca în motor-runde.js, fiecare primește `J` de la motor.js și își conduce doar pașii ei; calculele sunt în js/motor-calcule.js.
import * as T from '../../lib/three.min.js';
import { M as MAT, rotunjit, cilindru, inel, strunjit, teava, profil, surub, grup, sir, deJur, topeste } from './unelte.js';
import { LOCURI, GURA_ULEI, GURA_APA, culoareaApei } from './motor-piese.js';
import { creeazaTava, bidonul, copia, CIOC } from './motor-tava.js';
import { creeazaCurgerea } from './motor-curge.js';
import { suvoi } from './particule.js';
import { M4, RALANTI, LIMITA, peEcran } from '../turatie.js';
import { DECALAJE, inaltimePiston, timp, rotit, unghiDeget } from '../cilindru.js';
import { oprire, laOprire, AVANS, creeazaRacirea, creeazaUngerea, FIERBE, BINE } from '../motor-calcule.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), XC = sir(4, (i) => (i - 1.5) * M4.pas);
const scantei = (J, de, cat, plus) => J.fum.pune(de, { cat, raza: 0.03, marime: 0.2, culoare: '#ffe27a', tare: 1, sus: 0.8, iute: 1.3, durata: 0.35, ...plus });
const vopsea = (culoare, plus) => Object.assign(MAT.portocaliu.clone(), { roughness: 0.4, ...plus, color: new T.Color(culoare) });

// ---- vasele cu lichid ----
// Canistra de ulei: neagră, cu capac și etichetă galbenă pe care e o picătură. Stropitoarea albastră: apa.
const PICATURA = (s) => { s.moveTo(0, 0.17); s.bezierCurveTo(0.05, 0.07, 0.11, 0.02, 0.11, -0.05); s.absarc(0, -0.05, 0.11, 0, -Math.PI, true); s.bezierCurveTo(-0.11, 0.02, -0.05, 0.07, 0, 0.17); };
const canistra = () => topeste(grup(rotunjit(0.66, 0.84, 0.34, 0.08, MAT.negru, [0, 0, 0]), rotunjit(0.52, 0.5, 0.02, 0.05, MAT.galben, [0, -0.08, 0.166]), profil(PICATURA, 0.02, vopsea('#7a3f06', { roughness: 0.15 }), 0.004).translateY(-0.1).translateZ(0.182),
  rotunjit(0.34, 0.07, 0.1, 0.03, MAT.negru, [-0.14, 0.55, 0]), [-0.28, 0].map((x) => rotunjit(0.07, 0.18, 0.1, 0.02, MAT.negru, [x, 0.47, 0])), cilindru(0.09, 0.1, MAT.galben, [0.22, 0.45, 0]), teava([[0.22, 0.45, 0], [0.24, 0.6, 0], [0.36, 0.72, 0], [0.54, 0.8, 0]], 0.055, MAT.galben, 20, 14)));
const CIOC_ULEI = V(0.54, 0.8, 0);
const stropitoarea = () => { const a = vopsea('#2277cf'); return topeste(grup(strunjit([[0, -0.38], [0.3, -0.38], [0.32, -0.36], [0.28, 0.2], [0.3, 0.24], [0.26, 0.24], [0.25, 0.18], [0, 0.18]], a, [-0.1, 0, 0]), cilindru(0.25, 0.01, vopsea('#8fd0ff', { roughness: 0.05 }), [-0.1, 0.185, 0]),
  teava([[0.12, -0.24, 0], [0.32, -0.08, 0], [0.45, 0.2, 0], [0.62, 0.42, 0]], 0.05, a, 20, 14), strunjit([[0.05, 0], [0.13, 0.12], [0.13, 0.14], [0, 0.15]], MAT.prelucrat, [0.6, 0.4, 0]).rotateZ(-0.75), teava([[-0.32, 0.18, 0], [-0.3, 0.5, 0], [-0.1, 0.58, 0], [0.1, 0.46, 0], [0.12, 0.2, 0]], 0.032, a, 24, 10), teava([[-0.36, 0.12, 0], [-0.56, 0.08, 0], [-0.56, -0.2, 0], [-0.36, -0.28, 0]], 0.032, a, 20, 10))); };
const CIOC_APA = V(0.7, 0.51, 0);
const VASE = {
  ulei: { nume: 'Canistra cu ulei', o: canistra, cioc: CIOC_ULEI, rot: -1.35, culoare: '#b06a08' },
  apa: { nume: 'Stropitoarea cu apă', o: stropitoarea, cioc: CIOC_APA, rot: -0.95, culoare: '#4aa8f0' },
  benzina: { nume: 'Bidonul cu benzină', o: bidonul, cioc: CIOC, rot: -1.25, culoare: '#ffc02e' },
};
// Un vas de pe tavă, care se toarnă în `gura`: aplecat, ciocul lui ajunge fix deasupra ei.
function vasul(J, fel, gura) {
  const { nume, o, cioc, rot, culoare } = VASE[fel], marime = 0.6, intors = gura === GURA_APA ? Math.PI : 0; // la radiator se toarnă dinspre motor: la stânga lui se termină ecranul
  const varf = cioc.clone().multiplyScalar(marime).applyEuler(new T.Euler(0, intors, rot));
  const jet = suvoi(new T.MeshStandardMaterial({ color: culoare, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.92 }), 0.032);
  J.L.scena.add(jet);
  const p = { id: fel, nume, o: o(), marime: 0.23, rot: [0, -0.3, 0], loc: V(gura.x, gura.y + 0.26, gura.z).sub(varf), rotLoc: [0, intors, rot], marimeLoc: marime, gura, culoare, curge: false };
  p.jet = (s) => { jet.curge(cioc.clone().applyMatrix4(p.o.matrixWorld), gura.y, p.curge ? 1 : 0, s, J.timpul); if (p.curge) sunet.bucla('apa', 0.5); };
  return p;
}
// Rămâne la vedere doar vasul din care se toarnă.
const doar = (tava, p) => { tava.ascunde(true); p.o.visible = true; };
// Nu era asta: ce s-a turnat țâșnește înapoi.
const scuipa = (J, p) => { sunet.pleosc(); J.fum.pune(p.gura, { cat: 34, raza: 0.09, marime: 0.24, culoare: p.culoare, tare: 1, sus: 2, iute: 0.8, durata: 0.8 }); J.dupa(0.35, sunet.boing); };

// ---- 10. Scânteile: cine e sus și plin primește scânteia ----
export function scanteile(J) {
  const { M, L } = J, curg = creeazaCurgerea(L.scena, ['aer', 'gaze']), CATE = 26;
  let k = 4 + Math.floor(Math.random() * 4), date = 0, ocupat = true, singur = false, iute = 0, inainte = 0, curge = 0;
  const mana = { u: oprire(k), arde: 1, doar: -1 }, bujia = (i) => V(XC[i], 1.0, 0.06);
  // Amestecul de aer și benzină: bobițe care intră cu aerul, se înghesuie sus și dispar când ard.
  const bob = new T.InstancedMesh(new T.SphereGeometry(0.019, 7, 5), new T.MeshBasicMaterial({ color: '#fff' }), 4 * CATE), mat = new T.Matrix4();
  const locuri = sir(CATE, (i) => ({ a: i * 2.4, r: 0.21 * Math.sqrt((i + 0.5) / CATE), h: (i * 0.7549 + 0.3) % 1, f: 9 + (i % 5) }));
  bob.frustumCulled = false;
  sir(4 * CATE, (i) => bob.setColorAt(i, new T.Color(i % 4 ? '#d9f1ff' : '#ffc02e')));
  L.scena.add(bob);
  function amestec() {
    for (let i = 0; i < 4; i++) {
      const f = mana.u + DECALAJE[4][i], t = timp(f), prin = (((f % 180) + 180) % 180) / 180, jos = inaltimePiston(f, M4.r, M4.l) + M4.cap, h = M4.scaun - jos;
      locuri.forEach((q, j) => {
        const e = !mana.gata && (t === 1 || (t === 0 && q.h < prin * 1.1)) ? 1 : 0, zb = 0.012 * Math.sin(J.timpul * q.f + j);
        bob.setMatrixAt(i * CATE + j, mat.makeScale(e, e, e).setPosition(XC[i] + q.r * Math.cos(q.a) + zb, jos + 0.02 + Math.max(0, h - 0.04) * (t === 0 ? 1 - q.h * 0.95 : q.h), Math.abs(q.r * Math.sin(q.a)) * 0.5 + 0.06));
      });
    }
    bob.instanceMatrix.needsUpdate = true;
  }
  // Scânteia se vede și pe metalul deschis: o lumină scurtă la vârful bujiei.
  const lumina = new T.Mesh(new T.SphereGeometry(0.1, 20, 14), new T.MeshBasicMaterial({ color: '#ffe98a', transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  lumina.renderOrder = 5;
  L.scena.add(lumina);
  const scapara = (i) => { lumina.position.copy(bujia(i)); lumina.material.opacity = 1; scantei(J, bujia(i), 12, { marime: 0.34 }); };
  const cere = () => { ocupat = false; J.cere('scanteie', 'motor-scanteie'); };
  function scanteie(i) {
    if (J.stare !== 'scanteie' || ocupat) return;
    ocupat = true;
    J.asteapta();
    sunet.zap();
    scapara(i);
    const { plin, gol } = laOprire(k);
    if (i !== plin) {
      // N-are ce să ardă: scânteia pocnește în gol, iar cel de sus mai scuipă puțin fum.
      if (i === gol) J.fum.pune(J.m.teava, { cat: 8, raza: 0.05, marime: 0.7, culoare: '#8a8d90', tare: 0.6, sus: 0.4, iute: 0.2, durata: 1.2, spre: V(1.2, 0.2, 0.2) });
      J.dupa(0.25, sunet.boing);
      J.dupa(1.3, cere);
      return;
    }
    sunet.poc();
    sunet.ton([523, 784, 659, 1047][i]);
    J.smucitura = 1;
    k++; date++;
    gsap.to(mana, { u: oprire(k), duration: 1.15, ease: 'power2.out', onComplete() { if (date < 4) cere(); else { raspunsBun(); J.dupa(0.5, () => { singur = true; iute = 120; }); } } });
  }
  const zone = XC.map((x, i) => J.zona(`Cilindrul ${i + 1}`, () => V(x, 0.72, 0.1), 142, 330, { activ: () => J.stare === 'scanteie' && !ocupat, atinge: () => scanteie(i), lasa: () => scanteie(i) }));
  const susul = (i) => L.peEcran(bujia(i));
  return {
    cadru0: 'scantei', final: 'motor-ordine', start: false, gaz: false, cuMana: () => (mana.gata ? null : mana),
    porneste: cere, aPornit() {}, ratat() {},
    cadru(s) {
      J.cadrul = mana.gata ? 'tot' : 'scantei';
      const v = Math.abs(mana.u - inainte) / Math.max(s, 1e-3) / 400;
      curge += (Math.min(1, v) - curge) * Math.min(1, s * 8);
      if (singur && !mana.gata) {
        // La fel, tot mai repede: patru scântei la două ture, de la sine.
        iute += s * (50 + iute * 0.3);
        const de = Math.floor((mana.u + AVANS) / 180), la = Math.floor((mana.u + iute * s + AVANS) / 180);
        if (la !== de && iute < 900) { const i = laOprire(la).plin; sunet.ton([523, 784, 659, 1047][i]); if (iute < 420) sunet.poc(); scapara(i); }
        mana.u += iute * s;
        sunet.bucla('motor', Math.max(0, (iute - 420) / 6000));
        if (iute > peEcran(RALANTI)) { mana.gata = true; zone.forEach((z) => z.activa(false)); J.preia(mana.u); M.laRalanti(); sunet.vruum(); J.bord.start = J.bord.gaz = 1; J.dupa(1.2, J.reuseste); }
      }
      const merge = mana.gata ? 0.15 + 0.85 * (M.n / LIMITA) : curge > 0.05 ? curge * 0.6 : 0;
      curg.cadru(s, { aer: M.n || !mana.gata ? merge : 0, gaze: M.n || !mana.gata ? merge : 0 });
      amestec();
      lumina.material.opacity *= Math.exp(-6 * s);
      lumina.visible = lumina.material.opacity > 0.02;
      inainte = mana.u;
    },
    // Mâna trece de la un piston la celălalt: amândouă sunt sus, dar unul singur e plin.
    arata() { if (mana.gata || ocupat) return true; const { plin, gol } = laOprire(k); arataMana(susul(Math.min(plin, gol)), susul(Math.max(plin, gol))); return true; },
    pas() { if (J.stare === 'scanteie') scanteie(laOprire(k).plin); return true; },
    stare: () => ({ k, ...laOprire(k), ocupat, date, cilindri: XC.map((x) => L.peEcran(V(x, 0.72, 0.1))) }),
  };
}

// ---- 11. Răcirea: robinetul lasă apa să ia căldura, ventilatorul o suflă afară ----
const ROBINET = V(-1.8, -0.37, 0), VENTILATOR = V(-2.62, 0.9, -0.03);
function robinetul() {
  const roata = topeste(grup(inel(0.15, 0.024, MAT.rosu, [0, 0, 0]), deJur(5, 0.075, (a, b, t) => rotunjit(0.13, 0.028, 0.022, 0.01, MAT.rosu, [a, b, 0], [0, 0, t])), cilindru(0.042, 0.05, MAT.rosu, [0, 0, 0], 'z'), surub(0.02, MAT.prelucrat, [0, 0, 0.025], [0, 0, 1])));
  const corpul = topeste(grup(cilindru(0.092, 0.2, MAT.auriu, [0, 0, -0.28], 'x'), [-1, 1].map((k) => cilindru(0.108, 0.05, MAT.auriu, [k * 0.1, 0, -0.28], 'x', 0.108, 6)), cilindru(0.055, 0.12, MAT.auriu, [0, 0, -0.17], 'z'), cilindru(0.07, 0.05, MAT.auriu, [0, 0, -0.11], 'z', 0.07, 6), cilindru(0.018, 0.14, MAT.prelucrat, [0, 0, -0.05], 'z')));
  const g = grup(corpul, roata);
  g.position.copy(ROBINET);
  return { g, roata };
}
function ventilatorul() {
  const paleta = () => profil((s) => { s.moveTo(0.06, -0.035); s.quadraticCurveTo(0.2, -0.11, 0.385, -0.1); s.quadraticCurveTo(0.41, 0, 0.375, 0.075); s.quadraticCurveTo(0.2, 0.06, 0.06, 0.035); s.closePath(); }, 0.012, MAT.galben, 0.003, 1);
  const elice = topeste(grup(sir(6, (i) => { const g = grup(paleta()); g.children[0].rotation.x = -0.5; g.rotation.z = (i * Math.PI) / 3; return g; }), cilindru(0.095, 0.07, MAT.negru, [0, 0, 0.005], 'z'), cilindru(0.055, 0.02, MAT.prelucrat, [0, 0, 0.045], 'z')));
  const rama = topeste(grup(inel(0.435, 0.022, MAT.negru, [0, 0, 0]), strunjit([[0.43, -0.09], [0.45, -0.09], [0.45, 0.03], [0.43, 0.03]], MAT.negru, [0, 0, 0], 'z', 48), sir(3, (i) => rotunjit(0.86, 0.022, 0.016, 0.006, MAT.negru, [0, 0, -0.08], [0, 0, (i * Math.PI) / 3 + 0.5])), cilindru(0.085, 0.07, MAT.otelInchis, [0, 0, -0.07], 'z'), [-1, 1].flatMap((a) => [-1, 1].map((b) => surub(0.018, MAT.prelucrat, [a * 0.33, b * 0.33, 0], [0, 0, 1])))));
  elice.traverse((q) => { q.castShadow = false; });
  const g = grup(rama, elice);
  g.position.copy(VENTILATOR);
  return { g, elice };
}
// Apa iese din radiator mai rece decât a intrat; bobițele își schimbă culoarea pe drum.
const culoareaPeDrum = (r) => (u, p, c) => culoareaApei(p.x < -2.25 ? r.radiator + (r.motor - r.radiator) * Math.max(0, Math.min(1, (p.y - 0.5) / 0.8)) : u < 0.5 ? r.radiator + (r.motor - r.radiator) * Math.min(1, u * 6) : r.radiator, c).offsetHSL(0, 0, 0.2);
const abur = (J, de, tare) => J.fum.pune(de, { cat: 1, raza: 0.05, marime: 0.55 + 0.4 * tare, culoare: '#ffffff', tare: 0.55, sus: 1.1, iute: 0.16, durata: 1.3 });

export function racirea(J) {
  const { M, L, m } = J, r = creeazaRacirea(97, 80), curg = creeazaCurgerea(L.scena, ['apa'], culoareaPeDrum(r)), rob = robinetul(), ven = ventilatorul(), DE_TOT = 260;
  L.scena.add(rob.g, ven.g);
  M.laRalanti();
  let deschis = 0, a0 = null, iute = 0, merge = false, curs = 0, singur = false, tare = 0;
  const cRob = () => L.peEcran(ROBINET), cVen = () => L.peEcran(VENTILATOR);
  function gataRobinetul() { zRob.activa(false); zVen.activa(true); raspunsBun(); J.asteapta(); }
  const deschide = () => { if (singur) return; singur = true; J.atins(); sunet.pompa(); gsap.to(rob, { deschis: 1, duration: 0.9, ease: 'power1.inOut', onUpdate() { deschis = Math.max(deschis, rob.deschis); } }); };
  rob.deschis = 0;
  const zRob = J.zona('Robinetul de apă', () => ROBINET, 190, 180, {
    activ: () => J.stare === 'robinet' && !singur && deschis < 1,
    incepe(q) { a0 = unghiDeget(q, cRob()); J.atins(); sunet.ia(); },
    // Se deschide oricum l-ai învârti.
    misca(q) { const a = unghiDeget(q, cRob()); deschis = Math.min(1, deschis + Math.abs(rotit(a0, a)) / DE_TOT); a0 = a; },
    atinge: deschide,
  });
  let y0 = null;
  const porneste = () => { if (merge) return; merge = true; zVen.activa(false); sunet.clic(); sunet.aer(); raspunsBun(); J.asteapta(); };
  const zVen = J.zona('Ventilatorul', () => VENTILATOR, 230, 230, {
    activ: () => deschis >= 1 && !merge, // și înainte să fie cerut
    incepe(q) { y0 = q; J.atins(); },
    misca(q) { iute = Math.min(14, iute + Math.hypot(q.x - y0.x, q.y - y0.y) * 0.06); y0 = q; if (iute > 5) porneste(); },
    atinge: porneste,
  });
  zVen.activa(false);
  return {
    cadru0: 'apa', final: 'motor-racit', start: false, gaz: false,
    porneste() { J.cere('robinet', 'motor-fierbe'); },
    aPornit() {}, ratat() {},
    cadru(s) {
      J.cadrul = 'apa';
      const bun = J.stare === 'final';
      r.pas(s, { apa: deschis, vant: merge ? 1 : 0, munca: M.stare === 'pornit' ? 1 + 0.25 * (M.n / LIMITA) : 0 });
      J.bordul.temperatura(r.motor);
      m.apa(r.motor, r.radiator);
      curg.cadru(s, { apa: M.n ? deschis : 0 });
      rob.roata.rotation.z = -deschis * 4.6;
      iute = merge ? Math.min(20, iute + s * 14) : iute * Math.exp(-1.2 * s);
      ven.elice.rotation.z -= iute * s;
      if (deschis > 0.05) sunet.bucla('apa', 0.15 * deschis);
      if (merge) {
        sunet.bucla('aspira', 0.45);
        // Aerul trece prin radiator și iese cald, prin spate.
        if (r.radiator > 60 && Math.random() < s * 16) J.fum.pune(V(VENTILATOR.x + (Math.random() - 0.5) * 0.9, 1.35, -0.6), { cat: 1, raza: 0.1, marime: 0.9, culoare: '#ffb98a', tare: 0.3, sus: 0.7, iute: 0.1, durata: 1.2, spre: V(0, 0.2, -0.9) });
      }
      // Fierbe: aburul iese pe la racordul cald.
      if (r.motor > FIERBE) { sunet.bucla('aspira', 0.2); if (Math.random() < s * (r.motor - FIERBE + 8)) abur(J, V(-1.46, 1.34, -0.05), (r.motor - FIERBE) / 25); }
      if (J.stare === 'robinet' && deschis >= 1) gataRobinetul();
      // Întâi se vede apa roșie venind înapoi tot roșie; abia apoi e nevoie de ventilator.
      if (deschis >= 1 && !merge) { curs += s; if (curs > 4 && r.radiator > 98 && J.stare === 'asteapta') J.cere('ventilator', 'motor-ventilator'); }
      if (merge && !bun && r.motor < BINE) { tare += s; if (tare > 1.2) { J.bord.gaz = 1; J.reuseste(); } }
    },
    arata() {
      const rob = J.stare === 'robinet', c = rob ? cRob() : cVen();
      if (rob || J.stare === 'ventilator') arataMana({ x: c.x - 40, y: c.y - 30 }, { x: c.x + 40, y: c.y + 30 });
      return true;
    },
    pas() { if (J.stare === 'robinet') deschide(); else if (J.stare === 'ventilator') porneste(); return true; },
    stare: () => ({ grade: Math.round(r.motor), radiator: Math.round(r.radiator), deschis, merge, robinet: cRob(), ventilator: cVen() }),
  };
}

// Piesele uscate: scântei și fum la lagăre, scrâșnet.
function scrasneste(J, g, s) {
  const { M } = J, uscat = M.n > 0 ? (1 - g.presiune) * Math.min(1, M.n / 500) : 0;
  if (uscat < 0.4) return;
  sunet.bucla('placute', 0.5 + 0.5 * g.cald);
  const x = () => (Math.floor(Math.random() * 5) - 2) * M4.pas;
  if (Math.random() < s * 16) scantei(J, V(x(), -0.06, 0.12), 6, { sus: 0.5, iute: 1.6, marime: 0.24 });
  if (g.cald > 0.25 && Math.random() < s * 14) J.fum.pune(V(x(), 0, 0.1), { cat: 1, raza: 0.05, marime: 0.8, culoare: '#6d6f71', tare: 0.5 * g.cald + 0.15, sus: 0.7, iute: 0.15, durata: 1.2 });
}

// ---- 12. Uleiul: fără el piesele scrâșnesc și motorul se blochează ----
export function uleiul(J) {
  const { M, m, L } = J, g = creeazaUngerea(0), curg = creeazaCurgerea(L.scena, ['ulei']), CAPAC = V(0.34, 0.02, 0.12);
  const lista = amesteca(['ulei', 'apa', 'benzina']).map((fel) => vasul(J, fel, GURA_ULEI)), bun = lista.find((p) => p.id === 'ulei');
  let ocupat = false, rot = 0, scartait = false;
  const capac = (da) => gsap.to(m.piese.capacUlei.position, { ...(da ? CAPAC : V(0, 0, 0)), duration: 0.45, ease: 'power2.inOut' });
  function toarna(p) {
    if (ocupat) return;
    ocupat = true; p.tras = false;
    J.asteapta();
    capac(true);
    if (p === bun) doar(tava, p); // tava ar acoperi baia care se umple
    tava.laLoc(p, () => {
      p.curge = true;
      if (p !== bun) { J.dupa(0.6, () => { p.curge = false; scuipa(J, p); }); J.dupa(1.2, () => { tava.acasa(p); capac(false); }); J.dupa(2, () => { ocupat = false; J.cere('pune', 'motor-uscat'); }); }
    });
  }
  const tava = creeazaTava(J, lista, { activ: () => J.stare === 'pune' && !ocupat, lasata(p, q) { if (q && q.y > 540) return; toarna(p); } });
  tava.ascunde(true);
  return {
    cadru0: 'ulei', final: 'motor-uns', gaz: false,
    porneste() { J.cere('start', 'motor-start'); },
    mers(s, pedala) { g.pas(s, M.n); M.pas(s, pedala, g.frecare); },
    aPornit() { if (g.ulei) J.dupa(3.6, () => { J.bord.gaz = 1; J.reuseste(); }); },
    ratat() { sunet.nuPorneste(); },
    cadru(s) {
      J.cadrul = 'ulei';
      tava.cadru(s);
      lista.forEach((p) => p.jet(s));
      if (bun.curge) {
        g.ulei = Math.min(1, g.ulei + s / 2.2);
        if (g.ulei === 1) {
          bun.curge = false; g.cald = 0; M.lipsa = null;
          raspunsBun();
          J.dupa(0.4, () => { tava.ascunde(true); capac(false); });
          J.dupa(1.2, () => { if (M.stare === 'oprit') J.cere('start', 'motor-start'); });
        }
      }
      if (!g.ulei) {
        scrasneste(J, g, s);
        if (g.cald > 0.35 && !scartait) { scartait = true; sunet.scrasnet(); }
        // S-a încins și s-a înțepenit, dintr-odată.
        if (g.blocat && M.stare === 'pornit') {
          M.opreste(); M.n = 60; M.lipsa = 'ulei';
          J.smucitura = 1;
          sunet.poc(); sunet.tuse();
          J.fum.pune(V(0, 0.1, 0.15), { cat: 22, raza: 0.9, marime: 1.1, culoare: '#5d5f61', tare: 0.6, sus: 0.7, iute: 0.3, durata: 1.8 });
          J.dupa(1.5, () => { tava.ascunde(false); J.cere('pune', 'motor-uscat'); });
        }
      }
      rot += peEcran(M.n) * 0.25 * s * (Math.PI / 180);
      m.ulei(g.ulei * (1 - 0.18 * g.presiune), g.presiune, rot);
      curg.cadru(s, { ulei: g.presiune > 0.08 ? 0.3 + 0.7 * g.presiune : 0 });
    },
    arata() { if (J.stare !== 'pune') return false; arataMana(L.peEcran(lista[0].o), L.peEcran(lista[2].o)); return true; },
    pas() { if (J.stare === 'pune') toarna(bun); return J.stare !== 'start'; },
    stare: () => ({ ulei: g.ulei, presiune: g.presiune, fierbinte: g.cald, bun: 'ulei', loc: L.peEcran(GURA_ULEI), piese: lista.map((p) => ({ id: p.id, ...L.peEcran(p.o) })) }),
  };
}

// ---- 14. Trei defecte, unul după altul, la un motor care merge prost ----
export function treiDefecte(J) {
  const { M, m, L } = J, g = creeazaUngerea(1), r = creeazaRacirea(86, 78), curg = creeazaCurgerea(L.scena, ['apa', 'ulei', 'aer'], culoareaPeDrum(r));
  const defecte = amesteca(['apa', 'ulei', 'fisa', 'filtru']).slice(0, 3), VARF = V(LOCURI.fisa.x + 0.33, 1.14, 0.44);
  const PIESA = {
    apa: () => vasul(J, 'apa', GURA_APA), ulei: () => vasul(J, 'ulei', GURA_ULEI),
    filtru: () => ({ id: 'filtru', nume: 'Filtrul de aer', o: copia(m.piese.filtru, LOCURI.filtru), marime: 0.36, rot: [0.2, -0.7, 0], loc: LOCURI.filtru }),
    fisa: () => ({ id: 'fisa', nume: 'Fișa bujiei', o: copia(m.piese.fisa, LOCURI.fisa), marime: 0.46, rot: [0, 0.4, 0.35], loc: LOCURI.fisa }),
  };
  const lista = amesteca([...defecte]).map((d) => PIESA[d]()), CAPAC = { apa: [m.piese.capacApa, V(0.3, 0.03, 0.05)], ulei: [m.piese.capacUlei, V(0.34, 0.02, 0.12)] };
  let k = -1, acum = null, ocupat = true, rot = 0, bucurie = 0, reparat = null;
  const capac = (id, da) => gsap.to(CAPAC[id][0].position, { ...(da ? CAPAC[id][1] : V(0, 0, 0)), duration: 0.4, ease: 'power2.inOut' });
  function arataStarea() {
    m.piese.murdar.visible = acum === 'filtru'; m.piese.filtru.visible = acum !== 'filtru';
    m.piese.cazuta.visible = acum === 'fisa'; m.piese.fisa.visible = acum !== 'fisa';
    m.stinge(acum === 'fisa' ? 1 : -1);
  }
  function strica() {
    acum = defecte[++k];
    reparat = null;
    arataStarea();
    if (acum === 'ulei') g.ulei = 0;
    if (acum === 'apa') r.motor = Math.max(r.motor, 100);
    if (acum === 'fisa' || acum === 'filtru') sunet.tuse(); else sunet.fas();
    // Întâi se vede și se aude ce are, apoi vine tava.
    J.dupa(2.4, () => { tava.ascunde(false); ocupat = false; J.cere('alege', 'motor-bolnav'); });
  }
  function repara(p) {
    raspunsBun();
    if (p.id === 'filtru') J.fum.pune(LOCURI.filtru, { cat: 16, raza: 0.2, marime: 0.7, culoare: '#7a5a38', tare: 0.6, sus: 0.5, iute: 0.7 });
    if (p.gura) { p.curge = false; capac(p.id, false); } else { p.o.scale.setScalar(0.001); sunet.prinde(); }
    if (p.id === 'ulei') g.ulei = 1;
    reparat = acum; acum = null; bucurie = 3;
    arataStarea();
    tava.acasa(p);
    J.dupa(0.5, () => tava.ascunde(true));
    J.dupa(3.4, () => { if (k + 1 < defecte.length) strica(); else { J.bord.gaz = 1; J.reuseste(); } });
  }
  function degeaba(p) {
    if (p.gura) { p.curge = false; scuipa(J, p); J.dupa(0.5, () => capac(p.id, false)); } else if (p.id === 'fisa') { sunet.zap(); scantei(J, V(LOCURI.fisa.x, 1.34, 0.1), 26); } else sunet.boing();
    J.dupa(p.gura ? 0.6 : 0.15, () => tava.acasa(p));
    J.dupa(1.5, () => { ocupat = false; J.cere('alege', 'motor-bolnav'); });
  }
  function alege(p) {
    if (ocupat) return;
    ocupat = true; p.tras = false;
    J.asteapta();
    const e = p.id === acum;
    if (p.gura) { capac(p.id, true); if (e) doar(tava, p); }
    tava.laLoc(p, () => { if (!p.gura) { if (e) repara(p); else degeaba(p); return; } p.curge = true; J.dupa(e ? 1.7 : 0.6, () => (e ? repara(p) : degeaba(p))); });
  }
  const tava = creeazaTava(J, lista, { activ: () => J.stare === 'alege' && !ocupat, lasata(p, q) { if (q && q.y > 540) return; alege(p); } });
  tava.ascunde(true);
  M.laRalanti();
  arataStarea();
  return {
    cadru0: 'tot', final: 'motor-sanatos', start: false, gaz: false,
    porneste() { J.asteapta(); J.dupa(0.6, strica); },
    aPornit() {}, ratat() {},
    // Cu trei cilindri, cu filtrul înfundat sau cu piesele uscate, motorul trage greu.
    mers(s, pedala) {
      g.pas(s, M.n);
      g.cald = Math.min(0.8, g.cald);
      M.pas(s, pedala, g.frecare + (acum === 'fisa' ? 1500 + 900 * Math.sin(J.timpul * 13) : acum === 'filtru' ? 1700 + 700 * Math.sin(J.timpul * 5) : 0));
    },
    cadru(s) {
      J.cadrul = M.n > 2600 ? 'turat' : 'tot';
      tava.cadru(s);
      for (const p of lista) if (p.jet) { p.jet(s); if (p.curge && p.id === 'ulei' && acum === 'ulei') g.ulei = Math.min(1, g.ulei + s / 1.7); }
      const faraApa = acum === 'apa';
      r.pas(s, { apa: faraApa ? 0 : 1, vant: faraApa ? 0 : 1 });
      m.apa(r.motor, r.radiator);
      if (faraApa && r.motor > FIERBE && Math.random() < s * 26) abur(J, Math.random() < 0.5 ? V(-1.46, 1.34, -0.05) : V(-2.95, 1.56, -0.2), 0.8);
      if (faraApa && r.motor > FIERBE) sunet.bucla('aspira', 0.2);
      scrasneste(J, g, s);
      if (acum === 'fisa') { if (Math.random() < s * 12) scantei(J, VARF, 7); if (Math.random() < s * 9) J.smucitura = (Math.random() - 0.5) * 0.9; if (Math.random() < s * 1.6) sunet.poc(); }
      if (acum === 'filtru') { if (Math.random() < s * 30) J.fum.pune(m.teava, { cat: 1, raza: 0.07, marime: 1.2, culoare: '#26282a', tare: 0.75, sus: 0.5, iute: 0.2, durata: 1.6, spre: V(1.1, 0.1, 0.2) }); if (Math.random() < s * 0.5) sunet.stranut(); }
      rot += peEcran(M.n) * 0.25 * s * (Math.PI / 180);
      m.ulei(g.ulei, g.presiune, rot);
      // După reparație se vede o clipă cum curge iar ce lipsea.
      bucurie = Math.max(0, bucurie - s);
      const curge = (id) => (bucurie > 0 && reparat === id ? 0.7 : 0);
      curg.cadru(s, { apa: curge('apa'), ulei: curge('ulei'), aer: curge('filtru') });
    },
    arata() { if (J.stare === 'alege') arataMana(L.peEcran(lista[0].o), L.peEcran(lista[2].o)); return true; },
    pas() { if (J.stare === 'alege') alege(lista.find((p) => p.id === acum)); return true; },
    stare: () => ({ defect: acum, bun: acum, k, ulei: g.ulei, grade: Math.round(r.motor), piese: lista.map((p) => ({ id: p.id, ...L.peEcran(p.o) })), loc: acum === 'ulei' ? L.peEcran(GURA_ULEI) : acum === 'apa' ? L.peEcran(GURA_APA) : acum ? L.peEcran(LOCURI[acum]) : null }),
  };
}
