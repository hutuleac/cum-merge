// Șantierul: terenul cu groapă, utilajele și mutatul pieselor cu degetul. Aceleași pentru orice clădire.
import * as T from '../../lib/three.min.js';
import { corp, cutie, cilindru, grup, sir, topeste, suprafata, plasa, teava, bila } from './unelte.js';
import { F } from './pista.js';
import { GROAPA, sapat, brat, EXCAVATOR } from '../santier.js';
import { apropie, arc } from '../dinamica.js';
import * as sunet from '../sunet.js';
import { detaliu, incarcaTexturile, terenul, frunzis, maiViu, carouri } from './materiale.js';
import { zboara } from './miscari.js';
export { ceas, camp } from './materiale.js';
export { creeazaBucati, suvoi } from './particule.js';
export { vino, cade, zboara } from './miscari.js';

const mat = (color, roughness = 0.9, plus) => new T.MeshStandardMaterial({ color, metalness: 0, roughness, ...plus });
const cu = (fel, scara, tare, ...m) => detaliu(mat(...m), fel, scara, tare);
export const S = {
  teren: terenul(), pamant: cu('pamant', 0.6, 1, '#7d5638', 1), pamantUd: cu('pamant', 0.6, 1.1, '#6a4730', 1), iarba: cu('iarba', 0.5, 1, '#55803a', 1), piatra: cu('beton', 1.5, 1.6, '#8b8c88', 0.95), piatra2: cu('beton', 1.5, 1.6, '#a59f90', 0.95),
  folie: mat('#2468b8', 0.3, { side: 2 }), fier: mat('#84401f', 0.6, { metalness: 0.35 }), beton: cu('beton', 0.55, 1.3, '#a9a79f', 0.88), betonUd: cu('beton', 0.55, 0.9, '#6d716e', 0.28), scandura: cu('beton', 0.9, 1.5, '#c89150', 0.78), scandura2: cu('beton', 0.9, 1.5, '#9c6a37', 0.8),
  tabla: mat('#a9b3b7', 0.4, { metalness: 0.5 }), apa: mat('#58b4ee', 0.08, { transparent: true, opacity: 0.85 }), funda: mat('#e0457b', 0.5), galben: mat('#eeb01c', 0.42), frunza: mat('#5c8a3a', 0.9), toc: mat('#f0ece0', 0.45), usa: cu('beton', 0.8, 0.8, '#24609f', 0.42), usa2: cu('beton', 0.8, 0.8, '#2f74b8', 0.42), usaPanou: cu('beton', 0.8, 0.8, '#2f74b8', 0.42), gard: mat('#f0ece0', 0.45), joaca: cu('beton', 0.8, 0.8, '#2f74b8', 0.42),
  sticla: mat('#a9d8f0', 0.04, { transparent: true, opacity: 0.42, metalness: 0.1 }), tigla: cu('beton', 0.8, 1.6, '#9c3a22', 0.7, { side: 2 }), tigla2: cu('beton', 0.8, 1.6, '#b0482b', 0.7, { side: 2 }),
  frunze: frunzis('#3f7a34'), frunze2: frunzis('#5c9440'), tufa: frunzis('#6fa33c'), negru: mat('#25292c', 0.7), portocaliu: mat('#f2701c', 0.5), nisip: cu('pamant', 0.8, 0.5, '#d3ad6d', 1), sac: cu('tencuiala', 0.8, 2, '#c9bda6', 0.95), deal: cu('iarba', 0.05, 0.8, '#5f8f45', 1), deal2: cu('iarba', 0.05, 0.8, '#6f9d50', 1), teava: mat('#d98a4a', 0.28, { metalness: 0.75 }), scurgere: mat('#8f979c', 0.55), alama: mat('#e2b13c', 0.3, { metalness: 0.7 }), rosu: mat('#d8382a', 0.4), maro: mat('#7a4320', 0.5), albastru: mat('#2b6fd0', 0.5), apaVie: mat('#3fb2ff', 0.1, { transparent: true, opacity: 0.72, emissive: '#1b7fd0', emissiveIntensity: 0.5 }), vata: cu('iarba', 0.9, 1.1, '#ecd27a', 1), plasaH: carouri('#d5dad8'), tencuiala: cu('tencuiala', 0.7, 1.6, '#ece6d8', 0.92), perete: cu('tencuiala', 0.7, 1, '#f1e4c9', 0.95), perete2: cu('tencuiala', 0.7, 1, '#f0d3b4', 0.95), parchet: cu('beton', 0.9, 1.6, '#bd8a55', 0.6), trunchi: cu('beton', 0.7, 1.8, '#7c5a3d', 0.95),
  // Locul unde vine o piesă.
  loc: mat('#ffc42e', 0.6, { transparent: true, opacity: 0.45, emissive: '#ffb020', emissiveIntensity: 0.6, depthWrite: false }),
};

export const FLORI = ['#e8463a', '#ffce3a', '#b86ad0', '#ff8fb0', '#ffffff'].map((c) => mat(c, 0.6));

// ---- utilajele ----
const modele = {};
export async function incarcaUtilajele() {
  const l = new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  await Promise.all([incarcaTexturile(), ...['excavator', 'basculanta', 'betoniera'].map(async (id) => {
    modele[id] ??= (await l.loadAsync(`modele/${id}.glb`)).scene;
    modele[id].traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; maiViu(o.material); } });
  }), modele.mobila ? null : l.loadAsync('modele/mobila.glb').then(({ scene }) => { modele.mobila = scene; })]);
}
// O piesă de mobilă, cu originea jos, pe mijloc.
export function mobila(id, x = 0, y = 0, z = 0, unghi = 0) {
  const o = modele.mobila.getObjectByName(id).clone(), g = grup(o);
  o.traverse((q) => { if (q.isMesh) q.castShadow = q.receiveShadow = true; });
  g.position.set(x, y, z);
  g.rotation.y = unghi;
  return g;
}
// Botul din fișier e spre +z; aici, spre +x. `p` sunt piesele care se mișcă, după nume.
function utilaj(id, marime) {
  const g = modele[id].clone(), p = {}, roti = [];
  g.traverse((o) => { if (o.userData.piesa) p[o.userData.piesa] = o; if (o.userData.roata) roti.push(o); });
  g.rotation.y = Math.PI / 2;
  const tot = grup(g);
  tot.scale.setScalar(marime);
  // Tot ce nu e roată stă pe arcuri: se apleacă la frânare și se lasă sub greutate, iar roțile rămân pe pământ.
  const sasiu = new T.Group(), aplecat = arc(9, 0.35), lasat = arc(11, 0.3);
  let x = 0, vechi = 0, v = 0, greu = 0;
  if (roti.length) {
    const baza = roti[0].parent;
    [...baza.children].filter((o) => !roti.includes(o)).forEach((o) => sasiu.add(o));
    baza.add(sasiu);
    gsap.to({}, { duration: 1, repeat: -1, onUpdate() {
      const s = Math.min(0.05, gsap.ticker.deltaRatio(60) / 60), nou = (x - vechi) / s, a = (nou - v) / s;
      vechi = x; v = nou;
      sasiu.rotation.x = aplecat.pas(s, Math.max(-0.03, Math.min(0.03, -a * 0.002)));
      sasiu.position.y = lasat.pas(s, -0.09 * greu);
    } });
  }
  // Merge pe +x sau înapoi, cu roțile rostogolite.
  const mergi = (nou) => { roti.forEach((o) => { o.rotation.x += (nou - x) / (o.userData.roata * marime); }); x = nou; tot.position.x = nou; };
  return { tot, p, mergi, pune(nou, z) { x = vechi = nou; tot.position.set(nou, 0, z); }, incarca(k) { greu = k; lasat.v -= 0.7; } };
}

export function excavator(z = 0) {
  const { x, marime } = EXCAVATOR, u = utilaj('excavator', marime), { p } = u;
  u.tot.children[0].position.x = 1.884; // axa cabinei în origine
  u.pune(x, z);
  const plin = corp(new T.SphereGeometry(0.42, 9, 6), S.pamant, [0, -0.45, 0.1]);
  plin.visible = false;
  p.bucket.add(plin);
  // Se rotește în jurul cabinei, se întinde și se ridică deodată, ca un braț hidraulic: `r` înainte, `u` rotit, `y` în sus.
  const acum = { r: { x: 0, v: 0 }, u: { x: 0, v: 0 }, y: { x: 0, v: 0 }, cupa: { x: 0, v: 0 } }, tinta = { r: 0, u: 0, y: 0, cupa: 0 };
  const varf = new T.Vector3();
  function aseaza() {
    varf.set(x + acum.r.x * Math.cos(acum.u.x), acum.y.x, z - acum.r.x * Math.sin(acum.u.x));
    const b = brat(acum.r.x / marime, acum.y.x / marime + EXCAVATOR.cupa, acum.cupa.x);
    p.upper.rotation.y = acum.u.x;
    p.boom.rotation.x = -b.ridicat;
    p.arm.rotation.x = -b.strans;
    p.bucket.rotation.x = b.intoarsa;
    for (const id in b.spre) p[id].rotation.x = -b.spre[id];
    for (const id of ['tija-cupa', 'biela-cupei']) p[id].position.set(p[id].position.x, b.cot[1], b.cot[0]);
  }
  const la = (px, py, pz) => { tinta.r = Math.hypot(px - x, pz - z); tinta.u = Math.atan2(z - pz, px - x); tinta.y = py; };
  return {
    ...u, la, varf,
    sare(px, py, pz) { la(px, py, pz); for (const k in acum) acum[k].x = tinta[k]; aseaza(); },
    cupa(unghi) { tinta.cupa = unghi; },
    incarcat(da) { gsap.killTweensOf(plin.scale); if (da) { plin.visible = true; plin.scale.setScalar(1); } else gsap.to(plin.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.3, onComplete: () => { plin.visible = false; } }); },
    cadru(s) {
      const d = Math.abs(acum.r.v) + Math.abs(acum.y.v) + Math.abs(acum.u.v) * 4;
      // Se ridică repede și coboară mai încet: așa trece pe deasupra malului și a camionului.
      apropie(acum.r, tinta.r, 8, s); apropie(acum.u, tinta.u, 7, s); apropie(acum.y, tinta.y, tinta.y > acum.y.x ? 11 : 7, s); apropie(acum.cupa, tinta.cupa, 8, s);
      aseaza();
      if (d > 0.4) sunet.bucla('motor', 0.15 + Math.min(0.5, d * 0.04));
    },
  };
}

export function basculanta(x, z, marime = 0.86) {
  const u = utilaj('basculanta', marime);
  u.pune(x, z);
  const morman = corp(new T.SphereGeometry(1, 16, 8, 0, 2 * Math.PI, 0, Math.PI / 2), S.pamant, [0, 0.45, 2.9]);
  morman.visible = false;
  u.p.tipper.add(morman);
  return { ...u, bena: new T.Vector3(x - 1 * marime, 2.9, z), plin(k) { u.incarca(k); morman.visible = k > 0; gsap.to(morman.scale, { x: 0.75 + 0.4 * k, y: 0.3 + 1.35 * k, z: 1.2 + 1.5 * k, duration: 0.35, ease: 'back.out(2)' }); } };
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
// Rama: iarbă cu un gol dreptunghiular, umplut de groapă. `liber(z, x)`: false unde nu au voie pietre, ca pe o stradă. `plin`: fără gol, pentru ce nu are fundație.
export function teren(liber = () => true, plin = false) {
  const { l, a } = GROAPA, D = 240, r = zar(31), m = S.teren;
  const sol = [intins(D, (D - a) / 2, m, 0, 0, -(D + a) / 4), intins(D, (D - a) / 2, m, 0, 0, (D + a) / 4), intins((D - l) / 2, a, m, -(D + l) / 4, 0, 0), intins((D - l) / 2, a, m, (D + l) / 4, 0, 0), ...(plin ? [intins(l, a, m, 0, 0, 0)] : [])];
  const gard = sir(23, (i) => [cutie(0.12, 1.3, 0.12, F.alb, [-27 + i * 2.5, 0.65, -14]), i < 22 && [0.5, 1].map((y) => cutie(2.5, 0.16, 0.05, F.alb, [-25.75 + i * 2.5, y, -14]))]).flat(3).filter(Boolean);
  const copaci = sir(17, (i) => pom(-34 + i * 4.3 + r() * 2, -18 - r() * 6, 5 + r() * 3.4, i % 2 ? S.frunze : S.frunze2, r)).flat(2);
  const dealuri = [[-70, -105, 62, 13], [5, -120, 75, 17], [82, -108, 58, 12]].map(([x, z, R, h], i) => { const o = corp(new T.SphereGeometry(1, 36, 14, 0, 2 * Math.PI, 0, Math.PI / 2), i === 1 ? S.deal : S.deal2, [x, -1, z]); o.scale.set(R, h, R * 0.55); o.castShadow = false; return o; });
  const pietre = sir(26, () => { const u = r() * 6.28, d = 6.4 + r() * 5, e = 0.08 + r() * 0.16, o = corp(new T.IcosahedronGeometry(1, 0), r() < 0.5 ? S.piatra : S.piatra2, [d * 1.25 * Math.cos(u), e * 0.3, d * Math.sin(u)], [r() * 3, r() * 3, 0]); o.scale.set(e * 1.3, e * 0.8, e); return o; }).filter((o) => liber(o.position.z, o.position.x));
  return topeste(grup(sol, gard, copaci, dealuri, pietre));
}
// Ce rămâne pe lângă un șantier: nisip cu lopată, conuri, scânduri, saci. Stă în afara locului unde vin piesele.
export function recuzita() {
  const con = (x, z) => [cutie(0.5, 0.05, 0.5, S.negru, [x, 0.03, z]), cilindru(0.19, 0.62, S.portocaliu, [x, 0.36, z], 'y', 0.035, 14), cilindru(0.137, 0.14, F.alb, [x, 0.38, z], 'y', 0.105, 14)];
  const nisip = corp(new T.SphereGeometry(1, 22, 10, 0, 2 * Math.PI, 0, Math.PI / 2), S.nisip, [8.4, -0.05, 2.4]);
  nisip.scale.set(1.5, 0.85, 1.2);
  return topeste(grup(con(6.3, 4.6), con(7.2, 5.2), con(-6.6, 4.9), nisip,
    cilindru(0.04, 1.5, S.scandura, [8.1, 1.15, 2.6], 'y', 0.04, 8), cutie(0.34, 0.42, 0.05, S.tabla, [8.1, 0.55, 2.6]), cutie(0.3, 0.05, 0.05, S.scandura2, [8.1, 1.9, 2.6]),
    sir(5, (i) => cutie(3.4, 0.09, 0.3, i % 2 ? S.scandura : S.scandura2, [-8.6 + (i % 2) * 0.12, 0.06 + i * 0.1, -2.6 + (i % 3) * 0.08], [0, 0.22 + (i % 2) * 0.05, 0])),
    sir(5, (i) => { const o = corp(new T.RoundedBoxGeometry(0.95, 0.3, 0.6, 3, 0.13), S.sac, [-8.6 + (i % 3) * 0.5 - (i > 2 ? 0.2 : 0), 0.16 + (i > 2 ? 0.27 : 0), 1.6 + (i % 2) * 0.35], [0, i * 0.4, 0]); return o; })));
}
// Smocuri de iarbă și flori, la marginea șantierului. Fiecare fel e un singur desen.
export function smocuri(cate = 260, liber = () => true) {
  const g = T.mergeGeometries(sir(7, (i) => { const u = i * 0.9, q = new T.CylinderGeometry(0, 0.035, 0.42 + (i % 3) * 0.12, 3, 2).translate(0, 0.22, 0), p = q.attributes.position; for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) + p.getY(k) ** 2 * 0.7); q.translate(0.04, 0, 0); q.rotateY(u); return q; }));
  const o = new T.InstancedMesh(g, S.tufa, cate), r = zar(17), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(), c = new T.Color();
  for (let i = 0; i < cate; i++) { const u = r() * 6.28, d = 1.06 + r() ** 1.6 * 1.1, k = 0.6 + r() * 0.8; q.setFromEuler(e.set(0, r() * 6, 0)); o.setMatrixAt(i, m.compose(v.set(13.2 * d * Math.sign(Math.cos(u)) * Math.abs(Math.cos(u)) ** 0.6, 0, 10.2 * d * Math.sign(Math.sin(u)) * Math.abs(Math.sin(u)) ** 0.6), q, liber(v.z, v.x) ? s.set(k, k, k) : s.set(0, 0, 0))); o.setColorAt(i, c.setHSL(0.26 + r() * 0.05, 0.5, 0.45 + r() * 0.3)); }
  o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}
// Un copac cu coroana din mai multe bile, ca un nor.
function pom(x, z, h, m, r) {
  const bile = [[0, 0.68, 0, 0.24], [0.17, 0.55, 0.08, 0.19], [-0.18, 0.56, -0.04, 0.19], [0.03, 0.5, 0.17, 0.18], [-0.05, 0.84, 0.02, 0.16]].map(([a, b, c, q]) => { const k = q * h * (0.9 + r() * 0.25); return corp(new T.IcosahedronGeometry(k, 2), m, [x + a * h, b * h, z + c * h]); });
  return [cilindru(0.045 * h, h * 0.5, S.trunchi, [x, h * 0.22, z], 'y', 0.026 * h, 8), ...bile];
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

// Jgheabul betonierei, de la gura tobei până la cofraj.
export const jgheab = (de, la) => {
  const drum = (jos) => [[de.x, de.y - jos, de.z], [(de.x + la.x) / 2, (de.y + la.y) / 2 - jos, (de.z + la.z) / 2], [la.x, la.y - jos, la.z]], s = teava(drum(0.12), 0.17, S.tabla, 8, 10), curs = teava(drum(0.02), 0.13, S.betonUd, 8, 8);
  curs.visible = false;
  return Object.assign(grup(s, curs, cilindru(0.05, de.y * 0.55, S.tabla, [(de.x + la.x) / 2, de.y * 0.3, (de.z + la.z) / 2], 'y', 0.05, 8)), { curs });
};

// ---- degetul ----
// Piesele se trag pe un plan orizontal la `sus` sau se ating; `perete` (z) le ține în fața zidului, iar `tavan` spune cât de sus ajung. `tinte()` sunt locurile lor; `pus(p, loc)` le primește, cu loc null la atingere.
export function mutaPiese(L, { piese, tinte, pus, atinsLoc, aleasa, sus = 1, tavan = 4, perete, rezerva = 100, aproape = 150 }) {
  let p = null, start = null;
  const inapoi = (o) => { const d = Math.hypot(o.position.x - o.acasa.x, o.position.z - o.acasa.z); zboara(o, o.acasa, 0.5, Math.min(1.1, d * 0.2)); };
  return {
    inapoi,
    apasa(o) { if (o) pus(o, null); },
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
      if (rupt) { if (e.pas) o.position.copy(o.acasa); else inapoi(o); return; } // la „?”, piesa e luată imediat: fără drum înapoi
      if (!miscat) {
        // Cu o piesă deja aleasă, atingerea e a locului, dacă e mai aproape de el decât de piesa din fața lui.
        const l = aleasa?.() && L.ceAtinge(e, [o, ...tinte()], aproape, true);
        if (l && l !== o) atinsLoc(l); else pus(o, null);
        return;
      }
      const a = L.peEcran(o), l = tinte().map((q) => { const b = L.peEcran(q); return { q, d: Math.hypot(a.x - b.x, a.y - b.y) }; }).sort((u, v) => u.d - v.d)[0];
      if (l && l.d < aproape) pus(o, l.q); else inapoi(o);
    },
  };
}
// Un corp nevăzut, care face piesele subțiri ușor de prins.
export const prinde = (l, i, a, loc) => { const o = cutie(l, i, a, S.loc, loc); o.visible = false; return o; };
export { grup, cutie, cilindru, corp, bila, suprafata, sir, topeste, T };
