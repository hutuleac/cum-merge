// Corpurile din „Din plat în 3D”: forma plată care crește, se pliază sau se învârte, și ce devine la sfârșit.
// Fiecare corp are `o` (grupul) și `pune(t)`, de la plat (0) la gata (1).
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, inel, strunjit, grup, sir } from './unelte.js';
import { TRASE, INVARTITE, PLIATE } from '../forme.js';

const GROS = 0.03, PAS = 0.15; // foaia plată; distanța dintre urmele foilor puse una peste alta
const vopsea = (culoare, k = 1, plus) => new T.MeshStandardMaterial({ color: new T.Color(culoare).multiplyScalar(k), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...plus });
// Liniile nu se ating: raza le-ar prinde de la un metru și ar alege altă față.
const linii = (geo, opacity) => { const l = new T.LineSegments(geo, new T.LineBasicMaterial({ color: '#23404a', transparent: true, opacity })); l.raycast = () => {}; return l; };
const cuMuchii = (m) => { m.add(linii(new T.EdgesGeometry(m.geometry, 20), 0.8)); return m; };
const contur = (puncte) => { const s = new T.Shape(); puncte.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return s; };
const placa = (puncte, gros) => new T.ExtrudeGeometry(contur(puncte), { depth: gros, bevelEnabled: false });

// Forma culcată, trasă în sus: aceeași formă, din ce în ce mai înaltă, cu urmele foilor puse una peste alta.
function trasa({ puncte, inalt, culoare }) {
  const geo = placa(puncte, 1).rotateX(-Math.PI / 2), m = corp(geo, [vopsea(culoare), vopsea(culoare, 0.8)]);
  cuMuchii(m);
  const foi = sir(Math.floor(inalt / PAS), (k) => puncte.flatMap((p, i) => [p, puncte[(i + 1) % puncte.length]].map(([x, y]) => new T.Vector3(x * 1.003, (k + 1) * PAS, -y * 1.003)))).flat();
  const urme = linii(new T.BufferGeometry().setFromPoints(foi), 0.3);
  return { o: grup(m, urme), pune(t) { const h = Math.max(GROS, t * inalt); m.scale.y = h; urme.geometry.setDrawRange(0, Math.floor((h - 0.02) / PAS) * puncte.length * 2); } };
}

// Forma prinsă de un băț, care se învârte și lasă în urmă corpul.
const SECTOARE = 96;
function invartita({ profil, culoare }) {
  const plin = strunjit(profil, vopsea(culoare, 0.9, { side: 2 }), [0, 0, 0], 'y', SECTOARE);
  plin.rotation.y = Math.PI / 2; // începe din planul foii
  const pePas = (plin.geometry.attributes.position.count / (SECTOARE + 1) - 1) * 6;
  const foaie = () => grup(cuMuchii(corp(placa(profil, GROS).translate(0, 0, -GROS / 2), vopsea(culoare, 1.05))));
  const prima = foaie(), acum = foaie(), sus = profil.at(-1)[1], bat = cilindru(0.03, sus + 0.3, M.fier, [0, sus / 2 + 0.1, 0]);
  return {
    o: grup(plin, prima, acum, bat),
    pune(t) {
      const k = Math.round(t * SECTOARE);
      plin.visible = k > 0;
      plin.geometry.setDrawRange(0, k * pePas);
      acum.rotation.y = (k / SECTOARE) * 2 * Math.PI;
      prima.visible = acum.visible = bat.visible = k < SECTOARE;
    },
  };
}

// Desfășurata: baza stă pe loc, fiecare față se ridică pe muchia ei, iar capacul stă prins de o față.
function pliata({ latura: l, inalta, unghi, fete, culoare }) {
  const fata = (i) => {
    const m = vopsea(culoare, 1 - i * 0.05);
    if (inalta) return corp(placa([[-inalta / 3, -l / 2], [(2 * inalta) / 3, 0], [-inalta / 3, l / 2]], GROS).rotateX(-Math.PI / 2), m, [inalta / 3, 0, 0]);
    return corp(new T.BoxGeometry(l - 0.01, GROS, l - 0.01).translate(0, GROS / 2, 0), m, [l / 2, 0, 0]);
  };
  const baza = cuMuchii(corp(new T.BoxGeometry(l, GROS, l).translate(0, GROS / 2, 0), vopsea(culoare, 0.9))), o = grup(baza);
  const lista = [];
  fete.forEach(({ la, peste }, i) => {
    const m = cuMuchii(fata(i)), balama = grup(m);
    if (peste === undefined) { const spre = grup(balama); spre.rotation.y = la * (Math.PI / 2); balama.position.x = l / 2; o.add(spre); } else { balama.position.x = l; lista[peste].balama.add(balama); }
    lista.push({ m, balama, t: 0, pune(t) { this.t = t; balama.rotation.z = unghi * t; } });
  });
  return { o, baza, fete: lista, pune(t) { lista.forEach((f) => f.pune(t)); } };
}

export const faCorp = (fel, forma) => {
  const c = fel === 'trage' ? trasa(TRASE[forma]) : fel === 'invarte' ? invartita(INVARTITE[forma]) : pliata(PLIATE[forma]);
  c.pune(0);
  return c;
};

const LEMN = '#b9782f', ALB = '#fbf8ef';
// Ce se adaugă pe corpul gata făcut, în coordonatele lui.
export const PODOABE = {
  lada() {
    const m = vopsea(LEMN), h = 1.5, s = h / 2;
    const laturi = sir(4, (i) => { const g = grup(cutie(h, 0.16, 0.07, m, [0, 0.1, s]), cutie(h, 0.16, 0.07, m, [0, h - 0.1, s]), cutie(1.7, 0.14, 0.05, m, [0, s, s], [0, 0, 0.76])); g.rotation.y = (i * Math.PI) / 2; return g; });
    return grup(laturi, [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => cutie(0.18, h + 0.02, 0.18, m, [x * s, s, z * s])));
  },
  butoi: () => grup([0.06, 0.62, 1.18, 1.74].map((y) => inel(0.76, 0.045, M.otel, [0, y, 0], [Math.PI / 2, 0, 0])), cilindru(0.13, 0.07, M.otel, [0.35, 1.83, 0.2])),
  container() {
    const m = vopsea('#e2572f', 0.7), inchis = vopsea('#23404a');
    return grup(sir(13, (i) => [-1, 1].map((z) => cutie(0.08, 1, 0.05, m, [-1.2 + i * 0.2, 0.6, z * 0.61]))), [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => cutie(0.1, 1.24, 0.1, inchis, [x * 1.38, 0.61, z * 0.58])),
      [-0.28, 0.28].map((z) => cutie(0.04, 1.02, 0.5, m, [1.41, 0.6, z])), [-0.1, 0.1].map((z) => cilindru(0.025, 1.04, M.otel, [1.46, 0.6, z])));
  },
  // Cortul stă încă în picioare: ușa e pe capătul de sus, care ajunge în față după ce se culcă.
  cort() {
    const { puncte, inalt } = TRASE.triunghi, usa = (k, m, sus) => corp(placa(puncte.map(([x, y]) => [x * k * 0.8, (y - puncte[0][1]) * k + puncte[0][1]]), 0.01).rotateX(-Math.PI / 2), m, [0, inalt + sus, 0]);
    return grup(usa(0.78, vopsea(ALB), 0.005), usa(0.62, vopsea('#23404a'), 0.012));
  },
  cadou() {
    const m = vopsea('#ffc42e'), l = 1.46;
    return grup(cutie(l, l, 0.24, m, [0, 0.72, 0]), cutie(0.24, l, l, m, [0, 0.72, 0]), [-1, 1].map((k) => { const f = inel(0.2, 0.07, m, [k * 0.21, 1.6, 0], [0, 0, k * 0.5]); f.scale.set(1.25, 0.75, 1.6); return f; }), rotunjit(0.18, 0.18, 0.22, 0.06, m, [0, 1.5, 0]));
  },
  // Piramida devine acoperiș: casa crește sub ea.
  casa() {
    const h = 1, usa = vopsea('#2f7fc1'), geam = vopsea('#bfe3f5');
    return grup(cutie(1.42, h, 1.42, vopsea('#f7e6bd'), [0, -h / 2, 0]), cutie(0.36, 0.66, 0.05, usa, [-0.32, -h + 0.33, 0.72]), cutie(0.4, 0.36, 0.05, geam, [0.32, -0.46, 0.72]), cutie(0.05, 0.36, 0.5, geam, [0.72, -0.46, 0]), cutie(0.05, 0.36, 0.5, geam, [-0.72, -0.46, 0]));
  },
  con() {
    const r = (y) => 0.8 * (1 - y / 1.9) + 0.012, m = vopsea(ALB);
    return grup([[0.5, 0.82], [1.1, 1.34]].map(([a, b]) => strunjit([[r(a), a], [r(b), b]], m, [0, 0, 0], 'y', 64)), rotunjit(1.95, 0.1, 1.95, 0.04, vopsea('#f2690d', 0.85), [0, 0.05, 0]));
  },
  minge() {
    const c = INVARTITE.semicerc.profil, r = 1.004;
    const felii = sir(3, (i) => { const f = strunjit(c.map(([x, y]) => [x * r, 0.95 + (y - 0.95) * r]), vopsea([ALB, '#ffc42e', '#2f7fe0'][i]), [0, 0, 0], 'y', 48); f.geometry.setDrawRange((f.geometry.index.count / 6) * i * 2, f.geometry.index.count / 6); return f; });
    return grup(felii, cilindru(0.16, 0.03, vopsea(ALB), [0, 1.895, 0]));
  },
};

// Planșeta pe care se lucrează, cu pătrățele: se vede că forma e culcată pe ea.
export function planseta() {
  const l = 7.6, a = 5.2, puncte = [];
  for (let x = -3.5; x <= 3.5; x += 0.5) puncte.push([x, -a / 2 + 0.1], [x, a / 2 - 0.1]);
  for (let z = -2; z <= 2; z += 0.5) puncte.push([-l / 2 + 0.1, z], [l / 2 - 0.1, z]);
  const patratele = linii(new T.BufferGeometry().setFromPoints(puncte.map(([x, z]) => new T.Vector3(x, -0.018, z))), 0.13);
  return grup(rotunjit(l, 0.08, a, 0.03, vopsea('#9dbcc0'), [0, -0.06, 0]), patratele);
}
