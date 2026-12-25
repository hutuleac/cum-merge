// Runda 13 din „Cum merge motorul?”: cutia de viteze. Motorul ține aceeași turație, iar perechea de roți dințate aleasă
// hotărăște cât de tare și cât de repede se învârte roata. Mersul e calculat în js/motor-calcule.js.
import * as T from '../../lib/three.min.js';
import { M as MAT, corp, cutie, rotunjit, cilindru, strunjit, profil, surub, grup, sir, deJur, topeste } from './unelte.js';
import { roata, ax } from './motor-roata.js';
import { creeazaTava } from './motor-tava.js';
import { creeazaCutia, pedalaPentru, raport, TREPTE, IEPURE } from '../motor-calcule.js';
import { amesteca } from '../logica.js';
import { arataMana } from '../mana.js';
import { raspunsBun } from '../sarbatoare.js';
import * as sunet from '../sunet.js';

const RAD = Math.PI / 180, P = Math.PI / 2, V = (x, y, z) => new T.Vector3(x, y, z);
const MODUL = 0.01, AXE = 0.46, LOC = V(4.3, 0, -0.7), BUTUC = { x: 6.5, y: AXE }, R = 0.98; // raza pe dinte; distanța dintre axe; cutia; roata
const PE_AX = [-0.36, 0, 0.36], INCLINAT = 15 * RAD;
// Toată runda merge încetinit, ca dinții să se vadă trecând unul după altul: grade pe secundă la o rotație pe minut.
const INCET = 0.11, DIFERENTIAL = 3;

// Roată dințată cu axul pe z. Dinții sunt trapeze; doi vecini intră unul în golul celuilalt.
// `spre`: unde privește mijlocul primului dinte.
function dintata(z, lat, m, spre) {
  const r = z * MODUL, sus = r + 0.017, jos = r - 0.02, u = (2 * Math.PI) / z;
  return profil((s) => {
    for (let i = 0; i < z; i++) for (const [d, q] of [[-0.3, jos], [-0.13, sus], [0.13, sus], [0.3, jos]]) { const a = (i + d) * u + spre; s[i || q !== jos || d > 0 ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); }
    s.closePath();
  }, lat, m, 0);
}
// Ce e mic sau se mișcă nu face umbră: ar dubla desenările fără să se vadă.
const faraUmbra = (...o) => o.forEach((g) => g.traverse((q) => { q.castShadow = false; }));
const peAx = (o, x = 0) => { const g = grup(o); g.rotation.y = P; g.position.x = x; return g; };

function cutiaDeschisa(culori) {
  const g = new T.Group(), otel = MAT.prelucrat;
  const intrare = topeste(grup(cilindru(0.05, 1.5, otel, [0, 0, 0], 'x'), TREPTE.map(([z], i) => peAx(dintata(z, 0.13, culori[i], P), PE_AX[i]))));
  const iesire = topeste(grup(cilindru(0.05, 1.5, otel, [0, 0, 0], 'x'), deJur(8, 0.052, (a, b, t) => cutie(1.0, 0.014, 0.014, otel, [0, a, b], [t, 0, 0]))));
  // Roțile de sus se învârt libere pe ax, fiecare cu viteza ei; manșonul o leagă pe cea aleasă.
  const libere = TREPTE.map(([, z], i) => { const o = topeste(grup(peAx(dintata(z, 0.12, culori[i], -P + Math.PI / z)), cilindru(0.085, 0.16, culori[i], [0, 0, 0], 'x', 0.085, 20))); o.position.set(PE_AX[i], AXE, 0); return o; });
  const mansoane = [-0.18, 0.18].map((x) => { const o = topeste(grup(strunjit([[0.055, -0.045], [0.105, -0.045], [0.105, -0.015], [0.085, -0.012], [0.085, 0.012], [0.105, 0.015], [0.105, 0.045], [0.055, 0.045]], MAT.auriu, [0, 0, 0], 'x', 28), deJur(6, 0.1, (a, b, t) => cutie(0.09, 0.02, 0.02, MAT.auriu, [0, a, b], [t, 0, 0])))); o.position.set(x, AXE, 0); return o; });
  iesire.position.y = AXE;
  const MARGINE = MAT.portocaliu.clone(); MARGINE.color.set('#a51a10');
  // Carcasa e tăiată în față, ca blocul motorului: spatele, fundul și cei doi pereți cu lagăre.
  const perete = (x) => [peAx(profil((s) => { s.moveTo(0, -0.38); s.lineTo(0, 0.92); s.lineTo(0.3, 0.92); s.quadraticCurveTo(0.42, 0.9, 0.42, 0.78); s.lineTo(0.42, -0.38); s.closePath(); }, 0.06, MAT.aluminiu, 0), x), rotunjit(0.066, 1.3, 0.012, 0.004, MARGINE, [x, 0.27, 0.002]), [0, AXE].map((y) => strunjit([[0.052, -0.05], [0.11, -0.05], [0.11, 0.05], [0.052, 0.05]], otel, [x, y, 0], 'x', 28))];
  const carcasa = topeste(grup(perete(-0.62), perete(0.62), cutie(1.24, 1.3, 0.04, MAT.aluminiu, [0, 0.27, -0.42]), cutie(1.24, 0.045, 0.42, MAT.aluminiu, [0, -0.38, -0.21]), cutie(1.24, 0.045, 0.32, MAT.aluminiu, [0, 0.92, -0.16]), cutie(1.3, 0.05, 0.01, MARGINE, [0, -0.38, 0.003]), cutie(1.3, 0.05, 0.01, MARGINE, [0, 0.92, 0.003]),
    sir(5, (i) => rotunjit(0.03, 1.2, 0.03, 0.01, MAT.aluminiu, [-0.44 + i * 0.22, 0.27, -0.39])), sir(5, (i) => surub(0.02, otel, [-0.5 + i * 0.25, 0.945, -0.1])), [-0.45, 0.45].map((x) => [rotunjit(0.1, 0.64, 0.1, 0.02, MAT.negru, [x, -0.72, -0.2]), rotunjit(0.24, 0.05, 0.4, 0.015, MAT.negru, [x, -1.03, -0.2])])));
  g.add(carcasa, intrare, iesire, ...libere, ...mansoane);
  g.position.copy(LOC);
  faraUmbra(intrare, iesire, ...libere, ...mansoane);
  carcasa.traverse((q) => { q.castShadow = q.material === MAT.aluminiu; });
  let muta = [0, 0];
  return {
    g,
    // `a` = cât s-a învârtit axul motorului, `b` = axul roții, în radiani; `treapta` = cea legată sau null.
    pune(a, b, treapta, s) {
      intrare.rotation.x = a;
      iesire.rotation.x = b;
      libere.forEach((o, i) => { o.rotation.x = -a / raport(i); });
      const vrea = [treapta === 0 ? -1 : treapta === 1 ? 1 : 0, treapta === 2 ? 1 : 0];
      muta = muta.map((x, i) => x + (vrea[i] - x) * Math.min(1, s * 12));
      mansoane.forEach((o, i) => { o.position.x = (i ? 0.18 : -0.18) + 0.055 * muta[i]; o.rotation.x = b; });
      culori.forEach((c, i) => { c.emissiveIntensity += ((treapta === i ? 0.55 : 0) - c.emissiveIntensity) * Math.min(1, s * 8); });
    },
  };
}

// Iepurele, cu botul spre +x: picioarele din față și din spate se leagănă pe rând.
function iepurele() {
  const blana = MAT.portelan.clone(), negru = MAT.lucios;
  blana.color.set('#a9835c'); blana.roughness = 0.9;
  const alb = blana.clone(); alb.color.set('#f4ece0');
  const b = (r, m, loc, s = [1, 1, 1], rot) => { const o = corp(new T.SphereGeometry(r, 16, 11), m, loc, rot); o.scale.set(...s); return o; };
  const trup = topeste(grup(b(0.13, blana, [0, 0.21, 0], [1.35, 0.95, 0.9], [0, 0, 0.12]), b(0.1, blana, [-0.1, 0.2, 0], [1.1, 1.1, 1.1]), b(0.085, blana, [0.2, 0.33, 0], [1.1, 0.95, 0.9]), b(0.04, alb, [0.275, 0.31, 0], [1, 0.8, 1]), b(0.012, alb, [0.313, 0.32, 0]), b(0.055, alb, [-0.23, 0.26, 0]), b(0.09, alb, [0.03, 0.155, 0], [1.3, 0.8, 0.8]),
    [-1, 1].flatMap((k) => [b(0.016, negru, [0.245, 0.355, k * 0.062]), b(0.1, blana, [0.13, 0.47, k * 0.045], [0.28, 1, 0.42], [0, 0, 0.45]), b(0.08, alb, [0.142, 0.47, k * 0.056], [0.2, 0.95, 0.3], [0, 0, 0.45])])));
  const picioare = (x, lung) => { const o = topeste(grup([-1, 1].map((k) => [b(0.05, blana, [0, -0.02, k * 0.075], [0.8, 1.3, 0.7]), b(0.036, blana, [0.02 + lung / 2, -0.1, k * 0.075], [1.3 + lung * 8, 0.6, 0.9])]))); o.position.set(x, 0.135, 0); return o; };
  const fata = picioare(0.12, 0), spate = picioare(-0.12, 0.08), g = grup(trup, fata, spate);
  faraUmbra(fata, spate);
  trup.traverse((q) => { q.castShadow = q.material === blana; });
  return { g, alearga(t, iute) { const f = t * 15; fata.rotation.z = 0.9 * iute * Math.sin(f); spate.rotation.z = -0.9 * iute * Math.sin(f + 0.6); g.position.y = 0.07 * iute * Math.abs(Math.sin(f / 2)); trup.rotation.z = 0.1 * iute * Math.sin(f); } };
}

// Drumul de sub roată e o bandă care merge și se înclină în jurul butucului, deci rămâne mereu lipită de anvelopă.
function drumul() {
  const LUNG = 2.8, iarba = MAT.alb.clone(), asfalt = MAT.negru.clone(), pin = MAT.alb.clone(), y = -R;
  iarba.color.set('#5f9a3c'); iarba.roughness = 1; asfalt.color.set('#33383b'); asfalt.roughness = 0.95; pin.color.set('#2f6b34'); pin.roughness = 0.9;
  const fix = topeste(grup(cutie(LUNG, 0.06, 0.92, asfalt, [0, y - 0.03, -0.14]), cutie(LUNG, 0.07, 0.3, iarba, [0, y - 0.025, -0.75]), cutie(LUNG, 0.07, 0.1, iarba, [0, y - 0.025, 0.37]), [-1, 1].map((k) => [cilindru(0.055, 1.3, MAT.otelInchis, [k * LUNG / 2, y - 0.05, -0.24], 'z'), cilindru(0.022, 1.42, MAT.prelucrat, [k * LUNG / 2, y - 0.05, -0.24], 'z')]), [0.45, -0.92].map((z) => rotunjit(LUNG + 0.16, 0.13, 0.05, 0.02, MAT.galben, [0, y - 0.07, z]))));
  const dungi = new T.InstancedMesh(new T.BoxGeometry(0.2, 0.006, 0.045), MAT.alb, 6), PINI = sir(5, (i) => ({ x: (i + 0.3 * (i % 2)) * (LUNG / 5), m: 0.8 + 0.35 * ((i * 0.618) % 1), z: -0.76 + 0.05 * (i % 2) }));
  const coroane = new T.InstancedMesh(new T.LatheGeometry([[0, 0.62], [0.09, 0.42], [0.05, 0.42], [0.14, 0.24], [0.07, 0.24], [0.18, 0.08], [0, 0.08]].map(([a, b]) => new T.Vector2(Math.max(a, 1e-4), b)).reverse(), 14), pin, 5), mat = new T.Matrix4();
  for (const o of [dungi, coroane]) { o.frustumCulled = false; o.receiveShadow = true; }
  const g = grup(fix, dungi, coroane), lift = [-1, 1].map((k) => { const tija = cilindru(0.045, 1, MAT.crom, [0, 0.5, 0]), o = grup(tija, topeste(grup(cilindru(0.085, 0.09, MAT.galben, [0, 0.045, 0]), rotunjit(0.3, 0.03, 0.4, 0.01, MAT.negru, [0, 0.015, 0])))); o.userData = { k, tija }; o.position.set(0, -1.06, 0); return o; });
  g.position.set(BUTUC.x, BUTUC.y, 0);
  faraUmbra(fix, ...lift);
  const inauntru = (x) => ((((x + LUNG / 2) % LUNG) + LUNG) % LUNG) - LUNG / 2, langaCapat = (x) => Math.min(1, (LUNG / 2 - Math.abs(x)) * 9);
  return {
    g, lift: grup(...lift), y,
    pune(mers, inclinat) {
      sir(6, (i) => { const x = inauntru(i * (LUNG / 6) - mers), k = langaCapat(x); dungi.setMatrixAt(i, mat.makeScale(k, 1, k).setPosition(x, y + 0.004, 0.04)); });
      PINI.forEach((p, i) => { const x = inauntru(p.x - mers), k = p.m * langaCapat(x); coroane.setMatrixAt(i, mat.makeScale(k, k, k).setPosition(x, y - 0.06 * k, p.z)); });
      dungi.instanceMatrix.needsUpdate = coroane.instanceMatrix.needsUpdate = true;
      g.rotation.z = inclinat;
      for (const o of lift) { const a = o.userData.k * 1.2, b = y - 0.12, x = a * Math.cos(inclinat) - b * Math.sin(inclinat), h = a * Math.sin(inclinat) + b * Math.cos(inclinat) + BUTUC.y; o.position.x = BUTUC.x + x; o.position.z = -0.24; o.userData.tija.scale.y = Math.max(0.02, h + 1.06); o.userData.tija.position.y = Math.max(0.01, (h + 1.06) / 2); }
    },
  };
}

export function cutia(J) {
  const { M, L } = J, CULORI = ['#e4572e', '#f0b429', '#2f86d6'].map((c) => Object.assign(MAT.galben.clone(), { color: new T.Color(c), emissive: new T.Color(c), emissiveIntensity: 0, metalness: 0.35, roughness: 0.34 }));
  const c = creeazaCutia(M), box = cutiaDeschisa(CULORI), Rt = roata({ loc: BUTUC, frana: false, axul: [V(LOC.x + 0.74, AXE, LOC.z), V(BUTUC.x - 0.2, AXE, -0.98)] }), cardan = ax(V(1.54, 0, 0), V(LOC.x - 0.74, 0, LOC.z)), D = drumul(), iep = iepurele();
  L.scena.add(box.g, Rt.g, cardan.g, D.g, D.lift);
  D.g.add(iep.g);
  iep.g.visible = false;
  faraUmbra(cardan.g);
  // Pe tavă: aceleași perechi, privite din față.
  const lista = amesteca([0, 1, 2]).map((t) => { const [z1, z2] = TREPTE[t], m = CULORI[t].clone(), jos = dintata(z1, 0.12, m, P), sus = dintata(z2, 0.12, m, -P + Math.PI / z2); const mij = (z2 - z1) * MODUL / 2; jos.position.y = -AXE / 2 - mij; sus.position.y = AXE / 2 - mij;
    return { id: `treapta-${t + 1}`, t, nume: `Treapta ${t + 1}`, o: grup(topeste(grup(jos, sus, [jos, sus].map((q) => cilindru(0.05, 0.14, MAT.prelucrat, [0, q.position.y, 0], 'z'))))), marime: 0.29, rot: [0, 0, 0], loc: V(LOC.x + PE_AX[t], AXE / 2, LOC.z + 0.3), rotLoc: [0, P, 0], marimeLoc: 0.8 }; });
  let faza = 'deal', ocupat = true, tine = false, a = 0, b = 0, mers = 0, inclinat = 0, vreaDeal = 1, t = 0, hx = -0.7, vVechi = 0, gaz = 0;
  const intreaba = () => { tava.ascunde(false); ocupat = false; if (faza === 'deal') J.cere('alege', 'motor-urcus'); else J.cere('alege', 'motor-iepure'); };
  function alege(p) {
    if (ocupat) return;
    ocupat = true; p.tras = false; tine = true;
    J.asteapta();
    tava.laLoc(p, () => { tava.dispare(p); sunet.pistol(); tava.ascunde(true); J.dupa(0.35, () => { c.treapta = p.t; t = 0; c.deal = faza === 'deal' ? 1 : 0; }); });
  }
  // Înapoi la punctul mort; perechea se întoarce pe tavă.
  function liber() { c.treapta = null; c.deal = 0; tine = false; lista.forEach((p) => { if (p.mod === 'dus') tava.acasa(p); }); tava.ascunde(true); }
  const tava = creeazaTava(J, lista, { activ: () => J.stare === 'alege' && !ocupat, lasata(p, q) { if (q && q.y > 540) return; alege(p); } });
  tava.ascunde(true);
  M.laRalanti();
  return {
    cadru0: 'cutie', final: 'motor-trepte', start: false, gaz: false, peEcran: (n) => n * INCET,
    porneste() { J.asteapta(); J.dupa(1.2, intreaba); },
    aPornit() {}, ratat() {},
    mers(s, pedala) {
      const vrea = J.stare === 'final' ? Math.max(pedala, pedalaPentru(M.n)) : tine ? pedalaPentru(M.n) : 0;
      gaz += (vrea - gaz) * Math.min(1, s * 14);
      J.pedala = J.stare === 'final' ? pedala : gaz;
      c.pas(s, vrea);
    },
    cadru(s) {
      J.cadrul = 'cutie';
      tava.cadru(s);
      inclinat += (vreaDeal * INCLINAT - inclinat) * Math.min(1, s * 2.2);
      a += M.n * INCET * RAD * s;
      const db = c.v * INCET * RAD * s;
      b += db;
      mers += (db / DIFERENTIAL) * R;
      box.pune(a, -b, c.treapta, s);
      cardan.rotor.rotation.x = a;
      Rt.pune(b, 0, 0, -1); // o pereche de roți dințate întoarce sensul axului
      D.pune(mers, inclinat);
      const iute = Math.abs(c.v) / 4000;
      if (iute > 0.03) sunet.bucla('rulare', iute * 0.7);
      if (c.treapta !== null) t += s;
      const accel = (c.v - vVechi) / Math.max(s, 1e-3);
      vVechi = c.v;
      if (iep.g.visible) {
        const fuge = c.treapta !== null;
        // Iepurele se vede față de drum: rămâne în urmă doar când roata merge mai repede decât el.
        if (fuge) hx = Math.min(1.12, hx + ((IEPURE - c.v) / 1000) * 0.8 * s);
        iep.alearga(J.timpul, fuge ? 1 : 0);
        iep.g.position.x = hx; iep.g.position.y += D.y; iep.g.position.z = 0.22;
        iep.g.scale.setScalar(Math.max(0.001, Math.min(1, (hx + 1.36) * 6)) * 1.15);
      }
      if (faza === 'deal' && c.treapta !== null && M.stare === 'oprit') {
        // Prea grea pentru deal: motorul s-a înecat, roata a luat-o puțin înapoi.
        sunet.tuse(); J.smucitura = 1;
        liber();
        J.dupa(1.7, () => { M.laRalanti(); sunet.vruum(); });
        J.dupa(2.4, intreaba);
      } else if (faza === 'deal' && t > 4.4 && c.treapta !== null && c.v > 600) {
        faza = 'iepure'; t = 0;
        raspunsBun();
        J.dupa(1.2, () => { liber(); vreaDeal = 0; });
        J.dupa(2.6, () => { iep.g.visible = true; sunet.boing(); });
        J.dupa(3.6, intreaba);
      } else if (faza === 'iepure' && c.treapta !== null && !J.gata) {
        if (hx < -1.3 && c.v > IEPURE) { J.gata = true; J.bord.gaz = 1; J.reuseste(); iep.g.visible = false; } else if (t > 4 && hx > 1.1 && c.v < IEPURE && accel < 30) {
          sunet.hihi();
          t = -99;
          J.dupa(1.3, () => { liber(); gsap.to({ x: hx }, { x: -0.7, duration: 0.9, ease: 'power2.inOut', onUpdate() { hx = this.targets()[0].x; } }); });
          J.dupa(2.7, intreaba);
        }
      }
    },
    arata() { if (J.stare === 'alege') arataMana(L.peEcran(lista[0].o), L.peEcran(lista[2].o)); return true; },
    pas() { if (J.stare === 'alege') alege(lista.find((p) => p.t === (faza === 'deal' ? 0 : 2))); return true; },
    stare: () => ({ faza, treapta: c.treapta, v: Math.round(c.v), hx, t, ocupat, bun: faza === 'deal' ? 'treapta-1' : 'treapta-3', loc: L.peEcran(LOC), piese: lista.map((p) => ({ id: p.id, ...L.peEcran(p.o) })) }),
  };
}
