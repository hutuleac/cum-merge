// Șantierul: terenul cu groapă, utilajele și mutatul pieselor cu degetul. Aceleași pentru orice clădire.
import * as T from '../../lib/three.min.js';
import { corp, cutie, cilindru, grup, sir, topeste, suprafata, plasa, teava, bila } from './unelte.js';
import { F, copac } from './pista.js';
import { GROAPA, sapat, indoaie } from '../santier.js';
import * as sunet from '../sunet.js';

const mat = (color, roughness = 0.9, plus) => new T.MeshStandardMaterial({ color, metalness: 0, roughness, ...plus });
export const S = {
  pamant: mat('#5a3b24', 1), pamantUd: mat('#40291a', 1), iarba: mat('#446631', 1), piatra: mat('#72736f', 1), piatra2: mat('#8f8b80', 1), folie: mat('#1f62ad', 0.35, { side: 2 }),
  fier: mat('#7d3a1c', 0.7), beton: mat('#8b8b86', 0.85), betonUd: mat('#5d6361', 0.35), scandura: mat('#b07a3c', 0.8), scandura2: mat('#8a5a2a', 0.8), tabla: mat('#8d979b', 0.5), apa: mat('#4aa3e0', 0.1), funda: mat('#e0457b', 0.5), galben: mat('#e0a020', 0.5), frunza: mat('#5c8a3a', 0.9), toc: mat('#d9d6cc', 0.6), usa: mat('#1f4f86', 0.5), usa2: mat('#2a639f', 0.5), sticla: mat('#9fd0ea', 0.08, { transparent: true, opacity: 0.45 }), tigla: mat('#6f2415', 0.75, { side: 2 }), tigla2: mat('#7d2b1a', 0.75, { side: 2 }),
  // Locul unde vine o piesă.
  loc: mat('#ffc42e', 0.6, { transparent: true, opacity: 0.45, emissive: '#ffb020', emissiveIntensity: 0.6, depthWrite: false }),
};

// ---- utilajele ----
const modele = {};
export async function incarcaUtilajele() {
  const l = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  await Promise.all(['excavator', 'basculanta', 'betoniera'].map(async (id) => {
    modele[id] ??= (await l.loadAsync(`modele/${id}.glb`)).scene;
    modele[id].traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  }));
}
// Botul din fișier e spre +z; aici, spre +x. `p` sunt piesele care se mișcă, după nume.
function utilaj(id, marime) {
  const g = modele[id].clone(), p = {}, roti = [];
  g.traverse((o) => { if (o.userData.piesa) p[o.userData.piesa] = o; if (o.userData.roata) roti.push(o); });
  g.rotation.y = Math.PI / 2;
  const tot = grup(g);
  tot.scale.setScalar(marime);
  let x = 0;
  // Merge pe +x sau înapoi, cu roțile rostogolite.
  const mergi = (nou) => { roti.forEach((o) => { o.rotation.x += (nou - x) / (o.userData.roata * marime); }); x = nou; tot.position.x = nou; };
  return { tot, p, mergi, pune(nou, z) { x = nou; tot.position.set(nou, 0, z); } };
}

export function excavator(x, z, marime = 1.25) {
  const u = utilaj('excavator', marime), { upper, boom, arm, bucket } = u.p;
  u.tot.children[0].position.x = 1.88; // axa cabinei în origine
  u.pune(x, z);
  const tinta = new T.Vector3(), acum = new T.Vector3();
  const plin = corp(new T.SphereGeometry(0.42, 9, 6), S.pamant, [0, -0.45, 0.1]);
  plin.visible = false;
  bucket.add(plin);
  let cupa = 0, vrea = 0;
  function aseaza() {
    const dx = acum.x - x, dz = acum.z - z, { ridicat, strans } = indoaie(Math.hypot(dx, dz) / marime, (acum.y + 1.05) / marime);
    upper.rotation.y = Math.atan2(-dz, dx);
    boom.rotation.x = -ridicat;
    arm.rotation.x = -strans;
    bucket.rotation.x = ridicat + strans + cupa;
  }
  const la = (px, py, pz) => { tinta.set(px, py, pz); };
  return {
    ...u, tinta, varf: acum, la,
    sare(px, py, pz) { la(px, py, pz); acum.copy(tinta); aseaza(); },
    cupa(unghi) { vrea = unghi; },
    incarcat(da) { plin.visible = da; },
    // Vârful cupei urmărește ținta, ca un braț hidraulic, nu dintr-odată.
    cadru(s) {
      const k = 1 - Math.exp(-7 * s), d = acum.distanceTo(tinta);
      acum.lerp(tinta, k);
      cupa += (vrea - cupa) * k;
      aseaza();
      if (d > 0.15) sunet.bucla('motor', 0.15 + Math.min(0.5, d * 0.12));
    },
  };
}

export function basculanta(x, z, marime = 0.86) {
  const u = utilaj('basculanta', marime);
  u.pune(x, z);
  const morman = corp(new T.SphereGeometry(1, 16, 8, 0, 2 * Math.PI, 0, Math.PI / 2), S.pamant, [0, 0.45, 2.9]);
  morman.visible = false;
  u.p.tipper.add(morman);
  return { ...u, bena: new T.Vector3(x - 1 * marime, 2.9, z), plin(k) { morman.visible = k > 0; gsap.to(morman.scale, { x: 0.75 + 0.4 * k, y: 0.3 + 1.35 * k, z: 1.2 + 1.5 * k, duration: 0.35, ease: 'back.out(2)' }); } };
}

export function betoniera(x, z, marime = 0.86) {
  const u = utilaj('betoniera', marime), axa = new T.Vector3(0, Math.sin(0.2), -Math.cos(0.2));
  u.pune(x, z);
  let unghi = 0;
  return { ...u, gura: new T.Vector3(x - 4.1 * marime, 2.75 * marime, z), invarte(du) { unghi += du; u.p.drum.quaternion.setFromAxisAngle(axa, unghi); } };
}

// Furtunul pompei: urcă peste zid și se oprește deasupra locului unde curge betonul.
export const furtun = (de, la) => teava([[de.x, de.y, de.z], [de.x + (la.x - de.x) * 0.1, la.y + 1.7, de.z + (la.z - de.z) * 0.1], [de.x + (la.x - de.x) * 0.55, la.y + 2.1, de.z + (la.z - de.z) * 0.55], [la.x, la.y + 1.3, la.z], [la.x, la.y + 0.35, la.z]], 0.13, S.tabla, 28, 10);

// ---- terenul ----
const zar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const intins = (l, a, m, x, y, z) => { const o = corp(new T.PlaneGeometry(l, a), m, [x, y, z], [-Math.PI / 2, 0, 0]); o.castShadow = false; return o; };
// Rama: iarbă cu un gol dreptunghiular, umplut de groapă.
export function teren() {
  const { l, a } = GROAPA, D = 90, r = zar(31), b = 5.2; // pământ bătătorit în jur
  const fasii = (L, A, l0, a0, m, y) => [
    intins(L, (A - a0) / 2, m, 0, y, -(A + a0) / 4), intins(L, (A - a0) / 2, m, 0, y, (A + a0) / 4),
    intins((L - l0) / 2, a0, m, -(L + l0) / 4, y, 0), intins((L - l0) / 2, a0, m, (L + l0) / 4, y, 0),
  ];
  const gard = sir(19, (i) => [cutie(0.12, 1.3, 0.12, F.alb, [-22 + i * 2.5, 0.65, -14]), i < 18 && [0.5, 1].map((y) => cutie(2.5, 0.16, 0.05, F.alb, [-20.75 + i * 2.5, y, -14]))]).flat(3).filter(Boolean);
  const copaci = sir(13, (i) => copac(-24 + i * 4 + r() * 2, -18 - r() * 5, 5 + r() * 3, i % 2 ? F.frunze : F.frunze2)).flat(2);
  return topeste(grup(fasii(D, D, l + b * 2.6, a + b * 2, S.iarba, 0), fasii(l + b * 2.6, a + b * 2, l, a, S.pamant, 0), gard, copaci));
}
// Pământul din groapă, ca o pânză de puncte care coboară unde sapă cupa.
export function pamant() {
  const n = 53, m = 41, { l, a } = GROAPA, r = zar(77), zgomot = Array.from({ length: n * m }, () => r() - 0.5);
  const o = suprafata({ puncte: zgomot.map((_, k) => [(Math.floor(k / m) / (n - 1) - 0.5) * l, 0, ((k % m) / (m - 1) - 0.5) * a]), fete: plasa(n, m) }, S.pamantUd), p = o.geometry.attributes.position;
  o.castShadow = false;
  return {
    o,
    pune(facut) {
      for (let k = 0; k < p.count; k++) { const h = sapat(p.getX(k), p.getZ(k), facut); p.setY(k, -h + zgomot[k] * 0.12 * Math.min(1, h * 4)); }
      p.needsUpdate = true;
      o.geometry.computeVertexNormals();
      o.geometry.computeBoundingSphere();
    },
  };
}

// ---- bucăți care cad: pământ, pietre, beton, apă ----
export function creeazaBucati(scena, cate = 46, umbra = true) {
  const g = new T.SphereGeometry(0.13, 6, 4), lista = sir(cate, () => { const o = corp(g, S.pamant); o.visible = false; o.castShadow = umbra; o.receiveShadow = false; scena.add(o); return o; }), dir = new T.Vector3();
  let rand = 0;
  return {
    // Una zboară de la `de` la `la`, în arc de înălțime `arc`.
    arunca(m, de, la, { arc = 0.4, durata = 0.5, marime = 1, risipa = 0.5 } = {}) {
      const o = lista[rand++ % cate], u = { t: 0 }, ex = (Math.random() - 0.5) * risipa, ez = (Math.random() - 0.5) * risipa;
      if (o.zbor) o.zbor.kill();
      o.material = m;
      o.scale.setScalar(marime * (0.7 + Math.random() * 0.6));
      o.position.copy(de);
      o.visible = true;
      dir.copy(la);
      const x = dir.x + ex, y = dir.y, z = dir.z + ez, x0 = de.x, y0 = de.y, z0 = de.z;
      o.zbor = gsap.to(u, { t: 1, duration: durata, ease: 'none', onUpdate() { const t = u.t; o.position.set(x0 + (x - x0) * t, y0 + (y - y0) * t * t + arc * 4 * t * (1 - t), z0 + (z - z0) * t); }, onComplete: () => { o.visible = false; } });
    },
  };
}
// Jgheabul betonierei, de la gura tobei până la cofraj.
export const jgheab = (de, la) => {
  const s = teava([[de.x, de.y - 0.12, de.z], [(de.x + la.x) / 2, (de.y + la.y) / 2 - 0.12, (de.z + la.z) / 2], [la.x, la.y - 0.12, la.z]], 0.17, S.tabla, 8, 8);
  return grup(s, cilindru(0.05, de.y * 0.55, S.tabla, [(de.x + la.x) / 2, de.y * 0.3, (de.z + la.z) / 2], 'y', 0.05, 8));
};

// ---- degetul ----
// Piesele se trag pe un plan orizontal la `sus` sau se ating; `perete` (z) le ține în fața zidului, iar `tavan` spune cât de sus ajung. `tinte()` sunt locurile lor; `pus(p, loc)` le primește, cu loc null la atingere.
export function mutaPiese(L, { piese, tinte, pus, atinsLoc, sus = 1, tavan = 4, perete, rezerva = 100, aproape = 150 }) {
  let p = null, start = null;
  const inapoi = (o) => { gsap.killTweensOf(o.position); gsap.to(o.position, { ...o.acasa, duration: 0.5, ease: 'back.out(1.2)' }); };
  return {
    inapoi,
    jos(e) {
      start = { x: e.clientX, y: e.clientY, miscat: false };
      p = L.ceAtinge(e, piese(), rezerva);
      if (p) { sunet.ia(); gsap.killTweensOf(p.position); }
    },
    misca(e) {
      if (!start) return;
      start.miscat ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12;
      if (p && start.miscat) { const q = L.peSol(e, sus, perete); p.position.set(q.x, Math.min(q.y, tavan), q.z); }
    },
    sus(e) {
      if (!start) return;
      const o = p, { miscat } = start, rupt = e.type === 'pointercancel';
      p = start = null;
      if (!o) { const l = !rupt && !miscat && atinsLoc && L.ceAtinge(e, tinte(), aproape); if (l) atinsLoc(l); return; }
      if (rupt) { inapoi(o); return; }
      if (!miscat) { pus(o, null); return; }
      const a = L.peEcran(o), l = tinte().map((q) => { const b = L.peEcran(q); return { q, d: Math.hypot(a.x - b.x, a.y - b.y) }; }).sort((u, v) => u.d - v.d)[0];
      if (l && l.d < aproape) pus(o, l.q); else inapoi(o);
    },
  };
}
// Un corp nevăzut, care face piesele subțiri ușor de prins.
export const prinde = (l, i, a, loc) => { const o = cutie(l, i, a, S.loc, loc); o.visible = false; return o; };
export { grup, cutie, cilindru, corp, bila, suprafata, sir, topeste, T };
