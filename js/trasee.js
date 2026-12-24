// Drumul din bucăți: harta, capătul liber și locul vehiculului pe drum. Fără DOM.
// Direcții: 0 dreapta, 1 jos, 2 stânga, 3 sus.
const PASI = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const BUCATI = { stanga: -1, drept: 0, dreapta: 1 };

// start: garajul și direcția în care iese drumul; sina: coloana pe care e deja o cale ferată;
// vaca: la condus, o vacă stă pe drum până o atingi.
// rau: coloana unui râu, trecut doar pe un pod drept; pisica: căsuța prin care drumul trebuie să treacă.
export const HARTI = [
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 0, dir: 0 }, final: { c: 4, l: 2 }, balta: [[4, 0]], copaci: [[1, 2], [5, 1]], sina: null },
  { fel: 'sina', col: 6, lin: 3, start: { c: 0, l: 2, dir: 0 }, final: { c: 5, l: 1 }, balta: [[2, 1], [2, 2]], copaci: [[4, 2], [5, 0]], sina: null },
  // Rundele 3–6: 8 × 4 căsuțe.
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 0, dir: 0 }, final: { c: 6, l: 2 }, balta: [[6, 1], [3, 0], [5, 2]], copaci: [], sina: 4 },
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 3, dir: 0 }, final: { c: 7, l: 1 }, balta: [[6, 2], [3, 3]], copaci: [[3, 2], [6, 1]], sina: null, vaca: true },
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 0, dir: 0 }, final: { c: 7, l: 2 }, balta: [[4, 1]], copaci: [[6, 2], [2, 0], [2, 1], [6, 3], [4, 2]], sina: null },
  { fel: 'sina', col: 8, lin: 4, start: { c: 0, l: 0, dir: 0 }, final: { c: 6, l: 0 }, balta: [[5, 1], [6, 2]], copaci: [[5, 0], [1, 3], [4, 1]], sina: null, vaca: true },
  // Rundele 7–10: 11 × 5.
  { fel: 'strada', col: 11, lin: 5, start: { c: 0, l: 0, dir: 0 }, final: { c: 10, l: 2 }, balta: [[4, 3], [7, 1]], copaci: [[9, 2], [9, 1], [9, 3], [3, 0], [7, 0], [6, 4], [0, 3]], sina: null, vaca: true },
  { fel: 'strada', col: 11, lin: 5, start: { c: 0, l: 2, dir: 0 }, final: { c: 2, l: 0 }, balta: [[6, 3], [10, 0], [2, 1]], copaci: [[8, 1], [10, 3], [9, 3], [9, 4], [3, 2], [1, 1], [4, 2]], sina: 5 },
  { fel: 'strada', col: 11, lin: 5, start: { c: 0, l: 4, dir: 0 }, final: { c: 10, l: 4 }, balta: [[6, 1], [1, 2], [5, 2], [10, 0], [9, 1], [8, 4], [2, 4], [4, 0]], copaci: [[3, 4], [2, 3], [5, 3]], sina: null },
  { fel: 'sina', col: 11, lin: 5, start: { c: 0, l: 4, dir: 0 }, final: { c: 10, l: 1 }, balta: [[8, 1], [10, 4]], copaci: [[8, 2], [3, 2], [4, 4], [0, 2], [6, 0], [8, 3], [0, 1], [7, 1], [2, 1], [4, 3], [0, 0]], sina: null },
  // Rundele 11–14: 13 × 6.
  { fel: 'strada', col: 13, lin: 6, start: { c: 0, l: 0, dir: 0 }, final: { c: 12, l: 0 }, balta: [[4, 3], [1, 5], [5, 3]], copaci: [[4, 5], [10, 4], [8, 0], [8, 2], [6, 1], [9, 3]], sina: 7, vaca: true },
  { fel: 'strada', col: 13, lin: 6, start: { c: 0, l: 0, dir: 0 }, final: { c: 11, l: 4 }, balta: [[2, 3], [4, 2], [7, 3], [6, 3], [1, 3], [9, 3], [7, 4], [9, 1], [9, 2]], copaci: [[10, 4], [3, 1], [2, 0], [6, 4], [5, 5], [7, 2], [6, 2], [3, 2]], sina: null },
  { fel: 'strada', col: 13, lin: 6, start: { c: 0, l: 4, dir: 0 }, final: { c: 12, l: 0 }, balta: [[2, 3], [5, 1], [3, 0], [1, 2], [5, 0], [10, 3], [7, 4], [6, 1], [1, 5], [4, 4], [7, 2]], copaci: [[1, 1], [12, 5], [2, 4], [5, 5], [9, 2]], sina: null, rau: 8 },
  { fel: 'strada', col: 13, lin: 6, start: { c: 0, l: 0, dir: 0 }, final: { c: 12, l: 5 }, balta: [[10, 2], [0, 2]], copaci: [[3, 2], [2, 1], [2, 0], [4, 2], [3, 0], [12, 2], [3, 3], [5, 3], [10, 1]], sina: null, rau: 7, pisica: { c: 4, l: 1 } },
  // Rundele 15–20: hărți care nu încap mari pe ecran; camera merge după capătul drumului.
  { fel: 'strada', col: 16, lin: 8, start: { c: 0, l: 7, dir: 0 }, final: { c: 14, l: 4 }, balta: [[5, 4], [11, 2], [8, 0], [5, 7], [15, 3], [4, 2], [8, 5], [2, 4], [5, 1]], copaci: [[11, 4], [4, 7], [13, 5], [13, 7], [3, 5], [1, 0], [11, 1], [10, 3], [3, 6], [3, 3], [10, 4], [7, 6], [12, 2], [14, 0], [12, 0], [14, 1]], sina: 9, vaca: true },
  { fel: 'sina', col: 16, lin: 8, start: { c: 0, l: 7, dir: 0 }, final: { c: 14, l: 1 }, balta: [[11, 3], [3, 1], [2, 4], [3, 6], [13, 1], [2, 5], [9, 4], [6, 2], [10, 2], [10, 5], [12, 6], [1, 1]], copaci: [[4, 5], [7, 3], [15, 2], [12, 0], [2, 7], [11, 1], [1, 2], [2, 3], [8, 1], [14, 5], [11, 7], [13, 3], [10, 3], [5, 1], [8, 4]], sina: null },
  { fel: 'strada', col: 18, lin: 9, start: { c: 0, l: 0, dir: 0 }, final: { c: 17, l: 4 }, balta: [[14, 3], [8, 6], [16, 4], [11, 5], [11, 7], [1, 5], [7, 1], [11, 2], [3, 3], [9, 6], [9, 5], [7, 8]], copaci: [[14, 4], [12, 3], [2, 3], [2, 6], [17, 6], [15, 8], [7, 3], [12, 0], [12, 6], [9, 2], [14, 5], [17, 8], [13, 4], [12, 8]], sina: null, rau: 10, pisica: { c: 2, l: 8 } },
  { fel: 'strada', col: 18, lin: 9, start: { c: 0, l: 7, dir: 0 }, final: { c: 0, l: 1 }, balta: [[7, 8], [7, 3], [16, 8], [16, 7], [17, 2], [5, 2], [0, 4], [9, 6], [3, 5], [6, 0], [3, 0], [1, 6], [2, 5], [17, 3], [10, 1], [10, 3], [11, 3]], copaci: [[11, 8], [14, 2], [12, 5], [17, 7], [6, 7], [6, 4], [5, 8], [13, 1], [7, 4], [4, 4], [16, 4], [9, 2], [16, 2], [12, 3], [2, 6], [5, 5], [15, 4], [3, 7], [2, 1], [9, 8], [13, 5]], sina: 8 },
  { fel: 'sina', col: 20, lin: 10, start: { c: 0, l: 1, dir: 0 }, final: { c: 18, l: 9 }, balta: [[10, 0], [2, 6], [14, 7], [5, 0], [11, 8], [11, 4], [9, 1], [7, 5], [2, 8], [11, 0], [12, 0], [14, 0], [13, 9], [16, 4], [8, 4], [1, 8], [12, 7], [11, 1], [7, 7], [17, 3]], copaci: [[15, 4], [18, 8], [14, 8], [8, 1], [6, 3], [14, 5], [13, 6], [6, 4], [15, 1], [19, 2], [1, 3], [17, 8], [7, 2], [1, 5], [6, 5], [2, 9], [9, 7], [7, 6], [5, 8], [16, 9], [12, 8]], sina: null, vaca: true },
  { fel: 'strada', col: 20, lin: 10, start: { c: 0, l: 9, dir: 0 }, final: { c: 18, l: 0 }, balta: [[16, 1], [3, 7], [0, 6], [6, 1], [7, 0], [3, 5], [19, 4], [17, 5], [4, 4], [3, 9], [18, 7], [9, 3], [13, 5], [15, 6], [7, 9], [3, 6]], copaci: [[11, 3], [18, 3], [6, 2], [4, 2], [9, 4], [5, 5], [11, 6], [7, 8], [2, 2], [8, 2], [16, 0], [13, 6], [1, 1], [6, 3], [7, 3], [8, 4], [7, 4], [10, 5]], sina: null, rau: 12, pisica: { c: 2, l: 1 } },
];

// Coloana care se trece doar drept: calea ferată sau râul.
export const deTrecut = (harta) => harta.sina ?? harta.rau ?? null;

const e = (lista, c, l) => lista.some(([a, b]) => a === c && b === l);

// Căsuțele acoperite, fiecare cu direcția din care se intră, apoi capătul liber.
function parcurge(harta, bucati) {
  let { c, l, dir } = harta.start;
  const celule = [];
  const inainte = () => { c += PASI[dir][0]; l += PASI[dir][1]; };
  inainte();
  for (const fel of bucati) {
    celule.push({ c, l, dir, fel });
    dir = (dir + BUCATI[fel] + 4) % 4;
    inainte();
  }
  return { celule, capat: { c, l, dir } };
}
export const celule = (harta, bucati) => parcurge(harta, bucati).celule;
// De ce s-a blocat drumul: în copaci sau altfel (margine, drumul însuși, calea ferată).
export const inCopaci = (harta, bucati) => { const { c, l } = parcurge(harta, bucati).capat; return e(harta.copaci, c, l); };
// Bucata pe care stă vaca: pe la jumătate, dar niciodată pe calea ferată sau pe pod.
export function loculVacii(harta, bucati) {
  const puse = celule(harta, bucati), i = Math.floor(puse.length / 2);
  return puse[i].c === deTrecut(harta) ? i + 1 : i;
}

// Unde duce drumul: 'liber', 'gata', 'balta', 'blocat' sau 'ocolit' (a ajuns, dar fără pisică).
export function stare(harta, bucati) {
  const { celule: puse, capat } = parcurge(harta, bucati);
  const { c, l } = capat;
  const coloana = deTrecut(harta);
  const intors = puse.some((p) => p.c === coloana && p.fel !== 'drept');
  let fel = 'liber';
  if (c === harta.final.c && l === harta.final.l) fel = harta.pisica && !puse.some((p) => p.c === harta.pisica.c && p.l === harta.pisica.l) ? 'ocolit' : 'gata';
  else if (e(harta.balta, c, l)) fel = 'balta';
  else if (c < 0 || l < 0 || c >= harta.col || l >= harta.lin || e(harta.copaci, c, l)
    || (c === harta.start.c && l === harta.start.l) || puse.some((p) => p.c === c && p.l === l)) fel = 'blocat';
  // O curbă pe calea ferată ori pe pod sau un drum de-a lungul lor nu se poate.
  if (intors || (fel === 'liber' && c === coloana && capat.dir % 2)) fel = 'blocat';
  return { fel, ...capat };
}

// Cele mai puține bucăți cu care se ajunge de aici la final, sau null.
// Un drum e un șir de căsuțe libere vecine; coloana de trecut are vecini doar în stânga și în dreapta.
export function cale(harta, bucati) {
  const aici = stare(harta, bucati);
  if (aici.fel === 'gata') return [];
  if (aici.fel !== 'liber') return null;
  const { col, lin, start, final, pisica } = harta, coloana = deTrecut(harta), puse = celule(harta, bucati);
  const nr = (p) => p.l * col + p.c, F = nr(final), A = nr(aici);
  const ocupat = new Set([start, ...puse].map(nr).concat([...harta.balta, ...harta.copaci].map(([c, l]) => nr({ c, l }))));
  const vecini = (n) => PASI.flatMap(([dc, dl]) => {
    const c = (n % col) + dc, l = Math.floor(n / col) + dl;
    return c < 0 || l < 0 || c >= col || l >= lin || ocupat.has(nr({ c, l })) || (dl && c === coloana) ? [] : [nr({ c, l })];
  });
  const P = pisica && !puse.some((p) => nr(p) === nr(pisica)) ? nr(pisica) : A;
  const drum = P === A ? direct(A, F, vecini) : prin(P, A, F, vecini, col * lin);
  if (!drum) return null;
  let { dir } = aici;
  return drum.slice(1).map((n, i) => {
    const spre = PASI.findIndex(([dc, dl]) => dc + dl * col === n - drum[i]), rotire = (spre - dir + 4) % 4;
    dir = spre;
    return rotire === 0 ? 'drept' : rotire === 1 ? 'dreapta' : 'stanga';
  });
}

// Căutare în lățime, de la A la F.
function direct(A, F, vecini) {
  const din = new Map([[A, null]]);
  for (const n of din.keys()) {
    if (n === F) { const r = []; for (let q = F; q !== null; q = din.get(q)) r.unshift(q); return r; }
    for (const v of vecini(n)) if (!din.has(v)) din.set(v, n);
  }
  return null;
}

// Drumul de la A la F prin P, fără să se atingă pe el însuși: două drumuri care pleacă din P și nu au nicio căsuță comună.
// Flux de cost minim: fiecare căsuță are o intrare (2n) și o ieșire (2n + 1), legate o singură dată.
function prin(P, A, F, vecini, N) {
  const T = 2 * N, arce = [];
  const leaga = (de, la, cost) => arce.push({ de, la, cost, liber: 1 }, { de: la, la: de, cost: -cost, liber: 0 });
  for (let n = 0; n < N; n++) {
    if (n !== P) leaga(2 * n, 2 * n + 1, 0);
    if (n !== F && n !== A) for (const v of vecini(n)) if (v !== P) leaga(2 * n + 1, 2 * v, 1);
  }
  leaga(2 * A + 1, T, 0);
  leaga(2 * F + 1, T, 0);
  for (let tura = 0; tura < 2; tura++) {
    const cost = Array(T + 1).fill(Infinity), prin = [];
    cost[2 * P + 1] = 0;
    for (let schimbat = true; schimbat;) {
      schimbat = false;
      arce.forEach((a, i) => { if (a.liber && cost[a.de] + a.cost < cost[a.la]) { cost[a.la] = cost[a.de] + a.cost; prin[a.la] = i; schimbat = true; } });
    }
    if (cost[T] === Infinity) return null;
    for (let n = T; n !== 2 * P + 1; n = arce[prin[n]].de) { arce[prin[n]].liber = 0; arce[prin[n] ^ 1].liber = 1; }
  }
  const urma = (n) => arce.filter((a, i) => i % 2 === 0 && !a.liber && a.cost && a.de === 2 * n + 1).map((a) => a.la / 2);
  const [x, y] = urma(P).map((n) => { const r = [n]; while (r.at(-1) !== A && r.at(-1) !== F) r.push(urma(r.at(-1))[0]); return r; });
  return x.at(-1) === A ? [...x.reverse(), P, ...y] : [...y.reverse(), P, ...x];
}

export function scurteaza(harta, bucati) {
  const r = [...bucati];
  while (r.length && !cale(harta, r)) r.pop();
  return r;
}

// Drumul ca linii și sferturi de cerc, de la mijlocul garajului; latura e mărimea căsuței.
export function segmente(harta, bucati, latura) {
  const { celule: puse, capat } = parcurge(harta, bucati);
  const mijloc = ({ c, l }) => [(c + 0.5) * latura, (l + 0.5) * latura];
  const intrare = (p) => { const [x, y] = mijloc(p); return { x: x - (PASI[p.dir][0] * latura) / 2, y: y - (PASI[p.dir][1] * latura) / 2, dir: p.dir }; };
  const [x, y] = mijloc(harta.start);
  return [
    { x, y, dir: harta.start.dir, intoarce: 0, lung: latura / 2 },
    ...puse.map((p) => ({ ...intrare(p), intoarce: BUCATI[p.fel], raza: latura / 2, lung: BUCATI[p.fel] ? (Math.PI * latura) / 4 : latura })),
    { ...intrare(capat), intoarce: 0, lung: latura / 2 },
  ];
}
export const lungime = (seg) => seg.reduce((t, s) => t + s.lung, 0);
// La ce distanță începe fiecare trecere peste calea ferată; un drum o poate trece de mai multe ori.
export function treceri(harta, bucati, latura) {
  const seg = segmente(harta, bucati, latura);
  return celule(harta, bucati).flatMap((b, i) => (b.c === harta.sina ? [lungime(seg.slice(0, i + 1))] : []));
}

// Locul și unghiul (în grade) la distanța d pe drum. Înainte de început, drumul continuă drept în spate.
export function punct(seg, d) {
  let i = 0;
  while (i < seg.length - 1 && d > seg[i].lung) d -= seg[i++].lung;
  const s = seg[i], [dx, dy] = PASI[s.dir];
  if (!s.intoarce) return { x: s.x + dx * d, y: s.y + dy * d, unghi: s.dir * 90 };
  const a = d / s.raza, inainte = s.raza * Math.sin(a), lateral = s.intoarce * s.raza * (1 - Math.cos(a));
  return { x: s.x + dx * inainte - dy * lateral, y: s.y + dy * inainte + dx * lateral, unghi: s.dir * 90 + (s.intoarce * a * 180) / Math.PI };
}

// Un vehicul cu ambele osii pe drum, la `jumatate` în fața și în spatele lui d. `virare`: cât se întorc roțile din față.
export function peAxe(seg, d, jumatate) {
  const s = punct(seg, d - jumatate), f = punct(seg, d + jumatate), unghi = (Math.atan2(f.y - s.y, f.x - s.x) * 180) / Math.PI;
  return { x: (s.x + f.x) / 2, y: (s.y + f.y) / 2, unghi, virare: ((((f.unghi - unghi + 180) % 360) + 360) % 360) - 180 };
}

// Locul de pe drum cel mai aproape de deget, căutat doar în jurul vehiculului, ca să nu sară pe altă bucată.
export function aproapeDe(seg, deget, acum, raza = 160) {
  let bun = acum, min = Infinity;
  for (let d = Math.max(0, acum - raza); d <= Math.min(lungime(seg), acum + raza); d += 3) {
    const p = punct(seg, d), dist = Math.hypot(p.x - deget.x, p.y - deget.y);
    if (dist < min) { min = dist; bun = d; }
  }
  return bun;
}

// Camera de pe hărțile mari: harta mărită de k, cu `p` în mijlocul geamului, fără să se vadă dincolo de margini.
export function incadrare(p, k, harta, geam) {
  const pe = (a, l) => Math.min(geam[a] - harta[a] * k, Math.max(geam[a] + geam[l] - (harta[a] + harta[l]) * k, geam[a] + geam[l] / 2 - p[a] * k));
  return { k, x: pe('x', 'w'), y: pe('y', 'h') };
}

// Semnul spre un loc care nu se vede în geam: unde stă, pe `margine`, și încotro arată; null dacă locul se vede.
export function spreMargine(p, geam, margine = geam) {
  const strange = (g) => ({ x: Math.min(g.x + g.w, Math.max(g.x, p.x)), y: Math.min(g.y + g.h, Math.max(g.y, p.y)) });
  const g = strange(geam), { x, y } = strange(margine);
  return g.x === p.x && g.y === p.y ? null : { x, y, unghi: (Math.atan2(p.y - y, p.x - x) * 180) / Math.PI };
}
