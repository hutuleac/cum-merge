// Etapa 12 a blocului: panourile de pe acoperiș se întorc după soare și umplu bateria; seara, din ea se aprind ferestrele.
import { S, T, grup, cutie, cilindru, bila, prinde, sir, topeste } from './santier.js';
import { macara } from './macara.js';
import { locuit } from './bloc-scari.js';
import { banc } from './bloc-banc.js';
import { ACOPERIS, MACARA, TRONSOANE, SOARE, INTORS, curent, vedeSoarele } from '../bloc.js';
import { apropie } from '../dinamica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z), G = Math.PI / 180;
const LOCURI = [-2.5, -1.05, 0.4].map((x) => V(x, ACOPERIS, 0.3)), MIJLOC = V(-1.05, ACOPERIS + 0.9, 0.3);
const siliciu = new T.MeshStandardMaterial({ color: '#1d4a9c', roughness: 0.2, metalness: 0.25, emissive: '#3f8dff', emissiveIntensity: 0 });

// Un panou pe piciorul lui: e aplecat puțin spre noi și se întoarce la stânga și la dreapta după soare.
export function panou() {
  const cap = grup(topeste(grup(cutie(1.3, 0.05, 1, S.toc), sir(4, (i) => sir(3, (j) => cutie(0.28, 0.03, 0.28, siliciu, [-0.45 + i * 0.3, 0.03, -0.31 + j * 0.31]))), cutie(0.7, 0.07, 0.1, S.negru, [0, -0.05, 0])))), brat = grup(cap);
  cap.rotation.x = 0.75;
  brat.position.y = 0.85;
  return Object.assign(grup(brat, topeste(grup(cilindru(0.06, 0.82, S.tabla, [0, 0.41, 0], 'y', 0.06, 12), cutie(0.6, 0.06, 0.6, S.beton, [0, 0.03, 0])))), { spre(grade) { brat.rotation.z = -grade * G; } });
}
// Bateria, cu trei celule care se umplu de jos în sus.
export function baterie(loc = [1.45, ACOPERIS + 0.3, 1.75]) {
  const celule = sir(3, () => new T.MeshStandardMaterial({ color: '#3a4a44', roughness: 0.4, emissive: '#45e06a', emissiveIntensity: 0 }));
  const g = grup(topeste(grup(cutie(0.78, 1.12, 0.36, S.negru, [0, 0.56, 0]), cutie(0.3, 0.1, 0.24, S.tabla, [0, 1.17, 0]), cutie(0.78, 0.3, 0.3, S.beton, [0, -0.15, 0]))), celule.map((m, i) => cutie(0.6, 0.27, 0.06, m, [0, 0.22 + i * 0.34, 0.18])));
  g.position.set(...loc);
  return Object.assign(g, { plin(k) { celule.forEach((m, i) => { m.emissiveIntensity = 0.9 * Math.max(0, Math.min(1, k * 3 - i)); }); } });
}
// Acoperișul terminat: panourile rămân întoarse spre soarele de după-amiază.
export function acoperisSolar() {
  const b = baterie(), panouri = LOCURI.map((l) => { const p = panou(); p.position.copy(l); p.spre(SOARE.at(-1)); return p; });
  siliciu.emissiveIntensity = 0; // materialul e comun: ieșind din etapa 12 cu soarele pe ele, ar rămâne aprinse
  b.plin(1);
  return Object.assign(grup(b, panouri), { baterie: b, panouri });
}

// Soarele de jucărie, mai aproape decât cel adevărat: spre el se uită panourile, iar umbrele cad de la el.
function creeazaSoarele() {
  const m = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o === 1, fog: false, toneMapped: false });
  const colti = topeste(grup(sir(12, (i) => cilindru(0.1, 0.34, m('#ffb81f'), [0, 0, 0], 'y', 0.01, 8)).map((o, i) => { const a = (i * Math.PI) / 6; o.position.set(Math.sin(a) * 1.02, Math.cos(a) * 1.02, 0); o.rotation.z = -a; return o; })));
  const g = grup(bila(0.72, m('#ffd63d')), bila(0.95, m('#ffe37a', 0.28)), colti);
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return Object.assign(g, { colti });
}
const loculSoarelui = (grade) => { const r = 4 + Math.abs(grade) * 0.028; return V(MIJLOC.x + r * Math.sin(grade * G), MIJLOC.y + r * Math.cos(grade * G), 2.4); };

// Norul care acoperă soarele.
function creeazaNorul() {
  const m = new T.MeshBasicMaterial({ color: '#eef3f6', fog: false, toneMapped: false }), g = topeste(grup([[0, 0, 0, 0.95], [-0.95, -0.2, 0, 0.7], [0.95, -0.15, 0, 0.75], [0.35, 0.45, 0, 0.7], [-0.45, 0.35, 0, 0.6]].map(([x, y, z, r]) => bila(r, m, [x, y, z], [1.15, 0.85, 0.7]))));
  g.traverse((o) => { o.castShadow = o.receiveShadow = false; });
  return g;
}

// Panourile întoarse cu degetul după soare, oră după oră. Fiecare oră însorită umple o celulă; la ora `nor` soarele e acoperit și bateria așteaptă.
// `panouri`: lista lor, care se poate umple și mai târziu; `gata()` vine după ultima oră.
export function dupaSoare(A, { panouri, bat, ore = SOARE, nor = -1, gata }) {
  const { L, scena } = A, S0 = creeazaSoarele(), norul = nor < 0 ? null : creeazaNorul(), lumina = scena.children.find((o) => o.isDirectionalLight), drum = { g: -80 }, mers = { x: 0, v: 0 }, raze = LOCURI.map(() => { const o = cilindru(0.09, 1, new T.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false, fog: false }), [0, 0, 0], 'y', 0.16, 10); o.castShadow = false; o.visible = false; return o; });
  let tinta = 0, ora = -1, plin = 0, insorite = 0, apasat = false, prins = false, merge = false;
  scena.add(S0, ...raze);
  if (norul) { norul.visible = false; scena.add(norul); }
  S0.visible = false;
  siliciu.emissiveIntensity = 0;
  bat.plin(0);
  function asazaSoarele() {
    S0.position.copy(loculSoarelui(drum.g));
    lumina.position.set(lumina.target.position.x + 24 * Math.sin(drum.g * G * 0.8), 20 * Math.cos(drum.g * G * 0.8), 13);
  }
  function oraUrmatoare() {
    if (++ora === ore.length) { merge = false; A.sta(); raze.forEach((r) => { r.visible = false; }); gata(); return; }
    const innorat = ora === nor;
    prins = innorat;
    if (!innorat) insorite++;
    if (innorat) {
      const la = loculSoarelui(ore[ora]);
      norul.visible = true;
      norul.position.set(la.x - 13, la.y + 0.1, 3.7);
      gsap.to(norul.position, { x: la.x, duration: 1.5, ease: 'sine.out' });
    }
    gsap.to(drum, { g: ore[ora], duration: 1.5, ease: 'sine.inOut', onUpdate: asazaSoarele, onComplete() {
      if (!innorat) { sunet.clopot(); A.cere('soare', 'bloc-soare'); return; }
      // Sub nor nu e nimic de făcut: se vede că bateria nu se mai umple, apoi vine altă oră.
      sunet.aer();
      A.voce.spune('bloc-nor', false);
      gsap.to(norul.scale, { x: 1.08, y: 1.08, duration: 0.6, repeat: 3, yoyo: true, ease: 'sine.inOut' });
      gsap.delayedCall(2.6, () => { gsap.to(norul.position, { x: '+=22', duration: 2.6, ease: 'sine.in', onComplete() { norul.visible = false; } }); oraUrmatoare(); });
    } });
  }
  // Panourile se uită încotro arată degetul.
  const spreDeget = (e) => { const q = L.peSol(e, -40, MIJLOC.z), a = Math.atan2(q.x - MIJLOC.x, q.y - MIJLOC.y) / G; tinta = Math.max(-INTORS, Math.min(INTORS, a)); };
  return {
    porneste() { S0.visible = merge = true; asazaSoarele(); gsap.from(S0.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.6 }); oraUrmatoare(); },
    // Apune: soarele coboară, vine noaptea.
    apune() {
      gsap.to(drum, { g: 130, duration: 2.6, ease: 'sine.in', onUpdate() { S0.position.copy(loculSoarelui(drum.g)); S0.position.y -= Math.max(0, drum.g - 80) * 0.12; siliciu.emissiveIntensity *= 0.95; }, onComplete() { S0.visible = false; siliciu.emissiveIntensity = 0; } });
      gsap.to(S0.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.7, delay: 1.2, ease: 'power1.in' }); // dispare după bloc, nu în curte
      L.cerul.vreme('amurg', 1.8);
      gsap.delayedCall(2.4, () => { L.lumineaza(0); L.cerul.vreme('noapte', 1.8); });
    },
    cadru(s, timp) {
      if (!S0.visible) return;
      S0.colti.rotation.z = timp * 0.25;
      const inainte = mers.x;
      apropie(mers, tinta, 7, s);
      panouri.forEach((p) => p.spre(mers.x));
      if (Math.abs(mers.x - inainte) > 0.25) sunet.bucla('motor', 0.14);
      if (!merge || ora < 0) return;
      const umbrit = ora === nor || norul?.visible && Math.abs(norul.position.x - S0.position.x) < 1.6, vede = !umbrit && vedeSoarele(mers.x, drum.g), tare = umbrit ? 0 : curent(mers.x, drum.g);
      siliciu.emissiveIntensity = vede ? 0.75 : 0.12 * tare;
      raze.forEach((r, i) => {
        r.visible = vede;
        if (!vede) return;
        const a = S0.position, b = panouri[i].children[0].getWorldPosition(V(0, 0, 0)), d = b.clone().sub(a);
        r.position.copy(a).addScaledVector(d, 0.56);
        r.scale.set(1, d.length() * 0.86, 1);
        r.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize());
        r.material.opacity = 0.38 + 0.14 * Math.sin(timp * 9 - i);
      });
      const pana = insorite / 3;
      if (vede && !prins && (A.stare === 'soare' || plin > (insorite - 1) / 3)) plin = Math.min(pana, plin + s * 0.34);
      bat.plin(plin + (vede ? 0 : 0.03 * tare * (1 + Math.sin(timp * 14)))); // pieziș, celula doar pâlpâie
      if (!prins && plin >= pana - 1e-6) {
        prins = true;
        apasat = false;
        tinta = ore[ora];
        A.sta();
        A.bine(V(1.45, ACOPERIS + 0.9, 2.4));
        gsap.delayedCall(1.2, oraUrmatoare);
      }
    },
    jos(e) { apasat = true; spreDeget(e); },
    misca(e) { if (apasat) spreDeget(e); },
    sus(e) {
      if (!apasat) return;
      apasat = false;
      if (e.type === 'pointercancel') return;
      spreDeget(e);
      if (!vedeSoarele(tinta, ore[ora])) { sunet.jos(); gsap.fromTo(S0.scale, { x: 1, y: 1 }, { x: 1.25, y: 1.25, duration: 0.25, repeat: 3, yoyo: true }); A.cere('soare', 'bloc-umbra', false); }
    },
    // Mâna arată că panourile se întorc, nu și încotro.
    arata() { const p = L.peEcran(MIJLOC); arataMana({ x: p.x - 90, y: p.y - 40 }, { x: p.x + 90, y: p.y - 40 }); },
    pas() { apasat = false; tinta = ore[ora]; },
    proba: () => ({ ora, plin, soare: S0.visible && L.peEcran(S0), panou: L.peEcran(MIJLOC) }),
  };
}

export function soarele(A) {
  const { scena, facut } = A, M = macara(TRONSOANE.mare), B = banc(A, { macara: M, tavan: 13, sus: 0.8, perete: 0.2, aproape: 220, rezerva: 130 }), bat = baterie(), puse = [], zi = dupaSoare(A, { panouri: puse, bat, gata: seara });
  locuit(A);
  A.priveste([1.4, 9.2, 31], [0.2, 6.5, 0]);
  siliciu.emissiveIntensity = 0;
  M.tot.position.x = -34;
  scena.add(M.tot, bat);
  gsap.from(bat.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, delay: 1.4, ease: 'back.out(1.6)' });
  sunet.camion();
  gsap.to(M.tot.position, { x: MACARA.x, duration: 1.5, ease: 'power2.out', onComplete: urmatorul });
  const piese = sir(3, (i) => Object.assign(B.vino(grup(panou(), prinde(1.5, 1.5, 1.1, [0, 0.7, 0])), -3.4 + i * 2.6, 0.03, 4.6, i + 6, 1.1), { fel: 'panou', sus: 1.45 }));

  // ---- urcatul ----
  function urmatorul() {
    const la = LOCURI[puse.length], loc = B.loc(1.3, 0.9, 0.9, la.x, la.y + 0.5, la.z);
    B.seteaza(piese, [loc], (p) => {
      A.sta();
      loc.visible = false;
      B.du(p, la, () => {
        p.pus = true;
        A.sterge(loc);
        sunet.prinde();
        A.bine(V(la.x, la.y + 1, la.z + 1));
        puse.push(p.children[0]);
        gsap.delayedCall(0.7, puse.length < 3 ? urmatorul : pleacaMacaraua);
      }, 1.2);
    });
    A.cere('panou', 'bloc-panou');
  }
  function pleacaMacaraua() {
    B.seteaza([], [], () => {});
    M.odihna.set(-12, 0, -8);
    sunet.camion();
    gsap.to(M.tot.position, { x: -34, duration: 2, delay: 0.6, ease: 'power1.in', onComplete() { A.sterge(M.tot); } });
    A.priveste([0.2, 12.9, 21], [-0.6, 11.7, 0], 2);
    gsap.delayedCall(2.4, zi.porneste);
  }

  function seara() {
    A.priveste([2.2, 7.4, 29], [0.9, 5.7, 0], 2.2);
    zi.apune();
    // Fiecare celulă aprinde două etaje.
    const u = { k: 1 };
    facut.panouri.forEach((p, n) => gsap.delayedCall(3.2 + n * 0.45, () => { const a = { k: 0 }; sunet.lumina(); gsap.to(a, { k: 1, duration: 0.35, onUpdate: () => p.aprinde(a.k) }); gsap.to(u, { k: 1 - (n + 1) / 9, duration: 0.35, onUpdate: () => bat.plin(u.k) }); }));
    gsap.delayedCall(6.4, () => A.bravo('bloc-seara', 3));
  }
  const acum = () => (A.stare === 'soare' ? zi : B.muta);
  return {
    cadru(s, timp) { B.cadru(s, timp); if (M.tot.parent) M.cadru(s); zi.cadru(s, timp); },
    jos: (e) => acum().jos(e), misca: (e) => acum().misca(e), sus: (e) => acum().sus(e),
    arata() { if (A.stare === 'soare') zi.arata(); else B.arata(); },
    pas() { if (A.stare === 'soare') zi.pas(); else B.muta.apasa(B.libere()[0]); },
    proba: () => ({ ...B.proba(), ...zi.proba() }),
  };
}
