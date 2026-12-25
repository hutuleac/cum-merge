// Runda 14 din „Desfă motorul”: bateria mașinii electrice stă jos, sub podea. Ridici mașina, aduci masa sub baterie, abia apoi o desfaci;
// cea goală coboară, alegi una plină și o prinzi la loc.
import { M, cutie, cilindru, rotunjit, teava, grup, sir, topeste } from './unelte.js';
import { surubMare, deSticla } from './motoare.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';
import * as T from '../../lib/three.min.js';

const MARE = 1.15, SUS = 1.42, JOS = 0.46, LUNG = 2.05, LAT = 1.06, X = 0.08, SURUBURI = [-0.92, -0.6, 0.6, 0.92];
const PLINE = { 'baterie-plina': 4, 'baterie-jumate': 2, 'baterie-goala': 0 };
const LED = { da: new T.MeshBasicMaterial({ color: '#3ddc5a' }), nu: new T.MeshBasicMaterial({ color: '#2a3236' }), rosu: new T.MeshBasicMaterial({ color: '#ff3b2f' }) };

// Pachetul: tava de aluminiu, modulele cu celule, cablul gros portocaliu și, pe muchia din față, cât e de plină. Originea e la mijloc, jos.
function pachet(plin) {
  return topeste(grup(rotunjit(LUNG, 0.07, LAT, 0.02, M.aluminiu, [0, 0.035, 0]), [-1, 1].map((k) => rotunjit(LUNG, 0.2, 0.05, 0.015, M.aluminiu, [0, 0.12, k * (LAT / 2 - 0.025)])),
    sir(8, (i) => [-1, 1].map((k) => [rotunjit(0.225, 0.13, 0.44, 0.015, M.otelInchis, [(i - 3.5) * 0.246, 0.135, k * 0.24]), cutie(0.03, 0.012, 0.36, M.auriu, [(i - 3.5) * 0.246, 0.204, k * 0.24])])),
    [-1, 1].map((k) => cutie(LUNG - 0.2, 0.016, 0.035, M.portocaliu, [0, 0.207, k * 0.03])), rotunjit(0.12, 0.1, 0.2, 0.02, M.portocaliu, [LUNG / 2 + 0.03, 0.08, 0]),
    SURUBURI.map((x) => rotunjit(0.15, 0.035, 0.12, 0.01, M.aluminiu, [x, 0.1, LAT / 2 + 0.05])),
    rotunjit(0.96, 0.18, 0.02, 0.01, M.negru, [0, 0.12, LAT / 2 + 0.008]), sir(4, (i) => { const c = corpLed(i < plin ? LED.da : !plin && !i ? LED.rosu : LED.nu); c.position.set(-0.336 + i * 0.224, 0.12, LAT / 2 + 0.02); return c; })));
}
const corpLed = (m) => Object.assign(cutie(0.19, 0.125, 0.012, m), { castShadow: false });

// Masa de ridicat, cu foarfece: `inalta(h)` pune blatul la h.
function masaCuFoarfece() {
  const L1 = 1.5, blat = topeste(grup(rotunjit(1.75, 0.05, 0.78, 0.02, M.galben), [-1, 1].map((k) => rotunjit(1.5, 0.05, 0.06, 0.02, M.cauciuc, [0, 0.03, k * 0.2]))));
  const brate = [1, -1].map((k) => topeste(grup([-1, 1].map((z) => rotunjit(L1, 0.07, 0.04, 0.02, M.otelInchis, [0, 0, z * (k > 0 ? 0.3 : 0.25)])), cilindru(0.03, 0.66, M.prelucrat, [0, 0, 0], 'z'))));
  const jos = topeste(grup(rotunjit(1.75, 0.08, 0.78, 0.02, M.galben, [0, 0.15, 0]), [-1, 1].flatMap((a) => [-1, 1].map((b) => cilindru(0.075, 0.05, M.otelInchis, [a * 0.72, 0.075, b * 0.36], 'z'))), teava([[-0.86, 0.17, 0], [-1.05, 0.4, 0], [-1.12, 0.75, 0]], 0.022, M.prelucrat, 10, 8), cilindru(0.03, 0.4, M.negru, [-1.12, 0.75, 0], 'z')));
  return Object.assign(grup(blat, ...brate, jos), { inalta(h) { const v = h - 0.27, a = Math.asin(Math.min(0.98, v / L1)); blat.position.y = h - 0.055; brate.forEach((b, i) => { b.position.y = 0.2 + v / 2; b.rotation.z = i ? -a : a; }); } });
}
// Elevatorul: două coloane în spatele mașinii, cu brațe care o țin de praguri.
function elevator() {
  const brate = topeste(grup([-1, 1].map((k) => [rotunjit(0.3, 0.4, 0.26, 0.03, M.rosu, [k * 1.62, 0.1, -1.55]), rotunjit(0.12, 0.09, 1.5, 0.02, M.rosu, [k * 1.52, -0.05, -0.8]), cilindru(0.09, 0.05, M.cauciuc, [k * 1.52, 0.02, -0.15])])));
  const tot = grup(topeste(grup([-1, 1].map((k) => [rotunjit(0.22, 3.6, 0.22, 0.03, M.albastru, [k * 1.62, 1.8, -1.6]), rotunjit(0.7, 0.05, 0.6, 0.02, M.otelInchis, [k * 1.62, 0.025, -1.6])]))), brate);
  return Object.assign(tot, { brate });
}

export function baterie(A) {
  const { L, voce, indiciu, scena } = A, v3 = (...p) => new T.Vector3(...p);
  let o = null, lift = null, masa = null, veche = null, noua = null, suruburi = [], tinuta = null, loc = null, refa = null, desfacute = 0, stranse = 0, podea = 0.2, h = JOS;
  const inaltime = { v: 0 }; // cât e ridicată mașina
  const cara = () => noua ?? veche;
  function misca() { o.position.y = inaltime.v; lift.brate.position.y = 0.28 + inaltime.v; }
  function blatul(la, durata, gata) { const t = { v: h }; gsap.to(t, { v: la, duration: durata, ease: 'power1.inOut', onUpdate() { h = t.v; masa.inalta(h); if (cara()?.parent === masa) cara().position.y = h; }, onComplete: gata }); }
  // Sub mașină, bateria ajunge cu fundul la nivelul podelei.
  const sub = () => SUS + podea - 0.1;

  function ridica() {
    if (A.stare !== 'sus') return;
    A.sta();
    sunet.sus();
    gsap.to(inaltime, { v: SUS, duration: 1.6, ease: 'power1.inOut', onUpdate: misca, onComplete() {
      sunet.prinde();
      raspunsBun();
      refa = deSticla(o.g, '#8d9aa0');
      veche.visible = true;
      masa.position.x = -6;
      gsap.to(masa.position, { x: X, duration: 1.1, ease: 'power2.out', onComplete: () => A.cere('masa', 'desfa-masa') });
    } });
    gsap.to(L.ochi.position, { y: 1.75, z: 7.7, duration: 1.6, delay: 0.4, ease: 'power2.inOut' });
    gsap.to(L.tinta, { y: 1.4, duration: 1.6, delay: 0.4, ease: 'power2.inOut' });
  }
  function ridicaMasa() {
    if (A.stare !== 'masa') return;
    A.sta();
    sunet.aer();
    blatul(sub(), 1.2, () => {
      sunet.buf();
      raspunsBun();
      if (!noua) { gsap.delayedCall(0.4, () => A.cere('desprinde', 'desfa-baterie-suruburi')); return; }
      scena.attach(noua);
      suruburi = toate.slice();
      suruburi.forEach((s, i) => { s.visible = true; gsap.to(s.position, { x: s.loc.x, y: s.loc.y - 0.2, z: s.loc.z, duration: 0.5, delay: i * 0.08 }); });
      gsap.delayedCall(0.8, () => A.cere('prinde', 'desfa-baterie-strange'));
    });
  }
  let toate = [];
  function desprinde(s) {
    if (A.stare !== 'desprinde' || !s) return;
    suruburi = suruburi.filter((q) => q !== s);
    sunet.pistol();
    voce.spune(`nr-${++desfacute}`, false);
    gsap.to(s.rotation, { y: '+=12', duration: 0.6, ease: 'none' });
    gsap.timeline().to(s.position, { y: s.loc.y - 0.25, duration: 0.5 }).to(s.position, { y: 0.06, duration: 0.4, ease: 'bounce.out', onStart: () => gsap.delayedCall(0.2, sunet.cioc) });
    if (suruburi.length) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(1.1, () => {
      masa.attach(veche);
      sunet.jos();
      blatul(JOS, 1.2, () => gsap.to(masa.position, { x: -6, duration: 1, ease: 'power2.in', onComplete() { veche.removeFromParent(); veche = null; gsap.to(masa.position, { x: X, duration: 1, ease: 'power2.out', onComplete: alegePlina }); } }));
    });
  }
  // Locul e blatul mesei: bateria vine de sus. Forma stă culcată în piesă, ca „spre afară” să fie în sus.
  function alegePlina() {
    loc = Object.assign(new T.Group(), { fel: 'baterie-plina', raza: 0.6, gol: true, lumina: new T.Mesh(new T.BoxGeometry(LUNG + 0.1, LAT + 0.1, 0.02), new T.MeshBasicMaterial({ color: '#ffd23c', transparent: true, depthWrite: false })) });
    loc.position.set(X, JOS, 0);
    loc.rotation.x = -Math.PI / 2;
    loc.add(loc.lumina);
    scena.add(loc);
    const CULCATA = new T.Quaternion().setFromEuler(new T.Euler(0.3, -0.2, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(-Math.PI / 2, 0, 0)));
    A.ofera(loc, Object.keys(PLINE), 'desfa-plina', (fel) => { const p = pachet(PLINE[fel]); p.rotation.x = Math.PI / 2; return Object.assign(grup(p), { fel, mare: 0.94, muta: [0, 0], intors: CULCATA, drept: true, pachet: p }); });
  }
  function strange(s) {
    if (A.stare !== 'prinde' || !s) return;
    suruburi = suruburi.filter((q) => q !== s);
    sunet.pistol();
    voce.spune(`nr-${++stranse}`, false);
    gsap.killTweensOf([s.position, s.rotation]);
    gsap.to(s.rotation, { y: '-=12', duration: 0.6, ease: 'none' });
    gsap.to(s.position, { ...s.loc, duration: 0.6 });
    if (suruburi.length) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(0.9, () => { sunet.jos(); blatul(JOS, 0.9, () => gsap.to(masa.position, { x: -6.5, duration: 0.9, ease: 'power2.in' })); });
    gsap.delayedCall(2, gata);
  }
  // Curentul ajunge la mașină: se aprind farurile, apoi coboară.
  function gata() {
    raspunsBun();
    sunet.zap();
    refa(); refa = null;
    o.g.attach(noua);
    toate.forEach((s) => { s.visible = false; }); // sub podea, cu mașina plină, nu se mai văd
    const faruri = [];
    o.g.traverse((q) => { if (q.material === M.lumina) faruri.push(q); });
    const aprins = M.lumina.clone();
    faruri.forEach((q) => { q.material = aprins; });
    gsap.fromTo(aprins, { emissiveIntensity: 0 }, { emissiveIntensity: 3, duration: 0.12, repeat: 4, yoyo: true });
    gsap.to(L.ochi.position, { y: 2.3, z: 9, duration: 1.4, delay: 0.7, ease: 'power2.inOut' });
    gsap.to(L.tinta, { y: 1, duration: 1.4, delay: 0.7, ease: 'power2.inOut' });
    gsap.to(inaltime, { v: 0, duration: 1.4, delay: 0.7, ease: 'power1.inOut', onStart: sunet.jos, onUpdate: misca, onComplete() { sunet.buf(); gsap.to(lift.position, { z: -14, duration: 0.8, ease: 'power2.in', onComplete: () => { lift.visible = false; } }); A.gataMasina(); } });
  }

  const deLuat = () => ({ sus: [o], masa: [masa], desprinde: suruburi, prinde: suruburi })[A.stare], fa = { sus: ridica, masa: ridicaMasa, desprinde, prinde: strange };
  return {
    motor() { return { tot: new T.Group(), locuri: [], rot: { y: 0, x: 0 } }; },
    aseaza() {
      o = A.masina();
      o.children[0].visible = false;
      gsap.to(o.g.rotation, { y: 0, duration: 0.9, ease: 'power2.inOut' });
      gsap.to(o.g.position, { y: 0, duration: 0.9 });
      gsap.to(o.g.scale, { x: MARE, y: MARE, z: MARE, duration: 0.9 });
      gsap.to(o.position, { x: 0, z: 0, duration: 0.9, ease: 'power2.inOut' });
      gsap.to(L.ochi.position, { x: 0, y: 2.1, z: 9, duration: 1 });
      gsap.to(L.tinta, { y: 1.35, duration: 1 });
      lift = elevator();
      lift.position.z = -10;
      masa = masaCuFoarfece();
      masa.inalta(JOS);
      masa.position.x = -8;
      scena.add(lift, masa);
      gsap.to(lift.position, { z: 0, duration: 1, delay: 0.7, ease: 'power2.out' });
    },
    incepe() {
      misca();
      o.updateMatrixWorld(true);
      podea = new T.Raycaster(v3(X, -0.5, 0.3), v3(0, 1, 0)).intersectObject(o.g.getObjectByName('caroserie'), true)[0]?.point.y ?? 0.3;
      veche = pachet(0);
      veche.position.set(X, podea - 0.1, 0);
      veche.visible = false;
      scena.add(veche);
      toate = SURUBURI.map((x) => { const s = surubMare(M.auriu); s.children.forEach((q) => { q.rotation.x = Math.PI / 2; }); s.loc = v3(X + x, sub() + 0.08, LAT / 2 + 0.06); s.position.copy(s.loc); s.scale.setScalar(0.62); s.visible = false; scena.add(s); return s; });
      suruburi = toate.slice();
      A.cere('sus', 'desfa-sus');
    },
    pusa(p) {
      loc.lumina.visible = false;
      noua = p.pachet;
      masa.attach(noua);
      noua.rotation.set(0, 0, 0);
      noua.position.set(0, h, 0);
      noua.scale.setScalar(1);
      p.visible = false;
      raspunsBun();
      A.stare = 'asteapta';
      gsap.delayedCall(0.5, () => A.cere('masa', 'desfa-masa'));
      return true;
    },
    cadru() {
      if (!o) return;
      if (veche && refa && !desfacute && veche.parent === scena) { veche.position.y = sub(); toate.forEach((s) => { s.visible = true; }); }
    },
    jos(e) {
      const l = deLuat();
      tinuta = l?.length ? L.ceAtinge(e, l, A.stare === 'sus' || A.stare === 'masa' ? 330 : 130, l.length > 1) : null;
      if (tinuta) sunet.ia();
    },
    misca() {},
    sus() { const p = tinuta; tinuta = null; if (p) fa[A.stare]?.(p); },
    arata() {
      const l = deLuat();
      if (!l?.length) return;
      const p = L.peEcran(l[0]);
      if (A.stare === 'sus') arataMana({ x: 566, y: 520 }, { x: 566, y: 300 }); else if (A.stare === 'masa') arataMana({ x: p.x, y: 600 }, { x: p.x, y: 420 }); else arataMana(p);
    },
    pas() { tinuta = null; fa[A.stare]?.(deLuat()[0]); },
    proba: () => ({ puncte: (deLuat() ?? []).map((q) => L.peEcran(q)) }),
  };
}
