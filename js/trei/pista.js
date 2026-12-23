// Pista de curse, în metri: drum drept spre +x, cu startul la x = 0 și poarta de sosire la `lungime`.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, cilindru, grup, sir, topeste } from './unelte.js';

export const BENZI = [-3.7, 0, 3.7];
const LAT = 12.4, INAINTE = 60, DUPA = 190;
const mat = (color, roughness = 0.9) => new T.MeshStandardMaterial({ color, metalness: 0, roughness });
const F = {
  iarba: mat('#446631', 1), iarbaDeal: mat('#3d6030', 1), bordura: mat('#9a1c12', 0.7), asfalt: mat('#3f464b', 0.95), alb: mat('#f7f5ee', 0.7), rosu: mat('#b8281c', 0.6), negru: mat('#22282b', 0.7),
  trunchi: mat('#80593a'), frunze: mat('#33692f'), frunze2: mat('#4a7a35'), portocaliu: mat('#f0761f', 0.6), beton: mat('#c9c5ba'), galben: mat('#f4bd2e', 0.6), albastru: mat('#2f7fc1', 0.6),
};
// Aceleași „întâmplări” la fiecare pornire.
const zar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

const plan = (l, a, m, x, y, z) => { const o = corp(new T.PlaneGeometry(l, a), m, [x, y, z], [-Math.PI / 2, 0, 0]); o.castShadow = false; return o; };
const tabla = (x0, y0, z0, randuri, coloane, pas, spre) => sir(randuri * coloane, (i) => {
  const r = Math.floor(i / coloane), c = i % coloane, m = (r + c) % 2 ? F.alb : F.negru;
  return spre === 'sus' ? plan(pas, pas, m, x0 + r * pas, y0, z0 + c * pas) : cutie(0.12, pas, pas, m, [x0, y0 + r * pas, z0 + c * pas]);
});

function copac(x, z, h, m) {
  return [cilindru(0.16 * h / 5, h * 0.45, F.trunchi, [x, h * 0.2, z], 'y', 0.12 * h / 5, 6), ...[[0, 0.62, 0, 0.27], [0.12, 0.5, 0.1, 0.2], [-0.13, 0.52, -0.06, 0.19]].map(([a, b, c, r]) => {
    const o = corp(new T.SphereGeometry(r * h, 9, 7), m, [x + a * h, b * h, z + c * h]);
    o.scale.y = 1.15;
    return o;
  })];
}
const con = (x, z) => [cutie(0.42, 0.05, 0.42, F.negru, [x, 0.03, z]), cilindru(0.16, 0.55, F.portocaliu, [x, 0.32, z], 'y', 0.03, 12), cilindru(0.115, 0.12, F.alb, [x, 0.34, z], 'y', 0.092, 12)];
const steag = (x, z, m) => [cilindru(0.05, 5, F.alb, [x, 2.5, z], 'y', 0.05, 8), cutie(1.5, 0.9, 0.04, m, [x + 0.78, 4.5, z])];

function tribuna(x, z) {
  const r = zar(91), oameni = [F.rosu, F.albastru, F.galben, F.alb, F.portocaliu];
  return [
    sir(4, (i) => cutie(24, 0.6 * (i + 1), 1.2, F.beton, [x, 0.3 * (i + 1), z - i * 1.2])),
    sir(4, (i) => sir(20, (k) => (r() < 0.8 ? [cutie(0.55, 0.65, 0.4, oameni[Math.floor(r() * 5)], [x - 11.2 + k * 1.18, 0.6 * (i + 1) + 0.33, z - i * 1.2]), corp(new T.SphereGeometry(0.2, 8, 6), F.galben, [x - 11.2 + k * 1.18, 0.6 * (i + 1) + 0.84, z - i * 1.2])] : []))),
    sir(4, (i) => cilindru(0.09, 5.4, F.alb, [x - 11.8 + i * 7.87, 2.7, z - 4.6], 'y', 0.09, 8)), cutie(25, 0.2, 6.4, F.rosu, [x, 5.4, z - 2], [0.12, 0, 0]),
  ].flat(4);
}

export function pista(lungime) {
  const de = -INAINTE, pana = lungime + DUPA, tot = pana - de, mijloc = (de + pana) / 2, r = zar(17), lat = LAT / 2;
  const jos = grup(plan(1400, 900, F.iarba, mijloc, -0.03, 0), plan(tot, LAT, F.asfalt, mijloc, 0, 0));
  const linii = grup(
    [-1, 1].map((k) => plan(tot, 0.16, F.alb, mijloc, 0.012, k * (lat - 0.35))),
    [-1.85, 1.85].map((z) => sir(Math.floor(tot / 7), (i) => plan(3, 0.14, F.alb, de + i * 7 + 2, 0.012, z))),
    tabla(-0.4 + 2.7, 0.014, -5.6, 2, 15, 0.8, 'sus'), tabla(lungime - 0.4, 0.014, -5.6, 3, 15, 0.8, 'sus'),
    [-1, 1].map((k) => sir(Math.floor(tot / 2), (i) => cutie(2, 0.1, 0.55, i % 2 ? F.bordura : F.alb, [de + i * 2 + 1, 0.03, k * (lat + 0.28)]))),
  );
  linii.traverse((o) => { o.castShadow = false; });
  const poarta = grup(
    [-1, 1].map((k) => [cilindru(0.28, 6, F.rosu, [lungime, 3, k * 7.4], 'y', 0.28, 12), cutie(1.2, 0.5, 1.2, F.alb, [lungime, 0.25, k * 7.4])]),
    cutie(0.5, 0.3, 15.4, F.rosu, [lungime, 5.05, 0]), cutie(0.5, 0.3, 15.4, F.rosu, [lungime, 6.7, 0]),
    tabla(lungime + 0.2, 5.4, -6.75, 3, 28, 0.5, 'x'), tabla(lungime - 0.2, 5.4, -6.75, 3, 28, 0.5, 'x'),
  );
  // Partea dinspre cameră rămâne liberă; copacii de acolo stau numai în spatele startului.
  const decor = grup(
    sir(70, () => copac(de - 60 + r() * (tot + 100), -13 - r() * r() * 60, 4 + r() * 4, r() < 0.5 ? F.frunze : F.frunze2)),
    sir(26, () => copac(-14 - r() * 90, 12 + r() * 45, 4 + r() * 4, r() < 0.5 ? F.frunze : F.frunze2)),
    sir(Math.floor(lungime / 20) + 1, (i) => con(i * 20, 7.3)), sir(Math.floor(lungime / 20) + 1, (i) => con(i * 20, -7.3)),
    sir(5, (i) => steag(lungime + 6 + i * 5, -8.6, [F.rosu, F.galben, F.albastru, F.alb, F.portocaliu][i])),
    tribuna(lungime - 16, -11), tribuna(14, -11),
  );
  const dealuri = grup(sir(16, (i) => { const o = corp(new T.SphereGeometry(1, 18, 10), F.iarbaDeal, [-260 + i * 55, -4, -150 - r() * 70]); o.scale.set(50 + r() * 35, 16 + r() * 16, 40); return o; }),
    sir(7, (i) => { const o = corp(new T.SphereGeometry(1, 18, 10), F.iarbaDeal, [-190 - r() * 40, -4, -120 + i * 45]); o.scale.set(40, 14 + r() * 14, 45); return o; }));
  dealuri.traverse((o) => { o.castShadow = false; });
  return grup(jos, topeste(linii), topeste(poarta), topeste(decor), topeste(dealuri));
}

// Fumul de la roți: câteva bile albe, folosite pe rând.
export function creeazaFum(scena, n = 36) {
  const forma = new T.SphereGeometry(1, 10, 8), bile = sir(n, () => {
    const o = new T.Mesh(forma, new T.MeshBasicMaterial({ color: '#f4f3ef', transparent: true, opacity: 0, depthWrite: false }));
    o.visible = false;
    o.viata = 1;
    scena.add(o);
    return o;
  });
  let k = 0;
  return {
    pufai(p, marime = 1) {
      const o = bile[k++ % n];
      o.position.set(p.x + (Math.random() - 0.5) * 0.4, 0.2, p.z + (Math.random() - 0.5) * 0.4);
      Object.assign(o, { viata: 0, marime, visible: true });
    },
    cadru(s) {
      for (const o of bile) if (o.visible) {
        o.viata += s / 1.1;
        o.position.y += s * 0.9;
        o.position.x -= s * 1.2;
        o.scale.setScalar(o.marime * (0.22 + o.viata * 0.95));
        o.material.opacity = 0.5 * (1 - o.viata);
        if (o.viata >= 1) o.visible = false;
      }
    },
    sterge() { bile.forEach((o) => { o.visible = false; }); },
  };
}

// Stegulețul de pe mașina aleasă.
export function fanion() {
  const s = new T.Shape();
  s.moveTo(0, 0); s.lineTo(-0.95, 0.28); s.lineTo(0, 0.56);
  const panza = corp(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), F.portocaliu, [0, 0.62, -0.015]);
  return grup(cilindru(0.025, 1.2, M.alb, [0, 0.6, 0], 'y', 0.025, 8), panza);
}
