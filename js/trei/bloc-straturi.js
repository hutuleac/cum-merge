// Straturile blocului, de jos în sus. Fiecare funcție întoarce stratul terminat, la locul lui.
import { S, T, grup, cutie, cilindru, bila, sir, topeste } from './santier.js';
import { macara } from './macara.js';
import { GROAPA } from '../santier.js';
import { detaliu } from './materiale.js';
import { faraUmbra } from './casa-interior.js';
import { BLOC, ADANC, ETAJE, PLACA, STALPI, LIFT, TRONSOANE, ACOPERIS, MODELE, nivel, contraLa, placaCuGol } from '../bloc.js';
import { scarile, balustradele } from './bloc-scari.js';
import { acoperisSolar } from './bloc-soare.js';
import { curtea } from './bloc-curte.js';

export const FUND = -GROAPA.adanc * ADANC, GROS = 0.55, RL = 7.6, RA = 5.6;
// Betonul crește de la fund: `nivel(k)`, k de la 0 la 1.
const turnat = (o, jos) => { const g = grup(o); g.position.y = jos; g.nivel = (k) => { g.visible = k > 0; g.scale.y = Math.max(0.001, k); }; return g; };
export const radier = (m = S.beton) => turnat(cutie(RL, GROS, RA, m, [0, GROS / 2, 0]), FUND);
export function plasa(y = 0) {
  return Object.assign(topeste(grup(sir(16, (i) => cutie(0.06, 0.06, RA - 0.3, S.fier, [-RL / 2 + 0.2 + (i * (RL - 0.4)) / 15, y, 0])), sir(11, (i) => cutie(RL - 0.3, 0.06, 0.06, S.fier, [0, y + 0.06, -RA / 2 + 0.2 + (i * (RA - 0.4)) / 10])))), { sus: 0.3 });
}
// Mustățile: din ele cresc stâlpii.
export const mustati = () => topeste(grup(STALPI.map(([x, z]) => [-1, 1].flatMap((i) => [-1, 1].map((j) => cilindru(0.03, 0.9, S.fier, [x + i * 0.09, 0.45, z + j * 0.09], 'y', 0.03, 6))))));
// Subsolul: zidurile lui și placa de peste el, pe care stă parterul.
export function subsol() {
  const jos = FUND + GROS, h = -jos;
  return topeste(grup([-1, 1].map((k) => [cutie(BLOC.l, h, 0.2, S.beton, [0, jos + h / 2, k * (BLOC.a / 2 - 0.1)]), cutie(0.2, h, BLOC.a, S.beton, [k * (BLOC.l / 2 - 0.1), jos + h / 2, 0])]), cutie(BLOC.l + 0.3, BLOC.sol, BLOC.a + 0.3, S.beton, [0, BLOC.sol / 2, 0])));
}

// Pământul pus la loc între subsol și marginea gropii.
export function umplutura() {
  const l = GROAPA.l + 0.1, a = GROAPA.a + 0.1, x = (l - BLOC.l - 0.3) / 2, z = (a - BLOC.a - 0.3) / 2;
  return grup([-1, 1].map((k) => [cutie(l, 1, z, S.teren, [0, -0.498, (k * (a - z)) / 2]), cutie(x, 1, a - 2 * z, S.teren, [(k * (l - x)) / 2, -0.498, 0])]));
}

// Un etaj de beton: stâlpii, pereții puțului și placa de deasupra. Originea e pe podeaua lui.
const HS = BLOC.h - BLOC.placa;
export const stalpii = (m = S.beton) => [STALPI.map(([x, z]) => cutie(0.26, HS, 0.26, m, [x, HS / 2, z])),
  cutie(LIFT.x1 - LIFT.x0, HS, 0.12, m, [(LIFT.x0 + LIFT.x1) / 2, HS / 2, LIFT.z0]), cutie(0.12, HS, LIFT.z1 - LIFT.z0, m, [LIFT.x0, HS / 2, (LIFT.z0 + LIFT.z1) / 2])];
export const placa = (m = S.beton, bucati = PLACA) => bucati.map(([x, z, l, a]) => cutie(l, BLOC.placa, a, m, [x, HS + BLOC.placa / 2, z]));
export const schelet = (n, m = S.beton, bucati = PLACA) => { const g = topeste(grup(stalpii(m), placa(m, bucati))); g.position.y = nivel(n); return g; };
// Fierul stâlpilor unui etaj și, peste el, plasa plăcii.
export const fierEtaj = () => Object.assign(topeste(grup(
  STALPI.map(([x, z]) => [[-1, 1].flatMap((i) => [-1, 1].map((j) => cutie(0.035, HS + 0.2, 0.035, S.fier, [x + i * 0.08, HS / 2, z + j * 0.08]))), sir(5, (i) => cutie(0.2, 0.025, 0.2, S.fier, [x, 0.15 + i * 0.28, z]))]),
  sir(10, (i) => cutie(0.035, 0.035, BLOC.a - 0.2, S.fier, [-3 + i * 0.52, HS + 0.08, 0])), sir(7, (i) => cutie(4.9, 0.035, 0.035, S.fier, [-0.65, HS + 0.1, -2 + i * 0.66])),
)), { sus: BLOC.h });
// Cofrajul: cutii de lemn în jurul stâlpilor, masa de scânduri de sub placă și marginea ei.
export const cofrajEtaj = () => Object.assign(topeste(grup(
  STALPI.map(([x, z], i) => [[-1, 1].map((k) => cutie(0.04, HS - 0.06, 0.38, i % 2 ? S.scandura : S.scandura2, [x + k * 0.17, HS / 2, z])), [-1, 1].map((k) => cutie(0.3, HS - 0.06, 0.04, S.scandura, [x, HS / 2, z + k * 0.17]))]),
  PLACA.map(([x, z, l, a], i) => cutie(l, 0.05, a, i ? S.scandura2 : S.scandura, [x, HS - 0.03, z])),
  [-1, 1].map((k) => cutie(k > 0 ? LIFT.x0 + BLOC.l / 2 : BLOC.l + 0.1, 0.26, 0.06, S.scandura2, [k > 0 ? (LIFT.x0 - BLOC.l / 2) / 2 : 0, HS + 0.07, k * (BLOC.a / 2 + 0.03)])),
  cutie(0.06, 0.26, BLOC.a, S.scandura2, [-BLOC.l / 2 - 0.03, HS + 0.07, 0]),
)), { sus: BLOC.h });
// Bena cu beton, dusă de macara.
export const bena = () => Object.assign(topeste(grup(cilindru(0.28, 0.75, S.portocaliu, [0, 0.55, 0], 'y', 0.62, 20), cilindru(0.6, 0.06, S.betonUd, [0, 0.93, 0], 'y', 0.6, 20), cilindru(0.14, 0.22, S.negru, [0, 0.1, 0], 'y', 0.2, 12), [-1, 1].map((k) => cutie(0.05, 0.6, 0.05, S.negru, [k * 0.35, 1.2, 0], [0, 0, k * 0.55])))), { sus: 1.45 });

// ---- pereții ---- Blocuri de zidărie, țesute, pe trei laturi: fața rămâne deschisă până la fațadă.
const mata = (c) => detaliu(new T.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0 }), 'beton', 0.8, 0.7), BCA = [mata('#e8e2d3'), mata('#d8d0be')];
export function zidEtaj(n) {
  const h = HS / 4, rand = (lung, f) => sir(4, (r) => sir(Math.ceil(lung / 0.62) + 1, (i) => {
    const a = Math.max(-lung / 2, -lung / 2 + (i - (r % 2) / 2) * 0.62), b = Math.min(lung / 2, -lung / 2 + (i + 1 - (r % 2) / 2) * 0.62);
    return b - a > 0.05 ? f((a + b) / 2, b - a - 0.02, (r + 0.5) * h, BCA[(i + r) % 2]) : [];
  }));
  const g = topeste(grup([-1, 1].map((k) => rand(BLOC.a, (x, l, y, m) => cutie(0.14, h - 0.02, l, m, [k * (BLOC.l / 2 - 0.07), y, x]))), rand(BLOC.l - 0.28, (x, l, y, m) => cutie(l, h - 0.02, 0.14, m, [x, y, 0.07 - BLOC.a / 2]))));
  g.position.y = nivel(n);
  return g;
}
export const palet = () => topeste(grup([-0.3, 0, 0.3].map((z) => cutie(1.3, 0.1, 0.12, S.scandura, [0, 0.05, z])), sir(3, (r) => sir(2, (i) => cutie(0.6, 0.23, 0.72, BCA[(i + r) % 2], [-0.31 + i * 0.62, 0.23 + r * 0.25, 0]))), [-1, 1].map((k) => cutie(0.04, 0.03, 0.78, S.negru, [k * 0.31, 0.87, 0]))));
// Acoperișul drept, cu marginea lui, și căsuța roții de deasupra liftului.
const AX = 1.5;
export const CABLU = { cabina: 2.36, contra: 2.97, roata: ACOPERIS + 0.52 };
export const acoperisul = () => topeste(grup(
  [-1, 1].map((k) => [cutie(BLOC.l + 0.16, 0.3, 0.12, S.beton, [0, ACOPERIS + 0.15, k * (BLOC.a / 2)]), cutie(0.12, 0.3, BLOC.a, S.beton, [k * (BLOC.l / 2 + 0.02), ACOPERIS + 0.15, 0])]),
  [LIFT.x0, LIFT.x1 - 0.05].map((x) => [LIFT.z0, LIFT.z1 - 0.1].map((z) => cutie(0.1, 1, 0.1, S.negru, [x, ACOPERIS + 0.5, z]))), cutie(1.6, 0.1, 1.8, S.tabla, [2.52, ACOPERIS + 1.05, 1.42]),
));

// ---- liftul ----
export const greutateLift = (m) => topeste(grup(sir(m, (i) => cutie(0.34, 0.3, 0.5, S.beton, [0, 0.17 + i * 0.34, 0])), [-1, 1].map((k) => cutie(0.03, m * 0.34 + 0.06, 0.56, S.rosu, [k * 0.18, m * 0.17, 0]))));
export function lift(contra = greutateLift(2)) {
  const { cabina: XC, contra: XG, roata: YR } = CABLU, R = (XG - XC) / 2, H = 1.2;
  const cabina = grup(topeste(grup(cutie(0.8, 0.07, 1, S.negru, [0, 0.035, 0]), cutie(0.8, 0.07, 1, S.galben, [0, H, 0]), cutie(0.8, H, 0.05, S.tencuiala, [0, H / 2, -0.48]), [-1, 1].map((k) => cutie(0.04, H, 0.08, S.galben, [k * 0.38, H / 2, 0.46])))));
  const roata = topeste(grup(cilindru(R, 0.1, S.rosu, [0, 0, 0], 'z', R, 30), sir(3, (i) => cutie(R * 1.7, 0.05, 0.13, S.galben, [0, 0, 0], [0, 0, (i * Math.PI) / 3]))));
  const fir = (x) => { const o = grup(cilindru(0.02, 1, S.negru, [0, -0.5, 0], 'y', 0.02, 6)); o.position.set(x, YR, AX); return o; }, f1 = fir(XC), f2 = fir(XG);
  roata.position.set((XC + XG) / 2, YR, AX);
  cabina.position.set(XC, nivel(0), AX);
  const sine = topeste(grup([XG - 0.21, XG + 0.21].map((x) => cutie(0.03, ACOPERIS, 0.04, S.tabla, [x, ACOPERIS / 2, AX - 0.2]))));
  const F = grup(cabina, roata, f1, f2, sine);
  faraUmbra(f1, f2, sine);
  return Object.assign(F, {
    cabina, y: nivel(0), contra: null,
    prinde(o) { F.contra = o; f2.visible = !!o; if (o) o.position.set(XG, contraLa(F.y), AX); },
    pune(y) {
      F.y = y;
      cabina.position.y = y;
      f1.scale.y = YR - y - H;
      roata.rotation.z = y / R;
      if (F.contra) { F.contra.position.y = contraLa(y); f2.scale.y = Math.max(0.1, YR - contraLa(y) - F.contra.inalt); }
    },
    gata() { if (contra) { contra.inalt = 0.68; F.add(contra); } F.prinde(contra); F.pune(F.y); return F; },
  }).gata();
}
// Peretele de sticlă al puțului; jos rămâne ușa.
const geamClar = S.sticla.clone();
geamClar.opacity = 0.16;
export const geamLift = () => topeste(grup(cutie(1.26, ACOPERIS - nivel(1), 0.03, geamClar, [2.55, (ACOPERIS + nivel(1)) / 2, 2.24]), sir(ETAJE + 2, (i) => cutie(1.34, 0.1, 0.1, S.toc, [2.55, nivel(Math.min(i + 1, ETAJE + 1)) - 0.05, 2.25])), [1.92, 3.18].map((x) => cutie(0.08, ACOPERIS - BLOC.sol, 0.1, S.toc, [x, (ACOPERIS + BLOC.sol) / 2, 2.25]))));

// ---- apa și lumina ----
export const TEAVA = { x: 1.05, z: 1.75, r: 0.14, jos: BLOC.sol, sus: ACOPERIS - 0.25 };
export const bucataTeava = (l) => topeste(grup(cilindru(TEAVA.r, l, S.sticla, [0, l / 2, 0], 'y', TEAVA.r, 18), [0.04, l - 0.04].map((y) => cilindru(TEAVA.r + 0.035, 0.08, S.rosu, [0, y, 0], 'y', TEAVA.r + 0.035, 18))));
// Coloana, cu `goluri`: [de unde, până unde].
export function coloana(goluri = []) {
  let y = TEAVA.jos;
  const g = grup([...goluri, [TEAVA.sus]].map(([a, b]) => { const o = bucataTeava(a - y); o.position.y = y; y = b; return o; })), apa = cilindru(0.09, 1, S.apaVie, [0, 0.5, 0], 'y', 0.09, 14), plin = grup(apa);
  g.add(plin);
  plin.position.y = TEAVA.jos;
  g.position.set(TEAVA.x, 0, TEAVA.z);
  faraUmbra(g);
  return Object.assign(g, { urca(sus) { plin.visible = sus > TEAVA.jos + 0.01; plin.scale.y = Math.max(0.01, sus - TEAVA.jos); } });
}
// Becul unui etaj și peretele pe care îl luminează.
export function lampa(n) {
  const m = new T.MeshStandardMaterial({ color: '#fff6da', emissive: '#ffc860', emissiveIntensity: 0 }), l = new T.MeshBasicMaterial({ color: '#ffcf7a', transparent: true, opacity: 0, depthWrite: false }), o = new T.Mesh(new T.PlaneGeometry(5, HS - 0.1), l);
  o.position.set(-0.6, HS / 2, -2.02);
  const g = grup(cilindru(0.02, 0.22, S.negru, [-0.6, HS - 0.11, 0.9], 'y', 0.02, 6), bila(0.14, m, [-0.6, HS - 0.32, 0.9]), cutie(1.4, 0.03, 0.03, S.portocaliu, [0.1, HS - 0.03, 0.9]), cutie(0.03, 0.03, 0.8, S.portocaliu, [0.8, HS - 0.03, 1.3]), cutie(0.04, BLOC.h, 0.04, S.portocaliu, [0.8, BLOC.h / 2, 1.7]), o);
  g.position.y = nivel(n);
  faraUmbra(g);
  o.visible = false;
  return Object.assign(g, { aprinde(k) { m.emissiveIntensity = 1.6 * k; o.visible = k > 0; l.opacity = 0.5 * k; } });
}

// ---- fațada ---- Un panou pe etaj, cu trei ferestre; la parter, una e ușa.
export const CULORI = { caramiziu: mata('#e07b52'), crem: mata('#f5dc9a'), albastru: mata('#6fafcf') };
export function fatada(n, culoare, m = CULORI[culoare]) {
  const X0 = -3.27, X1 = 1.86, Z = 2.3, F = [-2.2, -0.52, 1.05], l = 1.02, jos = 0.32, h = 0.84, usa = n === 0;
  const geam = new T.MeshStandardMaterial({ color: '#86b7d4', roughness: 0.1, metalness: 0.1, emissive: '#ffc255', emissiveIntensity: 0 });
  const plin = (a, b, y0, y1) => cutie(b - a, y1 - y0, 0.12, m, [(a + b) / 2, (y0 + y1) / 2, Z]), margini = [X0, ...F.flatMap((x) => [x - l / 2, x + l / 2]), X1];
  const g = topeste(grup(
    plin(X0, X1, jos + h, BLOC.h), cutie(X1 - X0, 0.06, 0.16, S.toc, [(X0 + X1) / 2, BLOC.h - 0.03, Z]), usa ? plin(X0, F[2] - l / 2, 0, jos) : plin(X0, X1, 0, jos), sir(4, (i) => plin(margini[i * 2], margini[i * 2 + 1], i === 3 && usa ? 0 : jos, jos + h)),
    F.map((x, i) => (usa && i === 2 ? [cutie(l, jos + h, 0.05, S.toc, [x, (jos + h) / 2, Z]), cutie(l - 0.16, jos + h - 0.1, 0.06, geam, [x, (jos + h) / 2 - 0.03, Z + 0.01]), cutie(0.05, jos + h, 0.08, S.toc, [x, (jos + h) / 2, Z + 0.01])]
      : [cutie(l, h, 0.05, S.toc, [x, jos + h / 2, Z]), [-1, 1].map((k) => cutie(l / 2 - 0.09, h - 0.12, 0.06, geam, [x + k * l * 0.245, jos + h / 2, Z + 0.01])), cutie(l + 0.12, 0.06, 0.2, S.toc, [x, jos, Z + 0.06])])),
  ));
  g.position.y = nivel(n);
  return Object.assign(g, { aprinde(k) { geam.emissiveIntensity = 1.3 * k; } });
}
// Culorile alese la fațadă rămân și la mutarea vecinilor.
export const alese = { culori: [...MODELE[0].model].map((c) => (c === 'A' ? 'caramiziu' : 'crem')) };
export const verdeata = () => topeste(grup([[-4, 2.6, 0.5], [-3.4, 3.1, 0.36], [-1.4, 2.95, 0.34], [-0.4, 3, 0.4], [4.1, -0.6, 0.55]].map(([x, z, r], i) => bila(r, i % 2 ? S.tufa : S.frunze2, [x, r * 0.7, z], [1.1, 0.9, 1])), cutie(1.5, 0.06, 3, S.beton, [2.5, 0.05, 3.7]), cutie(1.1, 0.06, 3, S.beton, [1.05, 0.045, 3.7])));

// Tot ce e gata înainte de etapa `n` (de la 0).
export function blocPana(n) {
  const g = new T.Group();
  g.etaje = [];
  if (n > 1) g.add(radier(), subsol(), umplutura());
  if (n > 2 && n < 9) { g.macara = macara(n > 4 ? TRONSOANE.mare : TRONSOANE.mica); g.add(g.macara.tot); }
  const cate = n > 4 ? ETAJE + 1 : n > 3 ? 1 : 0;
  for (let i = 0; i < cate; i++) g.etaje.push(n > 9 ? schelet(i, S.beton, placaCuGol(i)) : schelet(i)); // golul scării se vede abia când se deschide fața
  if (cate > 1) { const unul = topeste(grup(g.etaje)); g.etaje = [unul]; g.add(unul); } else if (cate) g.add(...g.etaje);
  if (n > 5) g.add(topeste(grup(sir(ETAJE + 1, zidEtaj))), acoperisul());
  if (n > 6) { g.lift = lift(); g.lift.pune(nivel(ETAJE)); g.add(g.lift); }
  if (n > 7) { const c = coloana(); c.urca(TEAVA.sus - 0.05); g.lampi = sir(ETAJE + 1, lampa); g.add(g.teava = c, ...g.lampi); }
  if (n > 8) { g.panouri = alese.culori.map((c, i) => fatada(i, c)); g.add(...(n > 10 ? [topeste(grup(g.panouri))] : g.panouri), geamLift(), g.verde = verdeata()); }
  if (n > 9) g.inauntru = [...g.lampi, g.teava];
  if (n > 10) {
    // Cu fața închisă, ce e înăuntru nu se vede, deci nu se desenează.
    g.inauntru.push(scarile(), balustradele());
    g.add(...g.inauntru.slice(-2));
    g.inauntru.forEach((o) => { o.visible = false; });
  }
  if (n > 11) g.add(g.solar = acoperisSolar());
  // Runda 18 pune la loc ce lipsește din parc; după ea, e gata.
  if (n > 12) g.add(g.curte = curtea(n < 17 ? 'joaca' : n === 17 ? 'gol' : 'parc'));
  return g;
}
