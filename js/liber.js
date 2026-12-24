// Traseul liber: rețeaua desenată cu degetul și drumul fiecărui vehicul prin ea. Fără DOM.
// Direcții, ca în trasee.js: 0 dreapta, 1 jos, 2 stânga, 3 sus. O căsuță ține, pentru fiecare fel, brațele ei ca biți.
import { lungime, punct } from './trasee.js';

export const COL = 9, LIN = 5, L = 140;
const N = COL * LIN, PASI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const opus = (d) => (d + 2) % 4, celalalt = { strada: 'sina', sina: 'strada' };
const PLIN = [5, 10]; // drept, orizontal sau vertical
export const brate = (m) => [0, 1, 2, 3].filter((d) => m & (1 << d));
export const gol = () => ({ strada: Array(N).fill(null), sina: Array(N).fill(null) });
export const eAmestec = (h, i) => h.strada[i] !== null && h.sina[i] !== null;
export function vecin(i, d) {
  const c = (i % COL) + PASI[d][0], l = Math.floor(i / COL) + PASI[d][1];
  return c < 0 || l < 0 || c >= COL || l >= LIN ? null : l * COL + c;
}
export const spre = (i, j) => [0, 1, 2, 3].find((d) => vecin(i, d) === j);

// Strada și șina stau în aceeași căsuță doar ca trecere la nivel: ambele drepte, una de-a curmezișul celeilalte.
function incape(h, tip, i, d) {
  const alta = h[celalalt[tip]][i];
  return alta === null || (PLIN.includes(alta) && !(alta & (1 << d)) && !((h[tip][i] ?? 0) & alta));
}
// Leagă o căsuță de vecina ei din direcția d. Întoarce false dacă nu se poate.
export function leaga(h, tip, i, d) {
  const j = vecin(i, d);
  if (j === null || !incape(h, tip, i, d) || !incape(h, tip, j, opus(d))) return false;
  h[tip][i] = (h[tip][i] ?? 0) | (1 << d);
  h[tip][j] = (h[tip][j] ?? 0) | (1 << opus(d));
  return true;
}
// O atingere: bucata se leagă de ultima pusă sau de capetele libere de lângă ea.
export function pune(h, tip, i, ultima = null) {
  const legata = ultima !== null && h[tip][ultima] !== null ? spre(i, ultima) : undefined;
  if (h[tip][i] !== null) return legata !== undefined && !(h[tip][i] & (1 << legata)) && leaga(h, tip, i, legata);
  const alta = h[celalalt[tip]][i];
  // Peste celălalt fel: direct o trecere întreagă, cu câte o bucată de fiecare parte.
  if (alta !== null) {
    const doua = brate(15 & ~alta);
    if (!PLIN.includes(alta) || !doua.every((d) => vecin(i, d) !== null && incape(h, tip, vecin(i, d), opus(d)))) return false;
    doua.forEach((d) => leaga(h, tip, i, d));
    return true;
  }
  h[tip][i] = 0;
  if (legata !== undefined && leaga(h, tip, i, legata)) return true;
  for (const d of [0, 1, 2, 3]) { const j = vecin(i, d); if (j !== null && h[tip][j] !== null && brate(h[tip][j]).length < 2) leaga(h, tip, i, d); }
  return true;
}
function scoate(h, tip, i) {
  if (h[tip][i] === null) return;
  for (const d of brate(h[tip][i])) h[tip][vecin(i, d)] &= ~(1 << opus(d));
  h[tip][i] = null;
}
// O trecere rămasă pe jumătate nu are sens: iese felul neterminat, iar asta poate atinge trecerea de alături.
export function curata(h) {
  for (let scos = true; scos;) {
    scos = false;
    for (let i = 0; i < N; i++) for (const tip of ['sina', 'strada']) if (eAmestec(h, i) && !PLIN.includes(h[tip][i])) { scoate(h, tip, i); scos = true; }
  }
}
export function sterge(h, i) {
  if (h.strada[i] === null && h.sina[i] === null) return false;
  scoate(h, 'strada', i);
  scoate(h, 'sina', i);
  curata(h);
  return true;
}
// Ce s-a salvat poate fi vechi sau stricat: se păstrează doar brațele care au pereche.
export function citita(date) {
  const h = gol();
  for (const tip of ['strada', 'sina']) {
    const m = date?.[tip];
    if (!Array.isArray(m) || m.length !== N) continue;
    m.forEach((v, i) => { if (Number.isInteger(v) && v >= 0 && v < 16) h[tip][i] = 0; });
    m.forEach((v, i) => { if (h[tip][i] !== null) for (const d of brate(v)) { const j = vecin(i, d); if (j !== null && (m[j] >> opus(d)) & 1) leaga(h, tip, i, d); } });
  }
  curata(h);
  return h;
}

// Drumul unui vehicul: bucăți ca în trasee.js, fiecare cu căsuța ei și pe unde intră și iese (null = capăt de linie).
const centru = (i) => ({ x: ((i % COL) + 0.5) * L, y: (Math.floor(i / COL) + 0.5) * L });
const laMargine = (i, d) => { const p = centru(i); return { x: p.x + (PASI[d][0] * L) / 2, y: p.y + (PASI[d][1] * L) / 2 }; };
export function prin(i, a, b) {
  const dir = opus(a), rotire = (b - dir + 4) % 4, intoarce = rotire === 3 ? -1 : rotire;
  return { ...laMargine(i, a), dir, intoarce, raza: L / 2, lung: intoarce ? (Math.PI * L) / 4 : L, i, a, b };
}
const pleaca = (i, b) => ({ ...centru(i), dir: b, intoarce: 0, lung: L / 2, i, a: null, b });
const opreste = (i, a) => ({ ...laMargine(i, a), dir: opus(a), intoarce: 0, lung: L / 2, i, a, b: null });
// La capătul străzii mașina întoarce pe loc, ca într-o fundătură: puțin la dreapta, ocol la stânga, iar la dreapta.
const R = 30;
function intoarce(i, a) {
  const r = [];
  let p = { ...laMargine(i, a), dir: opus(a) };
  for (const [cotire, lung] of [[0, 18], [1, (R * Math.PI) / 3], [-1, (R * 5 * Math.PI) / 3], [1, (R * Math.PI) / 3], [0, 18]]) {
    const s = { ...p, intoarce: cotire, raza: R, lung, i, a, b: a, ocol: true };
    r.push(s);
    const q = punct([s], lung);
    p = { x: q.x, y: q.y, dir: q.unghi / 90 };
  }
  return r;
}

export const PAS_VAGON = 86, JUMATE = 45; // între vehiculele trenului; de la mijlocul unuia la botul lui
const INAINTE = 320, VITEZA = { strada: 165, sina: 150 }, ACCELERATIE = 260, VEDE = 260;
const fata = (w) => w.d + JUMATE, spate = (w) => w.d - (w.vagoane - 1) * PAS_VAGON - JUMATE;
const alege = (lista, rnd) => lista[Math.floor(rnd() * lista.length)];

function maiDeparte(h, w, cat, rnd) {
  while (w.seg.at(-1).b !== null && lungime(w.seg) - fata(w) < cat) {
    const u = w.seg.at(-1), i = vecin(u.i, u.b), a = opus(u.b), iesiri = brate(h[w.tip][i]).filter((d) => d !== a);
    if (iesiri.length) w.seg.push(prin(i, a, alege(iesiri, rnd)));
    else if (w.tip === 'strada') w.seg.push(...intoarce(i, a));
    else w.seg.push(opreste(i, a));
  }
}
function inapoi(h, w, cat, rnd) {
  while (w.seg[0].a !== null && spate(w) < cat) {
    const u = w.seg[0], i = vecin(u.i, u.a), b = opus(u.a), intrari = brate(h[w.tip][i]).filter((d) => d !== b);
    const s = intrari.length ? prin(i, alege(intrari, rnd), b) : pleaca(i, b);
    w.seg.unshift(s);
    w.d += s.lung;
  }
}
// Ce a rămas mult în urmă nu mai trebuie; la întoarcere drumul se alege din nou.
function uita(w) {
  if (w.sens > 0) while (w.seg.length > 1 && w.seg[0].lung < spate(w) - 20) w.d -= w.seg.shift().lung;
  else while (w.seg.length > 1 && lungime(w.seg) - w.seg.at(-1).lung > fata(w) + 20) w.seg.pop();
}

// Se poate ajunge de la o căsuță la alta?
export function legate(h, tip, i, j) {
  const vazute = new Set([i]);
  for (const q of vazute) for (const d of brate(h[tip][q] ?? 0)) vazute.add(vecin(q, d));
  return vazute.has(j);
}
// Pune vehiculul pe rețea, cât mai aproape de o căsuță (dacă e dată). Întoarce null dacă nu are loc.
export function asaza(h, tip, rnd = Math.random, aproape = null) {
  const dist = (i) => (aproape === null ? 0 : Math.hypot((i % COL) - (aproape % COL), Math.floor(i / COL) - Math.floor(aproape / COL)));
  for (const i of [...Array(N).keys()].filter((q) => h[tip][q] && !eAmestec(h, q)).sort((x, y) => dist(x) - dist(y))) {
    const [a, b] = brate(h[tip][i]), w = { tip, seg: [b === undefined ? pleaca(i, a) : prin(i, a, b)], d: 0, v: 0, sens: 1, vagoane: 1, pauza: 0, rabda: 0 };
    if (tip === 'strada') { w.d = JUMATE; maiDeparte(h, w, INAINTE, rnd); return w; }
    maiDeparte(h, w, 3 * PAS_VAGON, rnd);
    inapoi(h, w, 3 * PAS_VAGON, rnd);
    const total = lungime(w.seg);
    // Trenul are cel mult două vagoane; pe o linie scurtă, mai puține, ca să aibă unde merge.
    w.vagoane = Math.max(1, Math.min(3, Math.floor((total - 2 * JUMATE - 60) / PAS_VAGON) + 1));
    w.d = w.seg[0].a === null ? (w.vagoane - 1) * PAS_VAGON + JUMATE + 6 : Math.min(total - JUMATE - 6, Math.max(w.d + JUMATE, (w.vagoane - 1) * PAS_VAGON + JUMATE + 6));
    maiDeparte(h, w, INAINTE, rnd);
    return w;
  }
  return null;
}

// După o schimbare a rețelei: drumul de sub vehicul rămâne, restul se alege din nou.
// Dacă i s-a șters drumul de sub roți, vehiculul se mută cât mai aproape sau dispare (null).
export function reia(h, w, rnd = Math.random) {
  if (!w) return null;
  const inceputuri = [];
  w.seg.reduce((t, s) => { inceputuri.push(t); return t + s.lung; }, 0);
  const f = fata(w), sp = spate(w), pastrez = w.seg.map((s, k) => inceputuri[k] < f + 1 && inceputuri[k] + s.lung > sp - 1);
  // O întoarcere începută se termină.
  w.seg.forEach((s, k) => { if (k && s.ocol && pastrez[k - 1] && w.seg[k - 1].ocol && w.seg[k - 1].i === s.i) pastrez[k] = true; });
  const acum = w.seg[Math.max(0, inceputuri.findLastIndex((t) => t <= w.d))].i;
  w.d -= w.seg.slice(0, pastrez.indexOf(true)).reduce((t, s) => t + s.lung, 0);
  w.seg = w.seg.filter((_, k) => pastrez[k]);
  const bune = w.seg.every((s) => h[w.tip][s.i] !== null && [s.a, s.b].every((d) => d === null || h[w.tip][s.i] & (1 << d)));
  if (!bune) return asaza(h, w.tip, rnd, acum);
  // Linia s-a prelungit drept din capăt: trenul nu mai are de ce să se oprească acolo.
  const u = w.seg.at(-1), p = w.seg[0];
  if (u.b === null && h[w.tip][u.i] & (1 << opus(u.a))) w.seg[w.seg.length - 1] = prin(u.i, u.a, opus(u.a));
  if (p.a === null && w.seg.length > 1 && h[w.tip][p.i] & (1 << opus(p.b))) { w.seg[0] = prin(p.i, opus(p.b), p.b); w.d += L / 2; }
  if (w.sens > 0) maiDeparte(h, w, INAINTE, rnd); else inapoi(h, w, INAINTE, rnd);
  return w;
}

// Bucățile unui vehicul, cu locul lor pe drumul lui.
function pe(w) { let t = 0; return w.seg.map((s) => ({ s, de: t, la: (t += s.lung) })); }
const ocupa = (w, i) => !!w && pe(w).some(({ s, de, la }) => s.i === i && de < fata(w) - 8 && la > spate(w) + 8);
// Bariera e jos cât trenul e pe trecere sau vine spre ea.
export const eInchisa = (h, tren, i) => !!tren && (ocupa(tren, i) || pe(tren).some(({ s, de, la }) => s.i === i && (tren.sens > 0 ? de >= fata(tren) - 8 && de - fata(tren) < VEDE : la <= spate(tren) + 8 && spate(tren) - la < VEDE)));

// Un pas de timp. Întoarce ce s-a întâmplat: 'capat' (trenul s-a întors), 'asteapta' (mașina, la barieră).
export function misca(h, { masina, tren }, dt, rnd = Math.random) {
  const intamplari = [];
  const mergi = (w, rest) => {
    w.v = Math.min(VITEZA[w.tip], w.v + ACCELERATIE * dt, Math.sqrt(2 * ACCELERATIE * Math.max(0, rest)) + 6);
    w.d += w.sens * Math.min(Math.max(0, rest), w.v * dt);
  };
  if (tren) {
    if (tren.pauza > 0) tren.pauza -= dt;
    else {
      if (tren.sens > 0) maiDeparte(h, tren, INAINTE, rnd); else inapoi(h, tren, INAINTE, rnd);
      const capat = tren.sens > 0 ? (tren.seg.at(-1).b === null ? lungime(tren.seg) - 4 - fata(tren) : Infinity) : tren.seg[0].a === null ? spate(tren) - 4 : Infinity;
      // Dacă mașina e deja pe trecere, trenul o lasă să iasă.
      const trecere = Math.min(Infinity, ...pe(tren).filter(({ s }) => eAmestec(h, s.i) && ocupa(masina, s.i)).map(({ de, la }) => (tren.sens > 0 ? de - 20 - fata(tren) : spate(tren) - la - 20)).filter((r) => r > -20));
      const rest = Math.min(capat, trecere);
      mergi(tren, rest);
      tren.rabda = rest < 1 ? tren.rabda + dt : 0;
      if (capat < 1 || tren.rabda > 3) { tren.sens = -tren.sens; tren.v = 0; tren.pauza = 0.8; tren.rabda = 0; intamplari.push('capat'); }
      uita(tren);
    }
  }
  if (masina) {
    maiDeparte(h, masina, INAINTE, rnd);
    const oprire = pe(masina).find(({ s, de }) => de >= fata(masina) - 1 && eAmestec(h, s.i) && eInchisa(h, tren, s.i)), rest = oprire ? oprire.de - 12 - fata(masina) : Infinity;
    mergi(masina, rest);
    if (rest < 1) { if (!masina.rabda) intamplari.push('asteapta'); masina.rabda += dt; } else if (rest > 20) masina.rabda = 0;
    uita(masina);
  }
  return intamplari;
}
