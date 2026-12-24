// Motorul turbo cu patru cilindri, secționat ca la muzeu: jumătatea din față lipsește, iar tăieturile sunt vopsite roșu.
// Cilindrii stau de-a lungul lui x, tăietura e la z = 0, arborele cotit la y = 0. Măsurile vin din `M4` (js/turatie.js).
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, inel, strunjit, teava, profil, surub, grup, sir, deJur, plasa, suprafata, topeste } from './unelte.js';
import { curea, fulie, colier } from './motoare.js';
import { M4, CAMA, ridicare, unghiCama } from '../turatie.js';
import { DECALAJE, inaltimePiston, timp } from '../cilindru.js';

const RAD = Math.PI / 180, P = Math.PI / 2, DEC = DECALAJE[4];
const X = sir(4, (i) => (i - 1.5) * M4.pas), LAGARE = sir(5, (i) => (i - 2) * M4.pas), LAT = 2.74;
const BLOC = M4.r + M4.l + M4.cap + 0.01, SUS = 1.34, AXA_CAME = 1.62, SUPAPA = 0.115;

export const TURBO = { x: 2.3, y: 1.02 };

const copie = (m, plus) => Object.assign(m.clone(), plus);
const vopsea = (color, plus) => copie(M.portocaliu, { roughness: 0.45, ...plus, color: new T.Color(color) });
// Tăietura metalului se vede frezată; roșu rămâne doar pe marginile subțiri, ca la motoarele din muzee.
const TAIAT = vopsea('#a51a10'), FREZAT = copie(M.prelucrat, { color: new T.Color('#c3c8ca'), metalness: 0.75, roughness: 0.46 }), ALBASTRU = vopsea('#1d5fa8'), OXID = vopsea('#7a3a20'), SILICON = vopsea('#1b3f86', { roughness: 0.38 }), ROSU_FILTRU = vopsea('#a3140f', { roughness: 0.9, side: 2 });
const NOROI = vopsea('#5a3d22', { roughness: 0.95, side: 2 }), FRUNZA = vopsea('#7d8f2e', { roughness: 0.8 }), BENZINA_VIE = vopsea('#c98a1a', { roughness: 0.12 }), GEAM_NEGRU = vopsea('#17120a', { roughness: 0.2 });
const TURNAT = copie(M.aluminiu, { side: 2 }), LUCIOS = copie(M.prelucrat, { side: 2 }), FONTA = copie(M.fier, { side: 2, color: new T.Color('#4b4743') }), NEGRU = copie(M.negru, { side: 2 }), PALETA = copie(M.prelucrat, { side: 2, roughness: 0.22 });

// Siluetă desenată în (z, y), trasă de-a lungul motorului.
const peX = (o, x = 0) => { o.rotation.y = -P; o.position.x = x; return o; };
const taietura = (l, h, x, y, m = TAIAT) => cutie(l, h, 0.008, m, [x, y, 0.002]);
// Jumătatea din spate a unei piese strunjite în jurul lui x sau y.
function jumatate(puncte, m, loc, axa = 'x', laturi = 40) {
  const o = corp(new T.LatheGeometry(puncte.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), laturi, P, Math.PI), m, loc);
  if (axa === 'x') o.rotation.z = -P;
  return o;
}

function blocul() {
  const contur = (s) => {
    s.moveTo(-LAT / 2, 0);
    X.forEach((x) => { s.lineTo(x - 0.262, 0); s.absarc(x, 0, 0.262, Math.PI, 0, true); });
    s.lineTo(LAT / 2, 0); s.lineTo(LAT / 2, 0.42); s.lineTo(-LAT / 2, 0.42); s.closePath();
  };
  const h = BLOC - 0.3, corpul = profil(contur, h, TURNAT, 0);
  corpul.rotation.x = -P;
  corpul.position.y = 0.3 + h / 2;
  const stalpi = [-LAT / 2, ...X.flatMap((x) => [x - 0.262, x + 0.262]), LAT / 2];
  return [corpul,
    sir(5, (i) => { const a = stalpi[2 * i], b = stalpi[2 * i + 1], x = (a + b) / 2; return [taietura(b - a, h, x, 0.3 + h / 2, FREZAT), rotunjit(0.05, h * 0.62, 0.012, 0.024, ALBASTRU, [x, 0.3 + h * 0.56, 0.004])]; }),
    // Cămășile lustruite în care alunecă pistoanele.
    X.map((x) => jumatate([[0.262, 0.27], [0.262, BLOC], [M4.raza, BLOC], [M4.raza, 0.27], [0.262, 0.27]], LUCIOS, [x, 0, 0], 'y')),
    // Carterul: pereții lagărelor și spatele.
    LAGARE.map((x) => [peX(profil((s) => { s.moveTo(0, -0.32); s.lineTo(0, -0.085); s.absarc(0, 0, 0.085, -P, P, true); s.lineTo(0, 0.3); s.lineTo(-0.42, 0.3); s.lineTo(-0.5, -0.32); s.closePath(); }, 0.1, TURNAT, 0), x),
      taietura(0.1, 0.215, x, 0.1925, FREZAT), taietura(0.1, 0.235, x, -0.2025, FREZAT), [-1, 1].map((k) => surub(0.022, M.prelucrat, [x, -0.33, -0.16 + k * 0.05], [0, -1, 0]))]),
    cutie(LAT, 0.64, 0.05, TURNAT, [0, -0.01, -0.47]),
    // Baia de ulei.
    peX(profil((s) => { s.moveTo(-0.58, -0.33); s.lineTo(-0.52, -0.82); s.lineTo(0, -0.82); s.lineTo(0, -0.775); s.lineTo(-0.48, -0.775); s.lineTo(-0.53, -0.33); s.closePath(); }, LAT, M.otelInchis, 0)),
    [-1, 1].map((k) => [peX(profil((s) => { s.moveTo(-0.55, -0.33); s.lineTo(-0.5, -0.8); s.lineTo(0, -0.8); s.lineTo(0, -0.33); s.closePath(); }, 0.045, M.otelInchis, 0), k * (LAT / 2 - 0.022)), taietura(0.045, 0.49, k * (LAT / 2 - 0.022), -0.575)]),
    taietura(LAT, 0.045, 0, -0.8), surub(0.05, M.auriu, [0.9, -0.82, -0.2], [0, -1, 0]),
    cutie(LAT - 0.1, 0.004, 0.5, copie(M.auriu, { color: new T.Color('#5d3a08'), roughness: 0.06, metalness: 0.35 }), [0, -0.63, -0.25]), cutie(LAT - 0.1, 0.14, 0.006, vopsea('#6b430b', { roughness: 0.1 }), [0, -0.7, -0.004])];
}

function chiulasa() {
  const contur = (s) => {
    s.moveTo(-LAT / 2, BLOC);
    X.forEach((x) => {
      s.lineTo(x - 0.25, BLOC); s.lineTo(x - 0.25, M4.scaun);
      for (const k of [-1, 1]) { const a = x + k * SUPAPA; s.lineTo(a - 0.078, M4.scaun); s.lineTo(a - 0.078, 1.12); s.absarc(a, 1.12, 0.078, Math.PI, 0, true); s.lineTo(a + 0.078, M4.scaun); }
      s.lineTo(x + 0.25, M4.scaun); s.lineTo(x + 0.25, BLOC);
    });
    s.lineTo(LAT / 2, BLOC); s.lineTo(LAT / 2, SUS); s.lineTo(-LAT / 2, SUS); s.closePath();
  };
  const masiv = profil(contur, 0.42, TURNAT, 0), fata = profil(contur, 0.008, FREZAT, 0);
  masiv.position.z = -0.211;
  return [masiv, fata, cutie(LAT, 0.02, 0.44, M.otelInchis, [0, BLOC, -0.225]),
    // Canalele: albastru pe unde intră aerul, ars pe unde ies gazele.
    X.map((x) => [[-1, ALBASTRU], [1, OXID]].map(([k, m]) => cutie(0.156, 0.18, 0.02, m, [x + k * SUPAPA, 1.11, -0.24]))),
    // Bujia cu porțelanul ei, piulița și fișa.
    X.map((x, i) => [strunjit([[0, 0.99], [0.008, 0.99], [0.008, 1.02], [0.026, 1.025], [0.026, 1.13], [0.034, 1.13], [0.034, 1.17], [0.022, 1.18], [0.02, 1.35], [0, 1.36]], M.portelan, [x, 0, 0.012], 'y', 20), cilindru(0.027, 0.1, M.prelucrat, [x, 1.075, 0.012]), cilindru(0.044, 0.05, M.prelucrat, [x, 1.15, 0.012], 'y', 0.044, 6),
      i === 1 ? [] : fisa(x)]),
    LAGARE.map((x) => [rotunjit(0.1, 0.3, 0.16, 0.02, TURNAT, [x, 1.47, -0.1]), taietura(0.1, 0.2, x, 1.43, FREZAT)]),
    peX(profil((s) => { s.moveTo(-0.4, SUS); s.lineTo(-0.4, 1.66); s.quadraticCurveTo(-0.38, 1.84, -0.16, 1.86); s.lineTo(0, 1.86); s.lineTo(0, 1.825); s.lineTo(-0.16, 1.825); s.quadraticCurveTo(-0.345, 1.81, -0.36, 1.66); s.lineTo(-0.36, SUS); s.closePath(); }, LAT, NEGRU, 0)),
    taietura(LAT, 0.035, 0, 1.8425), sir(6, (i) => surub(0.022, M.prelucrat, [-1.25 + i * 0.5, 1.86, -0.1])), cilindru(0.09, 0.05, M.lucios, [0.66, 1.88, -0.2])];
}

// Arborele cotit, cu contragreutăți. Se rotește în jurul lui x.
function arborele() {
  const capete = [-1.62, ...X.flatMap((x) => [x - 0.09, x + 0.09]), 1.5];
  const brat = () => profil((s) => { s.absarc(0, M4.r, 0.088, 0, Math.PI, false); s.lineTo(-0.115, -0.02); s.lineTo(-0.25, -0.1); s.absarc(0, 0, 0.275, Math.PI + 0.38, 2 * Math.PI - 0.38, false); s.lineTo(0.115, -0.02); s.closePath(); }, 0.055, M.otelInchis, 0.008, 2);
  return topeste(grup(
    sir(5, (i) => { const a = capete[2 * i], b = capete[2 * i + 1]; return cilindru(0.078, b - a, M.prelucrat, [(a + b) / 2, 0, 0], 'x'); }),
    X.map((x, i) => { const g = grup(cilindru(0.058, 0.16, M.prelucrat, [x, M4.r, 0], 'x'), [-1, 1].map((k) => peX(brat(), x + k * 0.105))); g.rotation.x = DEC[i] * RAD; return g; }),
    // Volanta, cu coroana dințată pe care o prinde demarorul.
    strunjit([[0, 1.42], [0.2, 1.42], [0.22, 1.44], [0.4, 1.44], [0.42, 1.42], [0.445, 1.42], [0.445, 1.52], [0.3, 1.52], [0.28, 1.5], [0, 1.5]], M.prelucrat, [0, 0, 0], 'x', 64), deJur(72, 0.452, (a, b, t) => cutie(0.06, 0.03, 0.018, M.otelInchis, [1.47, a, b], [t, 0, 0])), deJur(6, 0.13, (a, b) => surub(0.026, M.otelInchis, [1.5, a, b], [1, 0, 0]))));
}

function pistonul() {
  const canale = sir(3, (i) => { const y = 0.118 - i * 0.034; return [[0.236, y], [0.236, y - 0.013], [0.244, y - 0.013], [0.244, y - 0.021]]; }).flat();
  return topeste(grup(strunjit([[0, M4.cap - 0.012], [0.12, M4.cap - 0.012], [0.15, M4.cap], [0.238, M4.cap], [0.244, M4.cap - 0.006], ...canale, [0.244, -0.13], [0.2, -0.13], [0, 0.03]], M.prelucrat, [0, 0, 0], 'y', 48),
    sir(2, (i) => cilindru(0.2455, 0.01, M.otelInchis, [0, 0.1115 - i * 0.034, 0], 'y', 0.2455, 48))));
}
const biela = () => topeste(grup(rotunjit(0.055, M4.l - 0.12, 0.1, 0.02, M.fier, [0, -M4.l / 2, 0]), rotunjit(0.075, M4.l - 0.2, 0.03, 0.01, M.fier, [0, -M4.l / 2, 0]),
  cilindru(0.052, 0.12, M.prelucrat, [0, 0, 0], 'x'), inel(0.075, 0.032, M.fier, [0, -M4.l, 0], [0, P, 0]), cilindru(0.1, 0.09, M.fier, [0, -M4.l, 0], 'x'), [-1, 1].map((k) => surub(0.018, M.prelucrat, [0, -M4.l - 0.03, k * 0.1], [0, -1, 0]))));
const supapa = (cald) => topeste(grup(strunjit([[0, 0], [0.076, 0], [0.076, 0.01], [0.03, 0.035], [0.014, 0.07], [0.013, 0.47], [0, 0.47]], cald ? OXID : LUCIOS, [0, M4.scaun - M4.disc, 0], 'y', 28), cilindru(0.05, 0.014, M.prelucrat, [0, 1.495, 0]), cilindru(0.044, 0.055, M.prelucrat, [0, 1.522, 0])));
const ARC_JOS = SUS + 0.01, ARC_LUNG = 1.49 - ARC_JOS;
const arcul = () => { const o = teava(sir(49, (i) => { const a = (i / 48) * 5 * 2 * Math.PI; return [0.042 * Math.cos(a), (i / 48) * ARC_LUNG, 0.042 * Math.sin(a)]; }), 0.0065, M.otelInchis, 90, 6); o.position.y = ARC_JOS; return o; };

function axulCuCame() {
  const { baza, varf, brat } = CAMA, u = Math.acos((baza - varf) / brat);
  // Cercul de bază și vârful, legate prin tangente; vârful privește în jos.
  const cama = () => profil((s) => { s.absarc(0, 0, baza, -P + u, 1.5 * Math.PI - u, false); s.absarc(0, -brat, varf, 1.5 * Math.PI - u, 1.5 * Math.PI + u, false); s.closePath(); }, 0.085, M.prelucrat, 0);
  return topeste(grup(cilindru(0.042, LAT + 0.2, M.prelucrat, [-0.08, 0, 0], 'x'),
    X.flatMap((x, i) => [['trage', -1], ['scoate', 1]].map(([fel, k]) => { const g = grup(peX(cama(), x + k * SUPAPA)); g.rotation.x = unghiCama(DEC[i], fel); return g; }))));
}

// Roata cu palete a turbinei sau a compresorului; `gura` = raza la intrare, `r` = raza mare.
function rotor(n, gura, r, lung, semn) {
  const paleta = (a0) => {
    const puncte = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      const f = i / 7, q = j / 3, butuc = 0.03 + 0.12 * f ** 3 * (r / 0.2), varf = gura + (r - gura) * f ** 4, raza = butuc + (varf - butuc) * q, a = a0 + 0.95 * (1 - f) ** 1.6 * (0.6 + 0.4 * q) * semn;
      puncte.push([semn * lung * (0.5 - f), raza * Math.cos(a), raza * Math.sin(a)]);
    }
    return suprafata({ puncte, fete: plasa(8, 4) }, PALETA);
  };
  const butuc = strunjit([[0, -0.5], [0.024, -0.48], [0.04, -0.2], [0.07, 0.2], [0.14 * (r / 0.2), 0.44], [r * 0.98, 0.5], [r * 0.98, 0.54], [0, 0.54]].map(([q, y]) => [q, y * lung]), M.prelucrat, [0, 0, 0], 'x', 32);
  if (semn > 0) butuc.rotation.z = P;
  return topeste(grup(sir(n, (i) => paleta((i / n) * 2 * Math.PI)), butuc));
}
// Melcul: un tub care se îngroașă în jurul rotorului. Rămâne doar jumătatea din spate, cu capetele vopsite.
function melcul(R, gros, m) {
  const N = 26, L = 18, r = (f) => gros * (0.45 + 0.55 * f), puncte = [];
  for (let i = 0; i < N; i++) { const f = i / (N - 1), a = Math.PI * (1 - f), c = R + r(f) * 0.8; for (let j = 0; j < L; j++) { const b = (j / (L - 1)) * 2 * Math.PI, d = c + r(f) * Math.cos(b); puncte.push([r(f) * Math.sin(b), d * Math.cos(a), -d * Math.sin(a)]); } }
  return [suprafata({ puncte, fete: plasa(N, L) }, m), [[1, 1], [0, -1]].map(([f, k]) => corp(new T.TorusGeometry(r(f), 0.014, 8, 28), TAIAT, [0, k * (R + r(f) * 0.8), 0]))];
}
function turbo() {
  const { y } = TURBO, cald = 2.03, rece = 2.6;
  const roti = grup(cilindru(0.022, 0.66, M.prelucrat, [2.31, 0, 0], 'x'), (() => { const g = rotor(11, 0.13, 0.17, 0.16, 1); g.position.x = cald; return g; })(), (() => { const g = rotor(12, 0.12, 0.19, 0.17, -1); g.position.x = rece; return g; })());
  roti.position.y = y;
  const fix = grup(melcul(0.2, 0.13, FONTA).flat().map((o) => { o.position.x += cald; return o; }), melcul(0.22, 0.12, TURNAT).flat().map((o) => { o.position.x += rece - 0.02; return o; }),
    // Carcasa lagărului, între cele două roți, și gurile.
    jumatate([[0.2, 2.14], [0.2, 2.17], [0.11, 2.19], [0.1, 2.3], [0.11, 2.42], [0.22, 2.45], [0.22, 2.49], [0.05, 2.49], [0.05, 2.14], [0.2, 2.14]], FONTA, [0, 0, 0]), jumatate([[0.13, 1.96], [0.13, 1.84], [0.155, 1.84], [0.155, 1.97]], FONTA, [0, 0, 0]),
    jumatate([[0.128, 2.62], [0.128, 2.7], [0.17, 2.84], [0.185, 2.84], [0.185, 2.82], [0.145, 2.68], [0.145, 2.62]], TURNAT, [0, 0, 0]), deJur(8, 0.21, (a, b) => (b < 0 ? surub(0.014, M.prelucrat, [2.5, a, b], [1, 0, 0]) : [])));
  fix.position.y = y;
  return { fix, roti };
}

// Drumurile prin țevi; pe ele curg și bobițele de aer, gaze și benzină (motor-curge.js).
const REFULARE = [[2.58, 1.3, -0.06], [2.58, 1.62, -0.2], [2.45, 2.2, -0.62], [1.9, 2.48, -1.02], [0, 2.5, -1.1], [-1.8, 2.46, -1.0], [-2.75, 2.15, -0.6], [-3.12, 1.75, -0.3], [-3.14, 1.42, -0.25]];
const FURTUN = [[-2.1, 1.42, -0.25], [-2.1, 1.72, -0.3], [-2.0, 1.98, -0.5], [-1.78, 2.1, -0.68], [-1.5, 2.12, -0.72]];
const ADMISIE = (x) => [[x, 1.14, -0.42], [x, 1.22, -0.62], [x, 1.5, -0.84], [x, 1.8, -0.84], [x, 2.02, -0.74]];
const EVACUARE = (a) => [[a, 1.1, -0.42], [a + 0.04, 1.04, -0.62], [a * 0.75 + 0.5, 0.86, -0.72], [1.55, 0.78, -0.66], [1.85, 0.8, -0.4], [2.03, 0.86, -0.26]];
const TOBA = [[1.86, TURBO.y, -0.02], [1.74, TURBO.y - 0.02, -0.12], [1.68, 0.8, -0.3], [1.74, 0.2, -0.46], [1.86, -0.4, -0.42], [2.05, -0.6, -0.3], [2.3, -0.64, -0.2]];
const BENZINA = [[-2.06, -0.55, -0.2], [-1.86, -0.52, -0.35], [-1.76, -0.2, -0.55], [-1.74, 1.4, -0.58], [-1.6, 1.78, -0.58], [-1.3, 1.82, -0.58]];
export const DRUMURI = {
  aer: X.map((x) => [[4.1, TURBO.y, 0.1], [3.3, TURBO.y, 0], [2.68, TURBO.y, 0], ...REFULARE, [-3.14, 0.75, -0.25], [-2.6, 0.6, -0.25], [-2.1, 0.75, -0.25], ...FURTUN, [x - SUPAPA - 0.1, 2.12, -0.72], ...ADMISIE(x - SUPAPA).reverse()]),
  gaze: X.map((x) => [...EVACUARE(x + SUPAPA), ...TOBA, [3.1, -0.64, -0.2]]),
  benzina: X.map((x) => [...BENZINA, [Math.max(-1.25, x - SUPAPA - 0.05), 1.82, -0.58], [x - SUPAPA, 1.76, -0.52], [x - SUPAPA, 1.55, -0.4]]),
};
export const GURA = new T.Vector3(-3.04, -0.02, 0.01); // pe unde se toarnă benzina
export const LOCURI = { filtru: new T.Vector3(3.25, TURBO.y, 0), furtun: new T.Vector3(-1.82, 1.78, -0.48), fisa: new T.Vector3(X[1], 1.62, -0.1), murdar: new T.Vector3(3.25, TURBO.y, 0) };

function filtrul(murdar) {
  const pliuri = (r, n, x0, x1, r1) => { // conic, cu pliuri
    const puncte = [];
    for (const [x, q] of [[x0, r], [x1, r1]]) for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * 2 * Math.PI, d = q * (i % 2 ? 1 : 0.87); puncte.push([x, d * Math.cos(a), d * Math.sin(a)]); }
    return suprafata({ puncte, fete: plasa(2, n * 2 + 1) }, murdar ? NOROI : ROSU_FILTRU);
  };
  const o = grup(pliuri(0.29, 34, 3.12, 3.52, 0.22), strunjit([[0.16, 3.04], [0.3, 3.06], [0.31, 3.09], [0.31, 3.14], [0.2, 3.14]], M.cauciuc, [0, 0, 0], 'x'), strunjit([[0, 3.5], [0.23, 3.5], [0.235, 3.53], [0.2, 3.57], [0, 3.57]], murdar ? NOROI : M.crom, [0, 0, 0], 'x'), cilindru(0.168, 0.26, SILICON, [2.95, 0, 0], 'x'), colier(0.17, [2.87, 0, 0]), colier(0.17, [3.02, 0, 0]),
    // Înfundat: bulgări de noroi și frunze lipite pe pliuri.
    murdar ? sir(34, (i) => { const f = (i * 0.618) % 1, a = i * 2.4, q = 0.28 - 0.07 * f; return corp(new T.SphereGeometry(0.05 + 0.04 * ((i * 0.37) % 1), 9, 6), NOROI, [3.12 + 0.42 * f, q * Math.cos(a), q * Math.sin(a)]); }) : [],
    murdar ? sir(7, (i) => { const a = i * 0.9 - 0.4, f = (i * 0.4) % 1; const o = corp(new T.SphereGeometry(0.085, 10, 6), FRUNZA, [3.16 + 0.34 * f, 0.31 * Math.sin(a - 1), 0.31 * Math.cos(a - 1)], [1 - a, 0, i]); o.scale.set(1, 0.55, 0.12); return o; }) : []);
  o.position.y = TURBO.y;
  return grup(o);
}
// Fișa bujiei: capacul roșu și firul ei; `cazuta` = scoasă de pe bujie, atârnă în față.
const fisa = (x, m, cazuta) => { const p = cazuta ? [[x + 0.33, 1.34, 0.42], [x + 0.32, 1.62, 0.46], [x + 0.16, 1.92, 0.2], [x + 0.02, 1.84, -0.24]] : [[x, 1.34, 0.01], [x, 1.45, -0.04], [x, 1.62, -0.2], [x + 0.02, 1.84, -0.24]]; return grup(teava(p, cazuta ? 0.034 : 0.024, M.negru, 20, 10), m ? (cazuta ? [cilindru(0.065, 0.2, m, [x + 0.33, 1.28, 0.42]), cilindru(0.078, 0.04, m, [x + 0.33, 1.19, 0.42])] : [cilindru(0.042, 0.15, m, [x, 1.35, 0.012]), cilindru(0.05, 0.03, m, [x, 1.29, 0.012])]) : []); };

const furtunul = () => teava(FURTUN, 0.112, SILICON, 60, 20), busonul = () => cilindru(0.1, 0.07, M.rosu, [-3.04, -0.06, 0.01]);

// Ce duce aer, gaze și benzină în jurul motorului. `scoase`: piesele care rămân separate, ca rundele să le poată mișca.
function restul(cald, caldut, scoase) {
  const cu = (nume, piesa) => (scoase.includes(nume) ? [] : piesa());
  const tur = (p, r, m) => teava(p, r, m, 60, 20), { y } = TURBO;
  const IC = { x: -2.62, y: 0.92 };
  return [cu('filtru', () => filtrul()), cu('fisa', () => fisa(X[1])),
    // Aerul comprimat: peste motor, prin răcitor, apoi la clapetă și în galerie.
    tur(REFULARE, 0.105, M.prelucrat),
    tur([[2.58, 1.34, -0.06], [2.58, 1.62, -0.2], [2.52, 1.85, -0.34]], 0.122, SILICON), tur([[-2.98, 1.96, -0.44], [-3.12, 1.72, -0.29], [-3.14, 1.44, -0.25]], 0.122, SILICON),
    rotunjit(0.86, 0.86, 0.2, 0.02, M.otelInchis, [IC.x, IC.y, -0.25]), sir(11, (i) => rotunjit(0.88, 0.028, 0.23, 0.01, M.prelucrat, [IC.x, IC.y - 0.4 + i * 0.08, -0.25])), sir(30, (i) => cutie(0.006, 0.84, 0.215, M.aluminiu, [IC.x - 0.42 + i * 0.029, IC.y, -0.25])),
    [-1, 1].map((k) => [rotunjit(0.2, 0.98, 0.28, 0.07, M.aluminiu, [IC.x + k * 0.52, IC.y, -0.25]), cilindru(0.11, 0.12, M.aluminiu, [IC.x + k * 0.52, IC.y + 0.52, -0.25]), rotunjit(0.06, 0.95, 0.06, 0.01, M.otelInchis, [IC.x + k * 0.52, IC.y - 0.95, -0.25])]),
    cu('furtun', furtunul),
    strunjit([[0.115, -1.56], [0.15, -1.55], [0.15, -1.34], [0.13, -1.33]], M.aluminiu, [0, 2.12, -0.72], 'x'), rotunjit(0.13, 0.12, 0.12, 0.02, M.negru, [-1.45, 2.31, -0.72]),
    strunjit([[0, -1.34], [0.13, -1.34], [0.18, -1.26], [0.18, 1.1], [0.14, 1.19], [0, 1.2]], M.aluminiu, [0, 2.12, -0.72], 'x'), sir(5, (i) => cilindru(0.187, 0.03, M.aluminiu, [-1.1 + i * 0.52, 2.12, -0.72], 'x')),
    X.map((x) => { const a = x - SUPAPA; return [rotunjit(0.24, 0.2, 0.035, 0.015, M.aluminiu, [a, 1.14, -0.44]), tur(ADMISIE(a), 0.076, M.aluminiu)]; }),
    // Evacuarea: patru țevi care se strâng spre turbină, apoi toba.
    X.map((x) => { const a = x + SUPAPA; return [rotunjit(0.22, 0.2, 0.03, 0.012, M.otelInchis, [a, 1.1, -0.435]), tur(EVACUARE(a), 0.066, cald)]; }),
    tur(TOBA, 0.112, caldut), strunjit([[0.1, 2.16], [0.2, 2.22], [0.225, 2.3], [0.225, 2.7], [0.2, 2.78], [0.1, 2.84]], M.prelucrat, [0, -0.64, -0.2], 'x'), [2.3, 2.7].map((x) => inel(0.226, 0.012, M.prelucrat, [x, -0.64, -0.2], [0, P, 0])),
    strunjit([[0.085, 2.82], [0.085, 2.94], [0.11, 3.0], [0.11, 3.14], [0.092, 3.14], [0.092, 2.96], [0, 2.96]], copie(M.crom, { side: 2 }), [0, -0.64, -0.2], 'x'),
    // Benzina: rezervorul cu bușon, conducta, rampa și injectoarele.
    rotunjit(1.1, 0.5, 0.62, 0.1, M.negru, [-2.6, -0.62, -0.1]), cu('rezervor', () => rotunjit(0.7, 0.24, 0.012, 0.05, BENZINA_VIE, [-2.6, -0.68, 0.206])), rotunjit(0.76, 0.36, 0.01, 0.07, M.prelucrat, [-2.6, -0.62, 0.204]), [-0.3, 0.3].map((k) => rotunjit(0.05, 0.53, 0.65, 0.02, M.prelucrat, [-2.6 + k * 1.5, -0.62, -0.1])),
    tur([[-2.95, -0.4, -0.05], [-2.95, -0.22, -0.05], [-3.02, -0.1, 0]], 0.07, M.otelInchis), cu('rezervor', busonul),
    tur(BENZINA, 0.026, M.cupru), cilindru(0.042, 2.5, M.auriu, [-0.05, 1.82, -0.58], 'x'), X.map((x) => { const g = grup(cilindru(0.034, 0.16, M.galben, [0, -0.1, 0]), cilindru(0.022, 0.12, M.prelucrat, [0, -0.2, 0])); g.position.set(x - SUPAPA, 1.82, -0.58); g.rotation.x = 0.75; return g; }),
    // Demarorul stă pe carcasa cutiei, în dreptul coroanei.
    cilindru(0.13, 0.5, M.otelInchis, [1.92, -0.2, 0.49], 'x'), cilindru(0.138, 0.05, M.prelucrat, [2.16, -0.2, 0.49], 'x'), cilindru(0.115, 0.1, M.aluminiu, [1.64, -0.2, 0.49], 'x'), cilindru(0.065, 0.34, M.negru, [1.88, -0.01, 0.49], 'x'), surub(0.02, M.cupru, [2.06, -0.01, 0.49], [1, 0, 0]), rotunjit(0.12, 0.62, 0.12, 0.02, M.otelInchis, [1.95, -0.62, 0.45]),
    // Suportul expoziției.
    [-1, 1].map((k) => [rotunjit(0.16, 0.24, 0.6, 0.02, M.negru, [k * 1.0, -0.93, -0.26]), rotunjit(0.3, 0.05, 0.75, 0.015, M.negru, [k * 1.0, -1.03, -0.26])]), rotunjit(0.08, 1.8, 0.08, 0.015, M.negru, [2.3, -0.12, -0.42]), rotunjit(0.24, 0.05, 0.4, 0.01, M.negru, [2.3, 0.79, -0.24]), [2.36, 2.64].map((x) => rotunjit(0.05, 0.3, 0.3, 0.01, M.negru, [x, -0.95, -0.2])),
    rotunjit(0.06, 1.75, 0.06, 0.01, M.negru, [3.05, -0.1, -0.02]), inel(0.2, 0.018, M.negru, [3.05, y, 0], [0, P, 0])];
}

const GAZ = ['#7cc4ee', '#2f86d8', '#ff7a1e', '#8a8f94'].map((c) => new T.Color(c)), ALB = new T.Color('#fff3c4'), FUNINGINE = new T.Color('#4a4d50');

export function motorul(scoase = []) {
  // Țevile de evacuare se înroșesc cu cât merge mai tare.
  const cald = copie(M.rugina, { side: 2, emissive: new T.Color('#ff2402'), emissiveIntensity: 0 }), caldut = copie(cald, {}); // după turbină, gazele sunt mai reci
  const g = new T.Group(), fix = topeste(grup(blocul(), chiulasa())), jur = topeste(grup(restul(cald, caldut, scoase))), t = turbo(), ax = arborele(), came = axulCuCame();
  came.position.y = AXA_CAME;
  const F = [[0, 0, 0.09, 1], [0, AXA_CAME, 0.18, 0.5]];
  const distributie = F.map(([z, y, r]) => { const f = grup(topeste(fulie(r, 0.1, 'x', 0))); f.children[0].scale.x = -1; f.position.set(-1.5, y, z); return f; });
  const cureaua = peX(curea(F.map(([z, y, r]) => [z, y, r + 0.004]), 0.08), -1.5);
  const pinion = topeste(grup(cilindru(0.052, 0.08, M.prelucrat, [0, 0, 0], 'x'), deJur(10, 0.062, (a, b, q) => cutie(0.08, 0.03, 0.018, M.prelucrat, [0, a, b], [q, 0, 0])), cilindru(0.03, 0.24, M.prelucrat, [0.1, 0, 0], 'x')));
  pinion.position.set(1.62, -0.2, 0.49);
  // Peste o anumită turație, paletele se văd ca un disc.
  const cete = [[2.03, 0.15], [2.6, 0.16]].map(([x, r]) => { const o = corp(new T.CylinderGeometry(r, r, 0.1, 32), new T.MeshStandardMaterial({ color: '#c9cfd2', metalness: 0.9, roughness: 0.25, transparent: true, opacity: 0, depthWrite: false }), [x, TURBO.y, 0], [0, 0, P]); o.castShadow = false; return o; });
  const lumina = new T.PointLight('#ff9a3c', 0, 2.2, 1.6);
  const bloc = grup(fix, ax, came, distributie, cureaua, lumina);
  const cil = X.map((x, i) => {
    const p = pistonul(), b = biela(), v = [['trage', -1], ['scoate', 1]].map(([fel, k]) => { const s = supapa(k > 0), a = arcul(); s.position.x = a.position.x = x + k * SUPAPA; bloc.add(s, a); return { fel, s, a }; });
    const gaz = corp(new T.CylinderGeometry(0.247, 0.247, 1, 36), new T.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false, color: '#fff' }), [x, 0, 0]);
    gaz.castShadow = gaz.receiveShadow = false;
    gaz.renderOrder = 2;
    p.position.x = b.position.x = x;
    bloc.add(p, b, gaz);
    return { x, d: DEC[i], p, b, v, gaz };
  });
  g.add(bloc, jur, t.fix, t.roti, cete[0], cete[1], pinion);
  // Piesele pe care le mișcă rundele. Rezervorul are geam, iar benzina se vede urcând.
  const FEL = { filtru: () => filtrul(), murdar: () => filtrul(true), furtun: () => grup(furtunul()), fisa: () => fisa(X[1], M.rosu), cazuta: () => fisa(X[1], M.rosu, true) };
  const separate = Object.fromEntries(scoase.filter((k) => FEL[k]).map((k) => { const o = topeste(FEL[k]()); g.add(o); return [k, o]; }));
  let nivel = null;
  if (scoase.includes('rezervor')) {
    nivel = rotunjit(0.68, 0.3, 0.012, 0.03, BENZINA_VIE, [0, 0.15, 0]);
    const n = grup(nivel);
    n.position.set(-2.6, -0.77, 0.212);
    separate.buson = grup(busonul());
    g.add(cutie(0.7, 0.32, 0.01, GEAM_NEGRU, [-2.6, -0.62, 0.205]), n, separate.buson);
    nivel = n;
  }
  // Ce e mic și se mișcă nu face umbră: ar dubla desenările fără să se vadă.
  for (const o of [came, pinion, t.roti, ...distributie, ...cil.flatMap((c) => [c.b, ...c.v.flatMap((v) => [v.s, v.a])])]) o.traverse((q) => { q.castShadow = false; });
  return {
    g, bloc, piese: separate,
    // Cât de plin e rezervorul, 0…1.
    nivel(v) { nivel.scale.y = Math.max(0.03, v); },
    incalzeste(v) { cald.emissiveIntensity = 0.62 * v * v; caldut.emissiveIntensity = 0.13 * v * v; },
    // `u` = unghiul arborelui, în grade; `arde` = 0…1, cât de tare aprinde.
    // `doar`: arată ce e într-un singur cilindru, ca privirea să nu fugă la ceilalți.
    pune(u, arde, doar = -1) {
      ax.rotation.x = u * RAD;
      came.rotation.x = (u * RAD) / 2;
      distributie[0].rotation.x = u * RAD;
      distributie[1].rotation.x = (u * RAD) / 2;
      lumina.intensity = 0;
      for (const [i, c] of cil.entries()) {
        c.gaz.visible = doar < 0 || i === doar;
        const f = u + c.d, sus = inaltimePiston(f, M4.r, M4.l);
        c.p.position.y = c.b.position.y = sus;
        c.b.rotation.x = -Math.asin((M4.r * Math.sin(f * RAD)) / M4.l);
        for (const { fel, s, a } of c.v) { const h = ridicare(unghiCama(f, fel)); s.position.y = -h; a.scale.y = 1 - h / ARC_LUNG; }
        const jos = sus + M4.cap, h = Math.max(0.01, M4.scaun - jos), t4 = timp(f), prin = (((f % 180) + 180) % 180) / 180, m = c.gaz.material;
        c.gaz.scale.y = h;
        c.gaz.position.y = jos + h / 2;
        if (t4 === 2 && arde > 0.02 && c.gaz.visible) {
          // Aprinderea: alb orbitor, apoi portocaliu care se stinge cât împinge pistonul.
          const tare = Math.pow(1 - prin, 1.4);
          m.color.copy(GAZ[2]).lerp(ALB, tare ** 3);
          m.opacity = 0.22 + 0.7 * tare * (0.55 + 0.45 * arde);
          lumina.position.set(c.x, jos + h / 2, 0.3);
          lumina.intensity = 3.2 * tare * (0.35 + arde);
        } else { m.color.copy(GAZ[arde > 0.02 ? t4 : [0, 1, 1, 0][t4]]); m.opacity = [0.2, 0.2 + 0.25 * prin, 0.3, 0.34][t4]; if (doar >= 0 && t4 === 3 && arde) { m.color.copy(FUNINGINE); m.opacity = 0.62; } }
      }
    },
    turbina(a, iute) { t.roti.rotation.x = a; cete.forEach((o) => { o.material.opacity = 0.55 * iute; }); },
    // Pinionul iese și prinde coroana doar cât pornește.
    demaror(prins, a) { pinion.position.x = 1.62 - 0.15 * prins; pinion.rotation.x = a; },
    teava: new T.Vector3(3.16, -0.64, -0.2),
  };
}

// Bordul: butonul START, turometrul și pedala. Stau în fața camerei, la distanța `Z`.
export const Z = -3;
export const BORD = { start: [-0.66, -0.6], cadran: [0, -0.585], frana: [0.27, -0.585], pedala: [0.62, -0.57] };
const CADRAN_CU_FRANA = [-0.17, -0.585]; // face loc pedalei de frână
const textura = (n, deseneaza) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); deseneaza(x, n / 2); const t = new T.CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
export function bordul(cuFrana) {
  const g = new T.Group(), disc = (r, tex, plus) => corp(new T.CircleGeometry(r, 64), new T.MeshStandardMaterial({ map: tex, roughness: 0.5, metalness: 0, ...plus }));
  const panou = rotunjit(3.9, 0.36, 0.06, 0.03, copie(M.negru, { roughness: 0.42 }), [0, -0.8, Z - 0.3], [-0.2, 0, 0]);
  // Buton
  const inelLumina = new T.MeshStandardMaterial({ color: '#200', emissive: '#ff2a12', emissiveIntensity: 1 });
  const capac = grup(strunjit([[0, 0.035], [0.075, 0.035], [0.09, 0.028], [0.094, 0.01], [0.094, 0]], copie(M.rosu, { roughness: 0.25 }), [0, 0, 0], 'z', 48), (() => { const o = disc(0.07, textura(256, (x, r) => { x.fillStyle = '#b8150e'; x.fillRect(-r, -r, 2 * r, 2 * r); x.fillStyle = x.strokeStyle = '#fff'; x.textAlign = 'center'; x.font = `700 ${r * 0.36}px -apple-system, Helvetica, sans-serif`; x.fillText('START', 0, r * 0.4); x.font = `600 ${r * 0.2}px -apple-system, Helvetica, sans-serif`; x.fillText('ENGINE', 0, r * 0.66); x.lineWidth = r * 0.09; x.lineCap = 'round'; x.beginPath(); x.arc(0, -r * 0.3, r * 0.26, -1.05, 4.19); x.moveTo(0, -r * 0.66); x.lineTo(0, -r * 0.36); x.stroke(); })); o.position.z = 0.0355; o.castShadow = false; return o; })());
  const buton = grup(strunjit([[0.098, 0], [0.098, 0.012], [0.125, 0.02], [0.14, 0.012], [0.145, 0]], copie(M.crom, { side: 2 }), [0, 0, 0], 'z', 56), inel(0.1015, 0.0045, inelLumina, [0, 0, 0.014]), capac);
  buton.position.set(...BORD.start, Z);
  // Turometru: 0–8, roșu de la 6,5.
  const unghi = (mii) => (225 - (mii / 8) * 270) * RAD;
  const fata = disc(0.158, textura(512, (x, r) => {
    x.fillStyle = '#0c0e10'; x.fillRect(-r, -r, 2 * r, 2 * r);
    x.lineWidth = r * 0.07; x.strokeStyle = '#d4170c'; x.beginPath(); x.arc(0, 0, r * 0.88, -unghi(6.5), -unghi(8)); x.stroke();
    for (let i = 0; i <= 40; i++) { const a = unghi(i / 5), mare = i % 5 === 0; x.strokeStyle = i >= 33 ? '#ff5a48' : '#f2f2ee'; x.lineWidth = r * (mare ? 0.03 : 0.012); x.beginPath(); x.moveTo(r * 0.92 * Math.cos(a), -r * 0.92 * Math.sin(a)); x.lineTo(r * (mare ? 0.76 : 0.83) * Math.cos(a), -r * (mare ? 0.76 : 0.83) * Math.sin(a)); x.stroke(); }
    x.fillStyle = '#f2f2ee'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `600 ${r * 0.2}px -apple-system, Helvetica, sans-serif`;
    for (let i = 0; i <= 8; i++) { const a = unghi(i); x.fillText(i, r * 0.6 * Math.cos(a), -r * 0.6 * Math.sin(a)); }
    x.fillStyle = '#8b9296'; x.font = `500 ${r * 0.09}px -apple-system, Helvetica, sans-serif`; x.fillText('x1000 r/min', 0, r * 0.42);
  }), { emissive: '#ffffff', emissiveIntensity: 0.25 });
  fata.material.emissiveMap = fata.material.map;
  const ac = grup(rotunjit(0.135, 0.007, 0.004, 0.002, new T.MeshStandardMaterial({ color: '#ff3a1c', emissive: '#ff2a10', emissiveIntensity: 0.9 }), [0.048, 0, 0.012]), cilindru(0.018, 0.014, M.lucios, [0, 0, 0.012], 'z'));
  const cadran = grup(strunjit([[0.156, 0], [0.156, 0.02], [0.172, 0.026], [0.182, 0.014], [0.184, 0]], copie(M.crom, { side: 2 }), [0, 0, 0], 'z', 64), fata, ac);
  cadran.position.set(...(cuFrana ? CADRAN_CU_FRANA : BORD.cadran), Z);
  // Pedala de aluminiu, cu crampoane de cauciuc; se apleacă din balamaua de jos.
  const pedala = (h, loc, ...piese) => { const g = grup(topeste(grup(piese))); g.position.set(loc[0], loc[1] - h, Z + 0.02); return g; };
  const brat = pedala(0.16, BORD.pedala, rotunjit(0.17, 0.3, 0.02, 0.03, M.prelucrat, [0, 0.16, 0]), sir(5, (i) => rotunjit(0.12, 0.024, 0.014, 0.01, M.cauciuc, [0, 0.06 + i * 0.05, 0.013])), [-1, 1].map((k) => sir(2, (i) => cilindru(0.007, 0.006, M.otelInchis, [k * 0.07, 0.035 + i * 0.25, 0.011], 'z'))), cilindru(0.014, 0.2, M.otelInchis, [0, 0, -0.01], 'x'));
  // Frâna e mai lată și mai joasă decât accelerația, ca la mașină, și stă în stânga ei.
  const frana = cuFrana && pedala(0.11, BORD.frana, rotunjit(0.27, 0.2, 0.022, 0.035, M.prelucrat, [0, 0.12, 0]), sir(4, (i) => rotunjit(0.21, 0.024, 0.014, 0.01, M.cauciuc, [0, 0.06 + i * 0.04, 0.014])), cilindru(0.016, 0.16, M.otelInchis, [0, -0.02, -0.01], 'y'));
  if (frana) g.add(frana);
  g.add(panou, buton, cadran, brat);
  g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = false; o.renderOrder = 5; });
  return {
    g,
    arata(n, gaz, apasat, culoare, franeaza = 0) {
      ac.rotation.z = unghi(Math.max(0, Math.min(8, n / 1000)));
      brat.rotation.x = -0.1 - 0.62 * gaz;
      if (frana) frana.rotation.x = -0.1 - 0.55 * franeaza;
      capac.position.z = -0.018 * apasat;
      inelLumina.emissive.set(culoare);
    },
    // La rundele cu tavă, ce nu e încă de folosit stă sub marginea ecranului: 0 = ascuns, 1 = la locul lui.
    coboara({ start, gaz }) {
      buton.position.y = BORD.start[1] - 0.6 * (1 - start);
      cadran.position.y = BORD.cadran[1] - 0.6 * (1 - gaz);
      brat.position.y = BORD.pedala[1] - 0.16 - 0.6 * (1 - gaz);
    },
    pulsLumina(v) { inelLumina.emissiveIntensity = v; },
  };
}
