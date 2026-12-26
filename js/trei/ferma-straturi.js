// Ferma, așa cum arată la începutul fiecărei runde: `fermaPana(n)`. Formele sunt aici, pașii în celelalte fișiere.
import { T, S, FLORI, grup, cutie, cilindru, corp, bila, sir, topeste, intins } from './santier.js';
import { detaliu } from './materiale.js';
import { ANIMALE, gaina, o as rotund } from './ferma-animale.js';
import { planta } from './casa-gradina.js';
import { LOC, DRUM_Z, PLANTE, FASIE, fasieZ, CAPAT, GOLURI, USI, campul } from '../ferma.js';

const V = (x, y, z) => new T.Vector3(x, y, z), mat = (c, r = 0.9, plus) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: 0, ...plus });
const rosu = detaliu(mat('#a93326', 0.8), 'beton', 0.8, 1.2), brazda = detaliu(mat('#5f3c23', 1), 'pamant', 0.6, 1), drumPamant = detaliu(mat('#a98258', 1), 'pamant', 0.5, 0.9), umbra = mat('#2b1c14', 1), plasaM = mat('#4f9a4a', 0.8, { transparent: true, opacity: 0.55, side: 2 }), sticlaM = mat('#c9ecfa', 0.05, { transparent: true, opacity: 0.32, side: 2 });
const la = (g, l, y = 0) => { g.position.set(l.x, y, l.z); return g; };

// ---- grajdul ---- Fața e spre +z; `H` până la streașină, `V_` până în vârf.
const { l: GL, a: GA } = LOC.grajd, H = 2.5, V_ = 4.1, zF = GA / 2;
const panta = Math.atan2(V_ - H, GL / 2), lungP = Math.hypot(V_ - H, GL / 2) + 0.35;
export const PIESA_GRAJD = {
  schelet: () => topeste(grup([-1, 1].flatMap((k) => [-1, 0, 1].map((j) => cutie(0.2, H, 0.2, S.scandura2, [k * (GL / 2 - 0.1), H / 2, j * (zF - 0.1)]))), [-1, 0, 1].map((j) => [cutie(GL, 0.18, 0.18, S.scandura2, [0, H, j * (zF - 0.1)]), [-1, 1].map((k) => cutie(lungP - 0.35, 0.16, 0.16, S.scandura2, [k * GL / 4, (H + V_) / 2, j * (zF - 0.1)], [0, 0, -k * panta]))]), [-1, 1].map((k) => cutie(0.18, 0.18, GA, S.scandura2, [k * (GL / 2 - 0.1), H, 0])), cutie(0.18, 0.18, GA, S.scandura2, [0, V_, 0]))),
  pereti: () => {
    const fronton = (z) => { const s = new T.Shape(); s.moveTo(-GL / 2, 0); s.lineTo(GL / 2, 0); s.lineTo(0, V_ - H); return corp(new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), rosu, [0, H, z]); };
    return topeste(grup([-1, 1].map((k) => cutie(0.12, H, GA, rosu, [k * GL / 2, H / 2, 0])), cutie(GL, H, 0.12, rosu, [0, H / 2, -zF]), [-1, 1].map((k) => cutie((GL - 1.7) / 2, H, 0.12, rosu, [k * (GL + 1.7) / 4, H / 2, zF])), cutie(1.7, H - 2.1, 0.12, rosu, [0, (H + 2.1) / 2, zF]), fronton(-zF - 0.05), fronton(zF - 0.05),
      // Marginile albe, ca la orice grajd roșu, și ferestruica de la fân.
      [-1, 1].map((k) => [cutie(0.12, 2.15, 0.06, S.toc, [k * 0.9, 1.07, zF + 0.09]), cutie(0.16, H, 0.06, S.toc, [k * (GL / 2 - 0.02), H / 2, zF + 0.08])]), cutie(1.92, 0.12, 0.06, S.toc, [0, 2.16, zF + 0.09]), cutie(0.8, 0.8, 0.05, S.toc, [0, 3.05, zF + 0.09]), cutie(0.64, 0.64, 0.06, umbra, [0, 3.05, zF + 0.1])));
  },
  acoperis: () => topeste(grup([-1, 1].map((k) => { const p = cutie(lungP, 0.13, GA + 0.7, S.tigla, [k * (GL / 4 + 0.09), (H + V_) / 2 + 0.05, 0], [0, 0, -k * panta]); return [p, cutie(lungP, 0.17, 0.09, S.toc, [k * (GL / 4 + 0.09), (H + V_) / 2 + 0.05, zF + 0.36], [0, 0, -k * panta])]; }), cutie(0.4, 0.12, GA + 0.74, S.tigla2, [0, V_ + 0.13, 0]))),
};
// O ușă, cu balamaua în stânga. `foaie` se rotește la deschidere.
export function usa({ l, h }) {
  const m = S.toc, f = grup(topeste(grup(cutie(l, h, 0.09, rosu, [l / 2, h / 2, 0]), [0.06, h - 0.06].map((y) => cutie(l, 0.12, 0.05, m, [l / 2, y, 0.06])), [0.06, l - 0.06].map((x) => cutie(0.12, h, 0.05, m, [x, h / 2, 0.06])), cutie(0.1, Math.hypot(l, h) - 0.2, 0.05, m, [l / 2, h / 2, 0.06], [0, 0, Math.atan2(l, h)]))));
  f.position.x = -l / 2;
  // Ce rămâne din golul din perete, pe lângă ușă, e scândură roșie.
  const plin = [[-1, 1].map((k) => cutie((1.68 - l) / 2, 2.08, 0.08, rosu, [k * (1.68 + l) / 4, 1.04, -0.02])), h < 2.08 ? cutie(l, 2.08 - h, 0.08, rosu, [0, (2.08 + h) / 2, -0.02]) : []];
  return Object.assign(grup(f, topeste(grup(plin)), cutie(l, h, 0.02, umbra, [0, h / 2, -0.05])), { foaie: f });
}
export const golUsa = () => { const g = cutie(1.68, 2.08, 0.04, umbra, [LOC.grajd.x, 1.04, LOC.grajd.z + zF - 0.02]); g.castShadow = false; return g; };
export const H_GRAJD = H;
export const LA_USA = V(LOC.grajd.x, 0, LOC.grajd.z + zF + 0.08);

// ---- silozul ---- Inelele se îngustează puțin; `y` e unde stă fiecare.
const RS = { mare: [1.2, 0], mijlociu: [1.06, 1.25], mic: [0.92, 2.5], capac: [0.9, 3.75] };
export const Y_SILOZ = Object.fromEntries(Object.entries(RS).map(([k, [, y]]) => [k, y]));
export function piesaSiloz(fel) {
  const [r] = RS[fel];
  if (fel === 'capac') return topeste(grup(corp(new T.SphereGeometry(r, 26, 10, 0, 6.283, 0, Math.PI / 2), S.rosu), cilindru(r + 0.05, 0.1, S.toc, [0, 0.04, 0], 'y', r + 0.05, 28), bila(0.1, S.galben, [0, r, 0])));
  return topeste(grup(cilindru(r, 1.25, S.tabla, [0, 0.625, 0], 'y', r, 30), [0.06, 0.62, 1.19].map((y) => cilindru(r + 0.035, 0.09, S.toc, [0, y, 0], 'y', r + 0.035, 30)), [-1, 1].map((k) => cutie(0.05, 1.25, 0.05, S.negru, [k * 0.16, 0.625, r + 0.06])), sir(3, (i) => cutie(0.32, 0.05, 0.05, S.negru, [0, 0.22 + i * 0.4, r + 0.06]))));
}

// ---- cotețul ---- pe picioare, cu scăriță și patru găuri rotunde.
const cotetul = () => { const { l, a } = LOC.cotet; return la(topeste(grup([-1, 1].flatMap((x) => [-1, 1].map((z) => cutie(0.12, 0.5, 0.12, S.scandura2, [x * (l / 2 - 0.12), 0.25, z * (a / 2 - 0.3)]))), cutie(l, 1, a - 0.5, S.galben, [0, 1, 0]), [-1, 1].map((k) => cutie(1.3, 0.1, a - 0.1, S.tigla, [k * 0.55, 1.75, 0], [0, 0, -k * 0.5])), [-1, 1].map((k) => { const f = new T.Shape(); f.moveTo(-l / 2, 0); f.lineTo(l / 2, 0); f.lineTo(0, 0.56); return corp(new T.ExtrudeGeometry(f, { depth: 0.06, bevelEnabled: false }), S.galben, [0, 1.49, k * (a / 2 - 0.28) - 0.03]); }), cutie(0.55, 0.62, 0.05, umbra, [-0.45, 0.86, a / 2 - 0.24]), cutie(0.45, 0.4, 0.05, umbra, [0.55, 1.05, a / 2 - 0.24]), cutie(0.5, 0.06, 1.25, S.scandura, [-0.45, 0.28, a / 2 + 0.28], [0.45, 0, 0]), sir(4, (i) => cutie(0.5, 0.05, 0.05, S.scandura2, [-0.45, 0.47 - i * 0.12, a / 2 + i * 0.25])))), LOC.cotet); };

// ---- țarcul ---- Un stâlp la fiecare capăt; `sc` e scândura dublă de lungime `l`, cu capătul stâng în origine.
export const scanduri = (l) => topeste(grup([0.32, 0.72].map((y) => cutie(l, 0.16, 0.07, S.gard, [l / 2, y, 0]))));
export const Z_TARC = LOC.tarc.z + LOC.tarc.a / 2;
const stalp = (x, z) => cutie(0.16, 1.05, 0.16, S.gard, [x, 0.52, z]);
export function tarcul() {
  const { x, z, l, a } = LOC.tarc, x0 = x - l / 2, x1 = x + l / 2, z0 = z - a / 2, bucata = (px, pz, lung, u) => { const b = scanduri(lung); b.position.set(px, 0, pz); b.rotation.y = u; return b; };
  const inFata = []; let din = x0;
  for (const g of [...GOLURI, { x: x1, l: 0 }]) { if (g.x - din > 0.05) inFata.push(bucata(din, Z_TARC, g.x - din, 0)); din = g.x + g.l; }
  return topeste(grup(bucata(x0, z0, l, 0), bucata(x0, z0, a, -Math.PI / 2), bucata(x1, z0, a, -Math.PI / 2), inFata, sir(5, (i) => stalp(x0 + (l * i) / 4, z0)), sir(3, (i) => [stalp(x0, z0 + (a * (i + 1)) / 3), stalp(x1, z0 + (a * (i + 1)) / 3)]), GOLURI.flatMap((g) => [stalp(g.x, Z_TARC), stalp(g.x + g.l, Z_TARC)])));
}
export const troaca = () => { const g = topeste(grup(cutie(1.5, 0.12, 0.6, S.scandura2, [0, 0.16, 0]), [-1, 1].map((k) => [cutie(1.5, 0.34, 0.07, S.scandura, [0, 0.3, k * 0.3], [k * 0.25, 0, 0]), cutie(0.07, 0.34, 0.6, S.scandura, [k * 0.72, 0.3, 0])]), cutie(1.35, 0.03, 0.46, S.apa, [0, 0.36, 0]))); g.position.set(LOC.tarc.x - 1.7, 0, LOC.tarc.z - 1.8); return g; };

// ---- sera ----
const { l: SL, a: SA } = LOC.sera, HS = 1.1, RSERA = SA / 2;
const arc = () => { const p = sir(13, (i) => { const u = (i / 12) * Math.PI; return new T.Vector3(0, HS + RSERA * 0.75 * Math.sin(u), RSERA * Math.cos(u)); }); return corp(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, RSERA), ...p, V(0, 0, -RSERA)]), 40, 0.05, 8), S.toc); };
export const scheletSera = () => topeste(grup(sir(5, (i) => { const c = arc(); c.position.x = -SL / 2 + (i * SL) / 4; return c; }), [[0.05, RSERA], [HS, RSERA], [0.05, -RSERA], [HS, -RSERA], [HS + RSERA * 0.75, 0]].map(([y, z]) => cutie(SL, 0.08, 0.08, S.toc, [0, y, z]))));
export function husa(fel) {
  const n = 14, p = [[0, RSERA], ...sir(n + 1, (i) => { const u = (i / n) * Math.PI; return [HS + RSERA * 0.75 * Math.sin(u), RSERA * Math.cos(u)]; }), [0, -RSERA]], s = new T.Shape();
  p.forEach(([y, z], i) => (i ? s.lineTo(z * 1.02, y * 1.01) : s.moveTo(z * 1.02, 0))); 
  const m = { sticla: sticlaM, tabla: S.tabla, plasa: plasaM }[fel], g = corp(new T.ExtrudeGeometry(s, { depth: SL + 0.06, bevelEnabled: false }), m, [-SL / 2 - 0.03, 0, 0], [0, Math.PI / 2, 0]);
  g.castShadow = fel === 'tabla';
  return grup(g);
}
export const straturiSera = () => topeste(grup([-1, 1].map((k) => [cutie(SL - 0.6, 0.22, 0.85, S.scandura2, [0, 0.11, k * 0.65]), cutie(SL - 0.75, 0.05, 0.7, brazda, [0, 0.23, k * 0.65])])));
export const planteSera = () => sir(8, (i) => { const p = planta('rosii'); p.position.set(-SL / 2 + 0.85 + (i % 4) * 1.1, 0.18, i < 4 ? 0.65 : -0.65); p.scale.setScalar(0.8); return p; });
const usaSera = () => cutie(0.04, 1.5, 0.8, sticlaM, [SL / 2 + 0.04, 0.8, 0]);

// ---- câmpul ---- Fiecare fâșie are brazde, plante și miriște, arătate până la un `k` pe lungime (mersul tractorului).
const N = 26, R = 4, ascuns = new T.Matrix4().makeScale(0, 0, 0);
const spic = { grau: '#e2b23e', porumb: '#5f9a35', floare: '#5f9a35' };
const tulpina = (g, c) => { const n = g.attributes.position.count, v = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) v.set([k.r, k.g, k.b], i * 3); g.deleteAttribute('uv'); g.setAttribute('color', new T.BufferAttribute(v, 3)); return g.index ? g.toNonIndexed() : g; };
const FORMA = {
  grau: () => T.mergeGeometries(sir(4, (i) => { const x = (i % 2) * 0.13 - 0.06, z = (i >> 1) * 0.13 - 0.06; return [tulpina(new T.CylinderGeometry(0.012, 0.018, 0.62, 4).translate(x, 0.31, z), '#cf9f3a'), tulpina(new T.SphereGeometry(0.05, 5, 4).scale(0.85, 2.2, 0.85).translate(x, 0.7, z), spic.grau)]; }).flat()),
  porumb: () => T.mergeGeometries([tulpina(new T.CylinderGeometry(0.025, 0.035, 1.05, 6).translate(0, 0.52, 0), '#6da23c'), ...sir(4, (i) => tulpina(new T.SphereGeometry(0.2, 7, 5).scale(1.1, 0.16, 0.3).rotateZ(0.7).translate(0.17, 0.35 + i * 0.17, 0).rotateY(i * 1.9), i % 2 ? '#4f8c30' : '#6aa83e')), tulpina(new T.SphereGeometry(0.075, 8, 6).scale(1, 2.1, 1).translate(0.1, 0.72, 0.07), '#ffc928'), tulpina(new T.CylinderGeometry(0, 0.03, 0.2, 5).translate(0, 1.13, 0), '#d8b45a')]),
  floare: () => T.mergeGeometries([tulpina(new T.CylinderGeometry(0.022, 0.032, 0.95, 6).translate(0, 0.47, 0), '#5f9a35'), ...[-1, 1].map((k) => tulpina(new T.SphereGeometry(0.15, 7, 5).scale(1.1, 0.2, 0.6).translate(k * 0.14, 0.45 + k * 0.08, 0), '#5c9440')), ...sir(10, (i) => tulpina(new T.SphereGeometry(0.075, 5, 3).scale(1.4, 0.7, 0.3).translate(0.2, 0, 0).rotateZ(i * 0.628).translate(0, 1, 0.05), '#ffca28')), tulpina(new T.CylinderGeometry(0.14, 0.14, 0.06, 14).rotateX(Math.PI / 2).translate(0, 1, 0.08), '#5b3a1e')]),
};
const cuCulori = mat('#ffffff', 0.85, { vertexColors: true }), paieM = mat('#d9b45e', 1);
// O singură plantă, crescută.
export const oPlanta = (fel) => { const o = corp(FORMA[fel](), cuCulori); return o; };
const zar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export function campulNou(stare = 0, tarusi = true) {
  const tot = new T.Group(), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = V(0, 0, 0), sc = V(1, 1, 1);
  const x0 = LOC.camp.x - CAPAT;
  const fasii = PLANTE.map((fel, i) => {
    const r = zar(41 + i), z = fasieZ(i), locuri = sir(N * R, (k) => ({ x: x0 + 0.18 + (Math.floor(k / R) / (N - 1)) * (LOC.camp.l - 0.36) + (r() - 0.5) * 0.08, z: z + (((k % R) + 0.5) / R - 0.5) * (FASIE - 0.25) + (r() - 0.5) * 0.08, u: r() * 6, k: 0.85 + r() * 0.3 }));
    // Porumbul și floarea-soarelui stau mai rar decât grâul.
    const rar = fel === 'grau' ? 1 : 2, puse = locuri.filter((_, k) => rar === 1 || (Math.floor(k / R) + (k % R)) % 2 === 0);
    const pamant = grup(cutie(LOC.camp.l, 0.06, FASIE - 0.06, brazda, [LOC.camp.x, 0.02, z]), sir(R, (j) => corp(new T.CylinderGeometry(0.13, 0.13, LOC.camp.l, 8), brazda, [LOC.camp.x, 0.03, z + ((j + 0.5) / R - 0.5) * (FASIE - 0.2)], [0, 0, Math.PI / 2])));
    const taie = topeste(pamant), verdele = cuCulori.clone(), plante = new T.InstancedMesh(FORMA[fel](), verdele, puse.length), paie = new T.InstancedMesh(new T.CylinderGeometry(0.02, 0.028, 0.16, 5), paieM, locuri.length), seminte = new T.InstancedMesh(new T.SphereGeometry(0.045, 6, 5), mat('#f0d48a'), locuri.length);
    for (const o of [plante, paie, seminte]) { o.frustumCulled = false; o.receiveShadow = true; }
    const g = grup(taie, plante, paie, seminte);
    tot.add(g);
    const f = {
      fel, z, g, plante, creste: 0,
      // Cât din fâșie e arată, semănată sau tăiată, de la un capăt: `k` 0–1, `dela` −1 = din stânga.
      arat(k, dela = -1) { taie.visible = k > 0.001; taie.scale.x = Math.max(0.001, k); taie.position.x = (1 - k) * (dela < 0 ? x0 : x0 + LOC.camp.l); },
      pune(o, lista, face) { lista.forEach((c, j) => { const s = face(c); if (s) { q.setFromEuler(e.set(0, c.u, 0)); o.setMatrixAt(j, m.compose(p.set(c.x, s.y, c.z), q, sc.set(s.k, s.h ?? s.k, s.k))); } else o.setMatrixAt(j, ascuns); }); o.instanceMatrix.needsUpdate = true; },
      facut: (c, k, dela) => (dela < 0 ? (c.x - x0) / LOC.camp.l : 1 - (c.x - x0) / LOC.camp.l) < k,
      // Cât e de verde: 1 = încă necoapte.
      necopt(k) { verdele.color.setRGB(1 - 0.55 * k, 1 - 0.12 * k, 1 - 0.6 * k); },
      seminte(k, dela = -1) { f.pune(seminte, locuri, (c) => (f.facut(c, k, dela) ? { k: 1, y: 0.17 } : null)); },
      // Plantele, la înălțimea `h` (0–1); cele din partea tăiată, `k`, au plecat.
      plantele(h, k = 0, dela = -1) { f.creste = h; plante.visible = h > 0.01; f.pune(plante, puse, (c) => (f.facut(c, k, dela) ? null : { k: c.k * (0.35 + 0.65 * h), h: c.k * h, y: 0.08 })); },
      paie(k, dela = -1) { f.pune(paie, locuri, (c) => (f.facut(c, k, dela) ? { k: 1, y: 0.2 } : null)); },
    };
    f.arat(stare > 0 ? 1 : 0); f.seminte(stare === 2 ? 1 : 0); f.plantele(stare === 3 ? 1 : 0); f.paie(stare === 4 ? 1 : 0);
    return f;
  });
  // Marginea câmpului: patru țăruși cu sfoară, ca locul să se vadă și înainte de arat.
  if (tarusi) tot.add(topeste(grup([-1, 1].flatMap((a) => [-1, 1].map((b) => cutie(0.1, 0.55, 0.1, S.scandura2, [LOC.camp.x + a * (CAPAT + 0.12), 0.27, LOC.camp.z + b * (LOC.camp.a / 2 + 0.1)]))))));
  return Object.assign(tot, { fasii });
}

// ---- restul ----
const drumul = () => { const g = grup(intins(70, 1.9, drumPamant, 0, 0.012, DRUM_Z), topeste(grup([-0.5, 0.5].map((z) => intins(70, 0.26, brazda, 0, 0.018, DRUM_Z + z))))); g.traverse((q) => { q.castShadow = false; }); return g; };
const tufe = () => topeste(grup([[-9.9, -3.4, 0.5], [-9.7, -6, 0.6], [9.6, -4.2, 0.5], [3.4, -6.4, 0.45]].map(([x, z, r]) => [bila(r, S.frunze2, [x, r * 0.7, z], [1, 0.85, 1]), bila(r * 0.7, S.frunze2, [x + r * 0.7, r * 0.5, z + 0.1])]), sir(10, (i) => { const x = -9.6 + (i % 5) * 0.35, z = -1.6 + Math.floor(i / 5) * 0.4; return [cilindru(0.02, 0.3, S.tufa, [x, 0.15, z], 'y', 0.015, 5), rotund(0.08, FLORI[i % 5], [x, 0.33, z], [1, 0.7, 1])]; })));
export const baloti = () => topeste(grup([[-3.2, 0.42, -2.9], [-3.2, 0.42, -3.85], [-3.2, 1.2, -3.4]].map(([x, y, z]) => [cilindru(0.45, 0.8, paieM, [x, y, z], 'x', 0.45, 22), [-0.2, 0.2].map((d) => cilindru(0.458, 0.04, S.scandura2, [x + d, y, z], 'x', 0.458, 22))])));
// Unde stă fiecare animal când nu are treabă.
export const ACASA = { vaca: [-7.6, 2.6, 0.9], oaie: [-4.5, 3.2, -0.6], porc: [-5.8, 1.4, 0.4], iepure: [2.9, -2.6, 0.2], gaina: [0.3, -2.6, 0.5] };
export function animalul(fel) { const a = Object.assign(ANIMALE[fel](), { fel }), [x, z, u] = ACASA[fel]; a.position.set(x, 0, z); a.rotation.y = u; return a; }

export function fermaPana(n) {
  const g = grup(drumul(), tufe(), cotetul()), { grajd, siloz, sera } = LOC, animale = {};
  const pune = (o) => { g.add(o); return o; };
  if (n > 0) {
    pune(la(topeste(grup(PIESA_GRAJD.schelet(), PIESA_GRAJD.pereti(), PIESA_GRAJD.acoperis())), grajd)); pune(golUsa());
    g.usa = pune(usa(USI.find((u) => u.fel === 'buna'))); g.usa.position.copy(LA_USA);
    pune(baloti());
  }
  if (n > 1) pune(la(topeste(grup(Object.keys(RS).map((f) => { const p = piesaSiloz(f); p.position.y = Y_SILOZ[f]; return p; }))), siloz));
  if (n > 2) pune(topeste(grup(tarcul(), GOLURI.map((q) => { const s = scanduri(q.l); s.position.set(q.x, 0, Z_TARC); return s; }), troaca())));
  if (n > 3) { g.rosii = planteSera(); g.sera = pune(la(grup(scheletSera(), husa('sticla'), usaSera(), straturiSera(), topeste(grup(g.rosii))), sera)); }
  g.camp = pune(campulNou(campul(n), n > 3));
  // Vaca vine după ce are grajd, celelalte după ce au gard.
  for (const fel of ['gaina', 'iepure', n > 0 && 'vaca', n > 2 && 'oaie', n > 2 && 'porc']) if (fel) animale[fel] = pune(animalul(fel));
  if (n > 0 && n < 3) { animale.vaca.position.set(-8.6, 0, -1.2); animale.vaca.rotation.y = 0.8; }
  const g2 = gaina(); g2.position.set(1.6, 0, -2.9); g2.rotation.y = -0.7; g2.scale.setScalar(0.9); pune(g2);
  return Object.assign(g, { animale, gainile: [animale.gaina, g2] });
}
