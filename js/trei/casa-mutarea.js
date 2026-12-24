// Etapa 12: mutarea. Mobila în camerele ei, becurile seara, casa desfăcută pe straturi, apoi grădina.
import { T, S, grup, cutie, cilindru, corp, bila, sir, topeste, prinde, mutaPiese, vino, zboara, mobila, basculanta, camp } from './santier.js';
import { restulMobilei } from './casa-interior.js';
import { culoareaCasei } from './casa-haina.js';
import { masina, eIncarcata } from './masini.js';
import { ursul } from './casa-urs.js';
import { CASA, ETAJ, CAMERE, MUTAT } from '../santier.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import * as sunet from '../sunet.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const LOCUL = { bedSingle: [1.95, ETAJ + 0.02, 0.6, -Math.PI / 2], loungeSofa: [1.2, CASA.podea + 0.03, 0.35, 0], kitchenFridge: [-2.85, CASA.podea + 0.02, -0.7, Math.PI / 2] };

export function mutarea(A) {
  const { L, scena, bucati, facut } = A, urs = ursul(), camion = basculanta(17, 6.9), lampi = facut.lampi.lampi;
  let piese = [], tinte = [], pePus = null, casa = null;
  // Culoarea aleasă la vopsit.
  const vopsea = S.tencuiala.clone();
  vopsea.color.set(culoareaCasei());
  facut.haina[2].fete.forEach((f) => { f.material = vopsea; });
  urs.position.set(0.1, CASA.podea + 0.02, 1.7);
  scena.add(urs, camion.tot);
  const muta = mutaPiese(L, { piese: () => piese.filter((p) => !p.pus), tinte: () => tinte, pus: (p, t) => pePus(p, t), aleasa: () => piese.aleasa, atinsLoc: (t) => { const p = piese.aleasa ?? piese.find((o) => !o.pus); if (p) pePus(p, t); }, sus: 0.8, tavan: 6, perete: 3.4, rezerva: 90, aproape: 170 });
  A.priveste([1.6, 5.2, 22], [-0.2, 3, 0]);
  A.fata(1);
  const u = { x: 17 };
  gsap.to(u, { x: 7.4, duration: 1.9, ease: 'power2.out', onStart: sunet.camion, onUpdate() { camion.mergi(u.x); if (this.progress() < 0.7) bucati.praf(V(u.x - 2, 0.1, 7.6), { cat: 1, raza: 0.4, marime: 1.5, tare: 0.35 }); }, onComplete() { sunet.claxonMare(); mobilele(); } });

  // ---- a. fiecare lucru în camera lui ----
  function mobilele() {
    tinte = Object.entries(CAMERE).map(([id, q]) => { const c = cutie(id === 'bucatarie' ? 1.7 : 2.6, 0.06, 1.5, S.loc), o = grup(c); c.castShadow = false; o.position.set(q.x, q.jos + 0.06, q.z + 0.2); scena.add(o); return Object.assign(o, { camera: id }); });
    piese = amesteca(MUTAT).map(({ id, unde }, i) => {
      const o = grup(mobila(id));
      o.add(prinde(1.7, 1.5, 1.3, [0, 0.5, 0]));
      o.position.set(6, 2, 6.4);
      const p = Object.assign(vino(scena, o, (i - 1) * 2.4 - 0.3, 0, 4.9, i * 2, 1.1), { fel: id, unde });
      if (id === 'bedSingle') o.rotation.y = 0.9;
      return Object.assign(p, { stat: o.rotation.y });
    });
    gsap.delayedCall(1, () => { gsap.to(u, { x: 22, duration: 2, ease: 'power2.in', onStart: sunet.camion, onUpdate: () => camion.mergi(u.x), onComplete: () => { camion.tot.visible = false; } }); });
    pePus = (p, t) => {
      if (!t) { piese.aleasa = p; sunet.sus(); muta.inapoi(p); tinte.forEach((o, i) => gsap.fromTo(o.scale, { x: 1, z: 1 }, { x: 1.2, z: 1.2, duration: 0.22, delay: i * 0.25, repeat: 1, yoyo: true })); return; }
      A.sta();
      piese.aleasa = null;
      const bun = t.camera === p.unde, c = CAMERE[t.camera], [x, y, z, unghi] = bun ? LOCUL[p.fel] : [c.x, c.jos + 0.03, c.z + 0.5, p.stat];
      zboara(p, V(x, y, z), 0.8, 0.9);
      gsap.to(p.scale, { x: 1, y: 1, z: 1, duration: 0.6 });
      gsap.to(p.rotation, { y: unghi, duration: 0.7 });
      gsap.delayedCall(0.85, () => {
        sunet.buf();
        bucati.praf(V(x, y, z + 0.4), { cat: 8, raza: 0.6, tare: 0.3, culoare: '#d9ccb8' });
        if (bun) {
          p.pus = true;
          bucati.scantei(V(x, y + 0.8, z + 0.5));
          if (piese.every((o) => o.pus)) { A.bine(V(0, 3, 1)); tinte.forEach((o) => A.sterge(o)); gsap.delayedCall(0.5, restul); } else A.cere('mobila', 'casa-mobila');
          return;
        }
        // Încearcă și ursul: nu prea merge.
        sunet.hihi();
        gsap.to(p.rotation, { z: 0.12, duration: 0.1, repeat: 7, yoyo: true, onComplete: () => { p.rotation.z = 0; } });
        gsap.delayedCall(1.1, () => { sunet.boing(); gsap.to(p.rotation, { y: p.stat, duration: 0.4 }); gsap.to(p.scale, { x: 1.1, y: 1.1, z: 1.1, duration: 0.4 }); muta.inapoi(p); A.cere('mobila', 'casa-altacamera', false); });
      });
    };
    A.cere('mobila', 'casa-mobila');
  }
  const lucruri = [];
  function restul() {
    restulMobilei().forEach((o, i) => { scena.add(o); lucruri.push(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.45, delay: i * 0.16, ease: 'back.out(1.9)', onComplete: sunet.lemn }); });
    gsap.delayedCall(1.9, () => { L.cerul.vreme('noapte', 2.4); gsap.delayedCall(1.8, () => A.cere('lumini', 'casa-seara')); });
  }

  // ---- b. becurile ----
  function aprinde(l) {
    if (l.aprins) return;
    l.aprins = true;
    sunet.lumina();
    const k = { v: 0 };
    gsap.to(k, { v: 1, duration: 0.4, ease: 'back.out(2)', onUpdate: () => l.lumineaza(k.v) });
    if (!lampi.every((o) => o.aprins)) { A.cere('lumini', 'casa-seara'); return; }
    A.sta();
    A.bine(V(0, 3, 1));
    urs.sare();
    gsap.delayedCall(1.6, () => { A.fata(0, 1.6); A.priveste([5, 6.4, 25.5], [0, 3.5, 0], 2); facut.sticla.emissive.set('#ffc860'); gsap.fromTo(facut.sticla, { emissiveIntensity: 0 }, { emissiveIntensity: 0.9, opacity: 0.8, duration: 1 }); });
    gsap.delayedCall(3.4, () => L.cerul.vreme('zi', 2.2));
    gsap.delayedCall(5, () => { casa = new T.Group(); casa.position.set(0, 3.2, 2); scena.add(casa); A.cere('desfa', 'casa-desfa'); });
  }

  // ---- c. casa pe straturi: fiecare piele se depărtează, apoi totul revine ----
  function desface() {
    A.sta();
    facut.straturi(true);
    sunet.sus();
    A.priveste([13.5, 10.5, 35], [-0.6, 4.4, 0], 1.8);
    // Fața se deschide și ea, ca să se vadă camerele.
    gsap.delayedCall(1.4, () => A.fata(1, 1.5));
    gsap.delayedCall(5, () => A.fata(0, 1.2));
    gsap.to(facut.sticla, { emissiveIntensity: 0, opacity: 0.42, duration: 0.8 });
    const pleaca = (o, x, y, z, cand) => { const d = o.position.clone(); gsap.timeline().to(o.position, { x: d.x + x, y: d.y + y, z: d.z + z, duration: 1.1, delay: cand, ease: 'back.out(1.2)' }).to(o.position, { x: d.x, y: d.y, z: d.z, duration: 0.7, ease: 'power2.in' }, 6.2 - cand * 0.6); };
    const { sus } = facut.parti, SUS = 2.4;
    pleaca(facut.acoperis, 0, 5.4, 0, 0.2);
    sus.forEach((o) => pleaca(o, 0, SUS, 0, 0.6));
    [...facut.baie.children.filter((o) => o.position.y > ETAJ - 0.1), facut.fire, facut.tablou, facut.bec, facut.lampi].forEach((o) => pleaca(o, 0, SUS, 0, 0.6)); // chiuveta de la bucătărie rămâne jos
    piese.forEach((p) => { if (p.position.y > ETAJ - 0.1) pleaca(p, 0, SUS, 0, 0.6); });
    lucruri.forEach((o) => { if (o.position.y > ETAJ - 0.1) pleaca(o, 0, SUS, 0, 0.6); });
    // Haina, foaie cu foaie, în afară. Fața e prinsă de zidul din față, deci pleacă odată cu el.
    facut.haina.forEach((h, i) => h.fete.concat(h.children).filter((f, k, l) => l.indexOf(f) === k).forEach((f) => pleaca(f, f.spre[0] * (1.1 + i * 0.9), 0, f.spre[1] * (1.1 + i * 0.9), 1.1 + (2 - i) * 0.35)));
    [0.3, 0.8, 1.2, 1.6, 2].forEach((t) => gsap.delayedCall(t, sunet.sus));
    gsap.delayedCall(7.2, () => facut.straturi(false));
    gsap.delayedCall(6.9, () => { sunet.buf(); bucati.praf(V(0, 0.2, 2.8), { cat: 40, raza: 4, marime: 1.6, tare: 0.35 }); A.priveste([4.6, 6, 23.5], [0, 2.9, 0], 2); gradina(); });
  }

  // ---- d. grădina crește ----
  function gradina() {
    gsap.to(camp.iarba, { value: 1, duration: 2.6, delay: 0.4, ease: 'power1.inOut' });
    gsap.to(facut.recuzita.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5 });
    const rasare = (o, cand) => { scena.add(o); gsap.from(o.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.6, delay: cand, ease: 'back.out(1.8)' }); };
    sir(7, (i) => { const o = cutie(0.95 - (i % 2) * 0.12, 0.07, 0.5, S.piatra2, [0, 0, 0], [0, (i % 3) * 0.12 - 0.1, 0]), g = grup(o); g.position.set(-1.75 + Math.sin(i * 0.7) * 0.16, 0.03, 3.25 + i * 0.68); rasare(g, 0.9 + i * 0.12); });
    const CULORI = ['#e8463a', '#ffce3a', '#b86ad0', '#ff8fb0', '#ffffff'].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0 }));
    const mic = (r, m, loc) => corp(new T.IcosahedronGeometry(r, 1), m, loc);
    const floare = (x, z, m, k) => { const g = topeste(grup(cilindru(0.018, 0.36, S.tufa, [0, 0.18, 0], 'y', 0.014, 5), sir(6, (i) => mic(0.055, m, [0.075 * Math.cos(i * 1.05), 0.38, 0.075 * Math.sin(i * 1.05)])), mic(0.045, S.galben, [0, 0.4, 0]))); g.position.set(x, 0, z); g.scale.setScalar(k); return g; };
    // Straturi de flori sub geamuri, tufe la colțuri, doi copaci și o bancă.
    sir(4, (k) => rasare(topeste(grup(sir(4, (j) => { const i = k * 4 + j; return floare(0.1 + (i % 8) * 0.36, 3 + Math.floor(i / 8) * 0.36, CULORI[(i * 3) % 5], 1.2 + (i % 3) * 0.2); }))), 1.6 + k * 0.2));
    [[3.9, 3, 0.55], [-3.4, 3.1, 0.5], [4.3, 0.6, 0.6], [4.3, -1.4, 0.5]].forEach(([x, z, r], i) => { const o = grup(topeste(grup(bila(r, S.frunze2, [0, r * 0.7, 0], [1, 0.85, 1]), bila(r * 0.7, S.frunze2, [r * 0.7, r * 0.5, 0.1])))); o.position.set(x, 0, z); rasare(o, 1.4 + i * 0.15); });
    [[-6.6, 0.4, 4.4], [7.2, -2.2, 5]].forEach(([x, z, h], i) => { const o = topeste(grup(cilindru(0.05 * h, h * 0.55, S.trunchi, [0, h * 0.25, 0], 'y', 0.03 * h, 8), [[0, 0.68, 0, 0.25], [0.17, 0.55, 0.08, 0.19], [-0.18, 0.56, 0, 0.19], [0, 0.52, 0.17, 0.18]].map(([a, b, c, r]) => corp(new T.IcosahedronGeometry(r * h, 2), S.frunze, [a * h, b * h, c * h])), sir(9, (k) => mic(0.11, CULORI[0], [Math.sin(k * 2.4) * 0.26 * h, h * (0.48 + (k % 4) * 0.08), 0.12 * h + Math.abs(Math.cos(k * 2.4)) * 0.16 * h])))); const g = grup(o); g.position.set(x, 0, z); rasare(g, 1.8 + i * 0.3); });
    sir(5, (i) => gsap.delayedCall(1 + i * 0.35, sunet.lemn));
    if (eIncarcata('clasic')) acasa(rasare);
    gsap.delayedCall(2.2, () => { sunet.ciripit(); urs.position.set(-1.75, CASA.podea, 1.6); gsap.to(facut.usa.foaie.rotation, { y: 1.75, duration: 0.7 }); const d = urs.mergi([[-1.75, CASA.podea, 2.6], [-1.75, 0, 3.2], [-1.6, 0, 5]], 1.7); gsap.delayedCall(d, () => { gsap.to(urs.rotation, { y: 0.2, duration: 0.2 }); urs.saluta(); }); });
    gsap.delayedCall(3.6, () => { A.bine(V(0, 3.4, 3)); A.bravo('casa-gradina', 6); });
  }

  // Mașina familiei vine pe alee și se oprește lângă casă.
  function acasa(rasare) {
    const auto = masina('clasic'), roti = [], u = { x: 21 }, alee = grup(cutie(9, 0.05, 2.5, S.piatra2, [0, 0, 0]));
    alee.position.set(7.6, 0.025, 6);
    rasare(alee, 0.9);
    auto.traverse((o) => { if (o.userData.roata) roti.push(o); });
    auto.rotation.y = Math.PI;
    auto.position.set(u.x, 0.05, 6);
    scena.add(auto);
    let inainte = u.x;
    gsap.to(u, { x: 5.6, duration: 2.2, delay: 1.4, ease: 'power2.out', onStart: sunet.vruum, onComplete: sunet.claxon, onUpdate() { auto.position.x = u.x; roti.forEach((o) => { o.rotation.z -= (inainte - u.x) / o.userData.roata; }); inainte = u.x; } });
  }

  return {
    cadru(s, timp) {
      S.loc.opacity = 0.4 + 0.2 * Math.sin(timp * 4);
      lampi.forEach((l) => l.scale.setScalar(A.stare === 'lumini' && !l.aprins ? 1.25 + 0.3 * Math.sin(timp * 6) : 1));
    },
    jos(e) {
      if (A.stare === 'lumini') { const l = L.ceAtinge(e, lampi.filter((o) => !o.aprins), 170); if (l) aprinde(l); } else if (A.stare === 'desfa') { if (L.ceAtinge(e, [facut, casa], 320)) desface(); } else muta.jos(e);
    },
    misca: (e) => muta.misca(e), sus: (e) => muta.sus(e),
    arata(stare) {
      if (stare === 'lumini') { arataMana(L.peEcran(lampi.find((l) => !l.aprins))); return; }
      if (stare === 'desfa') { arataMana(L.peEcran(casa)); return; }
      const p = piese.filter((o) => !o.pus);
      arataMana(L.peEcran(p[Math.floor(Math.random() * p.length)]), L.peEcran(tinte[Math.floor(Math.random() * tinte.length)]));
    },
    pas(stare) { if (stare === 'lumini') aprinde(lampi.find((l) => !l.aprins)); else if (stare === 'desfa') desface(); else { const p = piese.find((o) => !o.pus); pePus(p, tinte.find((t) => t.camera === p.unde)); } },
    proba: () => ({ ...(A.stare === 'lumini' && { gest: L.peEcran(lampi.find((l) => !l.aprins)) }), ...(A.stare === 'desfa' && { gest: L.peEcran(casa) }), piese: piese.map((p) => ({ pus: !!p.pus, fel: p.fel, ...L.peEcran(p) })), tinte: A.stare === 'mobila' ? tinte.map((t) => ({ camera: t.camera, ...L.peEcran(t) })) : [] }),
  };
}
