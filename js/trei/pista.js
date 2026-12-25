// Pista de curse, în metri: drum spre +x, cu startul la x = 0 și poarta de sosire la `lungime`. Poate avea un deal, zăpadă sau noroi.
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, cilindru, grup, sir, topeste, suprafata, plasa } from './unelte.js';
import { inaltime } from '../curse.js';

export const BENZI = [-3.7, 0, 3.7];
const LAT = 12.4, DUPA = 190;
const mat = (color, roughness = 0.9) => new T.MeshStandardMaterial({ color, metalness: 0, roughness });
export const F = {
  iarba: mat('#446631', 1), iarbaDeal: mat('#3d6030', 1), bordura: mat('#9a1c12', 0.7), asfalt: mat('#3f464b', 0.95), alb: mat('#f7f5ee', 0.7), rosu: mat('#b8281c', 0.6), negru: mat('#22282b', 0.7),
  trunchi: mat('#80593a'), frunze: mat('#33692f'), frunze2: mat('#4a7a35'), portocaliu: mat('#f0761f', 0.6), beton: mat('#c9c5ba'), galben: mat('#f4bd2e', 0.6), albastru: mat('#2f7fc1', 0.6),
  zapada: mat('#b4c3ce', 1), zapadaDeal: mat('#a3b5c2', 1), drumAlb: mat('#8497a3', 0.8), noroi: mat('#523a28', 1), glod: mat('#4b3322', 0.62), balta: mat('#2e2018', 0.12), lemn: mat('#a8743f'), lemnTaiat: mat('#e0b67c'), carton: mat('#b98a55'),
};
// Aceleași „întâmplări” la fiecare pornire.
const zar = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

export const plan = (l, a, m, x, y, z) => { const o = corp(new T.PlaneGeometry(l, a), m, [x, y, z], [-Math.PI / 2, 0, 0]); o.castShadow = false; return o; };
const tabla = (x0, y0, z0, randuri, coloane, pas, spre) => sir(randuri * coloane, (i) => {
  const r = Math.floor(i / coloane), c = i % coloane, m = (r + c) % 2 ? F.alb : F.negru;
  return spre === 'sus' ? plan(pas, pas, m, x0 + r * pas, y0, z0 + c * pas) : cutie(0.12, pas, pas, m, [x0, y0 + r * pas, z0 + c * pas]);
});

export function copac(x, z, h, m, nins) {
  const coroana = [[0, 0.62, 0, 0.27], [0.12, 0.5, 0.1, 0.2], [-0.13, 0.52, -0.06, 0.19]].map(([a, b, c, r]) => {
    const o = corp(new T.SphereGeometry(r * h, 9, 7), m, [x + a * h, b * h, z + c * h]);
    o.scale.y = 1.15;
    return o;
  });
  const caciula = nins ? [corp(new T.SphereGeometry(0.25 * h, 9, 5, 0, 2 * Math.PI, 0, 1.1), F.zapada, [x, 0.7 * h, z])] : [];
  return [cilindru(0.16 * h / 5, h * 0.45, F.trunchi, [x, h * 0.2, z], 'y', 0.12 * h / 5, 6), ...coroana, ...caciula];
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

// Noroiul peste asfalt: margini neregulate, bălți lucioase și bulgări pe lângă drum.
function baltaDeNoroi({ de, pana }, lat) {
  const r = zar(43), n = Math.round((pana - de) / 1.5), marginea = (i) => (i % n ? lat - 0.1 - r() * 0.7 : lat - 2.2);
  const xs = sir(n + 1, (i) => de + ((pana - de) * i) / n);
  const strat = suprafata({ puncte: xs.flatMap((x, i) => [[x, 0.03, -marginea(i)], [x, 0.03, marginea(i)]]), fete: plasa(n + 1, 2) }, F.glod);
  const balti = sir(16, () => { const o = corp(new T.CircleGeometry(0.6 + r() * 1.1, 18), F.balta, [de + 3 + r() * (pana - de - 6), 0.04 + r() * 0.01, (r() - 0.5) * 9.5], [-Math.PI / 2, 0, r() * 3]); o.scale.y = 0.5; return o; });
  const bulgari = sir(70, (i) => { const o = corp(new T.SphereGeometry(0.25 + r() * 0.4, 8, 6), F.glod, [de + r() * (pana - de), 0, (i % 2 ? 1 : -1) * (lat - 0.5 + r() * 0.9)]); o.scale.y = 0.45; return o; });
  const g = topeste(grup(strat, balti, bulgari));
  g.traverse((o) => { o.castShadow = false; });
  return g;
}

// `poarta: false` lasă drumul fără sosire, pentru runda de frânare.
export function pista({ lungime, relief, iarna, asfalt, dinMers, noroi, poarta: cuPoarta = true }) {
  const de = dinMers ? -170 : -80, pana = lungime + DUPA, tot = pana - de, mijloc = (de + pana) / 2, r = zar(17), lat = LAT / 2, h = (x) => inaltime(relief, x);
  // Bucățile de pe drum urcă și se înclină odată cu dealul; copacii doar urcă.
  const peDrum = (...lista) => lista.flat(4).map((o) => { const x = o.position.x; o.position.y += h(x); if (relief) o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), Math.atan(h(x + 0.5) - h(x - 0.5)))); return o; });
  const peDeal = (...lista) => lista.flat(4).map((o) => { o.position.y += h(o.position.x); return o; });
  const banda = (x0, x1, lata, y, m) => {
    const xs = relief ? [x0, ...sir(Math.ceil(relief.pana - relief.de) + 1, (i) => relief.de + i), x1] : [x0, x1];
    const o = suprafata({ puncte: xs.flatMap((x) => [[x, h(x) + y, -lata / 2], [x, h(x) + y, lata / 2]]), fete: plasa(xs.length, 2) }, m);
    o.castShadow = false;
    return o;
  };
  const jos = grup(banda(-700, lungime + 700, 900, -0.03, iarna ? F.zapada : F.iarba), banda(de, pana, LAT, 0, iarna ? F.drumAlb : relief && !asfalt ? F.noroi : F.asfalt));
  const linii = grup(peDrum(
    relief ? [] : [-1, 1].map((k) => plan(tot, 0.16, F.alb, mijloc, 0.012, k * (lat - 0.35))),
    relief ? [] : [-1.85, 1.85].map((z) => sir(Math.floor(tot / 7), (i) => plan(3, 0.14, F.alb, de + i * 7 + 2, 0.012, z))),
    cuPoarta ? [tabla(-0.4 + 2.7, 0.014, -5.6, 2, 15, 0.8, 'sus'), tabla(lungime - 0.4, 0.014, -5.6, 3, 15, 0.8, 'sus')] : [],
    [-1, 1].map((k) => sir(Math.floor(tot / 2), (i) => cutie(2, 0.1, 0.55, i % 2 ? F.bordura : F.alb, [de + i * 2 + 1, 0.03, k * (lat + 0.28)]))),
  ));
  linii.traverse((o) => { o.castShadow = false; });
  const glod = noroi && baltaDeNoroi(noroi, lat);
  const poarta = cuPoarta && grup(peDeal(
    [-1, 1].map((k) => [cilindru(0.28, 6, F.rosu, [lungime, 3, k * 7.4], 'y', 0.28, 12), cutie(1.2, 0.5, 1.2, F.alb, [lungime, 0.25, k * 7.4])]),
    cutie(0.5, 0.3, 15.4, F.rosu, [lungime, 5.05, 0]), cutie(0.5, 0.3, 15.4, F.rosu, [lungime, 6.7, 0]),
    tabla(lungime + 0.2, 5.4, -6.75, 3, 28, 0.5, 'x'), tabla(lungime - 0.2, 5.4, -6.75, 3, 28, 0.5, 'x'),
  ));
  // Partea dinspre cameră rămâne liberă; copacii de acolo stau numai în spatele startului.
  const con10 = sir(Math.floor(lungime / 20) + 1, (i) => i * 20);
  const decor = grup(peDeal(
    sir(70, () => copac(de - 60 + r() * (tot + 100), -15 - r() * r() * 60, 4 + r() * 4, r() < 0.5 ? F.frunze : F.frunze2, iarna)),
    relief || !cuPoarta ? [] : sir(26, () => copac(-14 - r() * 90, 12 + r() * 45, 4 + r() * 4, r() < 0.5 ? F.frunze : F.frunze2, iarna)),
    cuPoarta ? con10.map((x) => [con(x, 7.3), con(x, -7.3)]) : [],
    cuPoarta ? sir(5, (i) => steag(lungime + 6 + i * 5, -8.6, [F.rosu, F.galben, F.albastru, F.alb, F.portocaliu][i])) : [],
    relief || !cuPoarta ? [] : [tribuna(lungime - 16, -11), lungime > 60 ? tribuna(14, -11) : []],
  ));
  const verde = iarna ? F.zapadaDeal : F.iarbaDeal, urca = relief?.sus ?? 0;
  const dealuri = grup(sir(16, (i) => { const o = corp(new T.SphereGeometry(1, 18, 10), verde, [-260 + i * 55, urca - 4, -150 - r() * 70]); o.scale.set(50 + r() * 35, 16 + r() * 16, 40); return o; }),
    sir(7, (i) => { const o = corp(new T.SphereGeometry(1, 18, 10), verde, [de - 130 - r() * 40, -4, -120 + i * 45]); o.scale.set(40, 14 + r() * 14, 45); return o; }));
  dealuri.traverse((o) => { o.castShadow = false; });
  return grup(jos, topeste(linii), ...(glod ? [glod] : []), ...(poarta ? [topeste(poarta)] : []), topeste(decor), topeste(dealuri));
}

// Fumul de la roți (sau zăpada, sau noroiul): câteva bile, folosite pe rând.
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
    culoare: (c) => bile.forEach((o) => o.material.color.set(c)),
    pufai(p, marime = 1) {
      const o = bile[k++ % n];
      o.position.set(p.x + (Math.random() - 0.5) * 0.4, (p.jos ?? 0) + 0.2, p.z + (Math.random() - 0.5) * 0.4);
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

// Fulgi care cad în jurul locului privit, dar nu lângă cameră: acolo unul singur ar acoperi ecranul.
// `lat`: pe câți metri de drum ninge; la un cadru mai larg, fulgii sunt și mai mari.
export function ninsoare(scena, lat = 19) {
  const r = zar(5), alb = new T.MeshBasicMaterial({ color: '#ffffff' });
  const strat = sir(2, () => { const g = topeste(grup(sir(110, () => { const o = corp(new T.SphereGeometry((0.05 + r() * 0.04) * Math.sqrt(lat / 19), 5, 4), alb, [(r() - 0.5) * lat, r() * 14, (r() - 0.5) * 24]); o.castShadow = o.receiveShadow = false; return o; }))); scena.add(g); return g; });
  let y = 0;
  return { cadru(s, centru, sus = 0) { y = (y + s * 2.2) % 14; strat.forEach((g, i) => g.position.set(centru.x, sus + 14 * i - y, centru.z)); }, vizibil(da) { strat.forEach((g) => { g.visible = da; }); } };
}

// Stegulețul de pe mașina aleasă.
export function fanion() {
  const s = new T.Shape();
  s.moveTo(0, 0); s.lineTo(-0.95, 0.28); s.lineTo(0, 0.56);
  const panza = corp(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), F.portocaliu, [0, 0.62, -0.015]);
  return grup(cilindru(0.025, 1.2, M.alb, [0, 0.6, 0], 'y', 0.025, 8), panza);
}

// Trei steaguri mari de pus sau de ghicit pe marginea drumului; dunga arată locul exact.
export const CULORI_STEAG = [F.rosu, F.galben, F.albastru];
export function steaguriMari(xs, scara) {
  return xs.map((x, i) => {
    const m = CULORI_STEAG[i], g = grup(cilindru(0.16, 9, F.alb, [0, 4.5, 0], 'y', 0.16, 10), cutie(4.6, 3, 0.12, m, [2.35, 7.4, 0]), cilindru(0.9, 0.5, F.beton, [0, 0.25, 0], 'y', 0.7, 20));
    g.scale.setScalar(scara);
    const tot = grup(g, plan(0.28, LAT - 0.8, m, 0, 0.02, 7.6));
    tot.position.set(x, 0, -7.6);
    return Object.assign(tot, { metri: x });
  });
}

// O platformă încărcată cu bușteni; cuiul de cuplare e la x = 0, restul spre −x.
export function remorca() {
  const osii = [-3.6, -4.7], roti = osii.map((x) => { const g = topeste(grup([-1.15, 1.15].map((z) => [cilindru(0.42, 0.26, M.cauciuc, [0, 0, z], 'z', 0.42, 24), cilindru(0.2, 0.28, F.alb, [0, 0, z], 'z', 0.2, 6)]))); g.position.set(x, 0.42, 0); return g; }); // câte o osie, cu amândouă roțile
  const bustean = (y, z) => [cilindru(0.42, 5, F.lemn, [-3.9, y, z], 'x', 0.42, 14), cilindru(0.36, 5.04, F.lemnTaiat, [-3.9, y, z], 'x', 0.36, 14)];
  const cadru = topeste(grup(cutie(1.5, 0.14, 0.16, F.negru, [-0.7, 0.62, 0]), cutie(5.4, 0.2, 2.1, F.rosu, [-3.9, 0.8, 0]), [-1.9, -5.9].flatMap((x) => [-1, 1].map((k) => cutie(0.12, 1.9, 0.12, F.negru, [x, 1.75, k * 1.0])))));
  const marfa = topeste(grup(bustean(1.32, -0.45), bustean(1.32, 0.45), bustean(2.05, -0.45), bustean(2.05, 0.45), bustean(2.75, 0)));
  // Roțile, platforma și capetele buștenilor stau oricum în umbra buștenilor.
  [cadru, marfa, ...roti].forEach((g) => g.traverse((o) => { if (o.material !== F.lemn && o.material !== F.negru) o.castShadow = false; }));
  return Object.assign(grup(cadru, marfa, roti), { roti, marfa });
}
