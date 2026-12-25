// Ce vine după zidăria gata: fațada care se deschide, țevile, firele, haina casei, mobila.
import { S, T, grup, cutie, cilindru, corp, bila, sir, topeste, mobila } from './santier.js';
import { teava } from './unelte.js';
import { CASA, CARAMIDA, ZIDURI, ZIDURI_ETAJ, ETAJ, STREASINA, TEVI, SCURGERI, CURENT, HAINA, SUS_ZID, CENTURA, GOL_SCARA, inaltAcoperis } from '../santier.js';

export const FUND = -CASA.a / 2 + CASA.zid + 0.15; // pe unde merg țevile și firele, în fața zidului din spate
const LAT = 0.085;

// ---- apa ----
const colier = (x, y, axa) => cilindru(0.12, 0.09, S.alama, [x, y, 0], axa, 0.12, 16);
// Bucățile de țeavă, cu mijlocul în origine.
export const BUCATI = {
  drept: () => topeste(grup(cilindru(LAT, 0.6, S.teava, [0, 0, 0], 'y', LAT, 16), colier(0, 0.28, 'y'), colier(0, -0.28, 'y'))),
  cot: () => topeste(grup(teava([[0, -0.28, 0], [0, -0.1, 0], [0.03, -0.03, 0], [0.1, 0, 0], [0.28, 0, 0]], LAT, S.teava, 16, 16), colier(0, -0.25, 'y'), colier(0.25, 0, 'x'))),
  teu: () => topeste(grup(cilindru(LAT, 0.56, S.teava, [0, 0, 0], 'y', LAT, 16), cilindru(LAT, 0.28, S.teava, [0.14, 0, 0], 'x', LAT, 16), colier(0, 0.25, 'y'), colier(0, -0.25, 'y'), colier(0.25, 0, 'x'))),
};
const { x: X, bucatarie: BU, baie: BA } = TEVI;
export const DRUM_APA = { baie: [[X, CASA.podea, FUND], [X, 2, FUND], [X, BA.y - 0.05, FUND], [X + 0.06, BA.y, FUND], [BA.x, BA.y, FUND], [BA.x, BA.y, -1.45]], bucatarie: [[X, BU.y, FUND], [BU.x - 0.05, BU.y, FUND], [BU.x, BU.y - 0.05, FUND], [BU.x, 1.42, FUND], [BU.x, 1.4, FUND + 0.42]] };
// Apa văzută prin țeavă: `curge(k)`, k de la 0 la 1.
export function apaPrin(puncte, r = 0.1) {
  const o = teava(puncte, r, S.apaVie, 90, 10), n = o.geometry.index.count;
  o.castShadow = false; o.renderOrder = 2;
  return Object.assign(o, { curge(k) { o.visible = k > 0; o.geometry.setDrawRange(0, Math.floor((n * k) / 60) * 60); } });
}
const bara = (a, b, m = S.teava, r = LAT) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], (b[2] ?? 0) - (a[2] ?? 0)), l = d.length(), o = cilindru(r, l, m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] ?? 0) + (b[2] ?? 0)) / 2], 'y', r, 14); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return o; };
// Țevile deja montate; `toate`: și bucățile pe care le pune copilul.
export function tevile(toate) {
  const g = topeste(grup(bara([X, 0.1], [X, 1.8]), bara([X + 0.25, BU.y], [BU.x, BU.y]), bara([BU.x, BU.y + 0.04], [BU.x, 1.4]), bara([X, 2.3], [X, 3.62]), bara([X, 4.18], [X, 4.65]), bara([X + 0.25, BA.y], [BA.x, BA.y]), bara([BA.x, BA.y, 0], [BA.x, BA.y, 0.62]),
    bara([BU.x, 1.4, 0], [BU.x, 1.4, 0.42]), cilindru(0.05, 0.12, S.tabla, [BU.x, 1.34, 0.42]), cilindru(0.2, 0.06, S.tabla, [BA.x, BA.y - 0.06, 0.66], 'y', 0.09, 20), [0.7, 2.6, 4.4].map((y) => cutie(0.24, 0.05, 0.12, S.tabla, [X, y, -0.08])),
    bara([TEVI.coloana, 0.1], [TEVI.coloana, 3], S.scurgere, 0.12), bara([-2.4, 2.62], [-2.4, 3.2], S.scurgere, 0.1), bara([BU.x, 0.62, 0.05], [TEVI.coloana, 0.45, 0.05], S.scurgere, 0.08),
    toate ? [...TEVI.lipsuri.map(({ fel, y }) => { const o = BUCATI[fel](); o.position.set(X, y, 0); return o; }), scurgerea('vale')] : []));
  g.position.z = FUND;
  return g;
}
export const scurgerea = (fel) => { const [a, b] = SCURGERI[fel]; return grup(bara(a, b, S.scurgere, 0.1), [a, b].map(([x, y]) => bila(0.15, S.scurgere, [x, y, 0]))); };
export function robinet() {
  const roata = topeste(grup(corp(new T.TorusGeometry(0.2, 0.045, 10, 28), S.rosu), sir(3, (i) => cutie(0.38, 0.05, 0.04, S.rosu, [0, 0, 0], [0, 0, (i * Math.PI) / 3])), bila(0.06, S.rosu)));
  const g = grup(cilindru(0.05, 0.22, S.alama, [0, 0, -0.1], 'z'), roata);
  g.position.set(X, 1.05, FUND + 0.26);
  return Object.assign(g, { roata });
}
export const obiecteBaie = () => grup(mobila('bathtub', -2.15, ETAJ, -1.3), mobila('toilet', -2.75, ETAJ, 0.7, Math.PI / 2), mobila('kitchenSink', BU.x, CASA.podea, -1.7));
// Peretele subțire dintre baie și dormitor, cu loc de trecere în față.
const despartitor = () => { const s = new T.Shape([[-2.2, 0], [0.55, 0], [0.55, 2.05], [1.45, 2.05], [1.45, 0], [2.2, 0], [2.2, 2.7], [-2.2, 2.7]].map(([x, y]) => new T.Vector2(x, y))), o = corp(new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), S.perete2, [-0.9, ETAJ, 0], [0, -Math.PI / 2, 0]); return o; };

// ---- curentul ----
const { tablou: TB, bec: BC, goluri: GF } = CURENT;
const cablu = (p, m) => teava(p, 0.045, m, 40, 8);
// Drumul curentului, ca puncte: `dus` și `intors`.
export const DRUM_CURENT = { dus: [[TB.x, TB.y + 0.3], [TB.x, CURENT.sus - 0.06], [TB.x - 0.06, CURENT.sus], [BC.x + 0.06, CURENT.sus], [BC.x, CURENT.sus - 0.06], [BC.x, BC.y + 0.2]], intors: [[BC.x, BC.y - 0.25], [BC.x, CURENT.jos + 0.06], [BC.x + 0.06, CURENT.jos], [TB.x - 0.06, CURENT.jos], [TB.x, CURENT.jos + 0.06], [TB.x, TB.y - 0.3]] };
export function firele(toate) {
  const taie = (p, gol, m) => { const z = (q) => [...q, 0], s = p.filter(([x]) => x >= gol.pana), d = p.filter(([x]) => x <= gol.de), stanga = m === S.maro; return [cablu([...(stanga ? s : [[gol.pana, gol.y], ...s]), ...(stanga ? [[gol.pana, gol.y]] : [])].map(z), m), cablu([...(stanga ? [[gol.de, gol.y]] : []), ...d, ...(stanga ? [] : [[gol.de, gol.y]])].map(z), m), [gol.de, gol.pana].map((x) => cilindru(0.075, 0.12, S.negru, [x, gol.y, 0], 'x', 0.075, 12))]; };
  const g = topeste(grup(taie(DRUM_CURENT.dus, GF[0], S.maro), taie(DRUM_CURENT.intors, GF[1], S.albastru), toate ? [firNou('cupru', 0), firNou('albastru', 1)]: []));
  g.position.z = FUND + 0.06;
  return g;
}
const FEL_FIR = {
  cupru: (l) => [cilindru(0.05, l - 0.16, S.maro, [0, 0, 0], 'x', 0.05, 12), cilindru(0.028, l + 0.06, S.teava, [0, 0, 0], 'x', 0.028, 10)],
  albastru: (l) => [cilindru(0.05, l - 0.16, S.albastru, [0, 0, 0], 'x', 0.05, 12), cilindru(0.028, l + 0.06, S.teava, [0, 0, 0], 'x', 0.028, 10)],
  sfoara: (l) => [0, 1, 2].map((k) => teava(sir(13, (i) => { const u = i * 1.3 + (k * 2 * Math.PI) / 3; return [-l / 2 + (i * l) / 12, 0.035 * Math.cos(u), 0.035 * Math.sin(u)]; }), 0.034, S.sac, 48, 6)),
  furtun: (l) => [cilindru(0.085, l, S.frunza, [0, 0, 0], 'x', 0.085, 16), [-1, 1].map((k) => cilindru(0.1, 0.1, S.galben, [(k * (l - 0.1)) / 2, 0, 0], 'x', 0.1, 16))],
};
export function firNou(fel, loc = null) {
  const o = topeste(grup(FEL_FIR[fel](GF[0].pana - GF[0].de)));
  if (loc !== null) o.position.set((GF[loc].de + GF[loc].pana) / 2, GF[loc].y, 0);
  return o;
}
// Tabloul, cu maneta: `pune(true)` = pornit.
export function tabloul() {
  const maneta = grup(cutie(0.12, 0.2, 0.1, S.rosu, [0, 0.07, 0.04])), semn = cutie(0.09, 0.09, 0.02, new T.MeshStandardMaterial({ color: '#3b4a40', emissive: '#2bd35e', emissiveIntensity: 0 }), [0.14, 0.16, 0.1]);
  const g = grup(topeste(grup(corp(new T.RoundedBoxGeometry(0.52, 0.62, 0.18, 3, 0.05), S.toc), cutie(0.2, 0.34, 0.02, S.tabla, [-0.08, 0, 0.09]))), maneta, semn);
  maneta.position.set(-0.08, 0, 0.1);
  g.position.set(TB.x, TB.y, FUND + 0.1);
  return Object.assign(g, { maneta, pune(da, durata = 0.2) { gsap.to(maneta.rotation, { x: da ? 0 : 0.9, duration: durata }); gsap.to(maneta.position, { y: da ? 0.03 : -0.1, duration: durata }); semn.material.emissiveIntensity = da ? 2 : 0; } });
}
// Un bec: `aprinde(k)`, k de la 0 la 1. Sticla luminează; lumina din cameră e separată, `lampi`.
export function becul(x, y, z, r = 0.17) {
  const m = new T.MeshStandardMaterial({ color: '#fff6dc', roughness: 0.2, metalness: 0, emissive: '#ffc85a', emissiveIntensity: 0 }), o = grup(corp(new T.SphereGeometry(r, 24, 18), m), cilindru(r * 0.55, r * 0.7, S.alama, [0, r * 1.15, 0], 'y', r * 0.5, 16));
  o.children[0].castShadow = false;
  o.position.set(x, y, z);
  return Object.assign(o, { aprinde(k) { m.emissiveIntensity = 2.2 * k; } });
}
// Becurile din camere, cu lumina lor. Luminile există de la început: una apărută pe drum ar opri jocul o clipă.
export function lampi() {
  const locuri = { dormitor: [0, 5.4, 0.9, 5.94], baie: [-2.1, 5.35, 0, 5.94], camera: [1.3, 2.35, 0.7, 3.03], bucatarie: [-2, 2.35, 0.3, 3.03] };
  const g = new T.Group();
  g.lampi = Object.entries(locuri).map(([id, [x, y, z, tavan]]) => {
    const o = becul(x, y, z, 0.14), l = new T.PointLight('#ffc978', 0, 6.5, 1.6);
    o.add(cilindru(0.012, tavan - y - 0.2, S.negru, [0, (tavan - y) / 2 + 0.05, 0], 'y', 0.012, 6));
    l.position.y = -0.3;
    o.add(l);
    g.add(o);
    return Object.assign(o, { lumineaza(k) { o.aprinde(k); l.intensity = 9 * k; } });
  });
  return g;
}

// ---- haina casei ----
// Conturul unui zid, cu golurile lui, ca o foaie groasă de `gros`, la `de` metri de zid; `inauntru` o pune pe partea cealaltă.
function foaia(id, de, gros, m, { inauntru = false, jos = 0.12, etaje = [0, 1] } = {}) {
  const zid = ZIDURI.find((z) => z.id === id), deSus = ZIDURI_ETAJ.find((z) => z.id === id), lateral = id === 'dreapta' || id === 'stanga', W = lateral ? CASA.a : CASA.l, h = W / 2 + (inauntru ? -CASA.zid : lateral ? 0 : de + gros);
  const s = new T.Shape(), V = (x, y) => new T.Vector2(x, y), sus = inauntru ? (etaje[0] ? STREASINA - 0.02 : SUS_ZID + CENTURA) : lateral ? inaltAcoperis(h) - 0.04 : STREASINA - 0.12;
  s.setFromPoints(lateral && !inauntru ? [V(-h, jos), V(h, jos), V(h, sus), V(0, inaltAcoperis(0) - 0.06), V(-h, sus)] : [V(-h, jos), V(h, jos), V(h, sus), V(-h, sus)]);
  for (const [lista, y, e] of [[zid, CASA.podea, 0], [deSus, ETAJ, 1]]) if (etaje.includes(e)) for (const g of lista.goluri) {
    const a = g.de - zid.lung / 2, b = g.pana - zid.lung / 2, c = Math.max(jos + 0.001, y + g.jos * CARAMIDA.h), d = y + g.sus * CARAMIDA.h, r = new T.Shape();
    r.setFromPoints([V(a, c), V(a, d), V(b, d), V(b, c)]);
    s.holes.push(r);
  }
  const g = new T.ExtrudeGeometry(s, { depth: gros, bevelEnabled: false }), spre = (id === 'fata' || id === 'dreapta' ? 1 : -1) * (inauntru ? -1 : 1), z = (inauntru ? -CASA.zid / 2 : CASA.zid / 2) + de;
  g.translate(0, 0, spre * (inauntru ? CASA.zid / 2 + de : z) - (spre < 0 ? gros : 0));
  const o = corp(g, m), ax = CASA.a / 2 - CASA.zid / 2, lx = CASA.l / 2 - CASA.zid / 2;
  if (lateral) { o.rotation.y = Math.PI / 2; o.position.x = id === 'dreapta' ? lx : -lx; } else o.position.z = id === 'fata' ? ax : -ax;
  return Object.assign(o, { care: id, spre: lateral ? [id === 'dreapta' ? 1 : -1, 0] : [0, id === 'fata' ? 1 : -1] });
}
const LATURI = ['fata', 'spate', 'dreapta', 'stanga'], MAT_HAINA = { izolatie: 'vata', plasa: 'plasaH', tencuiala: 'tencuiala' };
// Un strat pe toate cele patru laturi: grup cu fețele în `fete`.
export function stratHaina(id, m = S[MAT_HAINA[id]]) {
  const { de, gros } = HAINA.find((h) => h.id === id), fete = LATURI.map((l) => foaia(l, de, gros, m)), g = grup(fete);
  // Chenare albe la goluri, ca pe o casă terminată.
  if (id === 'tencuiala') fete.forEach((f) => f.add(chenare(f)));
  return Object.assign(g, { fete });
}
function chenare(f) {
  const { care: id } = f, zid = ZIDURI.find((z) => z.id === id), sus = ZIDURI_ETAJ.find((z) => z.id === id), z = (id === 'fata' || id === 'dreapta' ? 1 : -1) * (CASA.zid / 2 + 0.175), t = 0.1;
  const c = topeste(grup([[zid, CASA.podea], [sus, ETAJ]].flatMap(([w, y]) => w.goluri.map((g) => { const a = g.de - zid.lung / 2, b = g.pana - zid.lung / 2, j = y + g.jos * CARAMIDA.h, s = y + g.sus * CARAMIDA.h, m = (a + b) / 2, l = b - a; return [cutie(t, s - j + t, 0.05, S.toc, [a - t / 2, (s + j + t) / 2, z]), cutie(t, s - j + t, 0.05, S.toc, [b + t / 2, (s + j + t) / 2, z]), cutie(l, t, 0.05, S.toc, [m, s + t / 2, z]), g.fel === 'usa' ? [] : cutie(l + 0.34, 0.07, 0.2, S.toc, [m, j - 0.035, z])]; }))));
  return c;
}
// Pereții netezi dinăuntru; în spate, destul de groși ca să ascundă țevile.
export const interiorul = (etaj) => ['spate', 'dreapta', 'stanga'].map((id) => foaia(id, 0, id === 'spate' ? 0.3 : 0.03, etaj ? S.perete2 : S.perete, { inauntru: true, jos: (etaj ? ETAJ : CASA.podea) + 0.001, etaje: [etaj ? 1 : 0] }));
export const parchet = (etaj) => { const x = CASA.l / 2 - CASA.zid, z = CASA.a / 2 - CASA.zid, [a, b] = GOL_SCARA.x, [c, d] = GOL_SCARA.z, y = ETAJ + 0.012; return topeste(grup(!etaj ? cutie(2 * x, 0.02, 2 * z, S.parchet, [0, CASA.podea + 0.01, 0]) : [[-x, x, d, z], [-x, x, -z, c], [-x, a, c, d], [b, x, c, d]].map(([p, q, r, s]) => cutie(q - p, 0.02, s - r, S.parchet, [(p + q) / 2, y, (r + s) / 2])))); };
// Balustrada din jurul golului scării.
const balustrada = () => topeste(grup(sir(9, (i) => cutie(0.04, 0.8, 0.04, S.toc, [GOL_SCARA.x[0] + (i * 2.8) / 8, ETAJ + 0.4, GOL_SCARA.z[1] + 0.05])), cutie(2.9, 0.07, 0.08, S.parchet, [GOL_SCARA.x[0] + 1.4, ETAJ + 0.82, GOL_SCARA.z[1] + 0.05])));

// Ce mai vine cu camionul, după ce copilul a pus piesele mari.
export const restulMobilei = () => [
  mobila('kitchenStove', -1.32, CASA.podea, -1.62), mobila('rugRound', 1.2, CASA.podea + 0.02, 1.2), mobila('tableCoffee', 1.2, CASA.podea + 0.03, 1.35), mobila('pottedPlant', 2.9, CASA.podea + 0.02, 1.7),
  mobila('lampRoundFloor', 2.65, CASA.podea + 0.02, 0.2), mobila('bookcaseOpen', 2.85, ETAJ + 0.02, -0.85), mobila('bathroomSink', -1.35, ETAJ, 0.9, -Math.PI / 2),
];

// Zidul din față stă pe balamale, în stânga: casa se deschide ca una de păpuși. `deschide(k)`, k de la 0 la 1.
// Piesele mici din casă nu lasă umbră: nu se observă, dar fiecare ar costa încă o desenare.
export const faraUmbra = (...l) => { for (const o of l) o.traverse((q) => { q.castShadow = false; }); return l; };

export function casaIntreaga(g, n, { jos, sus, geamuriSus, fata }) {
  const usa = new T.Group(), px = -CASA.l / 2 - 0.2, pz = CASA.a / 2 + 0.2;
  usa.position.set(px, 0, pz);
  for (const o of fata) { o.position.x -= px; o.position.z -= pz; usa.add(o); }
  g.add(usa);
  g.fata = usa;
  g.deschide = (k) => { usa.rotation.y = -k * 2.75; };
  const pune = (unde, ...o) => { unde.push(...o); g.add(...o); };
  g.parti = { sus };
  sus.push(...geamuriSus); // stau pe zidul din față, dar se ridică odată cu etajul
  if (n > 8) { g.tevi = tevile(true); g.baie = obiecteBaie(); g.robinet = robinet(); pune(sus, despartitor(), balustrada()); g.add(...faraUmbra(g.tevi, g.baie, g.robinet)); } else if (n > 7) pune(sus, despartitor(), balustrada());
  if (n > 9) { g.fire = firele(true); g.tablou = tabloul(); g.tablou.pune(true, 0); g.bec = becul(BC.x, BC.y, FUND + 0.1); g.add(...faraUmbra(g.fire, g.tablou, g.bec)); }
  if (n > 8) { g.lampi = lampi(); g.add(...faraUmbra(g.lampi)); }
  if (n > 10) {
    g.robinet.visible = false; // rămâne în perete, cu țevile
    pune(jos, ...interiorul(false)); pune(sus, ...interiorul(true));
    g.haina = HAINA.map((h) => stratHaina(h.id));
    // Fața fiecărui strat se deschide odată cu zidul.
    g.haina.forEach((h) => { const f = h.fete[0]; f.position.x -= px; f.position.z -= pz; usa.add(f); g.add(h); });
    // Vata și plasa stau sub tencuială: se desenează doar când casa se desface.
    g.straturi = (da) => g.haina.slice(0, 2).forEach((h) => h.fete.concat(h).forEach((o) => { o.visible = da; }));
    g.straturi(false);
    pune(jos, parchet(false)); pune(sus, parchet(true));
    // Casa locuită stă mai mult închisă: ce e înăuntru se desenează doar cât e deschisă. Becurile rămân, ca numărul de lumini să nu se schimbe.
    if (n > 11) { const ascunse = [g.mobila, g.tevi, g.baie, g.fire, g.tablou, g.bec, ...(g.calorifere ?? [])]; g.inauntru = (da) => ascunse.forEach((o) => { o.visible = da; }); g.inauntru(false); g.straturi(false); }
  }
}
