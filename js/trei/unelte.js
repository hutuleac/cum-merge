// Materiale și forme de bază pentru obiectele 3D.
import * as T from '../../lib/three.min.js';

const mat = (color, metalness, roughness, plus) => new T.MeshStandardMaterial({ color, metalness, roughness, ...plus });
export const M = {
  vopseaRosie: mat('#b80d0a', 0.25, 0.24), vopseaAlbastra: mat('#1559a8', 0.45, 0.26), burta: mat('#1b2022', 0, 0.9, { side: 2 }), sticla: mat('#0d161a', 0.4, 0.1), far: mat('#dfe8ea', 0.5, 0.12),
  aluminiu: mat('#c3cacd', 0.85, 0.38), fier: mat('#6d787d', 0.75, 0.5), negru: mat('#23292c', 0.25, 0.55), cauciuc: mat('#1d2022', 0, 0.9),
  crom: mat('#f1f4f5', 1, 0.14), rugina: mat('#a0694a', 0.7, 0.55), rosu: mat('#c2140c', 0.15, 0.3), albastru: mat('#1f6fc0', 0.45, 0.28),
  portocaliu: mat('#f47a1c', 0.05, 0.45), alb: mat('#f3f1ea', 0, 0.4), galben: mat('#eea400', 0.1, 0.4), tava: mat('#e3bf86', 0, 0.75), otel: mat('#b4babd', 0.9, 0.36, { flatShading: true }),
  geam: mat('#17262c', 0.6, 0.08), lumina: mat('#fff6d8', 0, 0.3, { emissive: '#ffe9a8', emissiveIntensity: 0.9 }), stop: mat('#e01c1c', 0, 0.35, { emissive: '#c01010', emissiveIntensity: 0.7 }),
};
export const corp = (geo, m, [x = 0, y = 0, z = 0] = [], [a = 0, b = 0, c = 0] = []) => {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  o.rotation.set(a, b, c);
  o.castShadow = o.receiveShadow = true;
  return o;
};
export const cutie = (l, i, a, m, loc, rot) => corp(new T.BoxGeometry(l, i, a), m, loc, rot);
const AXE = { x: [0, 0, Math.PI / 2], y: [0, 0, 0], z: [Math.PI / 2, 0, 0] };
export const cilindru = (r, h, m, loc, axa = 'y', r2 = r, laturi = 32) => corp(new T.CylinderGeometry(r2, r, h, laturi), m, loc, AXE[axa]);
export const inel = (r, gros, m, loc, rot) => corp(new T.TorusGeometry(r, gros, 12, 44), m, loc, rot);
export const teava = (puncte, r, m) => corp(new T.TubeGeometry(new T.CatmullRomCurve3(puncte.map((p) => new T.Vector3(...p))), 24, r, 12), m);
export const grup = (...copii) => { const g = new T.Group(); g.add(...copii.flat(3)); return g; };
// O siluetă din lateral, trasă pe lățime, cu muchiile rotunjite.
export function profil(deseneaza, latime, m, tesit = 0.05) {
  const s = new T.Shape();
  deseneaza(s);
  const g = new T.ExtrudeGeometry(s, { depth: latime - 2 * tesit, bevelEnabled: tesit > 0, bevelSize: tesit, bevelThickness: tesit, bevelSegments: 4, curveSegments: 18 });
  g.translate(0, 0, -latime / 2 + tesit);
  return corp(g, m);
}
export const sir = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Din puncte [x, y, z] și triunghiuri, cu lumina netezită.
export function suprafata({ puncte, fete }, m) {
  const g = new T.BufferGeometry().setFromPoints(puncte.map((p) => new T.Vector3(...p)));
  g.setIndex(fete);
  g.computeVertexNormals();
  return corp(g, m);
}
