// Traseul liber: rețeaua desenată cu degetul și drumul fiecărui vehicul prin ea. Fără DOM.
// Direcții, ca în trasee.js: 0 dreapta, 1 jos, 2 stânga, 3 sus. O căsuță ține, pentru fiecare fel, brațele ei ca biți.
import { lungime, punct } from './trasee.js';

export const COL = 11, LIN = 6, L = 140;
const N = COL * LIN, PASI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const opus = (d) => (d + 2) % 4, celalalt = { strada: 'sina', sina: 'strada' };
const PLIN = [5, 10]; // drept, orizontal sau vertical
export const brate = (m) => [0, 1, 2, 3].filter((d) => m & (1 << d));
// `gari`: ce stă lângă o șină dreaptă, 'gara' (oameni) sau 'depozit' (marfă).
export const gol = () => ({ strada: Array(N).fill(null), sina: Array(N).fill(null), gari: Array(N).fill(null) });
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
  h.gari.forEach((g, i) => { if (g && !eDreapta(h, i)) h.gari[i] = null; });
}
// Gara stă doar lângă o șină dreaptă, fără trecere la nivel.
const eDreapta = (h, i) => PLIN.includes(h.sina[i]) && h.strada[i] === null;
export function puneGara(h, i, fel) {
  if (i === null || h.gari[i] || !eDreapta(h, i)) return false;
  h.gari[i] = fel;
  return true;
}
// Fără un loc ales, gara vine pe o șină liberă, cât mai departe de celelalte gări.
export function locDeGara(h) {
  const gari = h.gari.flatMap((g, i) => (g ? [i] : [])), cat = (i) => Math.min(99, ...gari.map((q) => Math.abs((i % COL) - (q % COL)) + Math.abs(Math.floor(i / COL) - Math.floor(q / COL))));
  return [...Array(N).keys()].filter((i) => eDreapta(h, i) && !h.gari[i]).sort((a, b) => cat(b) - cat(a))[0] ?? null;
}
export function sterge(h, i) {
  if (h.strada[i] === null && h.sina[i] === null) return false;
  scoate(h, 'strada', i);
  scoate(h, 'sina', i);
  curata(h);
  return true;
}
// Hărțile salvate când câmpul avea 9 × 5 căsuțe, puse la mijlocul celui de acum.
const VECHI = { col: 9, lin: 5 };
const largita = (m) => { if (!Array.isArray(m) || m.length !== VECHI.col * VECHI.lin) return m; const r = Array(N).fill(null); m.forEach((v, i) => { r[Math.floor(i / VECHI.col) * COL + (i % VECHI.col) + 1] = v; }); return r; };
// Ce s-a salvat poate fi vechi sau stricat: se păstrează doar brațele care au pereche.
export function citita(date) {
  const h = gol();
  for (const tip of ['strada', 'sina']) {
    const m = largita(date?.[tip]);
    if (!Array.isArray(m) || m.length !== N) continue;
    m.forEach((v, i) => { if (Number.isInteger(v) && v >= 0 && v < 16) h[tip][i] = 0; });
    m.forEach((v, i) => { if (h[tip][i] !== null) for (const d of brate(v)) { const j = vecin(i, d); if (j !== null && (m[j] >> opus(d)) & 1) leaga(h, tip, i, d); } });
  }
  const gari = largita(date?.gari);
  if (Array.isArray(gari)) gari.forEach((g, i) => { if (i < N && ['gara', 'depozit'].includes(g)) h.gari[i] = g; });
  curata(h);
  return h;
}

// Drumul unui vehicul: bucăți ca în trasee.js, fiecare cu căsuța ei și pe unde intră și iese (null = capăt de linie).
const centru = (i) => ({ x: ((i % COL) + 0.5) * L, y: (Math.floor(i / COL) + 0.5) * L });
const laMargine = (i, d) => { const p = centru(i); return { x: p.x + (PASI[d][0] * L) / 2, y: p.y + (PASI[d][1] * L) / 2 }; };
// `banda`: cât de la dreapta mijlocului se merge; trenul merge pe mijloc.
export const BANDA = 20;
const peBanda = (p, dir, banda) => ({ x: p.x + PASI[(dir + 1) % 4][0] * banda, y: p.y + PASI[(dir + 1) % 4][1] * banda });
export function prin(i, a, b, banda = 0) {
  const dir = opus(a), rotire = (b - dir + 4) % 4, intoarce = rotire === 3 ? -1 : rotire, raza = L / 2 - intoarce * banda;
  return { ...peBanda(laMargine(i, a), dir, banda), dir, intoarce, raza, lung: intoarce ? (Math.PI * raza) / 2 : L, i, a, b };
}
const pleaca = (i, b, banda = 0) => ({ ...peBanda(centru(i), b, banda), dir: b, intoarce: 0, lung: L / 2, i, a: null, b });
const opreste = (i, a) => ({ ...laMargine(i, a), dir: opus(a), intoarce: 0, lung: L / 2, i, a, b: null });
// La capătul străzii mașina ocolește pe locul rotund: puțin la dreapta, ocol la stânga în jurul mijlocului, iar pe banda de întors.
const R = 30, COTIT = Math.acos((R + BANDA) / (2 * R)), DREPT = L / 2 - 2 * R * Math.sin(COTIT);
function intoarce(i, a) {
  const r = [];
  let p = { ...peBanda(laMargine(i, a), opus(a), BANDA), dir: opus(a) };
  for (const [cotire, lung] of [[0, DREPT], [1, R * COTIT], [-1, R * (Math.PI + 2 * COTIT)], [1, R * COTIT], [0, DREPT]]) {
    const s = { ...p, intoarce: cotire, raza: R, lung, i, a, b: a, ocol: true };
    r.push(s);
    const q = punct([s], lung);
    p = { x: q.x, y: q.y, dir: q.unghi / 90 };
  }
  return r;
}

// Vagoanele, în ordinea din tavă; trenul are locomotiva și cel mult `CEL_MULT` vagoane. `plin`: are oameni sau marfă.
export const VAGOANE = ['calatori', 'lemne', 'animale', 'cisterna', 'containere'], CEL_MULT = 5;
export const vagoaneDin = (feluri) => (Array.isArray(feluri) ? feluri.filter((f) => VAGOANE.includes(f)).slice(0, CEL_MULT) : ['calatori', 'lemne']).map((fel) => ({ fel, plin: true }));
export const PAS_VAGON = 86, JUMATE = 45; // între vehiculele trenului; de la mijlocul unuia la botul lui
const INAINTE = { strada: 480, sina: 320 }, ACCELERATIE = 260, VEDE = 260;
// Mașinile, în ordinea în care vin: jumătate din lungime și viteza.
export const MASINI = [{ jum: 38, viteza: 165 }, { jum: 38, viteza: 150 }, { jum: 45, viteza: 130 }, { jum: 38, viteza: 175 }, { jum: 53, viteza: 120 }];
const TREN = { jum: JUMATE, viteza: 150 };
const fata = (w) => w.d + w.jum, spate = (w) => w.d - (w.vagoane - 1) * PAS_VAGON - w.jum;
const alege = (lista, rnd) => lista[Math.floor(rnd() * lista.length)];

function maiDeparte(h, w, cat, rnd) {
  while (w.seg.at(-1).b !== null && lungime(w.seg) - fata(w) < cat) {
    const u = w.seg.at(-1), i = vecin(u.i, u.b), a = opus(u.b), iesiri = brate(h[w.tip][i]).filter((d) => d !== a);
    if (iesiri.length) w.seg.push(prin(i, a, alege(iesiri, rnd), w.banda));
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

// Toate căsuțele la care se ajunge dintr-una.
function legateDe(h, tip, i) {
  const vazute = new Set([i]);
  for (const q of vazute) for (const d of brate(h[tip][q] ?? 0)) vazute.add(vecin(q, d));
  return vazute;
}
export const legate = (h, tip, i, j) => legateDe(h, tip, i).has(j);
// Câte mașini încap pe un drum: una la trei căsuțe, dar mereu măcar una.
function eLoc(h, tip, i, alte) {
  const drum = legateDe(h, tip, i);
  return alte.filter((o) => drum.has(o.seg[0].i)).length < Math.max(1, Math.floor(drum.size / 3));
}
// Cel mai scurt inel de pe linie, în căsuțe: un tren mai lung și-ar călca propria coadă.
function inelul(h, linia) {
  let scurt = Infinity;
  for (const start of linia) {
    const cat = new Map([[start, 0]]), din = new Map();
    for (const q of cat.keys()) for (const d of brate(h.sina[q])) {
      const j = vecin(q, d);
      if (j === din.get(q)) continue;
      if (cat.has(j)) scurt = Math.min(scurt, cat.get(q) + cat.get(j) + 1); else { cat.set(j, cat.get(q) + 1); din.set(j, q); }
    }
  }
  return scurt;
}
// Câte vehicule (cu locomotiva) încap pe linie, din `cate`, fără să acopere mereu o trecere; 0: niciunul, bariera n-ar mai urca.
function vagoanePe(h, i, cate) {
  const linia = legateDe(h, 'sina', i), libere = new Set([...linia].filter((q) => !eAmestec(h, q)));
  const inel = Math.min(cate, Math.floor((inelul(h, linia) * (Math.PI * L) / 4 - 2 * JUMATE - 30) / PAS_VAGON) + 1);
  if (libere.size === linia.size) return inel;
  let loc = 0;
  while (libere.size) {
    const grup = new Set([libere.values().next().value]);
    for (const q of grup) { libere.delete(q); for (const d of brate(h.sina[q])) if (libere.has(vecin(q, d))) grup.add(vecin(q, d)); }
    loc = Math.max(loc, [...grup].reduce((t, q) => t + (brate(h.sina[q]).length > 1 ? L : L / 2), 0));
  }
  return Math.max(0, Math.min(inel, Math.floor((loc - 2 * JUMATE - 10) / PAS_VAGON) + 1));
}
const cerute = (w) => w.marfa.length + 1;
// Încape o linie între două capete, cu loc de mers?
const seMisca = (w, cate) => w.seg[0].a !== null || w.seg.at(-1).b !== null || lungime(w.seg) >= (cate - 1) * PAS_VAGON + 2 * JUMATE + 60;
// Mai are loc trenul pentru încă un vagon?
export function maiIncape(h, w) {
  const cate = cerute(w) + 1, copie = { ...w, seg: [...w.seg] };
  maiDeparte(h, copie, cate * PAS_VAGON, Math.random);
  inapoi(h, copie, cate * PAS_VAGON, Math.random);
  return w.marfa.length < CEL_MULT && vagoanePe(h, w.seg[0].i, cate) >= cate && seMisca(copie, cate);
}
// Vagonul cerut se leagă la coadă abia când e loc în spate și nu pe o trecere la nivel.
function leagaVagon(h, w, rnd) {
  const cate = w.vagoane + 1;
  if (cate > cerute(w) || vagoanePe(h, w.seg[0].i, cate) < cate) return;
  inapoi(h, w, PAS_VAGON + 8, rnd);
  const nou = spate(w) - PAS_VAGON;
  if (nou < 4 || !seMisca(w, cate) || pe(w).some(({ s, de, la }) => eAmestec(h, s.i) && la > nou - 8 && de < spate(w))) return;
  w.vagoane = cate;
}
const DEPARTE = 33; // două mașini de pe benzi vecine sunt la 40; mai aproape de atât, se ating
const corp = (w) => Array.from({ length: 9 }, (_, k) => punct(w.seg, w.d + ((k - 4) / 4) * w.jum));
const aproapeDe = (p, puncte, cat) => puncte.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < cat);

// Pune vehiculul pe rețea, cât mai aproape de o căsuță (dacă e dată), departe de celelalte. Întoarce null dacă nu are loc.
export function asaza(h, tip, rnd = Math.random, aproape = null, { fel = 0, alte = [], marfa = vagoaneDin() } = {}) {
  const dist = (i) => (aproape === null ? 0 : Math.hypot((i % COL) - (aproape % COL), Math.floor(i / COL) - Math.floor(aproape / COL)));
  const ocupate = alte.flatMap((o) => [...corp(o), ...[30, 60, 90].map((q) => punct(o.seg, Math.min(lungime(o.seg), fata(o) + q)))]);
  for (const i of [...Array(N).keys()].filter((q) => h[tip][q] && !eAmestec(h, q)).sort((x, y) => dist(x) - dist(y))) {
    const capete = brate(h[tip][i]), strada = tip === 'strada', banda = strada ? BANDA : 0;
    if (strada ? !eLoc(h, tip, i, alte) : !vagoanePe(h, i, marfa.length + 1)) continue;
    const [a, b] = strada && rnd() < 0.5 ? capete.reverse() : capete;
    const w = { tip, fel, banda, ...(strada ? MASINI[fel] : { ...TREN, marfa, gara: null }), seg: [b === undefined ? pleaca(i, a, banda) : prin(i, a, b, banda)], d: 0, v: 0, sens: 1, vagoane: 1, pauza: 0, rabda: 0, drept: [], dupa: null, blocat: 0, fantoma: 0 };
    if (strada) {
      w.d = w.jum;
      maiDeparte(h, w, INAINTE.strada, rnd);
      if (corp(w).some((p) => aproapeDe(p, ocupate, 50))) continue;
      return w;
    }
    maiDeparte(h, w, cerute(w) * PAS_VAGON, rnd);
    inapoi(h, w, cerute(w) * PAS_VAGON, rnd);
    const total = lungime(w.seg);
    // Pe o linie scurtă, trenul are mai puține vagoane, ca să aibă unde merge; restul se leagă când linia crește.
    w.vagoane = Math.max(1, Math.min(vagoanePe(h, i, cerute(w)), Math.floor((total - 2 * JUMATE - 60) / PAS_VAGON) + 1));
    w.d = w.seg[0].a === null ? (w.vagoane - 1) * PAS_VAGON + JUMATE + 6 : Math.min(total - JUMATE - 6, Math.max(w.d + JUMATE, (w.vagoane - 1) * PAS_VAGON + JUMATE + 6));
    maiDeparte(h, w, INAINTE.sina, rnd);
    return w;
  }
  return null;
}

// După o schimbare a rețelei: drumul de sub vehicul rămâne, restul se alege din nou.
// Dacă i s-a șters drumul de sub roți, vehiculul se mută cât mai aproape sau dispare (null).
export function reia(h, w, rnd = Math.random, alte = []) {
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
  if (!bune || (w.tip === 'strada' ? !eLoc(h, w.tip, w.seg[0].i, alte) : w.vagoane > vagoanePe(h, w.seg[0].i, cerute(w)))) return asaza(h, w.tip, rnd, acum, { fel: w.fel, alte, marfa: w.marfa });
  // Linia s-a prelungit drept din capăt: trenul nu mai are de ce să se oprească acolo.
  const u = w.seg.at(-1), p = w.seg[0];
  if (u.b === null && h[w.tip][u.i] & (1 << opus(u.a))) w.seg[w.seg.length - 1] = prin(u.i, u.a, opus(u.a));
  if (p.a === null && w.seg.length > 1 && h[w.tip][p.i] & (1 << opus(p.b))) { w.seg[0] = prin(p.i, opus(p.b), p.b, w.banda); w.d += L / 2; }
  if (w.sens > 0) maiDeparte(h, w, INAINTE[w.tip], rnd); else inapoi(h, w, INAINTE[w.tip], rnd);
  return w;
}

// Bucățile unui vehicul, cu locul lor pe drumul lui.
function pe(w) { let t = 0; return w.seg.map((s) => ({ s, de: t, la: (t += s.lung) })); }
const ocupa = (w, i) => !!w && pe(w).some(({ s, de, la }) => s.i === i && de < fata(w) - 8 && la > spate(w) + 8);
// Bariera e jos cât trenul e pe trecere sau vine spre ea.
export const eInchisa = (h, tren, i) => !!tren && (ocupa(tren, i) || !(tren.lasa > 0) && pe(tren).some(({ s, de, la }) => s.i === i && (tren.sens > 0 ? de >= fata(tren) - 8 && de - fata(tren) < VEDE : la <= spate(tren) + 8 && spate(tren) - la < VEDE)));

// Locurile prin care se trece pe rând: intersecția, trecerea la nivel și locul de întors. Mașina intră doar dacă are și unde ieși.
const eNod = (h, s) => s.ocol || eAmestec(h, s.i) || brate(h.strada[s.i] ?? 0).length > 2;
const puncteDe = (s) => (s.puncte ??= Array.from({ length: 11 }, (_, k) => punct([s], (s.lung * k) / 10)));
function seIncurca(s, t) {
  if (s.i !== t.i) return false;
  if (s.ocol || t.ocol) return true;
  if (s.a === t.a) return false; // una după alta
  return s.b === t.b || puncteDe(s).some((p) => aproapeDe(p, puncteDe(t), DEPARTE + 4));
}
const tine = (o) => pe(o).filter(({ s, de, la }) => la > spate(o) - 4 && (de < fata(o) + 1 || o.drept.includes(s))).map(({ s }) => s);

// Cât mai poate merge mașina din cauza celorlalte. `dupa` ține minte pe cine așteaptă.
function loculDinFata(h, m, alte, tren) {
  m.dupa = null;
  if (m.fantoma > 0 || !alte.length) return Infinity;
  const f = fata(m), bucati = pe(m), capat = lungime(m.seg), corpuri = alte.map((o) => [o, corp(o)]);
  let liber = Infinity, cine = null;
  for (let q = f + 2; q < Math.min(capat, f + 420) && !cine; q += 8) {
    const p = punct(m.seg, q);
    cine = corpuri.find(([, c]) => aproapeDe(p, c, DEPARTE))?.[0] ?? null;
    if (cine) liber = q - 16;
  }
  const k = bucati.findIndex(({ s, de }) => de >= f - 1 && eNod(h, s) && !m.drept.includes(s));
  if (k >= 0 && bucati[k].de - f < 60) {
    // Nodurile lipite se iau împreună, ca nimeni să nu rămână oprit în mijlocul lor.
    let n = k;
    while (n + 1 < bucati.length && eNod(h, bucati[n + 1].s) && new Set(bucati.slice(k, n + 2).map(({ s }) => s.i)).size <= 3) n++;
    const lant = bucati.slice(k, n + 1).map(({ s }) => s);
    const opreste = alte.find((o) => tine(o).some((t) => lant.some((s) => seIncurca(s, t)))) ?? (liber < bucati[n].la + 2 * m.jum ? cine : null);
    const bariera = lant.some((s) => eAmestec(h, s.i) && eInchisa(h, tren, s.i));
    if (opreste || bariera) { m.dupa = opreste; return bucati[k].de - 12 - f; }
    m.drept = [...m.drept.filter((s) => m.seg.includes(s)), ...lant];
  }
  if (liber - f < 40) m.dupa = cine;
  return liber - f;
}
// Dacă se așteaptă în cerc, una alege alt drum la intersecție; dacă nici așa nu merge, trece printre ele. Jocul nu se blochează niciodată.
function altDrum(h, m, rnd) {
  const f = fata(m), n = pe(m).findIndex(({ s, de }, k) => k > 0 && de >= f - 1 && !m.drept.includes(s) && s.i !== m.seg[k - 1].i);
  if (n > 0) { m.seg.length = n; maiDeparte(h, m, INAINTE.strada, rnd); }
}
function dezleaga(h, masini, dt, rnd) {
  for (const m of masini) {
    // Redevine una obișnuită abia după ce s-a desprins de celelalte.
    if (m.fantoma > dt || (m.fantoma > 0 && !masini.some((o) => o !== m && corp(o).some((p) => aproapeDe(p, corp(m), DEPARTE + 4))))) m.fantoma = Math.max(0, m.fantoma - dt);
    let o = m.dupa;
    for (let k = 0; k < masini.length && o && o !== m; k++) o = o.dupa;
    m.blocat = o === m && m.v < 12 ? m.blocat + dt : 0;
    if (m.blocat && Math.floor(m.blocat / 0.3) !== Math.floor((m.blocat - dt) / 0.3)) altDrum(h, m, rnd);
    if (m.blocat > 2) { m.fantoma = 2; m.blocat = 0; m.dupa = null; }
  }
}

// Ce oprește la gara din căsuța i: vagoanele potrivite; fără ele, locomotiva.
const laGara = (h, w, i) => { const k = w.marfa.flatMap(({ fel }, q) => (q + 1 < w.vagoane && (fel === 'calatori') === (h.gari[i] === 'gara') ? [q + 1] : [])); return k.length ? k : [0]; };
// Cât mai e până la prima gară din față; `gara` ține minte unde tocmai a oprit, până pleacă de tot de acolo sau se întoarce de la capăt.
function panaLaGara(h, w) {
  let r = { rest: Infinity, i: null };
  for (const { s, de, la } of pe(w)) {
    if (!h.gari[s.i] || s.i === w.gara) continue;
    for (const k of laGara(h, w, s.i)) { const rest = w.sens * ((de + la) / 2 - (w.d - k * PAS_VAGON)); if (rest > -0.5 && rest < r.rest) r = { rest, i: s.i }; }
  }
  return r;
}
// Vagoanele pline se golesc, iar gara ține ce a coborât; cele goale iau ce găsesc. `stoc`: gările care au ceva. Întoarce ce s-a întâmplat.
export function schimba(h, w, stoc) {
  const v = laGara(h, w, w.gara).filter((k) => k).map((k) => w.marfa[k - 1]);
  if (!v.length) return null;
  const goleste = v.some((q) => q.plin);
  if (!goleste && !stoc.has(w.gara)) return null;
  v.forEach((q) => { q.plin = !goleste; });
  if (goleste) stoc.add(w.gara); else stoc.delete(w.gara);
  return goleste ? 'coboara' : 'urca';
}

// Un pas de timp. Întoarce ce s-a întâmplat: 'capat' (trenul s-a întors), 'gara' (a oprit la `tren.gara`), 'asteapta' (o mașină, la barieră).
export function misca(h, { masini, tren }, dt, rnd = Math.random) {
  const intamplari = [];
  const mergi = (w, rest) => {
    w.v = Math.min(w.viteza, w.v + ACCELERATIE * dt, Math.sqrt(2 * ACCELERATIE * Math.max(0, rest)) + 6);
    w.d += w.sens * Math.min(Math.max(0, rest), w.v * dt);
  };
  if (tren) {
    leagaVagon(h, tren, rnd);
    if (tren.gara !== null && !ocupa(tren, tren.gara)) tren.gara = null;
    // Cine a așteptat mult la barieră are prioritate: trenul stă puțin, dacă nu e chiar pe trecerea aceea.
    tren.lasa = Math.max(0, (tren.lasa ?? 0) - dt);
    if (!tren.lasa && masini.some((m) => m.rabda > 5 && !ocupa(tren, m.laBariera))) tren.lasa = 2.5;
    if (tren.lasa > 0) tren.v = 0;
    else if (tren.pauza > 0) tren.pauza -= dt;
    else {
      if (tren.sens > 0) maiDeparte(h, tren, INAINTE.sina, rnd); else inapoi(h, tren, INAINTE.sina, rnd);
      const capat = tren.sens > 0 ? (tren.seg.at(-1).b === null ? lungime(tren.seg) - 4 - fata(tren) : Infinity) : tren.seg[0].a === null ? spate(tren) - 4 : Infinity;
      // Dacă mașina e deja pe trecere, trenul o lasă să iasă.
      const trecere = Math.min(Infinity, ...pe(tren).filter(({ s }) => eAmestec(h, s.i) && masini.some((m) => ocupa(m, s.i))).map(({ de, la }) => (tren.sens > 0 ? de - 20 - fata(tren) : spate(tren) - la - 20)).filter((r) => r > -20));
      const gara = panaLaGara(h, tren), rest = Math.min(capat, trecere, gara.rest);
      const inainte = tren.d;
      mergi(tren, rest);
      tren.mers = (tren.mers ?? 0) + Math.abs(tren.d - inainte);
      tren.rabda = rest < 1 ? tren.rabda + dt : 0;
      if (gara.rest < 1) { tren.gara = gara.i; tren.mers = 0; tren.v = 0; tren.pauza = 2.4; tren.rabda = 0; intamplari.push('gara'); }
      else if (capat < 1 || tren.rabda > 3) {
        tren.sens = -tren.sens; tren.v = 0; tren.pauza = 0.8; tren.rabda = 0;
        intamplari.push('capat');
        // Gara de lângă capăt, la care vagonul potrivit nu ajunge: oprirea se face aici.
        const langa = capat < 1 ? h.gari.findIndex((g, i) => g && i !== tren.gara && ocupa(tren, i)) : -1;
        if (langa >= 0) { tren.gara = langa; tren.mers = 0; tren.pauza = 2.4; intamplari.push('gara'); }
        else if (tren.mers > 20) tren.gara = null;
      }
      uita(tren);
    }
  }
  for (const m of masini) {
    maiDeparte(h, m, INAINTE.strada, rnd);
    const bariera = pe(m).find(({ s, de }) => de >= fata(m) - 1 && eAmestec(h, s.i) && eInchisa(h, tren, s.i)), panaLa = bariera ? bariera.de - 12 - fata(m) : Infinity;
    mergi(m, Math.min(panaLa, loculDinFata(h, m, masini.filter((o) => o !== m), tren)));
    if (panaLa < 1) { if (!m.rabda) intamplari.push('asteapta'); m.rabda += dt; m.laBariera = bariera.s.i; } else if (panaLa > 20) m.rabda = 0;
    uita(m);
  }
  dezleaga(h, masini, dt, rnd);
  return intamplari;
}
