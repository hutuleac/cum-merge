// Corpurile din „Din plat în 3D”: forma plată care crește, se pliază sau se învârte, și ce devine la sfârșit.
// Fiecare corp are `o` (grupul) și `pune(t)`, de la plat (0) la gata (1).
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, inel, bila, teava, strunjit, grup, sir, deJur, topeste } from './unelte.js';
import { detaliu, frunzis } from './materiale.js';
import { TRASE, INVARTITE, PLIATE, PIRAMIDA, DINTI, COMBINATII, inclinata } from '../forme.js';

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

// Forma prinsă de un băț, care se învârte și lasă în urmă corpul. Până se închide, corpul e transparent:
// se văd înăuntru forma care merge și urmele ei, din FELIE în FELIE.
const SECTOARE = 96, FELIE = 8;
function invartita({ profil, culoare }) {
  const plin = strunjit(profil, vopsea(culoare, 0.9, { side: 2 }), [0, 0, 0], 'y', SECTOARE);
  plin.rotation.y = Math.PI / 2; // începe din planul foii
  const m = plin.material, urma = (k) => profil.slice(1).flatMap((p, i) => [profil[i], p].map(([x, y]) => { const a = (k * FELIE * 2 * Math.PI) / SECTOARE; return new T.Vector3(x * Math.cos(a), y, -x * Math.sin(a)); }));
  const urme = linii(new T.BufferGeometry().setFromPoints(sir(SECTOARE / FELIE, urma).flat()), 0.45), peUrma = (profil.length - 1) * 2;
  const pePas = (plin.geometry.attributes.position.count / (SECTOARE + 1) - 1) * 6;
  const foaie = (plus) => grup(cuMuchii(corp(placa(profil, GROS).translate(0, 0, -GROS / 2), vopsea(culoare, 1.05, plus))));
  const prima = foaie({ transparent: true, opacity: 0.5, depthWrite: false }), acum = foaie(), sus = Math.max(...profil.map(([, y]) => y)), bat = cilindru(0.03, sus + 0.3, M.fier, [0, sus / 2 + 0.1, 0]);
  // Forma care nu ajunge la băț e ținută de un braț.
  const [r0] = profil.reduce((a, p) => (p[0] < a[0] ? p : a));
  if (r0 > 0) acum.add(cilindru(0.02, r0, M.fier, [r0 / 2, sus / 2, 0], 'x'));
  return {
    o: grup(plin, prima, acum, bat, urme),
    pune(t) {
      const k = Math.round(t * SECTOARE);
      plin.visible = k > 0;
      plin.geometry.setDrawRange(0, k * pePas);
      acum.rotation.y = (k / SECTOARE) * 2 * Math.PI;
      const inca = k < SECTOARE;
      prima.visible = acum.visible = bat.visible = urme.visible = inca;
      urme.geometry.setDrawRange(0, (Math.floor(k / FELIE) + 1) * peUrma);
      if (m.transparent !== inca) { Object.assign(m, { transparent: inca, opacity: inca ? 0.42 : 1, depthWrite: !inca, needsUpdate: true }); plin.castShadow = !inca; }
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

// Piramida devine acoperișul unei case adevărate. `userData`: ce vine pe rând, întâi zidurile, apoi țiglele, apoi curtea.
function casuta() {
  const { latura: l } = PIRAMIDA, h = 1.05, z = 0.71, panta = inclinata(PIRAMIDA), alb = vopsea('#f4f1e8'), lemn = vopsea('#7a4a26'), piatra = detaliu(vopsea('#8d8a83'), 'beton', 1.6, 1.1);
  const tencuiala = detaliu(vopsea('#efdcae'), 'tencuiala', 0.9, 0.9), tigle = ['#b4472a', '#a03a22', '#c25a35'].map((c) => vopsea(c));
  const intors = (i, ...copii) => { const g = grup(...copii); g.rotation.y = (i * Math.PI) / 2; return g; };
  const fereastra = (x) => grup(cutie(0.4, 0.44, 0.03, alb, [x, -0.44, z]), cutie(0.32, 0.36, 0.02, M.geamDeschis, [x, -0.44, z + 0.012]), cutie(0.025, 0.36, 0.035, alb, [x, -0.44, z + 0.015]), cutie(0.32, 0.025, 0.035, alb, [x, -0.4, z + 0.015]),
    cutie(0.48, 0.035, 0.09, piatra, [x, -0.675, z + 0.03]), [-1, 1].map((k) => [cutie(0.13, 0.42, 0.025, lemn, [x + k * 0.27, -0.44, z + 0.02]), sir(6, (i) => cutie(0.1, 0.012, 0.035, tigle[1], [x + k * 0.27, -0.6 + i * 0.065, z + 0.02]))]));
  const usa = grup(cutie(0.44, 0.76, 0.03, alb, [-0.34, -h + 0.42, z]), cutie(0.35, 0.7, 0.04, lemn, [-0.34, -h + 0.41, z + 0.01]), [[0.16, 0.26], [0.53, 0.3]].map(([y, i]) => [-1, 1].map((k) => cutie(0.12, i, 0.05, vopsea('#8d5a30'), [-0.34 + k * 0.075, -h + 0.08 + y, z + 0.012]))), bila(0.022, M.auriu, [-0.2, -h + 0.4, z + 0.05]),
    cutie(0.6, 0.05, 0.3, piatra, [-0.34, -h + 0.035, z + 0.14]), cutie(0.54, 0.03, 0.26, tigle[1], [-0.34, -0.2, z + 0.12], [0.22, 0, 0]), bila(0.035, M.lumina, [-0.03, -0.34, z + 0.05]));
  const ziduri = topeste(grup(cutie(1.42, h, 1.42, tencuiala, [0, -h / 2, 0]), cutie(1.48, 0.14, 1.48, piatra, [0, -h + 0.07, 0]), cutie(l - 0.04, 0.05, l - 0.04, alb, [0, -0.03, 0]), usa, fereastra(0.34), intors(1, fereastra(-0.34), fereastra(0.34)), intors(2, fereastra(0)), intors(3, fereastra(-0.34), fereastra(0.34)),
    sir(4, (i) => intors(i, cilindru(0.03, l + 0.06, M.otelInchis, [0, -0.01, l / 2 + 0.02], 'x'))), cilindru(0.022, h, M.otelInchis, [0.7, -h / 2, 0.74])));
  // Fiecare rând ocolește tot acoperișul; pe pantă, y e în lungul ei și x în afară.
  const RANDURI = 11, pas = panta / RANDURI, inPanta = (i, ...copii) => { const g = grup(...copii); g.position.x = l / 2; g.rotation.z = Math.atan2(l / 2, PIRAMIDA.inalt); return intors(i, g); };
  const oTigla = (y, zz, m) => { const t = cilindru(0.048, pas * 1.25, m, [0.018, y, zz], 'y', 0.042, 10); t.scale.x = 0.62; t.rotation.z = 0.07; return t; };
  const randuri = sir(RANDURI, (k) => {
    const y = (k + 0.45) * pas, lat = l * (1 - (k + 0.8) / RANDURI), n = Math.max(1, Math.floor(lat / 0.086));
    return topeste(grup(sir(4, (i) => inPanta(i, sir(n, (j) => oTigla(y, (j - (n - 1) / 2) * (n > 1 ? lat / n : 0), tigle[(j * 7 + k * 5 + i * 3 + ((j * k) % 4)) % 3]))))));
  });
  // Coamele, pe muchiile dintre fețe, și vârful.
  const colt = [l / 2, 0, l / 2], coame = topeste(grup(sir(4, (i) => intors(i, teava([colt, [l / 4, PIRAMIDA.inalt / 2, l / 4], [0, PIRAMIDA.inalt, 0]], 0.045, tigle[1]))), bila(0.07, tigle[1], [0, PIRAMIDA.inalt + 0.01, 0])));
  const caramida = detaliu(vopsea('#a5523a'), 'beton', 2.4, 1);
  const horn = topeste(grup(cutie(0.24, 0.85, 0.24, caramida, [-0.34, 0.95, -0.22]), sir(6, (i) => cutie(0.246, 0.012, 0.246, alb, [-0.34, 0.86 + i * 0.09, -0.22])), cutie(0.31, 0.06, 0.31, piatra, [-0.34, 1.4, -0.22]), cilindru(0.07, 0.12, tigle[1], [-0.34, 1.48, -0.22])));
  randuri.push(grup(coame, horn));
  const verde = frunzis('#4f8f35'), tufa = (x, zz, k) => grup(bila(0.2 * k, verde, [x, -h + 0.15 * k, zz]), bila(0.15 * k, verde, [x + 0.17 * k, -h + 0.11 * k, zz + 0.05]), bila(0.14 * k, verde, [x - 0.16 * k, -h + 0.1 * k, zz + 0.03]));
  const gard = (x) => cutie(0.06, 0.26, 0.02, alb, [x, -h + 0.18, -1.3]), sipci = sir(19, (i) => -1.26 + i * 0.14);
  const curte = topeste(grup(rotunjit(3, 0.08, 3, 0.04, detaliu(vopsea('#4f8436'), 'iarba', 0.7, 1), [0, -h, 0]), sir(3, (i) => cilindru(0.17 - i * 0.012, 0.03, piatra, [-0.34 + (i % 2) * 0.07, -h + 0.045, 1.02 + i * 0.2 - 0.02])), tufa(0.34, 0.95, 1), tufa(-1, 0.85, 0.9), tufa(1.05, -0.4, 1.2),
    ['#e2402f', '#ffc42e', '#f3f1ea', '#e2402f', '#ffc42e'].map((c, i) => [cilindru(0.008, 0.13, verde, [0.75 + (i % 3) * 0.17, -h + 0.1, 0.95 + (i % 2) * 0.2]), bila(0.035, vopsea(c), [0.75 + (i % 3) * 0.17, -h + 0.17, 0.95 + (i % 2) * 0.2])]),
    [0, 1, 3].map((i) => intors(i, sipci.map(gard), [0.1, 0.24].map((y) => cutie(2.6, 0.025, 0.02, alb, [0, -h + y, -1.32]))))));
  const o = grup(ziduri, randuri, curte);
  Object.assign(o.userData, { ziduri, randuri, curte, inalt: h });
  return o;
}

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
  casa: () => casuta(),
  creion() {
    const r = TRASE.hexagon.puncte[0][0], h = TRASE.hexagon.inalt, sase = (r1, r2, i, y, m) => { const c = cilindru(r1, i, m, [0, y, 0], 'y', r2, 6); c.rotation.y = Math.PI / 6; return c; };
    return grup(sase(r, 0.11, 0.55, h + 0.275, vopsea('#e6bd86')), sase(0.11, 0.004, 0.19, h + 0.645, vopsea('#2a2f33')), cilindru(r + 0.03, 0.24, M.otel, [0, 0.32, 0]), [0.25, 0.39].map((y) => inel(r + 0.03, 0.018, M.otel, [0, y, 0], [Math.PI / 2, 0, 0])), cilindru(r + 0.02, 0.2, vopsea('#ee8f9b'), [0, 0.1, 0]));
  },
  // Stă pe loc cât roata se învârte: osiile și roata pereche, cu dinții în golurile primei.
  dintate() {
    const { inalt } = TRASE.dintata, p = trasa({ ...TRASE.dintata, culoare: '#d8a945' }), butuc = () => [cilindru(0.16, 0.14, M.otel, [0, inalt + 0.05, 0]), deJur(5, 0.45, (x, z) => cilindru(0.1, 0.02, vopsea('#2f3a40'), [x, inalt + 0.005, z]))];
    p.pune(1);
    const pereche = grup(p.o, butuc()), a = grup(butuc()), o = grup(pereche, a);
    pereche.position.x = 1.72;
    pereche.rotation.y = Math.PI / DINTI;
    Object.assign(o.userData, { pereche, a });
    return o;
  },
  // Colacul e culcat; mijlocul lui e la 0,3 de jos.
  cauciuc: () => grup(topeste(grup(sir(3, (k) => deJur(26, 1.035, (x, z, a) => cutie(0.05, 0.13, 0.15, M.negru, [x, 0.3 + (k - 1) * 0.16, z], [0, -a + (k - 1) * 0.35, 0]))))),
    inel(0.47, 0.05, M.otel, [0, 0.44, 0], [Math.PI / 2, 0, 0]), cilindru(0.48, 0.2, vopsea('#5d666a'), [0, 0.26, 0]), deJur(5, 0.27, (x, z, a) => cutie(0.42, 0.08, 0.13, M.otel, [x, 0.42, z], [0, -a, 0])), cilindru(0.13, 0.12, M.otel, [0, 0.44, 0]), cilindru(0.06, 0.03, vopsea('#e2402f'), [0, 0.51, 0])),

  inghetata() {
    const R = 0.655, y = 1.73, cioco = strunjit(sir(21, (i) => { const a = Math.PI * 0.42 + (i / 20) * Math.PI * 0.58; return [i === 20 ? 0 : R * Math.sin(a), y - R * Math.cos(a)]; }), vopsea('#5b3320'), [0, 0, 0], 'y', 48);
    const picuri = deJur(9, R * 0.965, (x, z, a) => bila(0.085, vopsea('#5b3320'), [x, y - 0.13 - 0.05 * Math.sin(a * 5), z], [0.9, 1.5, 0.9]));
    const boabe = sir(34, (i) => { const u = 0.15 + ((i * 0.37) % 1) * 1.05, a = i * 2.4; return cutie(0.085, 0.028, 0.028, vopsea(['#ffc42e', '#3fbf62', '#2f7fe0', '#fbf8ef', '#f08cc0'][i % 5]), [R * Math.sin(u) * Math.cos(a), y + R * Math.cos(u), R * Math.sin(u) * Math.sin(a)], [i, i * 2, u * Math.sin(a)]); });
    // Vafa: două rânduri de linii care se încrucișează pe con.
    const vafa = [-1, 1].flatMap((s) => sir(12, (j) => teava(sir(9, (i) => { const t = 0.1 + (i / 8) * 0.88, a = (j / 12) * 2 * Math.PI + s * t * 1.3; return [0.625 * t * Math.cos(a), 0.05 + 1.5 * t, 0.625 * t * Math.sin(a)]; }), 0.013, vopsea('#a86a26'), 10, 5)));
    return topeste(grup(cioco, picuri, boabe, vafa, bila(0.13, vopsea('#c4140c'), [0, y + R + 0.08, 0]), teava([[0, y + R + 0.18, 0], [0.04, y + R + 0.32, 0], [0.13, y + R + 0.4, 0]], 0.013, vopsea('#4f8436')), rotunjit(1, 0.62, 1, 0.06, vopsea(LEMN), [0, 0.31, 0])));
  },
  racheta() {
    const aripa = (i) => { const g = grup(corp(placa([[0.5, 0], [1.05, -0.3], [1.05, 0.12], [0.5, 0.85]], 0.07).translate(0, 0.35, -0.035), vopsea('#e2402f'))); g.rotation.y = (i * Math.PI) / 2 + Math.PI / 4; return g; };
    const flacara = grup(bila(0.3, vopsea('#ff7a1c', 1, { emissive: '#ff5a00', emissiveIntensity: 0.9 }), [0, -0.05, 0], [1, 2, 1]), bila(0.18, vopsea('#ffd23c', 1, { emissive: '#ffb400', emissiveIntensity: 1 }), [0, 0, 0], [1, 2, 1]));
    flacara.visible = false;
    const o = grup(topeste(grup(sir(4, aripa), strunjit([[0.42, 0.12], [0.3, 0.36]], M.otel), inel(0.25, 0.05, M.otel, [0, 1.3, 0.58]), cilindru(0.22, 0.05, M.geamDeschis, [0, 1.3, 0.585], 'z'), cilindru(0.612, 0.1, vopsea(ALB), [0, 0.55, 0], 'y', 0.612, 64), cilindru(0.612, 0.1, vopsea(ALB), [0, 1.72, 0], 'y', 0.612, 64))), flacara);
    o.userData.flacara = flacara;
    return o;
  },
  castel() {
    const piatra = vopsea('#d8c8a6'), inchis = vopsea('#4a3322'), g2 = grup(['turn', 'coif'].map((f, i) => { const c = faCorp(i ? 'invarte' : 'trage', f); c.pune(1); c.o.position.set(1.15, i * TRASE.turn.inalt, 0); return c.o; }));
    const steag = (x, c) => [cilindru(0.015, 0.45, M.otel, [x, 2.82, 0]), corp(placa([[0, -0.1], [0.34, 0], [0, 0.1]], 0.015), vopsea(c), [x, 2.92, 0])];
    const geam = (x, y) => [cutie(0.13, 0.26, 0.04, inchis, [x, y, 0.44]), cilindru(0.065, 0.04, inchis, [x, y + 0.13, 0.44], 'z')];
    return grup(g2, topeste(grup(sir(6, (i) => [-1, 1].map((z) => cutie(0.17, 0.2, 0.12, piatra, [-0.7 + i * 0.28, 1.1, z * 0.19]))), cutie(0.52, 0.42, 0.06, inchis, [0, 0.21, 0.25]), cilindru(0.26, 0.06, inchis, [0, 0.42, 0.25], 'z'), sir(3, (i) => cutie(0.025, 0.62, 0.02, M.otel, [-0.13 + i * 0.13, 0.31, 0.29])),
      [-1.15, 1.15].flatMap((x) => [geam(x, 1.15), geam(x, 0.55), inel(0.46, 0.04, piatra, [x, 1.66, 0], [Math.PI / 2, 0, 0])]), steag(-1.15, '#2f7fe0'), steag(1.15, '#ffc42e'), rotunjit(3.6, 0.06, 1.9, 0.03, vopsea('#5f8f45'), [0, -0.005, 0.1]), cutie(0.5, 0.03, 0.75, vopsea('#b8a27a'), [0, 0.03, 0.65]))));
  },
  // Botul spre +x. `roti`: se învârt când pleacă.
  locomotiva() {
    const R = 0.32, roti = [-0.9, -0.1, 0.75].flatMap((x) => [-1, 1].map((z) => { const g = grup(cilindru(R, 0.1, vopsea('#c4261c'), [0, 0, 0], 'z'), inel(R, 0.035, M.otel), deJur(6, 0.16, (a, b, u) => cutie(0.24, 0.045, 0.13, vopsea('#8d1a13'), [a, b, 0], [0, 0, u])), cilindru(0.07, 0.17, M.otel, [0, 0, 0], 'z')); g.position.set(x, R + 0.04, z * 0.47); return g; }));
    const rama = vopsea('#1f5f38'), auriu = M.auriu;
    const o = grup(roti, topeste(grup(cutie(1.08, 0.07, 1.06, vopsea('#c4261c'), [-0.8, 1.64, 0]), [-1, 1].map((z) => [cutie(0.44, 0.4, 0.03, M.geamDeschis, [-0.8, 1.32, z * 0.45]), cutie(0.52, 0.05, 0.04, rama, [-0.8, 1.54, z * 0.455]), cutie(0.52, 0.05, 0.04, rama, [-0.8, 1.1, z * 0.455]), cutie(1.7, 0.05, 0.03, M.otel, [-0.08, R + 0.04, z * 0.56])]), cutie(0.03, 0.3, 0.6, M.geamDeschis, [-0.34, 1.42, 0]),
      [-0.05, 0.45, 1.05].map((x) => inel(0.425, 0.022, auriu, [x, 1.12, 0], [0, Math.PI / 2, 0])), cilindru(0.36, 0.05, M.otelInchis, [1.17, 1.12, 0], 'x'), bila(0.13, auriu, [0.32, 1.55, 0], [1, 1.1, 1]), cilindru(0.13, 0.14, auriu, [1.24, 1.3, 0], 'x'), cilindru(0.1, 0.02, M.lumina, [1.32, 1.3, 0], 'x'), [-1, 1].map((z) => [cilindru(0.05, 0.16, M.otel, [1.38, 0.55, z * 0.28], 'x'), cilindru(0.1, 0.04, M.otel, [1.46, 0.55, z * 0.28], 'x')]),
      corp(placa([[1.2, 0.08], [1.55, 0.08], [1.3, 0.4], [1.2, 0.4]], 0.8).translate(0, 0, -0.4), vopsea('#c4261c')))));
    o.userData.roti = roti;
    return o;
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

// Bucățile unui obiect compus, fiecare la locul ei. `umbra`: doar conturul lor, ca să se vadă ce urmează.
export function bucati(obiect, umbra) {
  const ceata = umbra && new T.MeshStandardMaterial({ color: '#3f6f80', transparent: true, opacity: 0.22, depthWrite: false, roughness: 1 });
  return COMBINATII[obiect].map(({ fel, forma, k = 1, la, rot = [0, 0, 0] }) => {
    const c = faCorp(fel, forma);
    c.pune(1);
    c.o.position.set(...la);
    c.o.rotation.set(...rot);
    c.o.scale.setScalar(k);
    if (umbra) c.o.traverse((m) => { if (m.isMesh) { m.material = ceata; m.castShadow = m.receiveShadow = false; } });
    return c.o;
  });
}
