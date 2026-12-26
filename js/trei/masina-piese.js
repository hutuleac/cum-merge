// Ce stă în jurul mașinii din „Mașina mea”: drumul care fuge pe lângă ea, luminile, ploaia de pe parbriz, vaca și pompa de benzină.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, bila, teava, grup, sir, topeste } from './unelte.js';
import { F, plan, copac } from './pista.js';
import { stergator, sterge } from '../masina.js';

const V = (x, y, z) => new T.Vector3(x, y, z);
const TREAPTA = 60; // drumul se repetă la fiecare 60 m, deci poate curge la nesfârșit

export function drumul() {
  let k = 7;
  const zar = () => (k = (k * 16807) % 2147483647) / 2147483647;
  const copaci = sir(12, (i) => [i * 5 + zar() * 3, -9 - zar() * 16, 3.4 + zar() * 2.6, zar() < 0.5 ? F.frunze : F.frunze2]);
  const mic = topeste(grup(sir(4, (t) => {
    const x = (t - 2) * TREAPTA;
    return [
      sir(10, (i) => plan(2.4, 0.16, F.alb, x + i * 6 + 1.2, 0.022, -2.1)),
    ];
  })));
  // Gardul și copacii, pe fiecare parte a drumului; cei dintre noi și mașină nu se văd.
  const margine = topeste(grup(sir(4, (t) => {
    const x = (t - 2) * TREAPTA;
    return [
      sir(12, (i) => [cutie(0.12, 0.9, 0.12, F.alb, [x + i * 5, 0.45, -5.6]), cutie(5, 0.09, 0.05, F.alb, [x + i * 5 + 2.5, 0.72, -5.6]), cutie(5, 0.09, 0.05, F.alb, [x + i * 5 + 2.5, 0.42, -5.6])]),
      copaci.map(([a, z, h, m]) => copac(x + a, z, h, m)),
    ];
  })));
  mic.traverse((o) => { o.castShadow = false; });
  margine.traverse((o) => { o.castShadow = false; });
  const oglinda = margine.clone();
  oglinda.rotation.y = Math.PI; oglinda.position.z = -4;
  const g = grup(plan(340, 300, F.iarba, 0, -0.02, 0), plan(340, 7.6, F.asfalt, 0, 0.01, -2), [-5.6, 1.62].map((z) => plan(340, 0.14, F.alb, 0, 0.02, z)), mic, margine, oglinda);
  return { g, pune(d, ochi = 12) {
    mic.position.x = margine.position.x = -(((d % TREAPTA) + TREAPTA) % TREAPTA);
    oglinda.position.x = mic.position.x + TREAPTA - 5;
    margine.visible = ochi > -5; oglinda.visible = ochi < 1;
  } };
}

let pata = null;
function textura() {
  if (pata) return pata;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = c.height = 64;
  const d = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.25, 'rgba(255,255,255,.55)'); d.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = d; x.fillRect(0, 0, 64, 64);
  return (pata = new T.DataTexture(new Uint8Array(x.getImageData(0, 0, 64, 64).data), 64, 64));
}
const stralucire = (color, l, a = l) => { const t = textura(); t.needsUpdate = true; const o = new T.Mesh(new T.PlaneGeometry(l, a), new T.MeshBasicMaterial({ color, map: t, transparent: true, opacity: 0, depthWrite: false, blending: 2, fog: false })); o.renderOrder = 4; return o; };

// O lumină a mașinii: becul mic și strălucirea din jurul lui, întoarsă mereu spre ochi.
function bec(g, color, locuri, raza, halo) {
  const m = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0, roughness: 0.3, metalness: 0 }), h = [];
  for (const l of locuri) {
    const b = bila(raza, m, l), s = stralucire(color, halo);
    b.castShadow = false; b.visible = false;
    s.position.set(l[0] + Math.sign(l[0]) * 0.12, l[1], l[2] + (l[2] > 0 ? 0.08 : -0.08));
    g.add(b, s);
    h.push([b, s]);
  }
  return (cat, ochi) => { m.emissiveIntensity = 2.5 * cat; for (const [b, s] of h) { b.visible = cat > 0.02; s.visible = cat > 0.02; s.material.opacity = 0.9 * cat; s.quaternion.copy(ochi.quaternion); } };
}

export function luminile(d) {
  const g = new T.Group(), doua = ([x, y, z]) => [[x, y, z], [x, y, -z]];
  const far = bec(g, '#fff3cf', doua(d.far), 0.075, 1.5), stop = bec(g, '#ff1a0c', doua(d.stop), 0.075, 1.15), inapoi = bec(g, '#ffffff', doua([d.stop[0], d.stop[1] - 0.14, d.stop[2] - 0.12]), 0.055, 0.9);
  const [dreapta, stanga] = [1, -1].map((k) => bec(g, '#ff9a0a', [d.semnal, [d.stop[0] + 0.04, d.stop[1] + 0.1, d.stop[2] + 0.06], [d.semnal[0] - 1.0, d.semnal[1] + 0.1, d.semnal[2] + 0.12]].map(([x, y, z]) => [x, y, k * z]), 0.06, 1.1));
  const semnal = (cat, ochi, spreDreapta) => { dreapta(spreDreapta ? cat : 0, ochi); stanga(spreDreapta ? 0 : cat, ochi); };
  // Ce luminează farurile pe drum.
  const pe = stralucire('#ffe9b0', 11, 5.4), raze = [1, -1].map((s) => {
    const c = new T.Mesh(new T.CylinderGeometry(0.95, 0.07, 6.5, 24, 1, true), new T.MeshBasicMaterial({ color: '#ffeebb', transparent: true, opacity: 0, depthWrite: false, blending: 2, side: 2, fog: false }));
    c.rotation.z = -Math.PI / 2 - 0.05; c.position.set(d.far[0] + 3.25, d.far[1] - 0.16, s * d.far[2]); c.renderOrder = 4;
    return c;
  });
  pe.rotation.x = -Math.PI / 2; pe.position.set(d.far[0] + 5.4, 0.05, 0);
  const lampa = new T.PointLight('#ffe9b8', 0, 16, 1.4);
  lampa.position.set(d.far[0] + 3, 1.5, 0.4);
  g.add(pe, ...raze, lampa);
  return { g, far(cat, noapte, ochi) { far(cat, ochi); pe.material.opacity = 0.62 * cat * noapte; raze.forEach((r) => { r.material.opacity = 0.09 * cat * noapte; }); lampa.intensity = 16 * cat * noapte; }, stop, inapoi, semnal };
}

// Vaca de pe drum: stă cu botul spre noi, dă din coadă, apoi fuge pe câmp.
export function vaca() {
  const alb = F.alb, negru = F.negru, roz = new T.MeshStandardMaterial({ color: '#e8a0a0', roughness: 0.7, metalness: 0 });
  const picior = (x, z) => { const o = grup(cilindru(0.09, 0.7, alb, [0, -0.35, 0], 'y', 0.09, 10), cilindru(0.1, 0.12, negru, [0, -0.66, 0], 'y', 0.1, 10)); o.position.set(x, 0.72, z); o.userData.invarte = true; return o; };
  const picioare = [picior(-0.55, 0.24), picior(0.5, -0.24), picior(-0.55, -0.24), picior(0.5, 0.24)];
  const cap = grup(rotunjit(0.44, 0.42, 0.4, 0.14, alb, [0.16, 0, 0]), rotunjit(0.24, 0.28, 0.42, 0.11, roz, [0.42, -0.1, 0]), [-1, 1].map((k) => [bila(0.045, M.negru, [0.33, 0.1, k * 0.17]), bila(0.03, M.negru, [0.54, -0.08, k * 0.09]), bila(0.13, negru, [0.02, 0.12, k * 0.3], [0.5, 0.6, 1.2]), cilindru(0.035, 0.18, F.lemnTaiat, [0.08, 0.28, k * 0.13], 'y', 0.015, 8)]));
  cap.position.set(0.82, 1.38, 0); cap.userData.invarte = true;
  const coada = grup(teava([[0, 0, 0], [-0.13, -0.2, 0], [-0.1, -0.6, 0]], 0.028, alb, 10, 6), bila(0.07, negru, [-0.1, -0.64, 0]));
  coada.position.set(-0.8, 1.3, 0); coada.userData.invarte = true;
  const g = topeste(grup(rotunjit(1.6, 0.78, 0.74, 0.3, alb, [0, 1.05, 0]), bila(0.28, negru, [0.2, 1.12, 0.22], [1.2, 1, 0.65]), bila(0.24, negru, [-0.45, 1.2, 0.2], [1.1, 0.9, 0.8]), bila(0.26, negru, [-0.3, 1.25, -0.2], [1.3, 0.8, 0.8]), bila(0.17, roz, [-0.35, 0.66, 0], [1, 0.7, 1]), picioare, cap, coada));
  return { g, pas(t, fuge) {
    picioare.forEach((p, i) => { p.rotation.z = fuge ? 0.75 * Math.sin(t * 17 + (i < 2 ? 0 : Math.PI)) : 0; });
    coada.rotation.x = 0.5 * Math.sin(t * 3.2);
    cap.rotation.z = fuge ? 0.15 : 0.08 * Math.sin(t * 1.3);
  } };
}

// Pompa de benzină și furtunul ei, până la bușon.
export function pompa(d) {
  const [bx, by, bz] = d.buson, x = bx - 0.7, z = bz + 1.05, g = new T.Group();
  const ecran = new T.MeshStandardMaterial({ color: '#0d2b20', emissive: '#3dff9a', emissiveIntensity: 0.7, roughness: 0.4, metalness: 0 });
  const stalp = topeste(grup(rotunjit(0.62, 1.55, 0.42, 0.06, M.rosu, [x, 0.8, z]), rotunjit(0.68, 0.16, 0.48, 0.05, M.alb, [x, 1.62, z]), cutie(0.4, 0.26, 0.02, ecran, [x, 1.28, z + 0.215]), cutie(0.72, 0.08, 0.56, F.beton, [x, 0.04, z])));
  const furtun = topeste(grup(teava([[x + 0.32, 1.1, z], [x + 0.62, 0.45, z - 0.1], [bx + 0.18, by - 0.2, bz + 0.42], [bx, by, bz + 0.14]], 0.035, M.cauciuc, 26, 8), cilindru(0.03, 0.3, M.crom, [bx, by, bz + 0.05], 'z'), rotunjit(0.09, 0.2, 0.14, 0.03, M.negru, [bx, by - 0.06, bz + 0.2])));
  g.add(stalp, furtun);
  return { g, furtun };
}

// Ploaia care cade și stropii care rămân pe parbriz până îi șterge lama.
export function ploaia(scena, d, tabla) {
  const N = 190, dungi = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.42, 0.012), new T.MeshBasicMaterial({ color: '#dcebf5', transparent: true, opacity: 0.5, depthWrite: false }), N);
  const loc = sir(N, () => [(Math.random() - 0.5) * 16, Math.random() * 6, -4 + Math.random() * 7]), m = new T.Matrix4(), q0 = new T.Quaternion();
  dungi.frustumCulled = false; dungi.visible = false;
  scena.add(dungi);
  const [[x0, y0], [x1, y1]] = d.parbriz, l = d.parbriz[2], inalt = Math.hypot(x1 - x0, y1 - y0), spreSus = V(x1 - x0, y1 - y0, 0).normalize(), afara = V(spreSus.y, -spreSus.x, 0);
  const punct = (z, sus) => V(x0, y0, z).addScaledVector(spreSus, sus);
  // Geamul e puțin bombat: fiecare strop se așază chiar pe el.
  const raza = new T.Raycaster(), stropi = [];
  tabla.updateMatrixWorld(true);
  for (let i = 0; i < 90; i++) {
    const z = ((((i * 0.618) % 1) - 0.5) * 2) * l, sus = (((i * 0.4142) % 1) * 0.94 + 0.03) * inalt, p = punct(z, sus);
    raza.set(tabla.localToWorld(p.clone().addScaledVector(afara, 0.6)), afara.clone().negate());
    const h = raza.intersectObject(tabla, true)[0];
    if (h && Math.abs(h.distance - 0.6) < 0.22) p.addScaledVector(afara, 0.6 - h.distance);
    stropi.push({ z, sus, p: p.addScaledVector(afara, 0.008), mare: 0.018 + 0.02 * ((i * 0.77) % 1), cat: 0 });
  }
  const perla = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshStandardMaterial({ color: '#e9f6ff', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.85 }), stropi.length);
  perla.frustumCulled = false; perla.visible = false;
  const inclinat = new T.Quaternion().setFromUnitVectors(V(1, 0, 0), afara);
  const lame = [-0.92, 0.04].map((k) => {
    const g = new T.Group(), rotor = grup(cutie(0.02, 0.022, l * 0.98, M.negru, [0, 0, l * 0.49]), cutie(0.03, 0.03, l * 0.3, M.negru, [0.01, 0, l * 0.12]));
    // Planul geamului: x = în afară, y = în sus pe geam, z = de-a curmezișul.
    g.quaternion.copy(inclinat); g.position.copy(punct(k * l, 0.0)).addScaledVector(afara, 0.05);
    g.add(rotor); tabla.add(g);
    return { rotor, z: k * l };
  });
  tabla.add(perla);
  let ud = 0, t = 0, a = stergator(0);
  return {
    pleaca() { scena.remove(dungi); },
    get uzi() { return stropi.filter((p) => p.cat > 0.3).length; },
    pas(s, ploua, sterg) {
      dungi.visible = ploua;
      if (ploua) { for (let i = 0; i < N; i++) { const p = loc[i]; p[1] -= 9 * s; if (p[1] < 0) p[1] += 6; m.compose(V(...p), q0, V(1, 1, 1)); dungi.setMatrixAt(i, m); } dungi.instanceMatrix.needsUpdate = true; }
      for (ud += ploua ? s * 42 : 0; ud > 1; ud--) { const p = stropi[Math.floor(Math.random() * stropi.length)]; if (!p.cat) p.cat = 0.01; }
      // Lamele termină cursa înainte să se oprească.
      const plin = (2 * Math.PI) / 3.6, inainte = a;
      if (sterg || t % plin > 0.06) { const nou = t + s; t = !sterg && Math.floor(nou / plin) > Math.floor(t / plin) ? 0 : nou; } else t = 0;
      a = stergator(t);
      for (const w of lame) w.rotor.rotation.x = -a;
      stropi.forEach((p, i) => {
        if (p.cat) p.cat = Math.min(1, p.cat + s * 4);
        if (a !== inainte && lame.some((w) => sterge(p.z - w.z, p.sus, inainte, a, l * 0.98))) p.cat = 0;
        const r = p.mare * p.cat;
        m.compose(p.p, inclinat, V(r * 0.4, r, r)); perla.setMatrixAt(i, m);
      });
      perla.visible = stropi.some((p) => p.cat); perla.instanceMatrix.needsUpdate = true;
      return Math.sign(a - inainte);
    },
  };
}
