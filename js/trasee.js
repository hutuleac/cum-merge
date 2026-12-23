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
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 1, dir: 0 }, final: { c: 5, l: 1 }, balta: [[2, 1]], copaci: [[4, 1], [0, 2]], sina: 3 },
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 2, dir: 0 }, final: { c: 5, l: 2 }, balta: [[2, 2]], copaci: [[3, 2], [4, 1], [0, 0]], sina: null, vaca: true },
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 0, dir: 0 }, final: { c: 4, l: 0 }, balta: [[4, 1], [2, 1]], copaci: [[3, 0], [2, 0]], sina: null },
  { fel: 'sina', col: 6, lin: 3, start: { c: 0, l: 2, dir: 0 }, final: { c: 4, l: 0 }, balta: [[2, 2]], copaci: [[2, 0], [4, 1], [3, 0]], sina: null, vaca: true },
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 1, dir: 0 }, final: { c: 5, l: 2 }, balta: [[4, 1], [4, 2]], copaci: [[2, 0], [2, 1]], sina: null, vaca: true },
  { fel: 'strada', col: 6, lin: 3, start: { c: 0, l: 0, dir: 0 }, final: { c: 0, l: 2 }, balta: [[1, 1]], copaci: [[0, 1], [4, 1], [2, 1]], sina: 3 },
  // Hărți mari, cu blocuri mai mici: 13–16 bucăți și cel puțin două drumuri bune.
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 2, dir: 0 }, final: { c: 7, l: 1 }, balta: [[5, 1], [3, 2], [6, 2]], copaci: [[6, 1], [7, 0], [2, 1], [3, 3], [0, 3], [4, 0]], sina: null },
  { fel: 'sina', col: 8, lin: 4, start: { c: 0, l: 0, dir: 0 }, final: { c: 7, l: 0 }, balta: [[2, 2], [2, 1], [5, 3], [4, 0], [6, 2]], copaci: [[3, 1], [7, 1], [6, 1], [7, 3], [1, 2]], sina: null },
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 3, dir: 0 }, final: { c: 7, l: 3 }, balta: [[5, 0], [2, 1], [6, 3]], copaci: [[5, 3], [1, 1], [3, 2], [6, 0], [6, 1], [7, 1]], sina: 4, vaca: true },
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 3, dir: 0 }, final: { c: 7, l: 1 }, balta: [[4, 3], [6, 2], [5, 0]], copaci: [[3, 2], [2, 2], [4, 0], [1, 1], [7, 0], [5, 1]], sina: null },
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 0, dir: 0 }, final: { c: 7, l: 1 }, balta: [[4, 3], [2, 0], [6, 1], [2, 1]], copaci: [[3, 0], [6, 2], [4, 2], [1, 2]], sina: null, rau: 5 },
  { fel: 'strada', col: 8, lin: 4, start: { c: 0, l: 3, dir: 0 }, final: { c: 7, l: 2 }, balta: [[7, 3], [3, 1], [1, 1], [3, 0], [2, 3], [6, 0]], copaci: [[5, 2]], sina: null, rau: 4, pisica: { c: 2, l: 1 } },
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
export function cale(harta, bucati) {
  const { fel } = stare(harta, bucati);
  if (fel === 'gata') return [];
  if (fel !== 'liber') return null;
  let buna = null;
  for (const b of Object.keys(BUCATI)) {
    const rest = cale(harta, [...bucati, b]);
    if (rest && (!buna || rest.length + 1 < buna.length)) buna = [b, ...rest];
  }
  return buna;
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
