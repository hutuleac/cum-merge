// Trei mașini recognoscibile după siluetă. Fără sigle și nume de mărci. Botul e spre +x.
import { M, cutie, cilindru, inel, grup, profil, corp, sir, suprafata, topeste } from './unelte.js';
import { caroserie, curba, asaza, patru, intre, oval, cerc, linie } from './caroserie.js';
import * as T from '../../lib/three.min.js';

function roata(r, lat, spite, m, janta = 0.7, gros = 0.17) {
  const g = grup(cilindru(r, lat, M.cauciuc, [0, 0, 0], 'z', r, 40), cilindru(r * janta, lat + 0.01, M.negru, [0, 0, 0], 'z'), inel(r * janta, 0.022, m, [0, 0, lat / 2]), inel(r * janta, 0.022, m, [0, 0, -lat / 2]),
    sir(spite, (i) => { const a = (i * 2 * Math.PI) / spite; return cutie(r * (janta - 0.04), r * gros, lat + 0.03, m, [r * 0.36 * Math.cos(a), r * 0.36 * Math.sin(a), 0], [0, 0, a]); }), cilindru(r * 0.16, lat + 0.05, m, [0, 0, 0], 'z'));
  g.userData.roata = r;
  return g;
}
function roti(r, lat, xs, z, spite, m, janta, gros) {
  return xs.flatMap((x) => [z, -z].map((q) => { const g = roata(r, lat, spite, m, janta, gros); g.position.set(x, r, q); return g; }));
}
// Partea de jos a caroseriei, cu locurile roților scobite.
const jos = (s, xs, r, y) => { for (const x of xs) { s.lineTo(x - r, y); s.absarc(x, r * 0.92, r, Math.PI, 0, true); s.lineTo(x + r, y); } };

const lin = (x, a, b) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const oglinda = (f) => [-1, 1].flatMap((s) => f(s, (p) => (u, v) => { const [z, y] = p(u, v); return [s * z, y]; }));
// Pune ceva pe caroserie: pe(suprafață, direcție, formă, material, cât iese, nu, nv).
const pe = (s, dir, f, m, peste = 0.006, nu = 10, nv = 6) => { const o = suprafata(asaza(s, dir, f, nu, nv, peste), m); o.castShadow = o.receiveShadow = false; return o; };
const LATERALE = ['+z', '-z'];
const oglinzi = (x, y, z, m) => [-1, 1].flatMap((s) => {
  const o = corp(new T.SphereGeometry(1, 20, 14), m, [x, y, s * z]);
  o.scale.set(0.075, 0.055, 0.095);
  return [o, cutie(0.05, 0.03, 0.12, M.negru, [x + 0.01, y - 0.05, s * (z - 0.08)])];
});

// Sportiva cu motorul în spate: faruri rotunde pe aripi mai înalte decât capota, spate care coboară dintr-o linie, șolduri late.
function sport() {
  const v = M.vopseaRosie, xs = [-1.12, 1.12], r = 0.345;
  const jos = caroserie({
    capete: [-2.06, 2.06], raza: 0.07, colt: 2.4, roti: xs.map((x) => ({ x, y: r, r: 0.375 })),
    latime: curba([[-2.06, 0.74], [-1.7, 0.82], [-1.15, 0.86], [-0.6, 0.81], [0, 0.78], [0.6, 0.78], [1.12, 0.81], [1.6, 0.77], [2.06, 0.66]]),
    prag: curba([[-2.06, 0.27], [-1.5, 0.19], [1.5, 0.17], [2.06, 0.15]]),
    umar: curba([[-2.06, 0.6], [-1.6, 0.7], [-1.1, 0.75], [0, 0.72], [0.7, 0.735], [1.2, 0.735], [1.7, 0.58], [2.06, 0.42]]),
    varf: curba([[-2.06, 0.72], [-1.6, 0.83], [-1.1, 0.88], [0, 0.86], [0.7, 0.84], [1.2, 0.77], [1.7, 0.63], [2.06, 0.5]]),
    strans: (y) => 1 - 0.09 * lin(y, 0.42, 0.15) - 0.05 * lin(y, 0.5, 0.8),
    coama: (x, z) => 0.1 * lin(x, 0.35, 1.05) * (1 - 0.45 * lin(x, 1.6, 2.06)) * Math.exp(-(((Math.abs(z) - 0.575) / 0.13) ** 2)),
    muta: (x, y, z) => [x - 0.3 * lin(x, 1.2, 2.06) * Math.abs(z / 0.8) ** 2.4 + 0.24 * lin(x, -1.4, -2.06) * Math.abs(z / 0.8) ** 2.4 - 0.2 * lin(x, 1.6, 2.06) * Math.max(0, y - 0.35), y, z],
  });
  const sus = caroserie({
    capete: [-1.95, 0.9], raza: 0.02, colt: 3.2,
    latime: curba([[-1.95, 0.5], [-1.4, 0.6], [-0.8, 0.675], [0, 0.705], [0.9, 0.66]]),
    prag: () => 0.6, umar: curba([[-1.95, 0.62], [-1.4, 0.77], [-0.8, 0.95], [-0.1, 1.03], [0.2, 1.0], [0.9, 0.68]]),
    varf: curba([[-1.95, 0.7], [-1.6, 0.835], [-1.2, 0.97], [-0.8, 1.085], [-0.4, 1.165], [-0.05, 1.19], [0.2, 1.155], [0.75, 0.86], [0.9, 0.77]]),
    strans: (y) => 1 - 0.62 * Math.max(0, y - 0.8),
    muta: (x, y, z) => [x - 0.2 * lin(x, 0, 0.8) * (z / 0.7) ** 2, y, z],
  });
  const C = jos.vopsea, K = sus.vopsea;
  const g0 = curba([[-1.02, 0.94], [-0.8, 0.905], [0.52, 0.875]]), g1 = curba([[-1.02, 0.95], [-0.75, 1.03], [-0.35, 1.095], [0, 1.105], [0.2, 1.065], [0.52, 0.885]]);
  const parti = LATERALE.flatMap((d) => [
    pe(K, d, intre(-1.02, 0.52, g0, g1), M.lucios, 0.007, 30, 5),
    pe(K, d, linie([[-0.42, 0.89], [-0.46, 1.085]], 0.035), v, 0.012, 6, 1),
    pe(C, d, linie([[0.56, 0.7], [0.58, 0.5], [0.5, 0.25], [-0.36, 0.25], [-0.5, 0.45], [-0.45, 0.7]], 0.011), M.negru, 0.003, 40, 1),
    pe(C, d, patru([-0.36, 0.665], [-0.17, 0.665], [-0.17, 0.695], [-0.36, 0.695]), M.crom, 0.014, 4, 2),
    pe(C, d, linie([[-0.69, 0.225], [0.69, 0.215]], 0.04), M.negru, 0.005, 12, 1),
  ]);
  const fata = oglinda((s, og) => [
    pe(C, '+x', og(oval(0.565, 0.6, 0.125, 0.113)), M.negru, 0.004, 32, 4),
    pe(C, '+x', og(oval(0.565, 0.6, 0.112, 0.101)), M.oglinda, 0.016, 32, 5),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => pe(C, '+x', og(oval(0.565 + a * 0.045, 0.6 + b * 0.04, 0.026, 0.022)), M.lumina, 0.021, 14, 2)),
    pe(C, '+x', og(patru([0.36, 0.23], [0.6, 0.25], [0.6, 0.36], [0.4, 0.33])), M.negru),
    pe(C, '+x', og(linie([[0.4, 0.385], [0.6, 0.405]], 0.022)), M.lumina, 0.008, 8, 1),
    pe(C, '-x', og(patru([0.4, 0.3], [0.62, 0.32], [0.62, 0.38], [0.44, 0.36])), M.negru),
  ]);
  return grup(suprafata(C, v), suprafata(jos.burta, M.burta), suprafata(K, v), parti, fata,
    pe(K, '+x', patru([-0.57, 0.88], [0.57, 0.88], [0.47, 1.13], [-0.47, 1.13]), M.lucios, 0.007, 20, 10),
    pe(K, '+y', patru([-0.58, -0.44], [-0.58, 0.44], [-1.2, 0.38], [-1.2, -0.38]), M.lucios, 0.007, 14, 12),
    sir(6, (i) => pe(K, '+y', linie([[-1.31 - i * 0.05, -0.34], [-1.31 - i * 0.05, 0.34]], 0.024), M.negru, 0.005, 10, 1)),
    pe(C, '+x', patru([-0.3, 0.23], [0.3, 0.23], [0.34, 0.31], [-0.34, 0.31]), M.negru),
    pe(C, '+y', linie([[0.98, -0.42], [1.78, -0.33], [1.78, 0.33], [0.98, 0.42]], 0.01), M.negru, 0.003, 36, 1),
    pe(C, '-x', patru([-0.68, 0.565], [0.68, 0.565], [0.68, 0.625], [-0.68, 0.625]), M.negru, 0.004, 30, 2),
    pe(C, '-x', patru([-0.67, 0.58], [0.67, 0.58], [0.67, 0.61], [-0.67, 0.61]), M.stop, 0.009, 30, 2),
    pe(C, '-x', patru([-0.2, 0.41], [0.2, 0.41], [0.2, 0.5], [-0.2, 0.5]), M.alb),
    sir(2, (i) => cilindru(0.05, 0.14, M.crom, [-1.99, 0.29, i ? 0.24 : -0.24], 'x')),
    oglinzi(0.5, 0.9, 0.82, v), roti(r, 0.25, xs, 0.71, 10, M.aluminiu, 0.76, 0.085));
}

// Berlina: capotă lungă, portbagaj separat, două grile înalte, faruri cu inele de lumină, geamul din spate frânt în față.
function berlina() {
  const v = M.vopseaAlbastra, xs = [-1.2, 1.4], r = 0.335;
  const jos = caroserie({
    capete: [-2.15, 2.15], raza: 0.06, colt: 3.4, roti: xs.map((x) => ({ x, y: r, r: 0.385 })),
    latime: curba([[-2.15, 0.77], [-1.7, 0.82], [-1.2, 0.84], [0, 0.82], [1.4, 0.835], [1.8, 0.81], [2.15, 0.76]]),
    prag: curba([[-2.15, 0.27], [-1.6, 0.2], [1.6, 0.18], [2.15, 0.19]]),
    umar: curba([[-2.15, 0.85], [-1.5, 0.86], [0, 0.81], [0.9, 0.78], [1.6, 0.71], [2.15, 0.62]]),
    varf: curba([[-2.15, 0.94], [-1.9, 0.97], [-1.4, 0.96], [0, 0.92], [0.8, 0.9], [1.3, 0.85], [1.85, 0.77], [2.15, 0.71]]),
    strans: (y) => 1 - 0.08 * lin(y, 0.42, 0.16) - 0.04 * lin(y, 0.68, 0.9) - 0.012 * lin(y, 0.66, 0.55),
    coama: (x, z) => 0.016 * lin(x, 0.6, 1.1) * Math.exp(-(((Math.abs(z) - 0.38) / 0.09) ** 2)),
    muta: (x, y, z) => [x - 0.2 * lin(x, 1.5, 2.15) * Math.abs(z / 0.8) ** 2.6 + 0.16 * lin(x, -1.6, -2.15) * Math.abs(z / 0.8) ** 3 - 0.12 * lin(x, 1.9, 2.15) * Math.max(0, y - 0.45) + 0.12 * lin(x, -1.9, -2.15) * Math.max(0, 0.6 - y), y, z],
  });
  const sus = caroserie({
    capete: [-1.78, 0.98], raza: 0.02, colt: 4,
    latime: curba([[-1.78, 0.67], [-1.2, 0.73], [-0.3, 0.76], [0.5, 0.75], [0.98, 0.71]]),
    prag: () => 0.68, umar: curba([[-1.78, 0.78], [-1.5, 0.9], [-1, 1.1], [-0.5, 1.19], [0, 1.19], [0.25, 1.12], [0.98, 0.76]]),
    varf: curba([[-1.78, 0.88], [-1.55, 1.0], [-1.08, 1.23], [-0.7, 1.3], [-0.25, 1.325], [0.08, 1.295], [0.25, 1.235], [0.85, 0.905], [0.98, 0.83]]),
    strans: (y) => 1 - 0.46 * Math.max(0, y - 0.85),
    muta: (x, y, z) => [x - 0.16 * lin(x, 0, 0.9) * (z / 0.75) ** 2 + 0.1 * lin(x, -1, -1.7) * (z / 0.75) ** 2, y, z],
  });
  const C = jos.vopsea, K = sus.vopsea;
  const g0 = curba([[-1.3, 1.03], [-1.24, 0.985], [-1.14, 0.915], [-1.05, 0.905], [0.62, 0.885]]), g1 = curba([[-1.3, 1.04], [-1.18, 1.115], [-0.95, 1.185], [-0.4, 1.235], [0, 1.215], [0.2, 1.145], [0.62, 0.895]]);
  const parti = LATERALE.flatMap((d) => [
    pe(K, d, intre(-1.3, 0.62, g0, g1), M.lucios, 0.007, 44, 5),
    pe(K, d, linie([[-1.3, 1.035], [-1.14, 0.912], [-1.05, 0.898], [0.62, 0.878]], 0.018), M.crom, 0.011, 36, 1),
    pe(K, d, linie([[-0.31, 0.9], [-0.35, 1.23]], 0.05), M.negru, 0.01, 6, 1),
    pe(C, d, linie([[0.6, 0.83], [0.66, 0.5], [0.6, 0.25], [-0.3, 0.25], [-0.31, 0.83]], 0.01), M.negru, 0.003, 40, 1),
    pe(C, d, linie([[-0.3, 0.25], [-0.7, 0.25], [-0.77, 0.45], [-0.92, 0.7], [-1.0, 0.82]], 0.01), M.negru, 0.003, 30, 1),
    ...[-0.24, -0.86].map((x) => pe(C, d, patru([x, 0.71], [x + 0.19, 0.71], [x + 0.19, 0.738], [x, 0.738]), M.crom, 0.016, 4, 2)),
    pe(C, d, linie([[-0.77, 0.235], [0.97, 0.22]], 0.045), M.negru, 0.005, 14, 1),
  ]);
  const fata = oglinda((s, og) => [
    pe(C, '+x', og(patru([0.02, 0.43], [0.24, 0.43], [0.3, 0.655], [0.02, 0.67])), M.crom, 0.012, 8, 8),
    pe(C, '+x', og(patru([0.042, 0.452], [0.225, 0.452], [0.275, 0.635], [0.042, 0.648])), M.negru, 0.018, 8, 8),
    ...sir(5, (i) => pe(C, '+x', og(linie([[0.07 + i * 0.035, 0.46], [0.075 + i * 0.043, 0.632]], 0.009)), M.fier, 0.023, 6, 1)),
    pe(C, '+x', og(patru([0.34, 0.535], [0.71, 0.555], [0.735, 0.645], [0.33, 0.64])), M.lucios, 0.008, 18, 6),
    ...[0.44, 0.6].flatMap((z) => [pe(C, '+x', og(cerc(z, 0.592, 0.043, 0.04, 0.3)), M.lumina, 0.013, 24, 1), pe(C, '+x', og(oval(z, 0.592, 0.022, 0.02)), M.oglinda, 0.013, 16, 2)]),
    pe(C, '+x', og(patru([0.5, 0.25], [0.68, 0.27], [0.68, 0.4], [0.6, 0.38])), M.negru),
    pe(C, '-x', og(patru([0.34, 0.69], [0.74, 0.67], [0.745, 0.83], [0.32, 0.82])), M.stop, 0.009, 18, 6),
    pe(C, '-x', og(linie([[0.38, 0.765], [0.72, 0.755]], 0.012)), M.alb, 0.013, 14, 1),
    cilindru(0.05, 0.14, M.crom, [-1.99, 0.3, s * 0.5], 'x'),
  ]);
  return grup(suprafata(C, v), suprafata(jos.burta, M.burta), suprafata(K, v), parti, fata,
    pe(K, '+x', patru([-0.64, 0.92], [0.64, 0.92], [0.53, 1.255], [-0.53, 1.255]), M.lucios, 0.007, 20, 10),
    pe(K, '-x', patru([-0.58, 1.0], [0.58, 1.0], [0.5, 1.22], [-0.5, 1.22]), M.lucios, 0.007, 20, 10),
    pe(C, '+x', patru([-0.42, 0.25], [0.42, 0.25], [0.46, 0.36], [-0.46, 0.36]), M.negru),
    pe(C, '-x', patru([-0.6, 0.3], [0.6, 0.3], [0.56, 0.38], [-0.56, 0.38]), M.negru),
    pe(C, '-x', patru([-0.22, 0.58], [0.22, 0.58], [0.22, 0.68], [-0.22, 0.68]), M.alb),
    pe(C, '+y', linie([[0.95, -0.66], [1.92, -0.6]], 0.01), M.negru, 0.003, 20, 1), pe(C, '+y', linie([[0.95, 0.66], [1.92, 0.6]], 0.01), M.negru, 0.003, 20, 1),
    oglinzi(0.55, 0.93, 0.87, v), roti(r, 0.24, xs, 0.705, 10, M.aluminiu, 0.76, 0.1));
}

function otel() {
  const v = M.otel, xs = [-1.42, 1.42];
  const caroserie = profil((s) => { s.moveTo(-2.25, 0.55); jos(s, xs, 0.5, 0.42); s.lineTo(2.2, 0.5); s.lineTo(2.28, 0.86); s.lineTo(0.2, 1.72); s.lineTo(-2.28, 1.12); s.closePath(); }, 1.78, v, 0);
  const lateral = [-1, 1].map((z) => { const g = profil((s) => { s.moveTo(1.3, 1.16); s.lineTo(0.2, 1.6); s.lineTo(-0.95, 1.33); s.lineTo(-0.75, 1.16); s.closePath(); }, 0.02, M.geam, 0); g.position.z = z * 0.9; return g; });
  // Parbrizul și capota sunt pe același plan înclinat.
  const u = Math.atan2(0.86, 2.08), parbriz = cutie(1.15, 0.02, 1.62, M.geam, [0.2 + 0.72 * Math.cos(u), 1.725 - 0.72 * Math.sin(u), 0], [0, 0, -u]);
  const praguri = [-1, 1].flatMap((z) => [cutie(1.85, 0.16, 0.08, M.negru, [0, 0.47, z * 0.89]), xs.map((x) => { const g = profil((s) => { s.moveTo(x - 0.62, 0.45); s.lineTo(x - 0.36, 0.98); s.lineTo(x + 0.36, 0.98); s.lineTo(x + 0.62, 0.45); s.lineTo(x + 0.5, 0.45); s.lineTo(x + 0.3, 0.87); s.lineTo(x - 0.3, 0.87); s.lineTo(x - 0.5, 0.45); s.closePath(); }, 0.09, M.negru, 0); g.position.z = z * 0.9; return g; })]);
  return grup(caroserie, lateral, parbriz, praguri, cutie(0.04, 0.045, 1.76, M.lumina, [2.28, 0.87, 0]), cutie(0.04, 0.045, 1.76, M.stop, [-2.28, 1.08, 0]), cutie(0.08, 0.2, 1.6, M.negru, [2.22, 0.56, 0]), cutie(0.08, 0.2, 1.6, M.negru, [-2.25, 0.62, 0]), roti(0.45, 0.3, xs, 0.76, 7, M.fier));
}

export const MODELE = Object.fromEntries(Object.entries({ sport, berlina, otel }).map(([id, f]) => [id, () => topeste(f())]));
// Unde stă motorul în mașina adevărată: în spate, în față, respectiv la osia din spate.
export const LOC_MOTOR = { sport: [-1.5, 0.6, 0], berlina: [1.35, 0.6, 0], otel: [-1.42, 0.5, 0] };
