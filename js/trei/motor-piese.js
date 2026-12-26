// Motorul turbo cu patru cilindri, secționat ca la muzeu: jumătatea din față lipsește, iar tăieturile sunt vopsite roșu.
// O culoare pentru fiecare circuit: apa e albastră, aerul deschis (cu furtunuri negre), benzina aurie, gazele arse ruginii.
// Cilindrii stau de-a lungul lui x, tăietura e la z = 0, arborele cotit la y = 0. Măsurile vin din `M4` (js/turatie.js).
import * as T from '../../lib/three.min.js';
import { M, corp, cutie, rotunjit, cilindru, inel, strunjit, teava, profil, surub, grup, sir, deJur, plasa, suprafata, topeste } from './unelte.js';
import { curea, fulie, colier } from './motoare.js';
import { M4, CAMA, ridicare, unghiCama } from '../turatie.js';
import { DECALAJE, inaltimePiston, timp } from '../cilindru.js';

const RAD = Math.PI / 180, P = Math.PI / 2, DEC = DECALAJE[4];
const X = sir(4, (i) => (i - 1.5) * M4.pas), LAGARE = sir(5, (i) => (i - 2) * M4.pas), LAT = 2.74;
const BLOC = M4.r + M4.l + M4.cap + 0.01, SUS = 1.34, AXA_CAME = 1.62, SUPAPA = 0.115;
// Cureaua stă la distanță de bloc: între ele se văd pompa de apă și termostatul, cu furtunurile lor.
const X_CUREA = -1.75, POMPA = { y: 0.5, z: -0.22, r: 0.13 };

export const TURBO = { x: 2.3, y: 1.02 };

const copie = (m, plus) => Object.assign(m.clone(), plus);
const vopsea = (color, plus) => copie(M.portocaliu, { roughness: 0.45, ...plus, color: new T.Color(color) });
// Tăietura metalului se vede frezată; roșu rămâne doar pe marginile subțiri, ca la motoarele din muzee.
export const TAIAT = vopsea('#a51a10'), FREZAT = copie(M.prelucrat, { color: new T.Color('#c3c8ca'), metalness: 0.75, roughness: 0.46 }), ALBASTRU = vopsea('#1d5fa8'), OXID = vopsea('#7a3a20'), AER = vopsea('#d3e4ec'), FURTUN_AER = vopsea('#1d2023', { roughness: 0.5 }), FURTUN_APA = vopsea('#1b4f9c', { roughness: 0.42 }), ROSU_FILTRU = vopsea('#a3140f', { roughness: 0.9, side: 2 });
const NOROI = vopsea('#5a3d22', { roughness: 0.95, side: 2 }), FRUNZA = vopsea('#7d8f2e', { roughness: 0.8 }), BENZINA_VIE = vopsea('#c98a1a', { roughness: 0.12 }), GEAM_NEGRU = vopsea('#17120a', { roughness: 0.2 });
const TURNAT = copie(M.aluminiu, { side: 2 }), LUCIOS = copie(M.prelucrat, { side: 2 }), FONTA = copie(M.fier, { side: 2, color: new T.Color('#4b4743') }), NEGRU = copie(M.negru, { side: 2 }), PALETA = copie(M.prelucrat, { side: 2, roughness: 0.22 });

// Siluetă desenată în (z, y), trasă de-a lungul motorului.
const peX = (o, x = 0) => { o.rotation.y = -P; o.position.x = x; return o; };
const taietura = (l, h, x, y, m = TAIAT) => cutie(l, h, 0.008, m, [x, y, 0.002]);
// Jumătatea din spate a unei piese strunjite în jurul lui x sau y.
export function jumatate(puncte, m, loc, axa = 'x', laturi = 40) {
  const o = corp(new T.LatheGeometry(puncte.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), laturi, P, Math.PI), m, loc);
  if (axa === 'x') o.rotation.z = -P;
  return o;
}

// `camasa`: vopseaua cămășilor de apă; `cuUlei`: baia e plină de la început.
function blocul(camasa, cuUlei) {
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
    sir(5, (i) => { const a = stalpi[2 * i], b = stalpi[2 * i + 1], x = (a + b) / 2; return [taietura(b - a, h, x, 0.3 + h / 2, FREZAT), rotunjit(0.05, h * 0.62, 0.012, 0.024, camasa, [x, 0.3 + h * 0.56, 0.004])]; }),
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
    cuUlei ? [cutie(LAT - 0.1, 0.004, 0.5, copie(M.auriu, { color: new T.Color('#5d3a08'), roughness: 0.06, metalness: 0.35 }), [0, -0.63, -0.25]), cutie(LAT - 0.1, 0.14, 0.006, vopsea('#6b430b', { roughness: 0.1 }), [0, -0.7, -0.004])] : []];
}

const capacUlei = () => cilindru(0.09, 0.05, M.lucios, GURA_ULEI.toArray());
export function chiulasa(cuCapac, xs = X, lat = LAT, lagare = LAGARE, bujii = true) {
  const contur = (s) => {
    s.moveTo(-lat / 2, BLOC);
    xs.forEach((x) => {
      s.lineTo(x - 0.25, BLOC); s.lineTo(x - 0.25, M4.scaun);
      for (const k of [-1, 1]) { const a = x + k * SUPAPA; s.lineTo(a - 0.078, M4.scaun); s.lineTo(a - 0.078, 1.12); s.absarc(a, 1.12, 0.078, Math.PI, 0, true); s.lineTo(a + 0.078, M4.scaun); }
      s.lineTo(x + 0.25, M4.scaun); s.lineTo(x + 0.25, BLOC);
    });
    s.lineTo(lat / 2, BLOC); s.lineTo(lat / 2, SUS); s.lineTo(-lat / 2, SUS); s.closePath();
  };
  const masiv = profil(contur, 0.42, TURNAT, 0), fata = profil(contur, 0.008, FREZAT, 0);
  masiv.position.z = -0.211;
  return [masiv, fata, cutie(lat, 0.02, 0.44, M.otelInchis, [0, BLOC, -0.225]),
    // Canalele: deschis pe unde intră aerul, ars pe unde ies gazele.
    xs.map((x) => [[-1, AER], [1, OXID]].map(([k, m]) => cutie(0.156, 0.18, 0.02, m, [x + k * SUPAPA, 1.11, -0.24]))),
    // Bujia cu porțelanul ei, piulița și fișa.
    !bujii ? [] : xs.map((x, i) => [strunjit([[0, 0.99], [0.008, 0.99], [0.008, 1.02], [0.026, 1.025], [0.026, 1.13], [0.034, 1.13], [0.034, 1.17], [0.022, 1.18], [0.02, 1.35], [0, 1.36]], M.portelan, [x, 0, 0.012], 'y', 20), cilindru(0.027, 0.1, M.prelucrat, [x, 1.075, 0.012]), cilindru(0.044, 0.05, M.prelucrat, [x, 1.15, 0.012], 'y', 0.044, 6),
      i === 1 ? [] : fisa(x)]),
    lagare.map((x) => [rotunjit(0.1, 0.3, 0.16, 0.02, TURNAT, [x, 1.47, -0.1]), taietura(0.1, 0.2, x, 1.43, FREZAT)]),
    peX(profil((s) => { s.moveTo(-0.4, SUS); s.lineTo(-0.4, 1.66); s.quadraticCurveTo(-0.38, 1.84, -0.16, 1.86); s.lineTo(0, 1.86); s.lineTo(0, 1.825); s.lineTo(-0.16, 1.825); s.quadraticCurveTo(-0.345, 1.81, -0.36, 1.66); s.lineTo(-0.36, SUS); s.closePath(); }, lat, NEGRU, 0)),
    taietura(lat, 0.035, 0, 1.8425), sir(Math.round(lat * 2.2), (i) => surub(0.022, M.prelucrat, [0.12 - lat / 2 + i * 0.5, 1.86, -0.1])), cuCapac ? capacUlei() : []];
}

// Arborele cotit, cu contragreutăți. Se rotește în jurul lui x.
function arborele() {
  const capete = [X_CUREA - 0.07, ...X.flatMap((x) => [x - 0.09, x + 0.09]), 1.5];
  const brat = () => profil((s) => { s.absarc(0, M4.r, 0.088, 0, Math.PI, false); s.lineTo(-0.115, -0.02); s.lineTo(-0.25, -0.1); s.absarc(0, 0, 0.275, Math.PI + 0.38, 2 * Math.PI - 0.38, false); s.lineTo(0.115, -0.02); s.closePath(); }, 0.055, M.otelInchis, 0.008, 2);
  return topeste(grup(
    sir(5, (i) => { const a = capete[2 * i], b = capete[2 * i + 1]; return cilindru(0.078, b - a, M.prelucrat, [(a + b) / 2, 0, 0], 'x'); }),
    X.map((x, i) => { const g = grup(cilindru(0.058, 0.16, M.prelucrat, [x, M4.r, 0], 'x'), [-1, 1].map((k) => peX(brat(), x + k * 0.105))); g.rotation.x = DEC[i] * RAD; return g; }),
    // Volanta, cu coroana dințată pe care o prinde demarorul.
    strunjit([[0, 1.42], [0.2, 1.42], [0.22, 1.44], [0.4, 1.44], [0.42, 1.42], [0.445, 1.42], [0.445, 1.52], [0.3, 1.52], [0.28, 1.5], [0, 1.5]], M.prelucrat, [0, 0, 0], 'x', 64), deJur(72, 0.452, (a, b, t) => cutie(0.06, 0.03, 0.018, M.otelInchis, [1.47, a, b], [t, 0, 0])), deJur(6, 0.13, (a, b) => surub(0.026, M.otelInchis, [1.5, a, b], [1, 0, 0]))));
}

export function pistonul() {
  const canale = sir(3, (i) => { const y = 0.118 - i * 0.034; return [[0.236, y], [0.236, y - 0.013], [0.244, y - 0.013], [0.244, y - 0.021]]; }).flat();
  return topeste(grup(strunjit([[0, M4.cap - 0.012], [0.12, M4.cap - 0.012], [0.15, M4.cap], [0.238, M4.cap], [0.244, M4.cap - 0.006], ...canale, [0.244, -0.13], [0.2, -0.13], [0, 0.03]].reverse(), M.prelucrat, [0, 0, 0], 'y', 48),
    sir(2, (i) => cilindru(0.2455, 0.01, M.otelInchis, [0, 0.1115 - i * 0.034, 0], 'y', 0.2455, 48))));
}
export const biela = () => topeste(grup(rotunjit(0.055, M4.l - 0.12, 0.1, 0.02, M.fier, [0, -M4.l / 2, 0]), rotunjit(0.075, M4.l - 0.2, 0.03, 0.01, M.fier, [0, -M4.l / 2, 0]),
  cilindru(0.052, 0.12, M.prelucrat, [0, 0, 0], 'x'), inel(0.075, 0.032, M.fier, [0, -M4.l, 0], [0, P, 0]), cilindru(0.1, 0.09, M.fier, [0, -M4.l, 0], 'x'), [-1, 1].map((k) => surub(0.018, M.prelucrat, [0, -M4.l - 0.03, k * 0.1], [0, -1, 0]))));
export const supapa = (cald) => topeste(grup(strunjit([[0, 0], [0.076, 0], [0.076, 0.01], [0.03, 0.035], [0.014, 0.07], [0.013, 0.47], [0, 0.47]], cald ? OXID : LUCIOS, [0, M4.scaun - M4.disc, 0], 'y', 28), cilindru(0.05, 0.014, M.prelucrat, [0, 1.495, 0]), cilindru(0.044, 0.055, M.prelucrat, [0, 1.522, 0])));
const ARC_JOS = SUS + 0.01, ARC_LUNG = 1.49 - ARC_JOS;
export const arcul = () => { const o = teava(sir(49, (i) => { const a = (i / 48) * 5 * 2 * Math.PI; return [0.042 * Math.cos(a), (i / 48) * ARC_LUNG, 0.042 * Math.sin(a)]; }), 0.0065, M.otelInchis, 90, 6); o.position.y = ARC_JOS; return o; };

export function axulCuCame(xs = X, dec = DEC, st = X_CUREA - 0.07, dr = LAT / 2 + 0.05) {
  const { baza, varf, brat } = CAMA, u = Math.acos((baza - varf) / brat);
  // Cercul de bază și vârful, legate prin tangente; vârful privește în jos.
  const cama = () => profil((s) => { s.absarc(0, 0, baza, -P + u, 1.5 * Math.PI - u, false); s.absarc(0, -brat, varf, 1.5 * Math.PI - u, 1.5 * Math.PI + u, false); s.closePath(); }, 0.085, M.prelucrat, 0);
  return topeste(grup(cilindru(0.042, dr - st, M.prelucrat, [(dr + st) / 2, 0, 0], 'x'),
    xs.flatMap((x, i) => [['trage', -1], ['scoate', 1]].map(([fel, k]) => { const g = grup(peX(cama(), x + k * SUPAPA)); g.rotation.x = unghiCama(dec[i], fel); return g; }))));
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
// `jos`: capătul gros e jos, deci gazele urcă prin spate.
function melcul(R, gros, m, jos) {
  const N = 26, L = 18, r = (f) => gros * (0.45 + 0.55 * f), puncte = [];
  for (let i = 0; i < N; i++) { const f = i / (N - 1), a = Math.PI * (1 - f), c = R + r(f) * 0.8; for (let j = 0; j < L; j++) { const b = (j / (L - 1)) * 2 * Math.PI, d = c + r(f) * Math.cos(b); puncte.push([r(f) * Math.sin(b), (jos ? -1 : 1) * d * Math.cos(a), -d * Math.sin(a)]); } }
  return [suprafata({ puncte, fete: plasa(N, L, jos) }, m), [[1, jos ? -1 : 1], [0, jos ? 1 : -1]].map(([f, k]) => corp(new T.TorusGeometry(r(f), 0.014, 8, 28), TAIAT, [0, k * (R + r(f) * 0.8), 0]))];
}
function turbo() {
  const { y } = TURBO, cald = 2.03, rece = 2.6;
  const roti = grup(cilindru(0.022, 0.66, M.prelucrat, [2.31, 0, 0], 'x'), (() => { const g = rotor(11, 0.13, 0.17, 0.16, 1); g.position.x = cald; return g; })(), (() => { const g = rotor(12, 0.12, 0.19, 0.17, -1); g.position.x = rece; return g; })());
  roti.position.y = y;
  const fix = grup(melcul(0.2, 0.13, FONTA, true).flat().map((o) => { o.position.x += cald; return o; }), melcul(0.22, 0.12, TURNAT).flat().map((o) => { o.position.x += rece - 0.02; return o; }),
    // Carcasa lagărului, între cele două roți, și gurile.
    jumatate([[0.2, 2.14], [0.2, 2.17], [0.11, 2.19], [0.1, 2.3], [0.11, 2.42], [0.22, 2.45], [0.22, 2.49], [0.05, 2.49], [0.05, 2.14], [0.2, 2.14]], FONTA, [0, 0, 0]), jumatate([[0.13, 1.96], [0.13, 1.84], [0.155, 1.84], [0.155, 1.97]], FONTA, [0, 0, 0]),
    jumatate([[0.128, 2.62], [0.128, 2.7], [0.17, 2.84], [0.185, 2.84], [0.185, 2.82], [0.145, 2.68], [0.145, 2.62]], TURNAT, [0, 0, 0]), deJur(8, 0.21, (a, b) => (b < 0 ? surub(0.014, M.prelucrat, [2.5, a, b], [1, 0, 0]) : [])));
  fix.position.y = y;
  return { fix, roti };
}

// Drumurile prin țevi; pe ele curg și bobițele (motor-curge.js). Circuitele nu se ating și, din față, niciunul nu trece prin dreptul
// curelei, volantei sau demarorului (testat): altfel pare că intră în ele.
// Aerul: compresor, răcitorul de aer, clapeta, galeria. Totul în dreapta și sus.
const REFULARE = [[2.58, 1.02, -0.3], [2.58, 1.28, -0.34], [2.7, 1.44, -0.5], [2.92, 1.5, -0.68], [2.99, 1.72, -0.72]];
const FURTUN = [[1.95, 1.86, -0.72], [1.8, 1.88, -0.72], [1.66, 1.99, -0.72], [1.52, 2.1, -0.72], [1.36, 2.12, -0.72]];
const ADMISIE = (x) => [[x, 1.14, -0.42], [x, 1.22, -0.62], [x, 1.5, -0.84], [x, 1.8, -0.84], [x, 2.02, -0.74]];
// Gazele: patru țevi într-una singură, care urcă prin spate în turbină; de la turbină, toba.
const EVACUARE = (a) => [[a, 1.1, -0.42], [a + 0.04, 1.02, -0.62], [a * 0.75 + 0.5, 0.74, -0.76], [1.62, 0.56, -0.72], [1.9, 0.6, -0.56], [2.03, 0.78, -0.36], [2.03, 1.0, -0.29]];
const TOBA = [[1.86, TURBO.y, -0.02], [1.74, TURBO.y - 0.02, -0.06], [1.7, 0.78, -0.12], [1.86, 0.5, -0.17], [2.14, 0.33, -0.3], [2.34, 0.14, -0.47], [2.4, -0.2, -0.52], [2.46, -0.52, -0.46], [2.7, -0.64, -0.36]];
// Benzina: pe sub motor, ca la mașină, apoi în sus prin spate, până la rampă.
const BENZINA = [[-2.06, -0.55, -0.2], [-1.9, -0.62, -0.15], [-1.72, -0.9, -0.06], [-1.45, -0.96, -0.1], [-1.25, -0.95, -0.35], [-1.06, -0.92, -0.64], [-0.965, -0.7, -0.68], [-0.965, 0.4, -0.62], [-0.965, 1.65, -0.6], [-0.965, 1.82, -0.58]];
// Apa: din chiulasă în radiator, pe deasupra curelei; din radiator la pompă, pe sub ea.
const APA_CALDA = [[-1.54, 1.28, -0.27], [-1.54, 1.7, -0.3], [-1.62, 1.97, -0.3], [-1.85, 2.06, -0.28], [-2.1, 1.96, -0.26], [-2.2, 1.7, -0.25], [-2.2, 1.44, -0.25]];
const APA_RECE = [[-2.14, 0.36, -0.25], [-2.15, 0.06, -0.26], [-2.1, -0.17, -0.28], [-1.98, -0.31, -0.28], [-1.8, -0.37, -0.28], [-1.62, -0.27, -0.28], [-1.54, 0.02, -0.27], [-1.54, 0.38, -0.24]];
// Uleiul: sorbul din baie, pompa, conducta de pe sub lagăre; de acolo, prin canalele din pereți, la arbore și la axul cu came.
const POMPA_ULEI = { x: -0.33, y: -0.53, z: -0.13 }, CANALE = LAGARE.map((x, i) => (i === 0 ? -1.355 : i === 4 ? 1.355 : x + 0.04));
const SORB = [[POMPA_ULEI.x, -0.73, POMPA_ULEI.z], [POMPA_ULEI.x, -0.62, POMPA_ULEI.z]], RAMPA_ULEI = [[-1.36, -0.39, -0.1], [-0.4, -0.39, -0.1], [0.4, -0.39, -0.1], [1.36, -0.39, -0.1]];
export const DRUMURI = {
  aer: X.map((x) => [[4.1, TURBO.y, 0.1], [3.3, TURBO.y, 0], [2.72, TURBO.y, -0.05], ...REFULARE, [2.94, 1.96, -0.72], [2.5, 1.98, -0.72], [2.1, 1.92, -0.72], ...FURTUN, [Math.max(x - SUPAPA + 0.12, 1.1 - (0.99 - x) * 0.9), 2.12, -0.72], ...ADMISIE(x - SUPAPA).reverse()]),
  gaze: X.map((x) => [...EVACUARE(x + SUPAPA), ...TOBA, [3.52, -0.64, -0.36]]),
  benzina: X.map((x) => [...BENZINA, [x - SUPAPA + (x < -0.9 ? 0.04 : -0.06), 1.82, -0.58], [x - SUPAPA, 1.74, -0.65], [x - SUPAPA, 1.58, -0.8], [x - SUPAPA, 1.3, -0.72], [x - SUPAPA, 1.14, -0.44]]),
  ulei: CANALE.map((x) => [...SORB, [POMPA_ULEI.x, -0.48, -0.12], [POMPA_ULEI.x + 0.12 * Math.sign(x), -0.395, -0.1], [(x + POMPA_ULEI.x) / 2, -0.39, -0.1], [x - 0.06 * Math.sign(x), -0.38, -0.09], [x, -0.26, -0.02], [x, 0.3, 0], [x, 0.9, 0], [x, 1.52, 0]]),
  // Apa merge în cerc: pompă, bloc, chiulasă, radiator și înapoi. În bloc o arătăm doar în primul perete,
  // prin cămașa albastră: bobițele se văd prin metal, iar peste cilindri s-ar amesteca cu aerul.
  apa: [-2.35, -2.85].map((rad) => [[-1.5, 0.5, -0.24], [-1.36, 0.52, -0.1], [-1.31, 0.64, 0], [-1.31, 0.9, 0], [-1.33, 1.14, -0.1], [-1.46, 1.23, -0.24], ...APA_CALDA, [rad, 1.36, -0.25], [rad, 0.9, -0.25], [rad, 0.46, -0.25], ...APA_RECE, [-1.5, 0.5, -0.24]]),
};
// Țevile, cu raza și circuitul fiecăreia: din ele se desenează și cu ele se verifică trasele.
export const CONDUCTE = [
  { circuit: 'aer', r: 0.095, p: REFULARE }, { circuit: 'aer', r: 0.112, p: FURTUN }, ...X.map((x) => ({ circuit: 'aer', r: 0.076, p: ADMISIE(x - SUPAPA) })),
  ...X.map((x) => ({ circuit: 'gaze', r: 0.066, p: EVACUARE(x + SUPAPA) })), { circuit: 'toba', r: 0.112, p: TOBA },
  { circuit: 'benzina', r: 0.026, p: BENZINA }, { circuit: 'apa', r: 0.068, p: APA_CALDA }, { circuit: 'apa', r: 0.068, p: APA_RECE },
  { circuit: 'ulei', r: 0.028, p: SORB }, { circuit: 'ulei', r: 0.026, p: RAMPA_ULEI },
];
// Ce se învârte lângă țevi: [centru, jumătăți de laturi].
export const FERITE = { curea: [[X_CUREA, 0.96, -0.08], [0.05, 0.86, 0.28]], fulia: [[X_CUREA - 0.01, 0, 0], [0.07, 0.12, 0.12]], volanta: [[1.48, 0, 0], [0.07, 0.48, 0.48]], demaror: [[1.82, -0.14, 0.49], [0.24, 0.21, 0.14]] };
export const GURA = new T.Vector3(-3.04, -0.02, 0.01); // pe unde se toarnă benzina
export const GURA_ULEI = new T.Vector3(0.66, 1.88, -0.2), GURA_APA = new T.Vector3(-2.95, 1.54, -0.25);
export const LOCURI = { filtru: new T.Vector3(3.25, TURBO.y, 0), furtun: new T.Vector3(1.66, 1.99, -0.72), fisa: new T.Vector3(X[1], 1.62, -0.1), murdar: new T.Vector3(3.25, TURBO.y, 0) };

function filtrul(murdar) {
  const pliuri = (r, n, x0, x1, r1) => { // conic, cu pliuri
    const puncte = [];
    for (const [x, q] of [[x0, r], [x1, r1]]) for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * 2 * Math.PI, d = q * (i % 2 ? 1 : 0.87); puncte.push([x, d * Math.cos(a), d * Math.sin(a)]); }
    return suprafata({ puncte, fete: plasa(2, n * 2 + 1) }, murdar ? NOROI : ROSU_FILTRU);
  };
  const o = grup(pliuri(0.29, 34, 3.12, 3.52, 0.22), strunjit([[0.16, 3.04], [0.3, 3.06], [0.31, 3.09], [0.31, 3.14], [0.2, 3.14]], M.cauciuc, [0, 0, 0], 'x'), strunjit([[0, 3.5], [0.23, 3.5], [0.235, 3.53], [0.2, 3.57], [0, 3.57]], murdar ? NOROI : M.crom, [0, 0, 0], 'x'), cilindru(0.168, 0.26, FURTUN_AER, [2.95, 0, 0], 'x'), colier(0.17, [2.87, 0, 0]), colier(0.17, [3.02, 0, 0]),
    // Înfundat: bulgări de noroi și frunze lipite pe pliuri.
    murdar ? sir(34, (i) => { const f = (i * 0.618) % 1, a = i * 2.4, q = 0.28 - 0.07 * f; return corp(new T.SphereGeometry(0.05 + 0.04 * ((i * 0.37) % 1), 9, 6), NOROI, [3.12 + 0.42 * f, q * Math.cos(a), q * Math.sin(a)]); }) : [],
    murdar ? sir(7, (i) => { const a = i * 0.9 - 0.4, f = (i * 0.4) % 1; const o = corp(new T.SphereGeometry(0.085, 10, 6), FRUNZA, [3.16 + 0.34 * f, 0.31 * Math.sin(a - 1), 0.31 * Math.cos(a - 1)], [1 - a, 0, i]); o.scale.set(1, 0.55, 0.12); return o; }) : []);
  o.position.y = TURBO.y;
  return grup(o);
}
// Fișa bujiei: capacul roșu și firul ei; `cazuta` = scoasă de pe bujie, atârnă în față.
const fisa = (x, m, cazuta) => { const p = cazuta ? [[x + 0.33, 1.34, 0.42], [x + 0.32, 1.62, 0.46], [x + 0.16, 1.92, 0.2], [x + 0.02, 1.84, -0.24]] : [[x, 1.34, 0.01], [x, 1.45, -0.04], [x, 1.62, -0.2], [x + 0.02, 1.84, -0.24]]; return grup(teava(p, cazuta ? 0.034 : 0.024, M.negru, 20, 10), m ? (cazuta ? [cilindru(0.065, 0.2, m, [x + 0.33, 1.28, 0.42]), cilindru(0.078, 0.04, m, [x + 0.33, 1.19, 0.42])] : [cilindru(0.042, 0.15, m, [x, 1.35, 0.012]), cilindru(0.05, 0.03, m, [x, 1.29, 0.012])]) : []); };

const furtunul = () => [teava(FURTUN, 0.112, FURTUN_AER, 60, 20), colier(0.114, [1.42, 2.118, -0.72]), colier(0.114, [1.9, 1.862, -0.72])], busonul = () => cilindru(0.1, 0.07, M.rosu, [-3.04, -0.06, 0.01]);

const capacApa = () => [strunjit([[0, 0.05], [0.1, 0.05], [0.115, 0.035], [0.115, 0]].reverse(), M.prelucrat, [-2.95, 1.51, -0.25]), rotunjit(0.26, 0.022, 0.05, 0.01, M.prelucrat, [-2.95, 1.565, -0.25])];

// Ce duce aer, gaze și benzină în jurul motorului. `scoase`: piesele care rămân separate, ca rundele să le poată mișca.
function restul(cald, caldut, scoase, apaCalda, apaRece) {
  const cu = (nume, piesa) => (scoase.includes(nume) ? [] : piesa());
  const tur = (p, r, m) => teava(p, r, m, 60, 20), { y } = TURBO;
  const IC = { x: 2.52, y: 1.98, z: -0.72 }, RAD = { x: -2.62, y: 0.9, z: -0.25 };
  return [cu('filtru', () => filtrul()), cu('fisa', () => fisa(X[1])),
    // Aerul comprimat: în sus, prin răcitorul de aer (doar aluminiu, fără apă), apoi la clapetă și în galerie.
    tur(REFULARE, 0.095, M.prelucrat), tur(REFULARE.slice(-3).map(([a, b, c], i) => (i ? [a, b, c] : [2.76, 1.46, -0.56])), 0.108, FURTUN_AER),
    rotunjit(0.78, 0.54, 0.2, 0.02, M.aluminiu, [IC.x, IC.y, IC.z]), sir(6, (i) => rotunjit(0.8, 0.04, 0.23, 0.01, M.prelucrat, [IC.x, IC.y - 0.235 + i * 0.094, IC.z])), sir(26, (i) => cutie(0.006, 0.52, 0.215, M.otelInchis, [IC.x - 0.375 + i * 0.03, IC.y, IC.z])),
    [-1, 1].map((k) => profil((q) => { const a = k * 0.38, b = k * 0.56; q.moveTo(a, -0.29); q.lineTo(b, -0.2); q.lineTo(b, 0.2); q.lineTo(a, 0.29); q.closePath(); }, 0.25, M.aluminiu, 0.02).translateX(IC.x).translateY(IC.y).translateZ(IC.z)), cilindru(0.092, 0.14, M.aluminiu, [1.98, 1.86, IC.z], 'x'), cilindru(0.092, 0.1, M.aluminiu, [2.99, 1.76, IC.z]),
    rotunjit(0.06, 2.72, 0.06, 0.01, M.negru, [IC.x, 0.33, -0.92]), rotunjit(0.5, 0.05, 0.3, 0.01, M.negru, [IC.x, 1.68, -0.8]),
    cu('furtun', furtunul),
    strunjit([[0.115, 1.42], [0.15, 1.41], [0.15, 1.2], [0.13, 1.19]].reverse(), M.aluminiu, [0, 2.12, -0.72], 'x'), rotunjit(0.13, 0.12, 0.12, 0.02, M.negru, [1.3, 2.31, -0.72]),
    strunjit([[0, -1.34], [0.13, -1.34], [0.18, -1.26], [0.18, 1.1], [0.14, 1.19], [0, 1.2]], M.aluminiu, [0, 2.12, -0.72], 'x'), sir(5, (i) => cilindru(0.187, 0.03, M.aluminiu, [-1.1 + i * 0.52, 2.12, -0.72], 'x')),
    // Apa: radiatorul cu capac, furtunul cald de sus și cel rece de jos, termostatul și pompa de pe bloc.
    rotunjit(1.06, 0.84, 0.1, 0.01, M.otelInchis, [RAD.x, RAD.y, RAD.z]), sir(17, (i) => rotunjit(0.022, 0.86, 0.13, 0.008, M.negru, [RAD.x - 0.496 + i * 0.062, RAD.y, RAD.z])), sir(30, (i) => cutie(1.05, 0.006, 0.12, M.aluminiu, [RAD.x, RAD.y - 0.406 + i * 0.028, RAD.z])),
    [-1, 1].map((k) => [rotunjit(1.2, 0.17, 0.24, 0.06, M.negru, [RAD.x, RAD.y + k * 0.48, RAD.z]), rotunjit(1.2, 0.025, 0.2, 0.01, M.prelucrat, [RAD.x, RAD.y + k * 0.395, RAD.z]), rotunjit(0.045, 0.82, 0.16, 0.01, M.prelucrat, [RAD.x + k * 0.555, RAD.y, RAD.z]), rotunjit(0.06, 1.48, 0.06, 0.01, M.otelInchis, [RAD.x + k * 0.3, -0.31, -0.5]), rotunjit(0.06, 0.06, 0.2, 0.01, M.otelInchis, [RAD.x + k * 0.3, 0.4, -0.43])]),
    cilindru(0.075, 0.06, M.prelucrat, [-2.95, 1.485, RAD.z]), cu('capacApa', capacApa),
    tur(APA_CALDA, 0.068, apaCalda), tur(APA_RECE, 0.068, apaRece), colier(0.07, [-2.2, 1.52, -0.25], 'y'), colier(0.07, [-1.54, 1.4, -0.275], 'y'), colier(0.07, [-2.14, 0.29, -0.25], 'y'), colier(0.07, [-1.54, 0.28, -0.25], 'y'),
    cilindru(0.1, 0.28, M.aluminiu, [-1.5, 1.22, -0.27], 'x'), rotunjit(0.03, 0.2, 0.27, 0.01, M.aluminiu, [-1.385, 1.22, -0.25]), cilindru(0.058, 0.2, M.aluminiu, [-1.54, 1.32, -0.27]),
    strunjit([[0, -1.68], [0.06, -1.68], [0.07, -1.63], [0.15, -1.61], [0.15, -1.45], [0.18, -1.44], [0.18, -1.37], [0, -1.37]], M.aluminiu, [0, POMPA.y, POMPA.z], 'x'), deJur(5, 0.158, (a, b) => surub(0.014, M.prelucrat, [-1.45, POMPA.y + a, POMPA.z + b], [-1, 0, 0])), cilindru(0.022, 0.2, M.prelucrat, [-1.7, POMPA.y, POMPA.z], 'x'), cilindru(0.058, 0.16, M.aluminiu, [-1.54, 0.33, -0.245]),
    X.map((x) => { const a = x - SUPAPA; return [rotunjit(0.24, 0.2, 0.035, 0.015, M.aluminiu, [a, 1.14, -0.44]), tur(ADMISIE(a), 0.076, M.aluminiu)]; }),
    // Evacuarea: patru țevi care se strâng într-una, spre turbină, apoi toba.
    X.map((x) => { const a = x + SUPAPA; return [rotunjit(0.22, 0.2, 0.03, 0.012, M.otelInchis, [a, 1.1, -0.435]), tur(EVACUARE(a), 0.066, cald)]; }),
    tur(TOBA, 0.112, caldut), cilindru(0.125, 0.05, M.otelInchis, [1.86, y, -0.01], 'x'), strunjit([[0.1, 2.58], [0.2, 2.64], [0.225, 2.72], [0.225, 3.12], [0.2, 3.2], [0.1, 3.26]], M.prelucrat, [0, -0.64, -0.36], 'x'), [2.72, 3.12].map((x) => inel(0.226, 0.012, M.prelucrat, [x, -0.64, -0.36], [0, P, 0])),
    strunjit([[0.085, 3.24], [0.085, 3.36], [0.11, 3.42], [0.11, 3.56], [0.092, 3.56], [0.092, 3.38], [0, 3.38]], copie(M.crom, { side: 2 }), [0, -0.64, -0.36], 'x'),
    // Benzina: rezervorul cu bușon, conducta, rampa și injectoarele.
    rotunjit(1.1, 0.5, 0.62, 0.1, M.negru, [-2.6, -0.62, -0.1]), cu('rezervor', () => rotunjit(0.7, 0.24, 0.012, 0.05, BENZINA_VIE, [-2.6, -0.68, 0.206])), rotunjit(0.76, 0.36, 0.01, 0.07, M.prelucrat, [-2.6, -0.62, 0.204]), [-0.3, 0.3].map((k) => [rotunjit(0.05, 0.53, 0.65, 0.02, M.prelucrat, [-2.6 + k * 1.5, -0.62, -0.1]), rotunjit(0.12, 0.2, 0.5, 0.02, M.negru, [-2.6 + k * 1.1, -0.96, -0.1])]),
    tur([[-2.95, -0.4, -0.05], [-2.96, -0.27, -0.04], [-3.02, -0.17, 0], [-3.04, -0.07, 0.01]], 0.07, M.otelInchis), cu('rezervor', busonul),
    tur(BENZINA, 0.026, M.cupru), cilindru(0.042, 2.3, M.auriu, [-0.1, 1.82, -0.58], 'x'), X.map((x) => { const g = grup(cilindru(0.034, 0.16, M.galben, [0, -0.1, 0]), cilindru(0.022, 0.12, M.prelucrat, [0, -0.2, 0])); g.position.set(x - SUPAPA, 1.82, -0.58); g.rotation.x = 0.75; return g; }),
    // Demarorul stă pe carcasa cutiei, în dreptul coroanei.
    cilindru(0.13, 0.36, M.otelInchis, [1.84, -0.2, 0.49], 'x'), cilindru(0.138, 0.04, M.prelucrat, [2.03, -0.2, 0.49], 'x'), cilindru(0.115, 0.1, M.aluminiu, [1.64, -0.2, 0.49], 'x'), cilindru(0.065, 0.3, M.negru, [1.8, -0.01, 0.49], 'x'), surub(0.02, M.cupru, [1.95, -0.01, 0.49], [1, 0, 0]), rotunjit(0.12, 0.62, 0.12, 0.02, M.otelInchis, [1.87, -0.62, 0.45]),
    // Suportul expoziției.
    [-1, 1].map((k) => [rotunjit(0.16, 0.24, 0.6, 0.02, M.negru, [k * 1.0, -0.93, -0.26]), rotunjit(0.3, 0.05, 0.75, 0.015, M.negru, [k * 1.0, -1.03, -0.26])]), rotunjit(0.07, 1.86, 0.07, 0.015, M.negru, [2.3, -0.1, 0.02]), rotunjit(0.2, 0.05, 0.2, 0.01, M.negru, [2.3, 0.84, -0.04]), [2.78, 3.06].map((x) => rotunjit(0.05, 0.3, 0.3, 0.01, M.negru, [x, -0.95, -0.36])),
    rotunjit(0.06, 1.75, 0.06, 0.01, M.negru, [3.05, -0.1, 0.04]), inel(0.2, 0.018, M.negru, [3.05, y, 0], [0, P, 0])];
}

// Baia de ulei care se umple, pompa cu cele două roți dințate, conducta și canalele din pereți.
function uleiul() {
  const canal = vopsea('#2b2112', { emissive: new T.Color('#ff9d0a'), emissiveIntensity: 0, roughness: 0.3 }), p = POMPA_ULEI, dinti = (k) => grup(cilindru(0.042, 0.03, M.auriu, [0, 0, 0], 'z', 0.042, 16), deJur(8, 0.048, (a, b, t) => cutie(0.024, 0.016, 0.03, M.auriu, [a, b, 0], [0, 0, t + k])), cilindru(0.014, 0.05, M.otelInchis, [0, 0, 0], 'z', 0.014, 10));
  const fix = topeste(grup(CANALE.map((x) => cutie(0.016, 1.85, 0.004, canal, [x, 0.605, 0.0085])),
    teava(RAMPA_ULEI, 0.026, M.prelucrat, 30, 10), CANALE.map((x) => cilindru(0.018, 0.09, M.prelucrat, [x, -0.35, -0.07], 'y', 0.018, 10)), cilindru(0.024, 0.1, M.prelucrat, [p.x, -0.42, -0.11], 'y', 0.024, 12),
    // Pompa e tăiată: se văd cele două roți care împing uleiul. Sorbul are sită și stă în baie.
    rotunjit(0.27, 0.16, 0.07, 0.02, M.aluminiu, [p.x, p.y, p.z - 0.02]), rotunjit(0.29, 0.18, 0.02, 0.01, TAIAT, [p.x, p.y, p.z + 0.012]), rotunjit(0.23, 0.12, 0.012, 0.01, M.otelInchis, [p.x, p.y, p.z + 0.022]),
    teava(SORB, 0.028, M.prelucrat, 4, 12), strunjit([[0.028, -0.68], [0.085, -0.735], [0.085, -0.755], [0, -0.755]].reverse(), M.prelucrat, [p.x, 0, p.z], 'y', 24)));
  const roti = [-1, 1].map((k) => { const o = topeste(dinti(k > 0 ? Math.PI / 8 : 0)); o.position.set(p.x + k * 0.05, p.y, p.z + 0.04); return o; });
  const baie = grup(cutie(LAT - 0.1, 0.004, 0.5, vopsea('#9a5f0c', { roughness: 0.08, metalness: 0.2 }), [0, 0.14, -0.25]), cutie(LAT - 0.1, 0.14, 0.006, vopsea('#a8690f', { roughness: 0.12 }), [0, 0.07, -0.004]));
  baie.position.y = -0.77;
  for (const o of [baie, ...roti]) o.traverse((q) => { q.castShadow = false; });
  return { g: grup(fix, roti, baie), roti, baie, canal };
}

// Culoarea apei după temperatură: albastră cât e rece, roșie când fierbe.
const TREI_CULORI = ['#1b57a6', '#8c3f9c', '#e02a16'].map((c) => new T.Color(c));
export const culoareaApei = (t, c = new T.Color()) => { const f = Math.max(0, Math.min(2, (t - 80) / 13)); return f < 1 ? c.copy(TREI_CULORI[0]).lerp(TREI_CULORI[1], f) : c.copy(TREI_CULORI[1]).lerp(TREI_CULORI[2], f - 1); };

const GAZ = ['#dcebf2', '#a9c4d2', '#ff7a1e', '#8a8f94'].map((c) => new T.Color(c)), ALB = new T.Color('#fff3c4'), FUNINGINE = new T.Color('#4a4d50');

// Ce se mișcă într-un cilindru: pistonul, biela, supapele și gazul. Întoarce focul, dacă tocmai arde. `semn` = -1 când arborele se învârte invers față de cilindru.
export function miscaCilindrul(c, f, arde, mort = false, singur = false, semn = 1) {
  const sus = inaltimePiston(f, M4.r, M4.l);
  c.p.position.y = c.b.position.y = sus;
  c.b.rotation.x = -semn * Math.asin((M4.r * Math.sin(f * RAD)) / M4.l);
  for (const { fel, s, a } of c.v) { const h = ridicare(unghiCama(f, fel)); s.position.y = -h; a.scale.y = 1 - h / ARC_LUNG; }
  const jos = sus + M4.cap, h = Math.max(0.01, M4.scaun - jos), t4 = timp(f), prin = (((f % 180) + 180) % 180) / 180, m = c.gaz.material;
  c.gaz.scale.y = h;
  c.gaz.position.y = jos + h / 2;
  if (t4 === 2 && arde > 0.02 && c.gaz.visible && !mort) {
    // Aprinderea: alb orbitor, apoi portocaliu care se stinge cât împinge pistonul.
    const tare = Math.pow(1 - prin, 1.4);
    m.color.copy(GAZ[2]).lerp(ALB, tare ** 3);
    m.opacity = 0.22 + 0.7 * tare * (0.55 + 0.45 * arde);
    return { y: jos + h / 2, tare: 3.2 * tare * (0.35 + arde) };
  }
  m.color.copy(GAZ[arde > 0.02 && !mort ? t4 : [0, 1, 1, 0][t4]]);
  m.opacity = [0.2, 0.2 + 0.25 * prin, 0.3, 0.34][t4];
  if (singur && t4 === 3 && arde) { m.color.copy(FUNINGINE); m.opacity = 0.62; }
  return null;
}
// Piesele care se mișcă ale unui cilindru, puse în `bloc`.
export function cilindrul(bloc, x, d) {
  const p = pistonul(), b = biela(), v = [['trage', -1], ['scoate', 1]].map(([fel, k]) => { const s = supapa(k > 0), a = arcul(); s.position.x = a.position.x = x + k * SUPAPA; bloc.add(s, a); return { fel, s, a }; });
  const gaz = corp(new T.CylinderGeometry(0.247, 0.247, 1, 36), new T.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false, color: '#fff' }), [x, 0, 0]);
  gaz.castShadow = gaz.receiveShadow = false;
  gaz.renderOrder = 2;
  p.position.x = b.position.x = x;
  bloc.add(p, b, gaz);
  return { x, d, p, b, v, gaz };
}

export function motorul(scoase = []) {
  // Țevile de evacuare se înroșesc cu cât merge mai tare.
  const cald = copie(M.rugina, { side: 2, emissive: new T.Color('#ff2402'), emissiveIntensity: 0 }), caldut = copie(cald, {}); // după turbină, gazele sunt mai reci
  const cuTemperatura = scoase.includes('racire'), apaCalda = cuTemperatura ? copie(FURTUN_APA, {}) : FURTUN_APA, apaRece = cuTemperatura ? copie(FURTUN_APA, {}) : FURTUN_APA, camasa = cuTemperatura ? copie(ALBASTRU, {}) : ALBASTRU, ulei = scoase.includes('ulei') ? uleiul() : null;
  const g = new T.Group(), fix = topeste(grup(blocul(camasa, !ulei), chiulasa(!ulei))), jur = topeste(grup(restul(cald, caldut, scoase, apaCalda, apaRece))), t = turbo(), ax = arborele(), came = axulCuCame();
  came.position.y = AXA_CAME;
  const F = [[0, 0, 0.09, 1], [0, AXA_CAME, 0.18, 0.5], [POMPA.z, POMPA.y, POMPA.r, 0.09 / POMPA.r]];
  const distributie = F.map(([z, y, r]) => { const f = grup(topeste(fulie(r, 0.1, 'x', 0))); f.children[0].scale.x = -1; f.position.set(X_CUREA, y, z); return f; });
  const cureaua = peX(curea(F.map(([z, y, r]) => [z, y, r + 0.004]), 0.08), X_CUREA);
  const pinion = topeste(grup(cilindru(0.052, 0.08, M.prelucrat, [0, 0, 0], 'x'), deJur(10, 0.062, (a, b, q) => cutie(0.08, 0.03, 0.018, M.prelucrat, [0, a, b], [q, 0, 0])), cilindru(0.03, 0.24, M.prelucrat, [0.1, 0, 0], 'x')));
  pinion.position.set(1.62, -0.2, 0.49);
  // Peste o anumită turație, paletele se văd ca un disc.
  const cete = [[2.03, 0.15], [2.6, 0.16]].map(([x, r]) => { const o = corp(new T.CylinderGeometry(r, r, 0.1, 32), new T.MeshStandardMaterial({ color: '#c9cfd2', metalness: 0.9, roughness: 0.25, transparent: true, opacity: 0, depthWrite: false }), [x, TURBO.y, 0], [0, 0, P]); o.castShadow = false; return o; });
  const lumina = new T.PointLight('#ff9a3c', 0, 2.2, 1.6);
  const bloc = grup(fix, ax, came, distributie, cureaua, lumina);
  const cil = X.map((x, i) => cilindrul(bloc, x, DEC[i]));
  g.add(bloc, jur, t.fix, t.roti, cete[0], cete[1], pinion);
  // Piesele pe care le mișcă rundele. Rezervorul are geam, iar benzina se vede urcând.
  const FEL = { filtru: () => filtrul(), murdar: () => filtrul(true), furtun: () => grup(...furtunul()), fisa: () => fisa(X[1], M.rosu), cazuta: () => fisa(X[1], M.rosu, true), capacApa: () => grup(...capacApa()), capacUlei: () => grup(capacUlei()) };
  const separate = Object.fromEntries(scoase.filter((k) => FEL[k]).map((k) => { const o = topeste(FEL[k]()); g.add(o); return [k, o]; }));
  if (ulei) bloc.add(ulei.g);
  let nivel = null, mort = -1;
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
    g, bloc, piese: separate, lumina,
    // Fără radiator, turbină și țevi, când motorul e mic.
    doarBlocul(da) { for (const o of g.children) if (o !== bloc) o.visible = !da; },
    // Cât de plin e rezervorul, 0…1.
    nivel(v) { nivel.scale.y = Math.max(0.03, v); },
    // Baia de ulei: cât e de plină, cât apasă pompa (0…1) și cât s-a învârtit. Uleiul urcă pe marginile roților, nu printre ele.
    ulei(v, presiune, a) { ulei.baie.scale.y = Math.max(0.03, v); ulei.canal.emissiveIntensity = 0.75 * presiune; ulei.roti.forEach((o, i) => { o.rotation.z = i ? a : -a; }); },
    // Cămășile de apă și furtunurile arată cât de fierbinți sunt, în °C.
    apa(motor, radiator) { culoareaApei(motor, camasa.color); culoareaApei(motor, apaCalda.color); culoareaApei(radiator, apaRece.color); },
    // Un cilindru care nu aprinde (fișa căzută); -1 = toți merg.
    stinge(i) { mort = i; },
    incalzeste(v) { cald.emissiveIntensity = 0.62 * v * v; caldut.emissiveIntensity = 0.13 * v * v; },
    // `u` = unghiul arborelui, în grade; `arde` = 0…1, cât de tare aprinde.
    // `doar`: arată ce e într-un singur cilindru, ca privirea să nu fugă la ceilalți.
    pune(u, arde, doar = -1) {
      ax.rotation.x = u * RAD;
      came.rotation.x = (u * RAD) / 2;
      distributie.forEach((o, i) => { o.rotation.x = u * RAD * F[i][3]; });
      lumina.intensity = 0;
      for (const [i, c] of cil.entries()) {
        c.gaz.visible = doar < 0 || i === doar;
        const foc = miscaCilindrul(c, u + c.d, arde, i === mort, doar >= 0);
        if (foc) { lumina.position.set(c.x, foc.y, 0.3); lumina.intensity = foc.tare; }
      }
    },
    turbina(a, iute) { t.roti.rotation.x = a; cete.forEach((o) => { o.material.opacity = 0.55 * iute; }); },
    // Pinionul iese și prinde coroana doar cât pornește.
    demaror(prins, a) { pinion.position.x = 1.62 - 0.15 * prins; pinion.rotation.x = a; },
    teava: new T.Vector3(3.58, -0.64, -0.36),
  };
}

// Bordul: butonul START, turometrul și pedala. Stau în fața camerei, la distanța `Z`.
export const Z = -3;
export const BORD = { start: [-0.66, -0.6], cadran: [0, -0.585], frana: [0.27, -0.585], pedala: [0.62, -0.57] };
const CADRAN_CU_FRANA = [-0.17, -0.585]; // face loc pedalei de frână
const textura = (n, deseneaza) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.translate(n / 2, n / 2); deseneaza(x, n / 2); const t = new T.CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4; return t; };
// `fel`: 'termometru' (cadranul cu temperatura apei stă în locul lui START) sau 'cutie' (turometrul stă acolo, vizibil mereu).
export function bordul(cuFrana, fel) {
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
  cadran.position.set(...(fel === 'cutie' ? BORD.start : fel === 'termometru' ? [0.2, -0.585] : cuFrana ? CADRAN_CU_FRANA : BORD.cadran), Z);
  const termometru = fel === 'termometru' && cadranulApei(disc);
  // Pedala de aluminiu, cu crampoane de cauciuc; se apleacă din balamaua de jos.
  const pedala = (h, loc, ...piese) => { const g = grup(topeste(grup(piese))); g.position.set(loc[0], loc[1] - h, Z + 0.02); return g; };
  const brat = pedala(0.16, BORD.pedala, rotunjit(0.17, 0.3, 0.02, 0.03, M.prelucrat, [0, 0.16, 0]), sir(5, (i) => rotunjit(0.12, 0.024, 0.014, 0.01, M.cauciuc, [0, 0.06 + i * 0.05, 0.013])), [-1, 1].map((k) => sir(2, (i) => cilindru(0.007, 0.006, M.otelInchis, [k * 0.07, 0.035 + i * 0.25, 0.011], 'z'))), cilindru(0.014, 0.2, M.otelInchis, [0, 0, -0.01], 'x'));
  // Frâna e mai lată și mai joasă decât accelerația, ca la mașină, și stă în stânga ei.
  const frana = cuFrana && pedala(0.11, BORD.frana, rotunjit(0.27, 0.2, 0.022, 0.035, M.prelucrat, [0, 0.12, 0]), sir(4, (i) => rotunjit(0.21, 0.024, 0.014, 0.01, M.cauciuc, [0, 0.06 + i * 0.04, 0.014])), cilindru(0.016, 0.16, M.otelInchis, [0, -0.02, -0.01], 'y'));
  if (frana) g.add(frana);
  if (termometru) g.add(termometru.g);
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
      if (fel !== 'cutie') cadran.position.y = BORD.cadran[1] - 0.6 * (1 - gaz);
      brat.position.y = BORD.pedala[1] - 0.16 - 0.6 * (1 - gaz);
    },
    temperatura(t) { termometru.pune(t); },
    pulsLumina(v) { inelLumina.emissiveIntensity = v; },
  };
}

// Temperatura apei, ca pe bordul mașinii: albastru, verde, roșu și un termometru în valuri.
function cadranulApei(disc) {
  const unghi = (t) => (205 - 230 * Math.max(0, Math.min(1, (t - 50) / 80))) * RAD;
  const fata = disc(0.158, textura(512, (x, r) => {
    x.fillStyle = '#0c0e10'; x.fillRect(-r, -r, 2 * r, 2 * r);
    x.lineWidth = r * 0.15;
    for (const [de, la, c] of [[50, 72, '#2f7de0'], [73, 95, '#35b04a'], [96, 130, '#e02a16']]) { x.strokeStyle = c; x.beginPath(); x.arc(0, 0, r * 0.8, -unghi(de), -unghi(la)); x.stroke(); }
    x.strokeStyle = x.fillStyle = '#f2f2ee'; x.lineCap = 'round'; x.lineWidth = r * 0.07;
    x.beginPath(); x.moveTo(0, r * 0.24); x.lineTo(0, r * 0.52); for (const i of [0, 1]) { x.moveTo(r * 0.05, r * (0.29 + i * 0.11)); x.lineTo(r * 0.14, r * (0.29 + i * 0.11)); } x.stroke();
    x.beginPath(); x.arc(0, r * 0.57, r * 0.1, 0, 7); x.fill();
    x.lineWidth = r * 0.05; x.beginPath(); for (const k of [-1, 1]) { x.moveTo(k * r * 0.2, r * 0.66); x.quadraticCurveTo(k * r * 0.27, r * 0.58, k * r * 0.34, r * 0.66); x.quadraticCurveTo(k * r * 0.41, r * 0.74, k * r * 0.48, r * 0.66); } x.stroke();
  }), { emissive: '#ffffff', emissiveIntensity: 0.3 });
  fata.material.emissiveMap = fata.material.map;
  const ac = grup(rotunjit(0.125, 0.009, 0.004, 0.002, new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.7 }), [0.045, 0, 0.012]), cilindru(0.02, 0.014, M.lucios, [0, 0, 0.012], 'z')), g = grup(strunjit([[0.156, 0], [0.156, 0.02], [0.172, 0.026], [0.182, 0.014], [0.184, 0]], copie(M.crom, { side: 2 }), [0, 0, 0], 'z', 64), fata, ac);
  g.position.set(...BORD.start, Z);
  return { g, pune(t) { ac.rotation.z = unghi(t); } };
}
