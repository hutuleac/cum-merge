// Curtea casei: ce crește la mutare (etapa 12) și rămâne la toate rundele de după ea. Aici sunt doar formele, fără pași.
import { T, S, grup, cutie, cilindru, corp, bila, sir, topeste, mobila } from './santier.js';
import { baterie } from './bloc-soare.js';
import { copac } from './bloc-parc.js';
import { restulMobilei } from './casa-interior.js';
import { pePanta } from './casa-straturi.js';
import { CASA, ETAJ, ACOPERIS } from '../santier.js';
import { COPAC, LOC_PANOU, GARD_CASA, LAT_GARD, POMPA, CALORIFERE, POMISORI, STRATURI_FLORI, locGard } from '../casa-locuita.js';

export const LOCUL = { bedSingle: [1.95, ETAJ + 0.02, 0.6, -Math.PI / 2], loungeSofa: [1.2, CASA.podea + 0.03, 0.35, 0], kitchenFridge: [-2.85, CASA.podea + 0.02, -0.7, Math.PI / 2] };
const FLORI = ['#e8463a', '#ffce3a', '#b86ad0', '#ff8fb0', '#ffffff'].map((c) => new T.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0 }));
const mic = (r, m, loc) => corp(new T.IcosahedronGeometry(r, 1), m, loc);
export const floare = (x, z, i, k) => { const g = topeste(grup(cilindru(0.018, 0.36, S.tufa, [0, 0.18, 0], 'y', 0.014, 5), sir(6, (j) => mic(0.055, FLORI[i % 5], [0.075 * Math.cos(j * 1.05), 0.38, 0.075 * Math.sin(j * 1.05)])), mic(0.045, S.galben, [0, 0.4, 0]))); g.position.set(x, 0, z); g.scale.setScalar(k); return g; };
const la = (o, x, y, z) => { const g = grup(o); g.position.set(x, y, z); return g; };
// Copacul înalt de lângă casă: umbra lui ajunge pe acoperiș.
const copacInalt = () => { const { x, y, z, r } = COPAC; return la(topeste(grup(cilindru(0.26, y - 0.3, S.trunchi, [0, (y - 0.3) / 2, 0], 'y', 0.13, 12), [[0, 0, 0, 1], [0.6, -0.45, 0.15, 0.66], [-0.6, -0.4, 0.05, 0.66], [0.1, -0.5, 0.55, 0.62], [0, 0.55, -0.1, 0.62]].map(([a, b, c, k]) => corp(new T.IcosahedronGeometry(r * k, 2), S.frunze2, [a * r, y + b * r, c * r])))), x, 0, z); };
// Fiecare bucată din grădină și clipa în care răsare, la mutare.
export function bucatileGradinii() {
  return [
    ...sir(7, (i) => [la(cutie(0.95 - (i % 2) * 0.12, 0.07, 0.5, S.piatra2, [0, 0, 0], [0, (i % 3) * 0.12 - 0.1, 0]), -1.75 + Math.sin(i * 0.7) * 0.16, 0.03, 3.25 + i * 0.68), 0.9 + i * 0.12]).map(([o, cand]) => ({ o, cand })),
    // Straturi de flori sub geamuri, tufe la colțuri, copacii.
    ...sir(4, (k) => ({ o: topeste(grup(sir(4, (j) => { const i = k * 4 + j; return floare(0.1 + (i % 8) * 0.36, 3 + Math.floor(i / 8) * 0.36, i * 3, 1.2 + (i % 3) * 0.2); }))), cand: 1.6 + k * 0.2 })),
    ...[[-4.4, 1.1, 0.55], [-3.4, 3.1, 0.5], [4.3, 0.6, 0.6], [4.3, -1.4, 0.5]].map(([x, z, r], i) => ({ o: la(topeste(grup(bila(r, S.frunze2, [0, r * 0.7, 0], [1, 0.85, 1]), bila(r * 0.7, S.frunze2, [r * 0.7, r * 0.5, 0.1]))), x, 0, z), cand: 1.4 + i * 0.15 })),
    ...[[-6.6, 0.4, 4.4], [7.2, -2.2, 5]].map(([x, z, h], i) => ({ o: la(topeste(grup(cilindru(0.05 * h, h * 0.55, S.trunchi, [0, h * 0.25, 0], 'y', 0.03 * h, 8), [[0, 0.68, 0, 0.25], [0.17, 0.55, 0.08, 0.19], [-0.18, 0.56, 0, 0.19], [0, 0.52, 0.17, 0.18]].map(([a, b, c, r]) => corp(new T.IcosahedronGeometry(r * h, 2), S.frunze, [a * h, b * h, c * h])), sir(9, (k) => mic(0.11, FLORI[0], [Math.sin(k * 2.4) * 0.26 * h, h * (0.48 + (k % 4) * 0.08), 0.12 * h + Math.abs(Math.cos(k * 2.4)) * 0.16 * h])))), x, 0, z), cand: 1.8 + i * 0.3 })),
    { o: copacInalt(), cand: 2.3 },
  ];
}
export const alee = () => la(cutie(9, 0.05, 2.5, S.piatra2, [0, 0, 0]), 7.6, 0.025, 6);

// ---- panourile și bateria ----
export const PANTA = Math.atan(ACOPERIS.panta), locPanou = (x) => pePanta(x, 2, 0.3);
export function panouCasa() {
  const siliciu = new T.MeshStandardMaterial({ color: '#1d4a9c', roughness: 0.2, metalness: 0.25, emissive: '#3f8dff', emissiveIntensity: 0 });
  return Object.assign(topeste(grup(cutie(1.5, 0.06, 1.15, S.toc), sir(4, (i) => sir(3, (j) => cutie(0.33, 0.04, 0.33, siliciu, [-0.525 + i * 0.35, 0.03, -0.36 + j * 0.36]))))), { lumineaza(k) { siliciu.emissiveIntensity = 0.75 * k; } });
}
const BATERIE = [4.45, 0.3, 1.95];
export function energia() {
  const panouri = LOC_PANOU.slice(0, 3).map((x) => { const p = panouCasa(); p.position.copy(locPanou(x)); p.rotation.x = PANTA; return p; }), b = bateriaCasei();
  b.plin(1);
  return Object.assign(grup(panouri, b), { panouri, baterie: b });
}
export const bateriaCasei = () => baterie(BATERIE);
export const LOC_BATERIE = new T.Vector3(...BATERIE);

// ---- butoiul ----
export function butoi() {
  const perete = (r, m) => corp(new T.CylinderGeometry(r, r - 0.05, 0.95, 24, 1, true), m, [0, 0.475, 0]), apa = cilindru(0.42, 0.03, S.apaVie, [0, 0, 0], 'y', 0.42, 22);
  return Object.assign(grup(topeste(grup(perete(0.47, S.scandura), cilindru(0.42, 0.04, S.scandura2, [0, 0.03, 0], 'y', 0.42, 22), corp(new T.TorusGeometry(0.455, 0.03, 8, 26), S.scandura2, [0, 0.95, 0], [Math.PI / 2, 0, 0]), [0.2, 0.7].map((y) => corp(new T.CylinderGeometry(0.485, 0.475, 0.07, 24, 1, true), S.negru, [0, y, 0])))), apa), { plin(k) { apa.visible = k > 0.02; apa.position.y = 0.1 + 0.78 * k; } });
}

export const LOC_BUTOI = new T.Vector3(3.48, 0, 3.28);
// Bucata care duce apa din burlan în butoi.
export const cotBurlan = () => { const o = cilindru(0.07, 0.62, S.tabla, [LOC_BUTOI.x, 1.33, 3.02], 'y', 0.07, 12); o.rotation.x = -0.95; return grup(o, bila(0.1, S.tabla, [LOC_BUTOI.x, 1.52, 2.8])); };

// ---- plantele ---- `usuca(k, durata)`: 0 = dreaptă, 1 = ofilită, culcată pe-o parte.
const maro = new T.MeshStandardMaterial({ color: '#5b3a1e', roughness: 0.9 });
// Bile simple: plantele se văd de departe.
const rotund = (r, m, loc, k = [1, 1, 1]) => { const o = corp(new T.SphereGeometry(r, 12, 8), m, loc); o.scale.set(...k); return o; };
const FEL_PLANTA = {
  floarea: () => [cilindru(0.035, 0.95, S.tufa, [0, 0.47, 0], 'y', 0.03, 8), [-1, 1].map((k) => rotund(0.16, S.tufa, [k * 0.17, 0.42 + k * 0.07, 0], [1.1, 0.25, 0.6])), sir(11, (i) => { const u = (i * 2 * Math.PI) / 11, o = rotund(0.11, S.galben, [0.24 * Math.cos(u), 1 + 0.24 * Math.sin(u), 0.06], [1.25, 0.6, 0.3]); o.rotation.z = u; return o; }), cilindru(0.16, 0.08, maro, [0, 1, 0.09], 'z', 0.16, 18)],
  rosii: () => [cilindru(0.03, 1.05, S.scandura2, [0.06, 0.52, -0.05], 'y', 0.03, 6), [[0, 0.35, 0.27], [0.08, 0.66, 0.24], [0, 0.92, 0.17]].map(([x, y, r]) => corp(new T.IcosahedronGeometry(r, 2), S.frunze2, [x, y, 0])), [[-0.2, 0.36, 0.2], [0.17, 0.5, 0.22], [-0.1, 0.72, 0.2], [0.22, 0.8, 0.12]].map((l) => rotund(0.095, S.rosu, l))],
  feriga: () => sir(9, (i) => { const g = grup(rotund(0.3, i % 2 ? S.frunze2 : S.tufa, [0.3, 0.42, 0], [1.25, 0.16, 0.42]), cilindru(0.02, 0.5, S.tufa, [0.1, 0.22, 0], 'y', 0.02, 5)); g.children[0].rotation.z = 0.55; g.rotation.y = (i * 2 * Math.PI) / 9; return g; }),
  ciuperci: () => [[0, 0, 1], [0.3, 0.12, 0.7], [-0.27, 0.16, 0.6]].flatMap(([x, z, k]) => [cilindru(0.1 * k, 0.42 * k, S.toc, [x, 0.21 * k, z], 'y', 0.08 * k, 14), rotund(0.27 * k, S.rosu, [x, 0.43 * k, z], [1, 0.62, 1]), sir(5, (i) => rotund(0.045 * k, S.toc, [x + 0.17 * k * Math.cos(i * 1.26), 0.53 * k, z + 0.17 * k * Math.sin(i * 1.26)]))]),
};
export function planta(fel) {
  const t = grup(topeste(grup(FEL_PLANTA[fel]())));
  t.position.y = 0.1;
  return Object.assign(grup(rotund(0.42, S.pamantUd, [0, 0, 0], [1, 0.3, 1]), t), { fel, usuca(k, durata) { gsap.to(t.rotation, { z: -1.15 * k, duration: durata }); gsap.to(t.scale, { y: 1 - 0.2 * k, duration: durata }); } });
}
const plantate = () => STRATURI_FLORI.map((l, i) => { const p = planta(['feriga', 'ciuperci', 'floarea', 'rosii'][i]); p.position.set(l.x, 0, l.z); p.scale.setScalar(1.35); return p; });

// ---- căldura ----
export const Z_CALDURA = 2.1;
export function pompaCaldura() {
  const elice = topeste(grup(sir(4, (i) => { const o = cutie(0.2, 0.62, 0.03, S.negru); o.rotation.z = (i * Math.PI) / 4; return o; })));
  elice.position.set(-0.12, 0.62, 0.32);
  const g = grup(topeste(grup(cutie(1.35, 1.15, 0.55, S.toc, [0, 0.66, 0]), cilindru(0.4, 0.04, S.tabla, [-0.12, 0.62, 0.28], 'z', 0.4, 26), cutie(1.45, 0.1, 0.6, S.beton, [0, 0.05, 0]), cutie(0.2, 0.1, 0.03, S.rosu, [0.5, 1.02, 0.29]))), elice);
  g.position.set(POMPA.x, 0, Z_CALDURA);
  return Object.assign(g, { elice });
}
function calorifer() {
  const m = new T.MeshStandardMaterial({ color: '#eceae2', roughness: 0.4 }), semn = cutie(1.2, 0.75, 0.05, S.loc, [0, 0.42, 0.12]);
  semn.castShadow = false; semn.visible = false;
  return Object.assign(grup(topeste(grup(sir(6, (i) => corp(new T.RoundedBoxGeometry(0.13, 0.6, 0.12, 2, 0.04), m, [-0.4 + i * 0.16, 0.42, 0])), [0.2, 0.64].map((y) => cutie(0.95, 0.05, 0.06, m, [0, y, 0])))), semn), { m, semn });
}

export const caloriferele = () => CALORIFERE.map((c) => { const o = Object.assign(calorifer(), { camera: c.id, c }); o.position.set(c.x, c.y - 0.42, Z_CALDURA); return o; });

// ---- gardul ----
export const PIESA_GARD = {
  S: () => topeste(grup(cutie(0.2, 1.15, 0.2, S.scandura2, [0, 0.575, 0]), cutie(0.26, 0.07, 0.26, S.toc, [0, 1.18, 0]))),
  P: () => topeste(grup([0.35, 0.78].map((y) => cutie(LAT_GARD.P - 0.18, 0.09, 0.06, S.toc, [0, y, 0])), sir(5, (i) => cutie(0.2, 0.92, 0.05, S.toc, [-0.68 + i * 0.34, 0.52, 0.05])))),
  G: () => { const f = grup(topeste(grup([0.3, 0.8].map((y) => cutie(LAT_GARD.G - 0.24, 0.1, 0.07, S.usa2, [0.68, y, 0])), sir(5, (i) => cutie(0.16, 0.95, 0.05, S.usa2, [0.12 + i * 0.28, 0.55, 0.05])), bila(0.06, S.galben, [1.25, 0.62, 0.12])))); f.position.x = -0.68; return Object.assign(grup(f), { foaie: f }); },
};
export const Z_GARD = 7.9;
export const bucataGard = (i) => { const o = PIESA_GARD[GARD_CASA[i]](); o.position.set(locGard(i), 0, Z_GARD); return o; };

export const mobilata = () => grup(Object.entries(LOCUL).map(([id, [x, y, z, u]]) => mobila(id, x, y, z, u)), restulMobilei());
// Ce e afară, după câte runde s-au jucat: `n` = runda de acum, de la 0.
export function curteaCasei(n) {
  const g = grup(topeste(grup(bucatileGradinii().map(({ o }) => o), alee(), n > 14 ? cotBurlan() : [], n > 15 ? pompaCaldura() : [], n > 16 ? POMISORI.map(copac) : [], n > 16 && n < 19 ? plantate() : [], n > 17 ? sir(GARD_CASA.length, bucataGard) : [])));
  if (n > 14) { g.butoi = butoi(); g.butoi.position.copy(LOC_BUTOI); g.butoi.plin(1); g.add(g.butoi); }
  if (n > 18) g.add(...(g.plante = plantate())); // în ultima rundă se udă, deci rămân separate
  return g;
}
