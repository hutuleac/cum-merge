// Runda 12 din „Desfă motorul”: roata dezumflată se schimbă ca la service. Slăbești piulițele cu mașina pe jos, o ridici cu cricul,
// scoți roata, o alegi pe cea bună și o strângi în cruce. Colțul mașinii (`coltul`) e folosit și la frână.
import { M, cilindru, cutie, rotunjit, inel, strunjit, teava, surub, grup, corp, sir, deJur, topeste } from './unelte.js';
import { PIULITE, urmatoarele } from './date.js';
import { inelul } from './interior.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';
import * as T from '../../lib/three.min.js';

const MARE = 2.35, PRINDERE = 0.27, FATA = 0.1, SUS = 0.036, MOALE = -0.66; // mărimea mașinii; cercul piulițelor și fața jantei, față de raza roții; cât se înclină mașina pe cric și cât coboară pe roata moale
const JANTE = { sport: { spite: 5, lat: 0.2, m: M.aluminiu }, berlina: { spite: 10, lat: 0.07, m: M.prelucrat }, otel: { spite: 7, lat: 0.13, m: M.fier } };
const unghi = (i) => Math.PI / 2 - (i * 2 * Math.PI) / PIULITE;
export const locPiulita = (i, z = FATA) => new T.Vector3(PRINDERE * Math.cos(unghi(i)), PRINDERE * Math.sin(unghi(i)), z);

// Roata de rază 1, cu fața spre +z. `moale`: stă turtită pe jos, fără aer.
export function roataMasina(id, moale) {
  const { spite, lat, m } = JANTE[id];
  const cauciuc = topeste(grup(strunjit([[0.66, -0.4], [0.7, -0.44], [0.84, -0.46], [0.95, -0.42], [0.985, -0.35], ...sir(3, (i) => [[0.985, -0.25 + i * 0.14], [0.955, -0.245 + i * 0.14], [0.955, -0.225 + i * 0.14], [0.985, -0.22 + i * 0.14]]).flat(), [0.985, 0.13], [0.95, 0.2], [0.84, 0.24], [0.7, 0.22], [0.66, 0.18]], M.cauciuc, [0, 0, 0], 'z', 72),
    strunjit([[0.86, 0.236], [0.86, 0.246], [0.845, 0.246], [0.845, 0.236]], M.negru, [0, 0, 0], 'z', 56), deJur(44, 0.955, (x, y, a) => cutie(0.05, 0.012, 0.5, M.negru, [x, y, -0.1], [0, 0, a]))));
  if (moale) cauciuc.traverse(({ geometry: g }) => {
    if (!g) return;
    const p = g.attributes.position;
    // Sub y = −0,8 cauciucul se strivește și se umflă în lateral.
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < -0.7) { const t = Math.min(1, (-0.7 - y) / 0.28); p.setY(i, -0.7 - 0.1 * t); p.setZ(i, -0.11 + (p.getZ(i) + 0.11) * (1 + 0.32 * Math.sin(t * Math.PI * 0.8))); } }
    g.computeVertexNormals();
  });
  const janta = topeste(grup(
    strunjit([[0.64, -0.42], [0.69, -0.42], [0.67, -0.36], [0.6, -0.3], [0.6, 0.06], [0.665, 0.15], [0.7, 0.2], [0.685, 0.215], [0.64, 0.17], [0.575, 0.06], [0.575, -0.3], [0.64, -0.42]], m, [0, 0, 0], 'z', 64),
    deJur(spite, 0.43, (x, y, a) => rotunjit(0.38, lat, 0.09, 0.03, m, [x, y, 0.045], [0, 0, a])),
    strunjit([[0.12, -0.06], [0.37, -0.06], [0.37, 0.05], [0.34, FATA], [0.17, FATA], [0.15, 0.07], [0, 0.07]], m, [0, 0, 0], 'z', 48), strunjit([[0.13, 0.07], [0.13, 0.1], [0.11, 0.115], [0, 0.12]], M.otelInchis, [0, 0, 0], 'z', 32),
    sir(PIULITE, (i) => { const p = locPiulita(i); return cilindru(0.062, 0.006, M.lucios, [p.x, p.y, FATA], 'z', 0.062, 20); }), cilindru(0.012, 0.09, M.negru, [0.62 * Math.cos(2.2), 0.62 * Math.sin(2.2), 0.13], 'z')));
  return grup(cauciuc, janta);
}
export const piulitaRoata = () => topeste(grup(strunjit([[0.045, -0.02], [0.06, 0], [0.075, 0.005], [0.075, 0.03], [0.06, 0.04]], M.crom, [0, 0, 0], 'z', 24), strunjit([[0.062, 0.03], [0.064, 0.1], [0.05, 0.125], [0.03, 0.132], [0, 0.134]], M.crom, [0, 0, 0], 'z', 6)));

// Ce se vede sub roată: discul, butucul cu cinci prezoane și brațul de care e prins. Etrierul îl pune fiecare rundă.
export function coltul() {
  const disc = topeste(grup(strunjit([[0.3, -0.14], [0.6, -0.14], [0.6, -0.1], [0.3, -0.1]], M.prelucrat, [0, 0, 0], 'z', 72), strunjit([[0.3, -0.2], [0.6, -0.2], [0.6, -0.17], [0.3, -0.17]], M.prelucrat, [0, 0, 0], 'z', 72), deJur(30, 0.45, (x, y, a) => cutie(0.29, 0.014, 0.05, M.otelInchis, [x, y, -0.155], [0, 0, a])),
    deJur(10, 0.45, (x, y, a) => sir(3, (k) => { const u = a + (k - 1) * 0.16, r = 0.36 + k * 0.09; return cilindru(0.016, 0.006, M.lucios, [r * Math.cos(u), r * Math.sin(u), -0.098], 'z', 0.016, 10); })),
    strunjit([[0.3, -0.2], [0.31, -0.1], [0.3, -0.03], [0.27, -0.01], [0.13, -0.01], [0.12, 0.05], [0.08, 0.06], [0, 0.06]], M.otelInchis, [0, 0, 0], 'z', 48), sir(PIULITE, (i) => { const p = locPiulita(i); return cilindru(0.032, 0.18, M.prelucrat, [p.x, p.y, 0.06], 'z', 0.032, 14); })));
  const brat = topeste(grup(cilindru(0.16, 0.24, M.fier, [0, 0, -0.32], 'z'), cilindru(0.05, 0.9, M.prelucrat, [0, 0, -0.75], 'z'), rotunjit(0.2, 0.9, 0.14, 0.05, M.fier, [0, 0.1, -0.36]), cilindru(0.075, 0.5, M.otelInchis, [0, 0.64, -0.42]), teava(sir(41, (i) => [0.13 * Math.cos(i * 0.8), 0.5 + i * 0.0095, -0.42 + 0.13 * Math.sin(i * 0.8)]), 0.022, M.galben, 160, 8), rotunjit(0.16, 0.1, 0.7, 0.03, M.fier, [0, -0.34, -0.6])));
  return { tot: grup(disc, brat), disc, brat };
}

// Mașina vine mare, cu roata din față chiar în mijloc. Roțile dinspre noi devin ale noastre, cu piulițe adevărate.
export function aproape(A, { moale } = {}) {
  const o = A.masina(), { L } = A, id = o.d.id, fata = o.g.getObjectByName('roata-4'), spate = o.g.getObjectByName('roata-2'), raza = fata.userData.roata;
  const pe = (w, r) => { const g = Object.assign(grup(r), {}); g.position.copy(w.position); g.scale.setScalar(raza); w.parent.add(g); w.visible = false; return g; };
  const alta = roataMasina(id), roata = moale === null ? null : roataMasina(id, moale), c = coltul(), colt = pe(fata, c.tot);
  alta.userData.roata = raza;
  alta.add(...sir(PIULITE, (i) => { const n = piulitaRoata(); n.position.copy(locPiulita(i)); return n; }));
  pe(spate, alta);
  if (roata) colt.add(roata);
  o.children[0].visible = false;
  gsap.to(o.g.rotation, { y: 0, duration: 0.9, ease: 'power2.inOut' });
  gsap.to(o.g.position, { y: 0, duration: 0.5 });
  gsap.to(o.g.scale, { x: MARE, y: MARE, z: MARE, duration: 1, ease: 'power2.inOut' });
  gsap.to(o.position, { x: -fata.position.x * MARE, z: 0, duration: 1, ease: 'power2.inOut' });
  const z = fata.position.z * MARE, y = raza * MARE;
  const vezi = (x, sus, dist, durata = 0.9, gata) => { gsap.to(L.ochi.position, { x, y: y + sus + 0.35, z: z + dist, duration: durata, ease: 'power2.inOut' }); gsap.to(L.tinta, { x: x * 0.2, y: y + sus, z, duration: durata, ease: 'power2.inOut', onComplete: gata }); };
  // Mașina se înclină în jurul roții din spate: se ridică doar botul. `v`: 1 = pe cric, 0 = pe jos.
  const dx = spate.position.x * MARE;
  const inclina = (v) => { const u = SUS * v; o.g.rotation.z = u; o.g.position.set(dx - dx * Math.cos(u), -dx * Math.sin(u), 0); };
  return {
    // Înălțimea pragului deasupra punctului x, z: acolo se sprijină cricul sau capra.
    prag(x, zz) { o.updateMatrixWorld(true); const h = new T.Raycaster(new T.Vector3(x, -0.5, zz), new T.Vector3(0, 1, 0)).intersectObject(o.g.getObjectByName('caroserie'), true)[0]; return h ? h.point.y : 0.5; },
    urca: (v, x) => Math.sin(SUS * v) * (x - dx - o.position.x),
    o, colt, roata, c, y, z, raza: raza * MARE, marit: MARE, vezi, inclina,
    // Mașina se face la loc, cât la celelalte runde, și pleacă.
    gata() {
      gsap.to(o.g.scale, { x: 0.95, y: 0.95, z: 0.95, duration: 1, ease: 'power2.inOut' });
      gsap.to(o.position, { x: 0, duration: 1, ease: 'power2.inOut' });
      gsap.to(L.ochi.position, { x: 0, y: 2.3, z: 9, duration: 1, ease: 'power2.inOut' });
      gsap.to(L.tinta, { x: 0, y: 1, z: 0, duration: 1, ease: 'power2.inOut', onComplete: () => A.gataMasina() });
    },
  };
}

// Cricul pe roți: talpa joasă, brațul care se ridică sub prag și mânerul de pompat.
function cric() {
  const brat = grup(topeste(grup(rotunjit(0.78, 0.07, 0.09, 0.03, M.rosu, [0.39, 0, 0.1]), rotunjit(0.78, 0.07, 0.09, 0.03, M.rosu, [0.39, 0, -0.1]), cilindru(0.05, 0.3, M.prelucrat, [0, 0, 0], 'z')))), taler = topeste(grup(cilindru(0.13, 0.04, M.cauciuc, [0, 0.07, 0]), cilindru(0.1, 0.09, M.otelInchis, [0, 0, 0])));
  const maner = grup(topeste(grup(cilindru(0.032, 1.05, M.prelucrat, [0, 0.52, 0]), cilindru(0.045, 0.26, M.negru, [0, 1.02, 0]))));
  brat.position.set(-0.42, 0.17, 0);
  taler.position.set(0.78, 0, 0);
  brat.add(taler);
  maner.position.set(-0.5, 0.2, 0);
  maner.rotation.z = 0.5;
  const tot = grup(topeste(grup([-1, 1].map((k) => [rotunjit(1.15, 0.13, 0.05, 0.03, M.rosu, [0, 0.14, k * 0.18]), cilindru(0.08, 0.05, M.otelInchis, [0.5, 0.08, k * 0.24], 'z'), cilindru(0.06, 0.05, M.otelInchis, [-0.5, 0.06, k * 0.24], 'z')]), rotunjit(0.3, 0.16, 0.3, 0.04, M.otelInchis, [-0.42, 0.18, 0]), cilindru(0.05, 0.4, M.crom, [-0.2, 0.16, 0], 'x'))), brat, maner);
  return Object.assign(tot, { maner, ridica(u) { brat.rotation.z = u; taler.rotation.z = -u; } });
}

const ALESE = { 'roata-buna': 1, 'roata-mica': 0.62, 'roata-moale': 1 };

export function roata(A) {
  const { L, voce, indiciu, scena } = A;
  let K = null, loc = null, piulite = [], cr = null, pompat = 0, stranse = [], tinuta = null, noua = null, gresit = false, linii = null, urca = null;
  const sta = (id, stare) => A.cere(stare, id);
  // Roata neprinsă bine stă strâmb, trasă spre piulițele deja strânse.
  function strambe(durata = 0.35) {
    const n = stranse.length, s = stranse.reduce((v, i) => v.add(locPiulita(i, 0)), new T.Vector3()), k = n === PIULITE ? 0 : 1;
    gsap.to(noua.rotation, { x: k * (s.y * 0.4 + (n ? 0 : 0.08)), y: -k * s.x * 0.4, duration: durata, ease: 'back.out(2)' });
    gsap.to(noua.position, { z: 0.07 * (1 - n / PIULITE), duration: durata });
  }
  function slabeste(n) {
    if (A.stare !== 'slabeste' || !n || n.slaba) return;
    n.slaba = true;
    sunet.scartie();
    voce.spune(`nr-${piulite.filter((q) => q.slaba).length}`, false);
    gsap.to(n.rotation, { z: '+=2.2', duration: 0.45, ease: 'power2.out' });
    gsap.to(n.position, { z: FATA + 0.05, duration: 0.45 });
    if (piulite.some((q) => !q.slaba)) { indiciu().asteapta(); return; }
    A.sta();
    raspunsBun();
    K.vezi(-0.7, 0.05, 6.1, 1);
    cr = cric();
    cr.position.set(-4.4, 0, K.z - 0.25);
    prag0 = K.prag(TALER, K.z - 0.25);
    scena.add(cr);
    gsap.to(cr.position, { x: -1.62, duration: 1, delay: 0.5, ease: 'power2.out', onComplete: () => sta('desfa-cric', 'cric') });
  }
  // O apăsare pe mâner = o pompare.
  const inalt = { v: MOALE };
  let prag0 = 0; // pragul mașinii, cu roata moale, în dreptul talerului
  const TALER = -1.3;
  // Talerul urcă întâi până la prag, apoi îl ține: brațul are 0,78 și se rotește la 0,17 de podea.
  function ridicata() {
    K.inclina(inalt.v);
    if (!cr) return;
    const la = prag0 + K.urca(inalt.v, TALER) - K.urca(MOALE, TALER), u = Math.asin(Math.max(0, Math.min(0.9, (la - 0.26) / 0.78)));
    cr.ridica(0.02 + (u - 0.02) * Math.min(1, (inalt.v - MOALE) / 0.35));
  }
  function pompeaza() {
    if (A.stare !== 'cric' || urca?.isActive()) return;
    pompat++;
    sunet.pompa();
    gsap.timeline().to(cr.maner.rotation, { z: 1.25, duration: 0.22, ease: 'power2.in' }).to(cr.maner.rotation, { z: 0.5, duration: 0.3 });
    urca = gsap.to(inalt, { v: [0.2, 0.6, 1][pompat - 1], duration: 0.45, ease: 'power1.inOut', onUpdate: ridicata });
    if (pompat < 3) { indiciu().asteapta(); return; }
    A.sta();
    raspunsBun();
    // Cu roata în aer, piulițele slăbite ies singure, una după alta.
    piulite.forEach((n, i) => gsap.delayedCall(0.7 + i * 0.16, () => { sunet.pistol(); scena.attach(n); gsap.to(n.rotation, { z: '+=9', duration: 0.5 }); gsap.to(n.position, { z: '+=0.45', duration: 0.3 }); gsap.to(n.position, { x: 1.35 + i * 0.13, y: 0.09, duration: 0.5, delay: 0.25, ease: 'power2.in' }); }));
    gsap.delayedCall(2.1, () => sta('desfa-roata-jos', 'jos-roata'));
  }
  function scoateRoata() {
    if (A.stare !== 'jos-roata') return;
    A.sta();
    const r = K.roata;
    if (r.parent !== scena) scena.attach(r);
    sunet.ia();
    gsap.timeline().to(r.position, { z: K.z + 0.55, x: r.position.x + 0.3, duration: 0.4, ease: 'power2.out' }).to(r.position, { y: K.raza * 0.82, duration: 0.35, ease: 'bounce.out', onStart: () => sunet.buf() })
      .to(r.position, { x: 6, duration: 1, ease: 'power1.in' }).to(r.rotation, { z: -6, duration: 1, ease: 'power1.in' }, '<').call(() => { r.visible = false; });
    gsap.delayedCall(1.7, alegeRoata);
  }
  function alegeRoata() {
    loc = Object.assign(new T.Group(), { fel: 'roata-buna', raza: 0.6, gol: true, lumina: inelul(1.02) });
    loc.lumina.visible = true;
    loc.add(loc.lumina);
    K.colt.add(loc);
    A.ofera(loc, Object.keys(ALESE), 'desfa-roata-noua', (fel) => { const r = roataMasina(K.o.d.id, fel === 'roata-moale'); r.scale.setScalar(ALESE[fel]); return Object.assign(grup(r), { fel, mare: 1.08 }); });
  }
  function laCruce() {
    linii = grup(new T.Mesh(new T.BufferGeometry(), M.auriu));
    linii.clear();
    noua.add(linii);
    piulite.forEach((n, i) => {
      gsap.killTweensOf([n.position, n.rotation]);
      noua.attach(n);
      n.quaternion.identity();
      n.scale.setScalar(1);
      const p = locPiulita(i, FATA + 0.09);
      gsap.to(n.position, { x: p.x, y: p.y, z: p.z + 0.25, duration: 0.45, delay: i * 0.08, ease: 'power2.inOut' });
      gsap.to(n.position, { z: p.z, duration: 0.25, delay: 0.5 + i * 0.08 });
      gsap.to(n.rotation, { z: -7, duration: 0.3, delay: 0.5 + i * 0.08, onStart: sunet.cioc });
    });
    strambe();
    K.vezi(0.25, 0, 3.3, 1.1, () => sta('desfa-cruce', 'cruce'));
  }
  function strange(n) {
    if (A.stare !== 'cruce' || !n) return;
    const i = piulite.indexOf(n), bune = urmatoarele(stranse);
    if (stranse.includes(i)) return;
    if (!bune.includes(i)) {
      // Strânsă lângă cealaltă, roata se strâmbă și mai tare, piulița sare înapoi. Apoi cele bune clipesc.
      gresit = true;
      A.stare = 'asteapta';
      indiciu().opreste();
      sunet.scrasnet();
      const p = locPiulita(i, 0).add(locPiulita(stranse.at(-1), 0));
      gsap.timeline().to(n.rotation, { z: '-=3', duration: 0.3 }).to(noua.rotation, { x: p.y * 0.5, y: -p.x * 0.5, duration: 0.3 }, 0).to(noua.rotation, { z: 0.05, duration: 0.07, repeat: 5, yoyo: true })
        .call(() => { sunet.boing(); voce.spune('desfa-cruce-nu', false); strambe(0.5); gsap.to(n.rotation, { z: '+=3', duration: 0.4 }); }).call(() => { noua.rotation.z = 0; A.stare = 'cruce'; indiciu().asteapta(); }, null, '+=0.55');
      return;
    }
    gresit = false;
    const de = stranse.at(-1);
    stranse.push(i);
    sunet.pistol();
    voce.spune(`nr-${stranse.length}`, false);
    gsap.killTweensOf([n.position, n.rotation, n.scale]);
    n.scale.setScalar(1);
    n.traverse((q) => { if (q.isMesh) q.material = M.auriu; }); // cele strânse se văd aurii
    gsap.to(n.rotation, { z: '-=9', duration: 0.5, ease: 'power2.out' });
    gsap.to(n.position, { z: FATA, duration: 0.5 });
    strambe();
    if (de !== undefined) linie(de, i);
    if (stranse.length < PIULITE) { indiciu().asteapta(); return; }
    A.sta();
    gsap.delayedCall(0.35, () => { linie(i, stranse[0]); raspunsBun(); sunet.lumina(); });
    gsap.to(linii.scale, { x: 1.12, y: 1.12, duration: 0.25, delay: 0.8, repeat: 3, yoyo: true });
    gsap.delayedCall(2, () => {
      linii.visible = false;
      K.vezi(-0.7, 0.05, 6.1, 0.9);
      gsap.to(inalt, { v: 0, duration: 1.1, delay: 0.7, ease: 'power1.inOut', onUpdate: ridicata, onStart: () => sunet.aer(), onComplete() {
        sunet.buf();
        cr.ridica(0.02);
        gsap.to(cr.position, { x: -7, duration: 0.7, ease: 'power2.in' });
        noua.userData.roata = K.raza / MARE;
        K.gata();
      } });
    });
  }
  // Drumul cheii, de la o piuliță la alta: la sfârșit iese o stea.
  function linie(a, b) {
    const p = locPiulita(a, FATA + 0.15), q = locPiulita(b, FATA + 0.15), l = corp(new T.CylinderGeometry(0.013, 0.013, p.distanceTo(q), 10), AUR);
    l.position.copy(p).lerp(q, 0.5);
    l.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.clone().sub(p).normalize());
    l.castShadow = false;
    linii.add(l);
  }
  const ceE = (e, l) => L.ceAtinge(e, l, 150, true), libere = () => (A.stare === 'slabeste' ? piulite.filter((n) => !n.slaba) : piulite.filter((n, i) => !stranse.includes(i)));

  return {
    motor() { return { tot: new T.Group(), locuri: [], rot: { y: 0, x: 0 } }; },
    aseaza() {
      K = aproape(A, { moale: true });
      piulite = sir(PIULITE, (i) => { const n = piulitaRoata(); n.position.copy(locPiulita(i)); K.roata.add(n); return n; });
      K.vezi(-0.7, 0.05, 6.1, 1);
    },
    incepe() { const t = { v: 0 }; gsap.to(t, { v: MOALE, duration: 0.8, onUpdate: () => K.inclina(t.v) }); sunet.fas(); K.vezi(0.25, 0, 3.6, 1, () => sta('desfa-piulite', 'slabeste')); },
    pusa(p) {
      noua = p;
      p.position.set(0, 0, 0);
      p.quaternion.identity();
      loc.lumina.visible = false;
      raspunsBun();
      A.stare = 'asteapta';
      gsap.delayedCall(0.4, laCruce);
      return true;
    },
    cadru() {
      const t = performance.now() / 160, clipesc = A.stare === 'cruce' && gresit ? urmatoarele(stranse) : [];
      piulite.forEach((n, i) => { if (A.stare === 'cruce') n.scale.setScalar(clipesc.includes(i) ? 1.18 + 0.18 * Math.sin(t) : 1); });
    },
    jos(e) {
      if (A.stare === 'slabeste' || A.stare === 'cruce') tinuta = ceE(e, libere());
      else if (A.stare === 'cric') tinuta = L.ceAtinge(e, [cr], 260);
      else if (A.stare === 'jos-roata') { tinuta = L.ceAtinge(e, [K.roata], 260); if (tinuta) sunet.ia(); }
    },
    misca(e) {
      if (A.stare !== 'jos-roata' || tinuta !== K.roata) return;
      if (K.roata.parent !== scena) scena.attach(K.roata);
      const p = L.peSol(e, -99, K.z + 0.4);
      K.roata.position.set(p.x, Math.max(K.raza * 0.8, p.y), K.z + 0.4);
    },
    sus() {
      const n = tinuta;
      tinuta = null;
      if (!n) return;
      if (A.stare === 'slabeste') slabeste(n); else if (A.stare === 'cruce') strange(n); else if (A.stare === 'cric') pompeaza(); else if (A.stare === 'jos-roata') scoateRoata();
    },
    arata() {
      if (A.stare === 'slabeste') arataMana(L.peEcran(libere()[0]));
      // La început arată doar că se strânge, oricare; după o greșeală, una dintre cele bune.
      else if (A.stare === 'cruce') { const l = libere(); arataMana(L.peEcran(gresit || !stranse.length ? piulite[urmatoarele(stranse)[0]] : l[Math.floor(Math.random() * l.length)])); }
      else if (A.stare === 'cric') { const p = L.peEcran(cr.maner.localToWorld(new T.Vector3(0, 0.9, 0))); arataMana(p, { x: p.x - 40, y: p.y + 130 }); }
      else if (A.stare === 'jos-roata') { const p = L.peEcran(K.roata); arataMana(p, { x: p.x + 260, y: p.y + 60 }); }
    },
    pas() {
      if (A.stare === 'slabeste') slabeste(libere()[0]);
      else if (A.stare === 'cric') pompeaza();
      else if (A.stare === 'jos-roata') { tinuta = null; scoateRoata(); }
      else if (A.stare === 'cruce') { tinuta = null; strange(piulite[urmatoarele(stranse)[0]]); }
    },
    proba: () => ({ puncte: piulite.map((n) => L.peEcran(n)), stranse: [...stranse], cric: cr && L.peEcran(cr) }),
  };
}
const AUR = new T.MeshBasicMaterial({ color: '#ffd23c' });
