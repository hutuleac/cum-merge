// Materiale și forme de bază pentru obiectele 3D.
import * as T from '../../lib/three.min.js';

// Granulație calculată (fără fișiere și fără canvas): ridicături fine pentru metal turnat, zgârieturi pentru metal periat.
function granulatie(latime, inaltime, lx, ly) {
  let s = 7;
  const sir = () => (s = (s * 16807) % 2147483647) / 2147483647, N = 256, d = new Uint8Array(N * N * 4), v = new Float32Array(N * N);
  for (const [px, py, tare] of [[lx, ly, 0.6], [Math.max(1, lx >> 1), Math.max(1, ly >> 1), 0.4]]) {
    const cx = N / px, cy = N / py, g = Float32Array.from({ length: cx * cy }, sir);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = Math.floor(x / px), j = Math.floor(y / py), u = (x % px) / px, w = (y % py) / py, k = (a, b) => g[((b + cy) % cy) * cx + ((a + cx) % cx)];
      v[y * N + x] += tare * ((k(i, j) * (1 - u) + k(i + 1, j) * u) * (1 - w) + (k(i, j + 1) * (1 - u) + k(i + 1, j + 1) * u) * w);
    }
  }
  v.forEach((x, i) => d.set([x * 255, 150 + x * 105, x * 255, 255], i * 4));
  const t = new T.DataTexture(d, N, N);
  Object.assign(t, { wrapS: 1000, wrapT: 1000, magFilter: 1006, minFilter: 1008, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  t.repeat.set(latime, inaltime);
  return t;
}
const turnat = granulatie(3.5, 3.5, 4, 4), periat = granulatie(0.7, 2.5, 64, 2);

const mat = (color, metalness, roughness, plus) => new T.MeshStandardMaterial({ color, metalness, roughness, ...plus });
const lac = (color, metalness, plus) => new T.MeshPhysicalMaterial({ color, metalness, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.04, ...plus });
const aspru = (scara) => ({ bumpMap: turnat, bumpScale: scara * 0.13, roughnessMap: turnat });
export const M = {
  // metale
  aluminiu: mat('#9ba2a5', 0.9, 0.52, aspru(1.4)), fier: mat('#5d666a', 0.8, 0.6, aspru(1.6)), prelucrat: mat('#b9bfc2', 1, 0.3, { bumpMap: periat, bumpScale: 0.05 }),
  crom: mat('#eef1f2', 1, 0.12), otelInchis: mat('#3a4043', 0.9, 0.42), rugina: mat('#8d5f45', 0.85, 0.5, aspru(1)), cupru: mat('#c46a35', 1, 0.3), auriu: mat('#d8a945', 1, 0.32),
  // plastic, cauciuc, piele
  negru: mat('#1f2427', 0.1, 0.55, aspru(0.7)), lucios: mat('#0d1012', 0.2, 0.18), cauciuc: mat('#17191a', 0, 0.85, aspru(0.5)),
  portocaliu: mat('#f2690d', 0, 0.42), albastru: mat('#1f5fae', 0, 0.45), galben: mat('#e8a300', 0.05, 0.38), alb: mat('#f3f1ea', 0, 0.35), portelan: mat('#fbfaf5', 0, 0.12),
  rosu: mat('#b8150e', 0.05, 0.35, aspru(0.3)), tava: mat('#e3bf86', 0, 0.75),
  // caroserie
  vopseaGalbena: lac('#ffcf00', 0), vopseaAlbastra: lac('#0f4a96', 0.5), vopseaVerde: lac('#2f9e1c', 0.1), vopseaPortocalie: lac('#f26a00', 0.1), vopseaAlba: lac('#f1f1ec', 0), vopseaRosie: lac('#c4140c', 0), vopseaMov: lac('#5a27a3', 0.35), vopseaTurcoaz: lac('#1f93a8', 0), otel: mat('#a9afb2', 0.95, 0.42, { bumpMap: periat, bumpScale: 0.04, roughnessMap: periat }),
  geam: mat('#0b1417', 0.1, 0.04, { transparent: true, opacity: 0.55 }), geamDeschis: mat('#6f979f', 0.2, 0.08), sticla: mat('#ffffff', 0, 0.03, { transparent: true, opacity: 0.22 }), oglinda: mat('#dfe6e8', 1, 0.03),
  burta: mat('#141718', 0, 0.95, { side: 2 }), stop: mat('#d01414', 0, 0.2, { emissive: '#c00c0c', emissiveIntensity: 0.75 }),
  lumina: mat('#ffffff', 0, 0.3, { emissive: '#fff4d8', emissiveIntensity: 1.1 }),
};

export const corp = (geo, m, [x = 0, y = 0, z = 0] = [], [a = 0, b = 0, c = 0] = []) => {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.rotation.set(a, b, c);
  o.castShadow = o.receiveShadow = true;
  return o;
};
export const cutie = (l, i, a, m, loc, rot) => corp(new T.BoxGeometry(l, i, a), m, loc, rot);
export const rotunjit = (l, i, a, r, m, loc, rot) => corp(new T.RoundedBoxGeometry(l, i, a, 3, Math.min(r, l / 2.01, i / 2.01, a / 2.01)), m, loc, rot);
const AXE = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
export const cilindru = (r, h, m, loc, axa = 'y', r2 = r, laturi = 32) => corp(new T.CylinderGeometry(r2, r, h, laturi), m, loc, AXE[axa]);
export const inel = (r, gros, m, loc, rot) => corp(new T.TorusGeometry(r, gros, 12, 44), m, loc, rot);
export const bila = (r, m, loc, [a = 1, b = 1, c = 1] = [], rot) => { const o = corp(new T.SphereGeometry(r, 28, 20), m, loc, rot); o.scale.set(a, b, c); return o; };
export const teava = (puncte, r, m, pasi = 24, laturi = 12) => corp(new T.TubeGeometry(new T.CatmullRomCurve3(puncte.map((p) => new T.Vector3(...p))), pasi, r, laturi), m);
// Piesă strunjită: puncte [rază, lungime] învârtite în jurul axei; lungimea crește spre +x, +y sau +z.
const STRUNG = { x: [0, 0, -Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
export const strunjit = (p, m, loc, axa = 'y', laturi = 40) => {
  // Muchiile vii rămân vii: punctele se dublează unde colțul e mai strâns de 35°.
  const c = [];
  p.forEach((q, i) => {
    c.push(q);
    if (i && i < p.length - 1) { const a = Math.atan2(q[1] - p[i - 1][1], q[0] - p[i - 1][0]), b = Math.atan2(p[i + 1][1] - q[1], p[i + 1][0] - q[0]); if (Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) > 0.6) c.push([q[0], q[1] + 1e-5]); }
  });
  return corp(new T.LatheGeometry(c.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), laturi), m, loc, STRUNG[axa]);
};
// Șurub cu șaibă și cap hexagonal; capul privește spre `spre`.
export const surub = (r, m, loc, spre = [0, 1, 0]) => {
  const g = grup(cilindru(r * 1.45, r * 0.3, m, [0, r * 0.15, 0], 'y', r * 1.45, 16), cilindru(r, r * 0.9, m, [0, r * 0.7, 0], 'y', r * 0.92, 6));
  g.position.set(...loc);
  g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...spre).normalize());
  return g;
};
export const grup = (...copii) => { const g = new T.Group(); g.add(...copii.flat(4)); return g; };
// O siluetă din lateral, trasă pe lățime, cu muchiile rotunjite.
export function profil(deseneaza, latime, m, tesit = 0.05, segmente = 4) {
  const s = new T.Shape();
  deseneaza(s);
  const g = new T.ExtrudeGeometry(s, { depth: latime - 2 * tesit, bevelEnabled: tesit > 0, bevelSize: tesit, bevelThickness: tesit, bevelSegments: segmente, curveSegments: 18 });
  g.translate(0, 0, -latime / 2 + tesit);
  return corp(g, m);
}
export const sir = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const deJur = (n, r, f) => sir(n, (i) => { const a = (i * 2 * Math.PI) / n; return f(r * Math.cos(a), r * Math.sin(a), a); });

// Triunghiurile unei plase de n × m puncte.
export function plasa(n, m, invers) {
  const f = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) {
    const p = i * m + j, q = p + m;
    if (invers) f.push(p, q, p + 1, p + 1, q, q + 1); else f.push(p, p + 1, q, p + 1, q + 1, q);
  }
  return f;
}
// Din puncte [x, y, z] și triunghiuri, cu lumina netezită.
export function suprafata({ puncte, fete }, m) {
  const g = new T.BufferGeometry().setFromPoints(puncte.map((p) => new T.Vector3(...p)));
  g.setIndex(fete);
  g.computeVertexNormals();
  return corp(g, m);
}

// Coordonate pentru granulație, la aceeași scară pe orice formă: privim fiecare triunghi dinspre fața lui.
export function cuGranulatie(geo) {
  const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const s = [n.getX(i) + n.getX(i + 1) + n.getX(i + 2), n.getY(i) + n.getY(i + 1) + n.getY(i + 2), n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2)].map(Math.abs), ax = s.indexOf(Math.max(...s));
    for (let k = i; k < i + 3; k++) uv.set(ax === 0 ? [p.getZ(k), p.getY(k)] : ax === 1 ? [p.getX(k), p.getZ(k)] : [p.getX(k), p.getY(k)], k * 2);
  }
  for (const a of Object.keys(geo.attributes)) if (a !== 'position' && a !== 'normal') geo.deleteAttribute(a);
  geo.morphAttributes = {};
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return geo;
}

// Lipește într-un singur obiect toate piesele din același material, ca placa video să deseneze puține.
// Grupurile care se învârt singure rămân separate. 
const eSeparat = (o) => o.userData.invarte || o.userData.roata;
export function topeste(g) {
  const pe = new Map(), separate = [];
  g.updateMatrixWorld(true);
  const invers = g.matrixWorld.clone().invert();
  const strange = (o) => {
    if (o !== g && eSeparat(o)) { separate.push(o); return; }
    if (o.isMesh) {
      const geo = cuGranulatie((o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(invers.clone().multiply(o.matrixWorld)));
      const cheie = `${o.material.uuid}${o.castShadow}${o.receiveShadow}`;
      if (!pe.has(cheie)) pe.set(cheie, { o, lista: [] });
      pe.get(cheie).lista.push(geo);
      o.geometry.dispose();
    }
    o.children.forEach(strange);
  };
  strange(g);
  // Matricele lor, față de `g`, se păstrează la mutare.
  separate.forEach((o) => { const m = invers.clone().multiply(o.matrixWorld); o.removeFromParent(); m.decompose(o.position, o.quaternion, o.scale); });
  g.clear();
  for (const { o, lista } of pe.values()) { const u = corp(T.mergeGeometries(lista), o.material); u.castShadow = o.castShadow && !o.material.transparent; u.receiveShadow = o.receiveShadow; if (o.material.transparent) u.renderOrder = 1; g.add(u); }
  separate.forEach((o) => g.add(topeste(o)));
  return g;
}
